'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAluno, requireSessao, getEstudanteDoUtilizador } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { consumirRateLimit } from '@/lib/rate-limit';
import { verificarTurnstile } from '@/lib/turnstile';
import { notificarAdmins } from '@/lib/notificacoes';
import { removerFicheiro } from '@/lib/storage';
import { NOMES_DOCUMENTOS } from '@/lib/constants';
import {
  conversaSchema,
  contactoPublicoSchema,
  mensagemSchema,
} from '@/lib/validations';
import {
  criarCaminhoDocumento,
  validarConteudoDocumento,
  validarFicheiroDocumento,
} from '@/lib/uploads';
import {
  errosDeZod,
  falha,
  ficheiro,
  mensagemDeErro,
  sucesso,
  texto,
  type ActionState,
} from '@/lib/action-utils';
import type { TipoDocumento } from '@/types/db';

const TIPOS: TipoDocumento[] = ['BI', 'FOTO', 'CERTIFICADO'];

export async function reenviarDocumento(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) {
    return falha('Não foi encontrado um registo de estudante associado à conta.');
  }

  const tipo = texto(formData, 'tipo') as TipoDocumento;
  if (!TIPOS.includes(tipo)) {
    return falha('Tipo de documento inválido.');
  }

  const ficheiroDoc = ficheiro(formData, 'ficheiro');
  const erroFicheiro = validarFicheiroDocumento(ficheiroDoc, tipo);
  if (erroFicheiro || !ficheiroDoc) {
    return falha(erroFicheiro ?? 'Seleccione um ficheiro.', {
      ficheiro: [erroFicheiro ?? 'Seleccione um ficheiro.'],
    });
  }

  const erroConteudo = await validarConteudoDocumento(ficheiroDoc, tipo);
  if (erroConteudo) {
    return falha(erroConteudo, { ficheiro: [erroConteudo] });
  }

  const admin = createAdminClient();

  const { data: documento } = await admin
    .from('documentos_estudante')
    .select('id, url_ficheiro, estado_validacao')
    .eq('estudante_id', estudante.id)
    .eq('tipo', tipo)
    .maybeSingle();

  if (!documento) {
    return falha('Documento não encontrado. Contacte a secretaria.');
  }

  if (documento.estado_validacao === 'aprovado') {
    return falha(
      'Este documento já foi aprovado. Contacte a secretaria se precisar de o substituir.',
    );
  }

  const caminho = criarCaminhoDocumento(sessao.userId, tipo, ficheiroDoc.name);

  const { error: erroUpload } = await admin.storage
    .from('documentos')
    .upload(caminho, ficheiroDoc, {
      contentType: ficheiroDoc.type || undefined,
      upsert: false,
    });

  if (erroUpload) {
    return falha('Não foi possível enviar o ficheiro. Tente novamente.');
  }

  const { error: erroUpdate } = await admin
    .from('documentos_estudante')
    .update({
      url_ficheiro: caminho,
      nome_ficheiro: ficheiroDoc.name,
      tamanho_bytes: ficheiroDoc.size,
      mime_type: ficheiroDoc.type || null,
      estado_validacao: 'pendente',
      observacao: null,
      validado_por: null,
      validado_em: null,
    })
    .eq('id', documento.id);

  if (erroUpdate) {
    await removerFicheiro('documentos', caminho);
    return falha('Não foi possível actualizar o documento. Tente novamente.');
  }

  await removerFicheiro('documentos', documento.url_ficheiro);

  await notificarAdmins(
    admin,
    'Documento reenviado',
    `${sessao.utilizador.nome} reenviou o documento "${NOMES_DOCUMENTOS[tipo]}". Aguarda validação.`,
    'alerta',
  );

  revalidatePath('/portal');
  revalidatePath('/portal/documentos');
  revalidatePath('/admin');
  revalidatePath('/admin/candidaturas');
  revalidatePath(`/admin/candidaturas/${estudante.id}`);

  return sucesso('Documento reenviado. A secretaria vai analisá-lo em breve.');
}

