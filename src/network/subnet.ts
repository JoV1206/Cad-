import * as Network from 'expo-network';

export interface SubnetInfo {
  /** IP local deste aparelho (ex.: 192.168.0.14). */
  selfIp: string;
  /** Prefixo /24 da rede (ex.: "192.168.0."). */
  base: string;
  /** Gateway provável (heurística: primeiro host da sub-rede). */
  gatewayIp: string;
  /** Todos os hosts candidatos: base+1 .. base+254. */
  hosts: string[];
}

/**
 * Descobre a sub-rede local. expo-network fornece só o IP (não a máscara),
 * então assumimos /24 (255.255.255.0) — cobre a grande maioria das redes
 * domésticas. Simplificação consciente do v1; refinável no futuro.
 */
export async function getSubnetInfo(): Promise<SubnetInfo> {
  const ip = await Network.getIpAddressAsync();
  if (!ip || ip === '0.0.0.0' || !isPrivateIpv4(ip)) {
    throw new Error('Conecte-se a uma rede Wi-Fi para escanear (IP local não encontrado).');
  }
  const octets = ip.split('.');
  const base = `${octets[0]}.${octets[1]}.${octets[2]}.`;
  const gatewayIp = `${base}1`;
  const hosts: string[] = [];
  for (let i = 1; i <= 254; i++) hosts.push(`${base}${i}`);
  return { selfIp: ip, base, gatewayIp, hosts };
}

/** Valida se é um IPv4 de faixa privada (RFC 1918). */
export function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false;
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}
