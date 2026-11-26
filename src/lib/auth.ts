import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { supabaseConfigurado } from '@/lib/env';
import type { Estudante, Perfil, Utilizador } from '@/types/db';

export interface Sessao {
  userId: string;
  email: string | null;
  utilizador: Utilizador;
}

/**
 * Lê o utilizador autenticado e o respectivo perfil.
 * O cache do React evita repetir a consulta no mesmo pedido.
 */
export const getSessao = cache(async (): Promise<Sessao | null> => {
  // Sem configuração do Supabase não há sessão possível. Evita erro 500 e
  // deixa o middleware/rota encaminhar para o login.
  if (!supabaseConfigurado()) return null;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from('utilizadores')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!data || data.ativo !== true) return null;

  return {
    userId: user.id,
    email: user.email ?? null,
    utilizador: data as Utilizador,
  };
});

export async function requireSessao(): Promise<Sessao> {
  const sessao = await getSessao();
  if (!sessao) redirect('/login');
  return sessao;
}

export async function requirePerfil(perfis: Perfil[]): Promise<Sessao> {
  const sessao = await requireSessao();
  if (!perfis.includes(sessao.utilizador.perfil)) {
    redirect('/acesso-restrito');
  }
  return sessao;
}

export async function requireAdmin(): Promise<Sessao> {
  return requirePerfil(['admin']);
}

export async function requireAluno(): Promise<Sessao> {
  return requirePerfil(['aluno']);
}

export const getEstudanteDoUtilizador = cache(
  async (utilizadorId: string): Promise<Estudante | null> => {
    const supabase = await createClient();
    const { data } = await supabase
      .from('estudantes')
      .select('*')
      .eq('utilizador_id', utilizadorId)
      .maybeSingle();
    return (data as Estudante | null) ?? null;
  },
);

export async function contarNotificacoesNaoLidas(
  utilizadorId: string,
): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from('notificacoes')
    .select('id', { count: 'exact', head: true })
    .eq('utilizador_id', utilizadorId)
    .eq('lida', false);
  return count ?? 0;
}