export async function criarConversa(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) {
    return falha('Não foi encontrado um registo de estudante associado à conta.');
  }

  const validacao = conversaSchema.safeParse({
    assunto: texto(formData, 'assunto'),
    conteudo: texto(formData, 'conteudo'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const supabase = await createClient();

  const { data: conversa, error: erroConversa } = await supabase
    .from('conversas')
    .insert({
      estudante_id: estudante.id,
      assunto: validacao.data.assunto,
      estado: 'aberta',
    })
    .select('id')
    .single();

  if (erroConversa || !conversa) {
    return falha('Não foi possível abrir a conversa. Tente novamente.');
  }

  const { error: erroMensagem } = await supabase.from('mensagens').insert({
    conversa_id: conversa.id,
    autor_id: sessao.userId,
    conteudo: validacao.data.conteudo,
  });

  if (erroMensagem) {
    return falha('Não foi possível enviar a mensagem. Tente novamente.');
  }

  await notificarAdmins(
    createAdminClient(),
    'Nova mensagem de estudante',
    `${sessao.utilizador.nome}: ${validacao.data.assunto}`,
    'info',
  );

  revalidatePath('/portal/mensagens');
  revalidatePath('/admin/mensagens');
  redirect(`/portal/mensagens/${conversa.id}`);
}

export async function responderConversa(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);
  const conversaId = texto(formData, 'conversa_id');

  if (!estudante) {
    return falha('Registo de estudante não encontrado.');
  }

  const validacao = mensagemSchema.safeParse({
    conteudo: texto(formData, 'conteudo'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const supabase = await createClient();

  const { data: conversa } = await supabase
    .from('conversas')
    .select('id, assunto, estado')
    .eq('id', conversaId)
    .eq('estudante_id', estudante.id)
    .maybeSingle();

  if (!conversa) {
    return falha('Conversa não encontrada.');
  }

  const { error } = await supabase.from('mensagens').insert({
    conversa_id: conversa.id,
    autor_id: sessao.userId,
    conteudo: validacao.data.conteudo,
  });

  if (error) {
    return falha('Não foi possível enviar a mensagem. Tente novamente.');
  }

  await notificarAdmins(
    createAdminClient(),
    'Nova mensagem de estudante',
    `${sessao.utilizador.nome} respondeu na conversa "${conversa.assunto}".`,
    'info',
  );

  revalidatePath(`/portal/mensagens/${conversa.id}`);
  revalidatePath('/portal/mensagens');
  revalidatePath('/admin/mensagens');
  revalidatePath(`/admin/mensagens/${conversa.id}`);

  return sucesso('Mensagem enviada.');
}

export async function marcarNotificacaoLida(formData: FormData): Promise<void> {
  const sessao = await requireSessao();
  const id = texto(formData, 'notificacao_id');
  if (!id) return;

  const supabase = await createClient();
  await supabase
    .from('notificacoes')
    .update({ lida: true })
    .eq('id', id)
    .eq('utilizador_id', sessao.userId);

  revalidatePath('/portal/notificacoes');
  revalidatePath('/portal');
}

export async function marcarTodasNotificacoesLidas(): Promise<void> {
  const sessao = await requireSessao();
  const supabase = await createClient();
  await supabase
    .from('notificacoes')
    .update({ lida: true })
    .eq('utilizador_id', sessao.userId)
    .eq('lida', false);

  revalidatePath('/portal/notificacoes');
  revalidatePath('/portal');
}

export async function enviarContacto(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const limite = await consumirRateLimit({
    acao: 'contacto',
    limite: 5,
    janelaSegundos: 10 * 60,
  });

  if (!limite.permitido) {
    return falha(
      'Recebemos demasiados pedidos deste endereço. Aguarde alguns minutos e tente novamente.',
    );
  }

  const captcha = await verificarTurnstile(
    texto(formData, 'cf-turnstile-response'),
    limite.ip,
  );

  if (!captcha.ok) {
    return falha(
      'A verificação de segurança falhou. Recarregue a página e tente novamente.',
    );
  }

  const validacao = contactoPublicoSchema.safeParse({
    nome: texto(formData, 'nome'),
    email: texto(formData, 'email'),
    telefone: texto(formData, 'telefone'),
    assunto: texto(formData, 'assunto'),
    mensagem: texto(formData, 'mensagem'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const admin = createAdminClient();

  const { error } = await admin.from('pedidos_contacto').insert({
    nome: validacao.data.nome,
    email: validacao.data.email,
    telefone: validacao.data.telefone || null,
    assunto: validacao.data.assunto,
    mensagem: validacao.data.mensagem,
    estado: 'novo',
  });

  if (error) {
    return falha(
      'Não foi possível enviar o pedido. Tente novamente ou contacte-nos por telefone.',
    );
  }

  await notificarAdmins(
    admin,
    'Novo pedido de contacto',
    `${validacao.data.nome}: ${validacao.data.assunto}`,
    'info',
  );

  revalidatePath('/admin/contactos');

  return sucesso(
    'Pedido enviado com sucesso. A secretaria responderá para o e-mail indicado.',
  );
}
