package expo.modules.pingsweep

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.runBlocking
import java.util.concurrent.Semaphore
import java.util.concurrent.TimeUnit

/**
 * Varredura ICMP paralela. Diferente de bibliotecas que serializam os pings,
 * aqui disparamos vários de uma vez (limitados por um semáforo) e devolvemos
 * os IPs que responderam. Usa o binário /system/bin/ping (não exige root).
 */
class PingSweepModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PingSweep")

    AsyncFunction("sweep") { ips: List<String>, timeoutMs: Int, concurrency: Int ->
      pingSweep(ips, timeoutMs, concurrency)
    }

    AsyncFunction("pingRtt") { ip: String, timeoutMs: Int ->
      pingRtt(ip, timeoutMs)
    }
  }

  private fun pingSweep(ips: List<String>, timeoutMs: Int, concurrency: Int): List<String> {
    val semaphore = Semaphore(concurrency.coerceIn(1, 128))
    return runBlocking {
      ips.map { ip ->
        async(Dispatchers.IO) {
          semaphore.acquire()
          try {
            if (pingOne(ip, timeoutMs)) ip else null
          } finally {
            semaphore.release()
          }
        }
      }.awaitAll().filterNotNull()
    }
  }

  private fun pingOne(ip: String, timeoutMs: Int): Boolean {
    return try {
      val waitSec = ((timeoutMs + 999) / 1000).coerceAtLeast(1)
      val process = Runtime.getRuntime()
        .exec(arrayOf("/system/bin/ping", "-c", "1", "-W", waitSec.toString(), ip))
      val finished = process.waitFor(timeoutMs.toLong() + 800, TimeUnit.MILLISECONDS)
      if (!finished) {
        process.destroy()
        false
      } else {
        process.exitValue() == 0
      }
    } catch (e: Exception) {
      false
    }
  }

  /** RTT do ping ICMP em ms (parseia "time=X ms"). -1.0 se não respondeu. */
  private fun pingRtt(ip: String, timeoutMs: Int): Double {
    return try {
      val waitSec = ((timeoutMs + 999) / 1000).coerceAtLeast(1)
      val process = Runtime.getRuntime()
        .exec(arrayOf("/system/bin/ping", "-c", "1", "-W", waitSec.toString(), ip))
      val output = process.inputStream.bufferedReader().use { it.readText() }
      val finished = process.waitFor(timeoutMs.toLong() + 800, TimeUnit.MILLISECONDS)
      if (!finished) {
        process.destroy()
        -1.0
      } else {
        Regex("time=([0-9.]+)").find(output)?.groupValues?.get(1)?.toDoubleOrNull() ?: -1.0
      }
    } catch (e: Exception) {
      -1.0
    }
  }
}
