'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { aulaSchema, turmaSchema } from '@/lib/validations';
import { juntarDataHora } from '@/lib/format';
import {
  errosDeZod,
  falha,
  sucesso,
  texto,
  type ActionState,
} from '@/lib/action-utils';

function revalidarTurmas(turmaId?: string) {
  revalidatePath('/admin');
  revalidatePath('/admin/turmas');
  revalidatePath('/admin/candidaturas');
  revalidatePath('/portal');
  if (turmaId) revalidatePath(`/admin/turmas/${turmaId}`);
}

export async function criarTurma(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const validacao = turmaSchema.safeParse({
    curso_id: texto(formData, 'curso_id'),
    codigo: texto(formData, 'codigo'),
    nome: texto(formData, 'nome'),
    data_inicio: texto(formData, 'data_inicio'),
    data_fim: texto(formData, 'data_fim'),
    horario: texto(formData, 'horario'),
    vagas: texto(formData, 'vagas'),
    formador_id: texto(formData, 'formador_id'),
    estado: texto(formData, 'estado'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const dados = validacao.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from('turmas')
    .insert({
      curso_id: dados.curso_id,
      codigo: dados.codigo,
      nome: dados.nome || null,
      data_inicio: dados.data_inicio,
      data_fim: dados.data_fim || null,
      horario: dados.horario || null,
      vagas: dados.vagas ?? null,
      formador_id: dados.formador_id ?? null,
      estado: dados.estado,
    })
    .select('id')
    .single();

  if (error) {
    if (error.code === '23505') {
      return falha('Já existe uma turma com este código.', {
        codigo: ['Já existe uma turma com este código.'],
      });
    }
    return falha('Não foi possível criar a turma. Verifique os dados.');
  }

  revalidarTurmas(data.id);
  redirect(`/admin/turmas/${data.id}`);
}

export async function actualizarTurma(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const turmaId = texto(formData, 'turma_id');
  if (!turmaId) return falha('Turma inválida.');

  const validacao = turmaSchema.safeParse({
    curso_id: texto(formData, 'curso_id'),
    codigo: texto(formData, 'codigo'),
    nome: texto(formData, 'nome'),
    data_inicio: texto(formData, 'data_inicio'),
    data_fim: texto(formData, 'data_fim'),
    horario: texto(formData, 'horario'),
    vagas: texto(formData, 'vagas'),
    formador_id: texto(formData, 'formador_id'),
    estado: texto(formData, 'estado'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const dados = validacao.data;
  const admin = createAdminClient();

  const { data: turmaActual } = await admin
    .from('turmas')
    .select('id, curso_id')
    .eq('id', turmaId)
    .maybeSingle();

  if (!turmaActual) {
    return falha('Turma não encontrada.');
  }

  if (turmaActual.curso_id !== dados.curso_id) {
    const { count: inscritos } = await admin
      .from('matriculas')
      .select('id', { count: 'exact', head: true })
      .eq('turma_id', turmaId);

    if ((inscritos ?? 0) > 0) {
      return falha(
        'Não é possível alterar o curso de uma turma que já tem estudantes inscritos.',
        {
          curso_id: [
            'Remova ou transfira os estudantes antes de alterar o curso.',
          ],
        },
      );
    }
  }

  const { error } = await admin
    .from('turmas')
    .update({
      curso_id: dados.curso_id,
      codigo: dados.codigo,
      nome: dados.nome || null,
      data_inicio: dados.data_inicio,
      data_fim: dados.data_fim || null,
      horario: dados.horario || null,
      vagas: dados.vagas ?? null,
      formador_id: dados.formador_id ?? null,
      estado: dados.estado,
    })
    .eq('id', turmaId);

  if (error) {
    if (error.code === '23505') {
      return falha('Já existe uma turma com este código.', {
        codigo: ['Já existe uma turma com este código.'],
      });
    }
    return falha('Não foi possível actualizar a turma.');
  }

  revalidarTurmas(turmaId);
  return sucesso('Turma actualizada com sucesso.');
}

export async function criarAula(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const validacao = aulaSchema.safeParse({
    turma_id: texto(formData, 'turma_id'),
    disciplina_id: texto(formData, 'disciplina_id'),
    data: texto(formData, 'data'),
    hora: texto(formData, 'hora'),
    duracao_minutos: texto(formData, 'duracao_minutos'),
    tema: texto(formData, 'tema'),
    local: texto(formData, 'local'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const dados = validacao.data;
  const admin = createAdminClient();

  const { error } = await admin.from('aulas').insert({
    turma_id: dados.turma_id,
    disciplina_id: dados.disciplina_id ?? null,
    data_hora: juntarDataHora(dados.data, dados.hora),
    duracao_minutos: dados.duracao_minutos,
    tema: dados.tema || null,
    local: dados.local || null,
  });

  if (error) {
    return falha('Não foi possível agendar a aula.');
  }

  revalidarTurmas(dados.turma_id);
  return sucesso('Aula agendada com sucesso.');
}

export async function eliminarAula(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = texto(formData, 'aula_id');
  const turmaId = texto(formData, 'turma_id');
  if (!id) return;

  const admin = createAdminClient();
  await admin.from('aulas').delete().eq('id', id);

  revalidarTurmas(turmaId);
}
