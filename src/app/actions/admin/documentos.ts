'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { removerFicheiro } from '@/lib/storage';
import { documentoUtilSchema } from '@/lib/validations';
import {
  criarCaminhoDocumentoUtil,
  validarConteudoDocumentoUtil,
  validarDocumentoUtil,
} from '@/lib/uploads';
import {
  errosDeZod,
  falha,
  ficheiro,
  marcado,
  sucesso,
  texto,
  type ActionState,
} from '@/lib/action-utils';

export async function carregarDocumentoUtil(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessao = await requireAdmin();

  const validacao = documentoUtilSchema.safeParse({
    titulo: texto(formData, 'titulo'),
    descricao: texto(formData, 'descricao'),
    categoria: texto(formData, 'categoria'),
    curso_id: texto(formData, 'curso_id'),
    publico: marcado(formData, 'publico'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const arquivo = ficheiro(formData, 'ficheiro');
  const erroFicheiro = validarDocumentoUtil(arquivo);

  if (erroFicheiro || !arquivo) {
    return falha(erroFicheiro ?? 'Seleccione um ficheiro.', {
      ficheiro: [erroFicheiro ?? 'Seleccione um ficheiro.'],
    });
  }

  const erroConteudo = await validarConteudoDocumentoUtil(arquivo);
  if (erroConteudo) {
    return falha(erroConteudo, { ficheiro: [erroConteudo] });
  }

  const admin = createAdminClient();
  const caminho = criarCaminhoDocumentoUtil(arquivo.name);

  const { error: erroUpload } = await admin.storage
    .from('documentos-uteis')
    .upload(caminho, arquivo, {
      contentType: arquivo.type || undefined,
      upsert: false,
    });

  if (erroUpload) {
    return falha('Não foi possível enviar o ficheiro. Tente novamente.');
  }

  const { error } = await admin.from('documentos_uteis').insert({
    titulo: validacao.data.titulo,
    descricao: validacao.data.descricao || null,
    categoria: validacao.data.categoria || 'Outro',
    url_ficheiro: caminho,
    nome_ficheiro: arquivo.name,
    curso_id: validacao.data.curso_id ?? null,
    publico: validacao.data.publico,
    criado_por: sessao.userId,
  });

  if (error) {
    await removerFicheiro('documentos-uteis', caminho);
    return falha('Não foi possível registar o documento.');
  }

  revalidatePath('/admin/documentos');
  revalidatePath('/portal/documentos');

  return sucesso('Documento publicado com sucesso.');
}

export async function eliminarDocumentoUtil(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = texto(formData, 'documento_id');
  if (!id) return;

  const admin = createAdminClient();
  const { data } = await admin
    .from('documentos_uteis')
    .select('url_ficheiro')
    .eq('id', id)
    .maybeSingle();

  if (!data) return;

  await admin.from('documentos_uteis').delete().eq('id', id);
  await removerFicheiro('documentos-uteis', data.url_ficheiro as string);

  revalidatePath('/admin/documentos');
  revalidatePath('/portal/documentos');
}
