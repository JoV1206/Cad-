import Zeroconf from 'react-native-zeroconf';

/** Tipos de serviço mDNS mais úteis em redes domésticas. */
const SERVICE_TYPES = ['googlecast', 'airplay', 'ipp', 'printer', 'workstation', 'http'];

export interface MdnsHandle {
  stop: () => void;
}

/**
 * Descoberta mDNS/Bonjour (não-fatal). Para cada serviço resolvido, entrega
 * (ip, nome) para enriquecer os dispositivos encontrados na varredura TCP.
 * Se algo falhar, degrada em silêncio — a varredura continua funcionando.
 */
export function startMdns(onResolved: (ip: string, name: string) => void): MdnsHandle {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const instances: any[] = [];

  try {
    for (const type of SERVICE_TYPES) {
      const zc = new Zeroconf();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      zc.on('resolved', (service: any) => {
        try {
          const addresses: string[] = service?.addresses ?? [];
          const ipv4 = addresses.find((a) => /^\d{1,3}(\.\d{1,3}){3}$/.test(a));
          const name = cleanName(String(service?.name ?? service?.host ?? ''));
          if (ipv4 && name) onResolved(ipv4, name);
        } catch {
          // ignora serviços malformados
        }
      });
      zc.on('error', () => {
        // ignora erros por tipo de serviço
      });
      zc.scan(type, 'tcp', 'local.');
      instances.push(zc);
    }
  } catch {
    // mDNS indisponível — segue sem nomes
  }

  return {
    stop: () => {
      for (const zc of instances) {
        try {
          zc.stop();
        } catch {
          // ignora
        }
        try {
          zc.removeDeviceListeners?.();
        } catch {
          // ignora
        }
      }
    },
  };
}

/** Limpa sufixos de serviço/domínio do nome anunciado. */
function cleanName(raw: string): string {
  return raw
    .replace(/\._.*$/, '')
    .replace(/\.local\.?$/i, '')
    .trim();
}
