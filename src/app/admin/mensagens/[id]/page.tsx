import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, LockKeyhole, RotateCcw } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ResponderAdminForm } from '@/components/forms/responder-admin-form';
import {
  fecharConversa,
  reabrirConversa,
} from '@/app/actions/admin/mensagens';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarDataHora, iniciais } from '@/lib/format';
import type {
  Conversa,
  Estudante,
  Mensagem,
  Perfil,
  Utilizador,
} from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Conversa',
};

type MensagemDetalhe = Mensagem & {
  autor: { nome: string; perfil: Perfil } | null;
};

type ConversaDetalhe = Conversa & {
  estudantes:
    | (Estudante & { utilizadores: Utilizador | Utilizador[] })
    | (Estudante & { utilizadores: Utilizador | Utilizador[] })[]
    | null;
  mensagens: MensagemDetalhe[] | null;
};

function unico<T>(valor: T | T[] | null | undefined): T | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0] ?? null;
  return valor;
}

export default async function AdminConversaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const sessao = await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('conversas')
    .select(
      '*, estudantes (*, utilizadores!inner (*)), mensagens (*, autor:utilizadores!mensagens_autor_id_fkey (nome, perfil))',
    )
    .eq('id', id)
    .maybeSingle();

  if (!data) notFound();

  const conversa = data as unknown as ConversaDetalhe;
  const estudante = unico(conversa.estudantes);
  const utilizador = unico(estudante?.utilizadores);
  const mensagens = (conversa.mensagens ?? []).sort((a, b) =>
    a.criado_em.localeCompare(b.criado_em),
  );

  return (
    <div className="space-y-6">
      <Link
        href="/admin/mensagens"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar às mensagens
      </Link>

      <PageHeader
        titulo={conversa.assunto}
        descricao={`Conversa com ${utilizador?.nome ?? 'estudante'} · aberta em ${formatarDataHora(
          conversa.criado_em,
        )}`}
        acoes={
          <>
            <EstadoBadge estado={conversa.estado} />
            {conversa.estado === 'fechada' ? (
              <form action={reabrirConversa}>
                <input type="hidden" name="conversa_id" value={conversa.id} />
                <button
                  type="submit"
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reabrir
                </button>
              </form>
            ) : (
              <form action={fecharConversa}>
                <input type="hidden" name="conversa_id" value={conversa.id} />
                <button
                  type="submit"
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Encerrar conversa
                </button>
              </form>
            )}
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="space-y-5">
              {mensagens.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Sem mensagens nesta conversa.
                </p>
              ) : (
                <ul className="space-y-4">
                  {mensagens.map((mensagem) => {
                    const propria = mensagem.autor_id === sessao.userId;
                    const nomeAutor = propria
                      ? 'Eu (secretaria)'
                      : mensagem.autor?.perfil === 'admin'
                        ? 'Secretaria'
                        : (mensagem.autor?.nome ?? 'Estudante');

                    return (
                      <li
                        key={mensagem.id}
                        className={`flex gap-3 ${propria ? 'flex-row-reverse' : ''}`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                            propria
                              ? 'bg-azul-principal text-white'
                              : 'bg-azul-claro text-azul-escuro'
                          }`}
                        >
                          {iniciais(nomeAutor)}
                        </span>
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                            propria
                              ? 'rounded-tr-sm bg-azul-principal text-white'
                              : 'rounded-tl-sm border border-slate-200 bg-slate-50 text-slate-800'
                          }`}
                        >
                          <p
                            className={`text-[11px] font-semibold ${
                              propria ? 'text-blue-100' : 'text-slate-500'
                            }`}
                          >
                            {nomeAutor}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
                            {mensagem.conteudo}
                          </p>
                          <p
                            className={`mt-2 text-[10px] ${
                              propria ? 'text-blue-200' : 'text-slate-400'
                            }`}
                          >
                            {formatarDataHora(mensagem.criado_em)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="border-t border-slate-100 pt-4">
                {conversa.estado === 'fechada' ? (
                  <Alert tone="info" titulo="Conversa encerrada">
                    Reabra a conversa para voltar a responder ao estudante.
                  </Alert>
                ) : (
                  <ResponderAdminForm conversaId={conversa.id} />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Estudante</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-3 pb-1">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-azul-claro text-xs font-bold text-azul-escuro">
                  {iniciais(utilizador?.nome)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {utilizador?.nome ?? '—'}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {utilizador?.email ?? '—'}
                  </p>
                </div>
              </div>
              <p>
                <span className="text-slate-500">Nº de estudante: </span>
                {estudante?.numero_estudante ?? 'Ainda não atribuído'}
              </p>
              <p>
                <span className="text-slate-500">Telefone: </span>
                {estudante?.telefone ?? '—'}
              </p>
              {estudante ? (
                <Link
                  href={`/admin/candidaturas/${estudante.id}`}
                  className={buttonClasses({
                    variant: 'secondary',
                    size: 'sm',
                    className: 'mt-2 w-full',
                  })}
                >
                  Ver ficha do estudante
                </Link>
              ) : null}
            </CardContent>
          </Card>

          <div className="rounded-2xl border border-blue-100 bg-azul-claro/50 p-4 text-xs leading-relaxed text-slate-600">
            <p className="flex items-center gap-2 font-semibold text-azul-escuro">
              <LockKeyhole className="h-4 w-4" />
              Histórico interno
            </p>
            <p className="mt-2">
              Todas as mensagens ficam registadas com autor e data. O estudante
              recebe uma notificação quando responde.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
