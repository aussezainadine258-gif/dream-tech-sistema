import type { TipoDocumento } from '@/types/db';

export const LIMITE_FICHEIRO = 5 * 1024 * 1024; // 5 MB por documento

export const MIME_DOCUMENTOS: Record<TipoDocumento, string[]> = {
  BI: ['application/pdf', 'image/jpeg', 'image/png'],
  FOTO: ['image/jpeg', 'image/png'],
  CERTIFICADO: ['application/pdf', 'image/jpeg', 'image/png'],
};

export const EXTENSOES_DOCUMENTOS: Record<TipoDocumento, string[]> = {
  BI: ['pdf', 'jpg', 'jpeg', 'png'],
  FOTO: ['jpg', 'jpeg', 'png'],
  CERTIFICADO: ['pdf', 'jpg', 'jpeg', 'png'],
};

export const MIME_DOCUMENTO_UTIL = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
];

export const LIMITE_DOCUMENTO_UTIL = 20 * 1024 * 1024; // 20 MB

export function extensaoFicheiro(nome: string): string {
  const partes = nome.split('.');
  return partes.length > 1 ? partes[partes.length - 1].toLowerCase() : '';
}

export function validarFicheiroDocumento(
  file: File | null,
  tipo: TipoDocumento,
): string | null {
  if (!file || file.size === 0) {
    return 'Este documento é obrigatório.';
  }
  if (file.size > LIMITE_FICHEIRO) {
    return 'O ficheiro não pode exceder 5 MB.';
  }
  const extensao = extensaoFicheiro(file.name);
  if (!EXTENSOES_DOCUMENTOS[tipo].includes(extensao)) {
    return tipo === 'FOTO'
      ? 'A fotografia deve estar em JPG ou PNG.'
      : 'O ficheiro deve estar em PDF, JPG ou PNG.';
  }
  if (file.type && !MIME_DOCUMENTOS[tipo].includes(file.type)) {
    return 'O tipo de ficheiro não é permitido.';
  }
  return null;
}

export function validarDocumentoUtil(file: File | null): string | null {
  if (!file || file.size === 0) return 'Seleccione um ficheiro.';
  if (file.size > LIMITE_DOCUMENTO_UTIL) {
    return 'O ficheiro não pode exceder 20 MB.';
  }
  if (file.type && !MIME_DOCUMENTO_UTIL.includes(file.type)) {
    return 'Formato não permitido. Use PDF, Word, Excel, JPG ou PNG.';
  }
  return null;
}

export function criarCaminhoDocumento(
  utilizadorId: string,
  tipo: TipoDocumento,
  nomeOriginal: string,
): string {
  const extensao = extensaoFicheiro(nomeOriginal) || 'bin';
  return `${utilizadorId}/${tipo.toLowerCase()}-${Date.now()}-${crypto.randomUUID()}.${extensao}`;
}

export function criarCaminhoDocumentoUtil(nomeOriginal: string): string {
  const extensao = extensaoFicheiro(nomeOriginal) || 'bin';
  return `${Date.now()}-${crypto.randomUUID()}.${extensao}`;
}
