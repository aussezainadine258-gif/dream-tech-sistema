'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { notificarUtilizador } from '@/lib/notificacoes';
import { mensagemSchema } from '@/lib/validations';
import {
  errosDeZod,
  falha,
  sucesso,
  texto,
  type ActionState,
} from '@/lib/action-utils';

interface ConversaRelacao {
  id: string;
  assunto: string;
  estudantes:
    | { utilizador_id: string; utilizadores?: { nome: string } | null }
    | Array<{ utilizador_id: string; utilizadores?: { nome: string } | null }>
    | null;
}

function extrairEstudante(valor: ConversaRelacao['estudantes']) {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0] ?? null;
  return valor;
}

export async function responderComoAdmin(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessao = await requireAdmin();

  const conversaId = texto(formData, 'conversa_id');
  const validacao = mensagemSchema.safeParse({
    conteudo: texto(formData, 'conteudo'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const admin = createAdminClient();

  const { data: conversa } = await admin
    .from('conversas')
    .select('id, assunto, estudantes (utilizador_id)')
    .eq('id', conversaId)
    .maybeSingle();

  if (!conversa) {
    return falha('Conversa não encontrada.');
  }

  const { error } = await admin.from('mensagens').insert({
    conversa_id: conversa.id,
    autor_id: sessao.userId,
    conteudo: validacao.data.conteudo,
  });

  if (error) {
    return falha('Não foi possível enviar a resposta.');
  }

  await admin
    .from('conversas')
    .update({ estado: 'em_andamento' })
    .eq('id', conversa.id)
    .eq('estado', 'aberta');

  const estudante = extrairEstudante(conversa.estudantes);
  if (estudante) {
    await notificarUtilizador(
      admin,
      estudante.utilizador_id,
      'Nova resposta da secretaria',
      `Recebeu uma resposta na conversa "${conversa.assunto}".`,
      'info',
    );
  }

  revalidatePath(`/admin/mensagens/${conversa.id}`);
  revalidatePath('/admin/mensagens');
  revalidatePath('/portal/mensagens');
  revalidatePath(`/portal/mensagens/${conversa.id}`);
  revalidatePath('/portal/notificacoes');

  return sucesso('Resposta enviada.');
}

export async function fecharConversa(formData: FormData): Promise<void> {
  await requireAdmin();
  const conversaId = texto(formData, 'conversa_id');
  if (!conversaId) return;

  const admin = createAdminClient();
  await admin
    .from('conversas')
    .update({ estado: 'fechada' })
    .eq('id', conversaId);

  revalidatePath(`/admin/mensagens/${conversaId}`);
  revalidatePath('/admin/mensagens');
  revalidatePath('/portal/mensagens');
  revalidatePath(`/portal/mensagens/${conversaId}`);
}

export async function reabrirConversa(formData: FormData): Promise<void> {
  await requireAdmin();
  const conversaId = texto(formData, 'conversa_id');
  if (!conversaId) return;

  const admin = createAdminClient();
  await admin
    .from('conversas')
    .update({ estado: 'em_andamento' })
    .eq('id', conversaId);

  revalidatePath(`/admin/mensagens/${conversaId}`);
  revalidatePath('/admin/mensagens');
  revalidatePath('/portal/mensagens');
  revalidatePath(`/portal/mensagens/${conversaId}`);
}
