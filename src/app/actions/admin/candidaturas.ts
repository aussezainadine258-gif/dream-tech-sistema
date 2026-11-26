'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { notificarUtilizador } from '@/lib/notificacoes';
import { NOMES_DOCUMENTOS } from '@/lib/constants';
import {
  aprovarMatriculaSchema,
  validarDocumentoSchema,
} from '@/lib/validations';
import {
  errosDeZod,
  falha,
  sucesso,
  texto,
  type ActionState,
} from '@/lib/action-utils';

interface EstudanteRelacao {
  utilizador_id: string;
  numero_estudante: string | null;
}

function extrairEstudante(valor: unknown): EstudanteRelacao | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return (valor[0] as EstudanteRelacao) ?? null;
  return valor as EstudanteRelacao;
}

export async function validarDocumento(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const sessao = await requireAdmin();

  const validacao = validarDocumentoSchema.safeParse({
    documento_id: texto(formData, 'documento_id'),
    decisao: texto(formData, 'decisao'),
    observacao: texto(formData, 'observacao'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const { documento_id, decisao, observacao } = validacao.data;
  const admin = createAdminClient();

  const { data: documento } = await admin
    .from('documentos_estudante')
    .select('id, estudante_id, tipo, estado_validacao, estudantes (utilizador_id)')
    .eq('id', documento_id)
    .maybeSingle();

  if (!documento) {
    return falha('Documento não encontrado.');
  }

  const estudante = extrairEstudante(documento.estudantes);
  if (!estudante) {
    return falha('Estudante associado ao documento não encontrado.');
  }

  const { error } = await admin
    .from('documentos_estudante')
    .update({
      estado_validacao: decisao,
      observacao: decisao === 'rejeitado' ? observacao : null,
      validado_por: sessao.userId,
      validado_em: new Date().toISOString(),
    })
    .eq('id', documento_id);

  if (error) {
    return falha('Não foi possível actualizar o documento. Tente novamente.');
  }

  const nomeDocumento = NOMES_DOCUMENTOS[documento.tipo as string] ?? 'Documento';

  if (decisao === 'aprovado') {
    await notificarUtilizador(
      admin,
      estudante.utilizador_id,
      'Documentação aprovada',
      `O documento "${nomeDocumento}" foi aprovado.`,
      'sucesso',
    );
  } else {
    await notificarUtilizador(
      admin,
      estudante.utilizador_id,
      'Documento rejeitado',
      `O documento "${nomeDocumento}" foi rejeitado. Observação: ${observacao}`,
      'alerta',
    );
  }

  revalidatePath('/admin/candidaturas');
  revalidatePath(`/admin/candidaturas/${documento.estudante_id}`);
  revalidatePath('/portal');
  revalidatePath('/portal/documentos');
  revalidatePath('/portal/notificacoes');

  return sucesso(
    decisao === 'aprovado'
      ? 'Documento aprovado com sucesso.'
      : 'Documento rejeitado. O estudante foi notificado.',
  );
}

export async function aprovarMatricula(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const validacao = aprovarMatriculaSchema.safeParse({
    matricula_id: texto(formData, 'matricula_id'),
    turma_id: texto(formData, 'turma_id'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const { matricula_id, turma_id } = validacao.data;
  const admin = createAdminClient();

  const { data: matricula } = await admin
    .from('matriculas')
    .select(
      'id, estudante_id, curso_id, turma_id, estado, estudantes (id, utilizador_id, numero_estudante)',
    )
    .eq('id', matricula_id)
    .maybeSingle();

  if (!matricula) {
    return falha('Matrícula não encontrada.');
  }

  if (matricula.estado === 'ativa') {
    return falha('Esta matrícula já se encontra activa.');
  }

  const estudante = extrairEstudante(matricula.estudantes);
  if (!estudante) {
    return falha('Estudante não encontrado.');
  }

  const { data: documentos } = await admin
    .from('documentos_estudante')
    .select('tipo, estado_validacao')
    .eq('estudante_id', matricula.estudante_id);

  const tiposObrigatorios = ['BI', 'FOTO', 'CERTIFICADO'];
  const emFalta = tiposObrigatorios.filter(
    (tipo) =>
      !documentos?.some(
        (documento) =>
          documento.tipo === tipo && documento.estado_validacao === 'aprovado',
      ),
  );

  if (emFalta.length > 0) {
    return falha(
      `Ainda existem documentos pendentes ou rejeitados: ${emFalta
        .map((tipo) => NOMES_DOCUMENTOS[tipo])
        .join(', ')}.`,
    );
  }

  if (turma_id) {
    const { data: turma } = await admin
      .from('turmas')
      .select('id, curso_id')
      .eq('id', turma_id)
      .maybeSingle();

    if (!turma || turma.curso_id !== matricula.curso_id) {
      return falha('A turma seleccionada não pertence ao curso da candidatura.', {
        turma_id: ['Seleccione uma turma válida para este curso.'],
      });
    }
  }

  let numeroEstudante = estudante.numero_estudante;

  if (!numeroEstudante) {
    const { data: numero, error: erroNumero } = await admin.rpc(
      'gerar_numero_estudante',
    );

    if (erroNumero || !numero) {
      return falha('Não foi possível gerar o número de estudante. Tente novamente.');
    }

    numeroEstudante = numero as string;

    const { error: erroEstudante } = await admin
      .from('estudantes')
      .update({ numero_estudante: numeroEstudante })
      .eq('id', matricula.estudante_id);

    if (erroEstudante) {
      return falha('Não foi possível actualizar o número de estudante.');
    }
  }

  const { data: actualizada, error: erroMatricula } = await admin
    .from('matriculas')
    .update({
      estado: 'ativa',
      turma_id: turma_id ?? null,
      data_matricula: new Date().toISOString().slice(0, 10),
    })
    .eq('id', matricula.id)
    .select('id')
    .maybeSingle();

  if (erroMatricula || !actualizada) {
    return falha('Não foi possível activar a matrícula. Tente novamente.');
  }

  await notificarUtilizador(
    admin,
    estudante.utilizador_id,
    'Matrícula aprovada',
    `A sua matrícula foi aprovada. O seu número de estudante é ${numeroEstudante}. Já pode consultar os documentos úteis no portal.`,
    'sucesso',
  );

  revalidatePath('/admin');
  revalidatePath('/admin/candidaturas');
  revalidatePath(`/admin/candidaturas/${matricula.estudante_id}`);
  revalidatePath('/admin/estudantes');
  revalidatePath('/portal');
  revalidatePath('/portal/documentos');
  revalidatePath('/portal/notificacoes');

  return sucesso(
    `Matrícula aprovada com sucesso. Número de estudante: ${numeroEstudante}.`,
  );
}
