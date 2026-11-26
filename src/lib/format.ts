/** Formata uma data ISO (aaaa-mm-dd) como dd/mm/aaaa, sem problemas de fuso. */
export function formatarData(valor?: string | null): string {
  if (!valor) return '—';
  const data = valor.slice(0, 10);
  const partes = data.split('-');
  if (partes.length !== 3) return valor;
  const [ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}

/** Data e hora no fuso de Maputo. */
export function formatarDataHora(valor?: string | null): string {
  if (!valor) return '—';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Maputo',
  }).format(data);
}

export function formatarHora(valor?: string | null): string {
  if (!valor) return '—';
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-PT', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Maputo',
  }).format(data);
}

export function formatarMoeda(valor?: number | string | null): string {
  const numero =
    typeof valor === 'string' ? Number.parseFloat(valor) : (valor ?? 0);
  if (!Number.isFinite(numero)) return '0,00 MZN';
  return `${new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numero)} MZN`;
}

export function formatarNumero(valor?: number | null): string {
  return new Intl.NumberFormat('pt-PT').format(valor ?? 0);
}

export function iniciais(nome?: string | null): string {
  if (!nome) return '?';
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

export function primeiroNome(nome?: string | null): string {
  if (!nome) return '';
  return nome.trim().split(/\s+/)[0] ?? '';
}

export function truncar(texto: string, limite = 90): string {
  if (texto.length <= limite) return texto;
  return `${texto.slice(0, limite).trimEnd()}…`;
}

/** Converte "2026-02-10" + "17:30" em ISO com fuso de Moçambique (UTC+2). */
export function juntarDataHora(data: string, hora: string): string {
  return new Date(`${data}T${hora}:00+02:00`).toISOString();
}

export function hojeISO(): string {
  // Data actual no fuso de Maputo, no formato aaaa-mm-dd.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Maputo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function dataParaInput(valor?: string | null): string {
  if (!valor) return '';
  return valor.slice(0, 10);
}
