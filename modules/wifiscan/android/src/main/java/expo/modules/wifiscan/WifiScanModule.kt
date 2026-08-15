package expo.modules.wifiscan

import android.content.Context
import android.location.LocationManager
import android.net.wifi.WifiManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Varredura de redes Wi-Fi ao redor via WifiManager.
 * - scan(): lista redes (SSID, BSSID, RSSI, frequência, segurança).
 * - currentSignal(): sinal AO VIVO da rede conectada (RSSI atualiza rápido),
 *   ideal para o "sonar" de localização do roteador/repetidor.
 * Requer ACCESS_FINE_LOCATION concedida + serviços de localização ligados.
 */
class WifiScanModule : Module() {
  private val context: Context
    get() = requireNotNull(appContext.reactContext) { "React context indisponível" }

  private val wifiManager: WifiManager
    get() = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager

  override fun definition() = ModuleDefinition {
    Name("WifiScan")

    AsyncFunction("isWifiEnabled") {
      wifiManager.isWifiEnabled
    }

    AsyncFunction("isLocationEnabled") {
      val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
      try {
        lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
          lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
      } catch (e: Exception) {
        false
      }
    }

    AsyncFunction("scan") {
      // Pede uma varredura nova (best-effort; o Android limita a frequência).
      try {
        @Suppress("DEPRECATION")
        wifiManager.startScan()
      } catch (e: Exception) {
        // ignora — usamos o cache abaixo
      }

      val connectedBssid = try {
        @Suppress("DEPRECATION")
        wifiManager.connectionInfo?.bssid
      } catch (e: Exception) {
        null
      }

      val results = try {
        wifiManager.scanResults
      } catch (e: SecurityException) {
        emptyList()
      } catch (e: Exception) {
        emptyList()
      }

      results.map { r ->
        mapOf(
          "ssid" to (r.SSID ?: ""),
          "bssid" to (r.BSSID ?: ""),
          "rssi" to r.level,
          "frequency" to r.frequency,
          "capabilities" to (r.capabilities ?: ""),
          "current" to (r.BSSID != null && r.BSSID == connectedBssid),
        )
      }
    }

    AsyncFunction("currentSignal") {
      @Suppress("DEPRECATION")
      val info = wifiManager.connectionInfo
      if (info == null || info.networkId == -1) {
        null
      } else {
        mapOf(
          "ssid" to (info.ssid?.trim('"') ?: ""),
          "bssid" to (info.bssid ?: ""),
          "rssi" to info.rssi,
          "frequency" to info.frequency,
          "linkSpeed" to info.linkSpeed,
        )
      }
    }
  }
}
