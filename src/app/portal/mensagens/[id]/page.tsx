import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, LockKeyhole, MessagesSquare } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ResponderConversaForm } from '@/components/forms/responder-conversa-form';
import { createClient } from '@/lib/supabase/server';
import { getEstudanteDoUtilizador, requireAluno } from '@/lib/auth';
import { formatarDataHora, iniciais } from '@/lib/format';
import type { Conversa, Mensagem } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Conversa',
};

type ConversaDetalhe = Conversa & {
  mensagens: Mensagem[] | null;
};

export default async function ConversaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) redirect('/acesso-restrito');

  const supabase = await createClient();
  const { data } = await supabase
    .from('conversas')
    .select('*, mensagens (*)')
    .eq('id', id)
    .eq('estudante_id', estudante.id)
    .maybeSingle();

  if (!data) notFound();

  const conversa = data as unknown as ConversaDetalhe;
  const mensagens = (conversa.mensagens ?? []).sort((a, b) =>
    a.criado_em.localeCompare(b.criado_em),
  );

  return (
    <div className="space-y-6">
      <Link
        href="/portal/mensagens"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar às mensagens
      </Link>

      <PageHeader
        titulo={conversa.assunto}
        descricao={`Conversa aberta em ${formatarDataHora(conversa.criado_em)}`}
        acoes={<EstadoBadge estado={conversa.estado} />}
      />

      <Card>
        <CardContent className="space-y-5">
          {mensagens.length === 0 ? (
            <p className="text-sm text-slate-500">Sem mensagens nesta conversa.</p>
          ) : (
            <ul className="space-y-4">
              {mensagens.map((mensagem) => {
                const propria = mensagem.autor_id === sessao.userId;
                const nomeAutor = propria ? 'Eu' : 'Secretaria';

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
                      {propria ? iniciais(sessao.utilizador.nome) : iniciais(nomeAutor)}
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
                Esta conversa foi encerrada pela secretaria. Se precisar de falar
                novamente, abra uma nova conversa.
              </Alert>
            ) : (
              <ResponderConversaForm conversaId={conversa.id} />
            )}
          </div>
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-slate-400">
        <LockKeyhole className="h-3.5 w-3.5" />
        As mensagens são visíveis apenas para si e para a secretaria.
      </p>
    </div>
  );
}
