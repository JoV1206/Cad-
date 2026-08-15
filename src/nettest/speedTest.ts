/**
 * Testes de velocidade usando os endpoints públicos da Cloudflare.
 * Medição por conexão única (aproximada, mas prática). Retorna Mbps.
 * Nenhum dado pessoal é enviado — apenas bytes de teste.
 *
 * Obs.: usamos XHR em modo texto (o responseType 'arraybuffer' não é
 * confiável no React Native) e acompanhamos o progresso por e.loaded.
 */

export async function downloadTest(
  totalBytes = 25_000_000,
  onLive?: (mbps: number) => void,
): Promise<number> {
  // Baixa em pedaços (fetch+blob dá o tamanho REAL) para atualizar o ponteiro ao vivo.
  const chunk = 5_000_000;
  const chunks = Math.max(1, Math.round(totalBytes / chunk));
  let downloaded = 0;
  const start = Date.now();

  for (let i = 0; i < chunks; i += 1) {
    const res = await fetch(`https://speed.cloudflare.com/__down?bytes=${chunk}`, { method: 'GET' });
    if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
    const blob = await res.blob();
    downloaded += blob.size;
    const seconds = (Date.now() - start) / 1000;
    if (seconds > 0) onLive?.((downloaded * 8) / seconds / 1_000_000);
  }

  const seconds = (Date.now() - start) / 1000;
  return seconds > 0 ? (downloaded * 8) / seconds / 1_000_000 : 0;
}

export function uploadTest(bytes = 8_000_000, onLive?: (mbps: number) => void): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = 'https://speed.cloudflare.com/__up';
    const payload = 'a'.repeat(bytes);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.timeout = 30000;
    const start = Date.now();
    let lastLoaded = 0;

    xhr.upload.onprogress = (e) => {
      lastLoaded = e.loaded;
      const seconds = (Date.now() - start) / 1000;
      if (seconds > 0.15) onLive?.((e.loaded * 8) / seconds / 1_000_000);
    };
    xhr.onload = () => {
      const seconds = (Date.now() - start) / 1000;
      const sent = lastLoaded || payload.length;
      resolve(seconds > 0 ? (sent * 8) / seconds / 1_000_000 : 0);
    };
    xhr.onerror = () => reject(new Error('Falha no upload'));
    xhr.ontimeout = () => reject(new Error('Tempo esgotado no upload'));
    xhr.send(payload);
  });
}
