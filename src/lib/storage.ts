import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';

type Bucket = 'documentos' | 'documentos-uteis';

/**
 * Gera um URL assinado temporário para um ficheiro privado.
 * O acesso é sempre validado antes de chamar esta função.
 */
export async function urlAssinada(
  bucket: Bucket,
  caminho?: string | null,
): Promise<string | null> {
  if (!caminho) return null;
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.storage
      .from(bucket)
      .createSignedUrl(caminho, 60 * 60);
    if (error || !data) return null;
    return data.signedUrl;
  } catch {
    return null;
  }
}

export async function urlsAssinadas(
  bucket: Bucket,
  caminhos: string[],
): Promise<Record<string, string>> {
  const unicos = Array.from(new Set(caminhos.filter(Boolean)));
  if (unicos.length === 0) return {};
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.storage
      .from(bucket)
      .createSignedUrls(unicos, 60 * 60);
    if (error || !data) return {};
    const mapa: Record<string, string> = {};
    for (const item of data) {
      if (item.path && item.signedUrl) {
        mapa[item.path] = item.signedUrl;
      }
    }
    return mapa;
  } catch {
    return {};
  }
}

export async function removerFicheiro(
  bucket: Bucket,
  caminho: string,
): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin.storage.from(bucket).remove([caminho]);
  } catch {
    // A remoção é best-effort; o registo na base de dados é a fonte de verdade.
  }
}
