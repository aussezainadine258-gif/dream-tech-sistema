'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { cursoSchema, disciplinaSchema } from '@/lib/validations';
import {
  errosDeZod,
  falha,
  marcado,
  sucesso,
  texto,
  type ActionState,
} from '@/lib/action-utils';

function revalidarCursos(cursoId?: string) {
  revalidatePath('/admin');
  revalidatePath('/admin/cursos');
  revalidatePath('/candidatura');
  revalidatePath('/');
  if (cursoId) revalidatePath(`/admin/cursos/${cursoId}`);
}

export async function criarCurso(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const validacao = cursoSchema.safeParse({
    nome: texto(formData, 'nome'),
    descricao: texto(formData, 'descricao'),
    carga_horaria: texto(formData, 'carga_horaria'),
    nota_minima_aprovacao: texto(formData, 'nota_minima_aprovacao'),
    frequencia_minima: texto(formData, 'frequencia_minima'),
    prerequisitos_texto: texto(formData, 'prerequisitos_texto'),
    ativo: marcado(formData, 'ativo'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('cursos')
    .insert({
      nome: validacao.data.nome,
      descricao: validacao.data.descricao || null,
      carga_horaria: validacao.data.carga_horaria,
      nota_minima_aprovacao: validacao.data.nota_minima_aprovacao,
      frequencia_minima: validacao.data.frequencia_minima,
      prerequisitos_texto: validacao.data.prerequisitos_texto || null,
      ativo: validacao.data.ativo,
    })
    .select('id')
    .single();

  if (error) {
    if (error.code === '23505') {
      return falha('Já existe um curso com este nome.', {
        nome: ['Já existe um curso com este nome.'],
      });
    }
    return falha(
      process.env.NODE_ENV === 'development'
        ? `Não foi possível criar o curso: ${error.message}`
        : 'Não foi possível criar o curso. Tente novamente.',
    );
  }

  revalidarCursos(data.id);
  redirect(`/admin/cursos/${data.id}`);
}

export async function actualizarCurso(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const cursoId = texto(formData, 'curso_id');
  if (!cursoId) return falha('Curso inválido.');

  const validacao = cursoSchema.safeParse({
    nome: texto(formData, 'nome'),
    descricao: texto(formData, 'descricao'),
    carga_horaria: texto(formData, 'carga_horaria'),
    nota_minima_aprovacao: texto(formData, 'nota_minima_aprovacao'),
    frequencia_minima: texto(formData, 'frequencia_minima'),
    prerequisitos_texto: texto(formData, 'prerequisitos_texto'),
    ativo: marcado(formData, 'ativo'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from('cursos')
    .update({
      nome: validacao.data.nome,
      descricao: validacao.data.descricao || null,
      carga_horaria: validacao.data.carga_horaria,
      nota_minima_aprovacao: validacao.data.nota_minima_aprovacao,
      frequencia_minima: validacao.data.frequencia_minima,
      prerequisitos_texto: validacao.data.prerequisitos_texto || null,
      ativo: validacao.data.ativo,
    })
    .eq('id', cursoId);

  if (error) {
    if (error.code === '23505') {
      return falha('Já existe um curso com este nome.', {
        nome: ['Já existe um curso com este nome.'],
      });
    }
    return falha('Não foi possível actualizar o curso.');
  }

  revalidarCursos(cursoId);
  return sucesso('Curso actualizado com sucesso.');
}

export async function criarDisciplina(
  _estadoAnterior: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const cursoId = texto(formData, 'curso_id');
  if (!cursoId) return falha('Curso inválido.');

  const validacao = disciplinaSchema.safeParse({
    nome: texto(formData, 'nome'),
    carga_horaria: texto(formData, 'carga_horaria'),
    ordem: texto(formData, 'ordem'),
  });

  if (!validacao.success) {
    return errosDeZod(validacao.error);
  }

  const admin = createAdminClient();
  const { error } = await admin.from('disciplinas').insert({
    curso_id: cursoId,
    nome: validacao.data.nome,
    carga_horaria: validacao.data.carga_horaria,
    ordem: validacao.data.ordem,
  });

  if (error) {
    if (error.code === '23505') {
      return falha('Já existe um módulo nesta posição. Escolha outra ordem.', {
        ordem: ['Já existe um módulo nesta posição.'],
      });
    }
    return falha('Não foi possível adicionar o módulo.');
  }

  revalidarCursos(cursoId);
  return sucesso('Módulo adicionado com sucesso.');
}

export async function eliminarDisciplina(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = texto(formData, 'disciplina_id');
  const cursoId = texto(formData, 'curso_id');
  if (!id) return;

  const admin = createAdminClient();
  await admin.from('disciplinas').delete().eq('id', id);

  revalidarCursos(cursoId);
}
