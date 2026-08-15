export interface PortDef {
  port: number;
  label: string;
}

/**
 * Portas TCP comuns sondadas na varredura. Servem para dois fins:
 *  - detectar presença (uma resposta — aberta ou recusada — prova que o host existe);
 *  - listar serviços relevantes de cada dispositivo.
 */
export const SCAN_PORTS: PortDef[] = [
  { port: 80, label: 'HTTP' },
  { port: 443, label: 'HTTPS' },
  { port: 22, label: 'SSH' },
  { port: 445, label: 'SMB' },
  { port: 139, label: 'NetBIOS' },
  { port: 8080, label: 'HTTP-alt' },
  { port: 8009, label: 'Chromecast' },
  { port: 62078, label: 'iPhone' },
  { port: 9100, label: 'Impressora' },
  { port: 631, label: 'IPP' },
  { port: 3389, label: 'RDP' },
  { port: 5555, label: 'ADB' },
  { port: 32400, label: 'Plex' },
];

export const SCAN_PORT_NUMBERS: number[] = SCAN_PORTS.map((p) => p.port);

const PORT_LABELS: Record<number, string> = Object.fromEntries(
  SCAN_PORTS.map((p) => [p.port, p.label]),
);

/** Rótulo amigável de uma porta ("80 · HTTP"), se conhecida. */
export function portLabel(port: number): string {
  const label = PORT_LABELS[port];
  return label ? `${port} · ${label}` : String(port);
}
