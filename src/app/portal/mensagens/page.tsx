import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChevronRight, MessagesSquare } from 'lucide-react';
import { EstadoBadge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { NovaConversaForm } from '@/components/forms/nova-conversa-form';
import { createClient } from '@/lib/supabase/server';
import { getEstudanteDoUtilizador, requireAluno } from '@/lib/auth';
import { formatarDataHora } from '@/lib/format';
import type { Conversa } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mensagens',
};

export default async function MensagensPage() {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) redirect('/acesso-restrito');

  const supabase = await createClient();
  const { data } = await supabase
    .from('conversas')
    .select('*')
    .eq('estudante_id', estudante.id)
    .order('ultima_mensagem_em', { ascending: false });

  const conversas = (data as Conversa[]) ?? [];
  const abertas = conversas.filter(
    (conversa) => conversa.estado !== 'fechada',
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Mensagens"
        descricao="Comunique com a secretaria e a coordenação. Todas as conversas ficam registadas no histórico."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>Histórico de conversas</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  {conversas.length}{' '}
                  {conversas.length === 1 ? 'conversa' : 'conversas'} ·{' '}
                  {abertas} em aberto
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                <MessagesSquare className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              {conversas.length === 0 ? (
                <EmptyState
                  icon={<MessagesSquare className="h-5 w-5" />}
                  titulo="Ainda não tem conversas"
                  descricao="Use o formulário ao lado para colocar uma questão à secretaria. A resposta aparecerá aqui e nas notificações."
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {conversas.map((conversa) => (
                    <li key={conversa.id}>
                      <Link
                        href={`/portal/mensagens/${conversa.id}`}
                        className="group flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                          <MessagesSquare className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-azul-principal">
                            {conversa.assunto}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Última mensagem: {formatarDataHora(conversa.ultima_mensagem_em)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <EstadoBadge estado={conversa.estado} />
                          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-azul-principal" />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Nova conversa</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Descreva a sua questão para a secretaria.
              </p>
            </CardHeader>
            <CardContent>
              <NovaConversaForm />
            </CardContent>
          </Card>

          <div className="mt-4 rounded-xl border border-blue-100 bg-azul-claro/50 p-4 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-azul-escuro">Tempo de resposta</p>
            <p className="mt-1">
              As mensagens são respondidas durante o horário de atendimento. Para
              assuntos urgentes, ligue para a secretaria.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
