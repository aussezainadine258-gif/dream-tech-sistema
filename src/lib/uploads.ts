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

/* ------------------------------------------------------------------ */
/* Validação do conteúdo real (magic bytes)                            */
/* ------------------------------------------------------------------ */

export type CategoriaFicheiro = 'pdf' | 'jpeg' | 'png' | 'zip' | 'ole';

const CATEGORIAS_DOCUMENTOS: Record<TipoDocumento, CategoriaFicheiro[]> = {
  BI: ['pdf', 'jpeg', 'png'],
  FOTO: ['jpeg', 'png'],
  CERTIFICADO: ['pdf', 'jpeg', 'png'],
};

// PDF, JPG/PNG, OOXML (docx/xlsx, que são ZIP) e OLE (doc/xls antigos).
const CATEGORIAS_DOCUMENTO_UTIL: CategoriaFicheiro[] = [
  'pdf',
  'jpeg',
  'png',
  'zip',
  'ole',
];

function comecaCom(bytes: Uint8Array, assinatura: number[]): boolean {
  if (bytes.length < assinatura.length) return false;
  return assinatura.every((valor, indice) => bytes[indice] === valor);
}

/**
 * Lê os primeiros bytes do ficheiro e identifica o formato real.
 * Não substitui a validação de extensão/MIME: complementa-a, porque
 * `file.type` é fornecido pelo cliente e pode ser falsificado.
 */
export async function detectarCategoriaFicheiro(
  file: File,
): Promise<CategoriaFicheiro | null> {
  try {
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());

    if (comecaCom(bytes, [0x25, 0x50, 0x44, 0x46])) return 'pdf'; // %PDF
    if (comecaCom(bytes, [0xff, 0xd8, 0xff])) return 'jpeg';
    if (
      comecaCom(bytes, [
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      ])
    ) {
      return 'png';
    }
    if (comecaCom(bytes, [0x50, 0x4b, 0x03, 0x04])) return 'zip'; // docx/xlsx
    if (
      comecaCom(bytes, [
        0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
      ])
    ) {
      return 'ole'; // doc/xls antigos
    }

    return null;
  } catch {
    return null;
  }
}

export async function validarConteudoDocumento(
  file: File | null,
  tipo: TipoDocumento,
): Promise<string | null> {
  if (!file) return 'Este documento é obrigatório.';

  const categoria = await detectarCategoriaFicheiro(file);
  if (!categoria || !CATEGORIAS_DOCUMENTOS[tipo].includes(categoria)) {
    return 'O conteúdo do ficheiro não corresponde a um formato permitido.';
  }

  return null;
}

export async function validarConteudoDocumentoUtil(
  file: File | null,
): Promise<string | null> {
  if (!file) return 'Seleccione um ficheiro.';

  const categoria = await detectarCategoriaFicheiro(file);
  if (!categoria || !CATEGORIAS_DOCUMENTO_UTIL.includes(categoria)) {
    return 'O conteúdo do ficheiro não corresponde a um formato permitido.';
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
