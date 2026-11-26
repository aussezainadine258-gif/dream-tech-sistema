import type { Metadata } from 'next';
import {
  AlertCircle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  TriangleAlert,
} from 'lucide-react';
import {
  marcarNotificacaoLida,
  marcarTodasNotificacoesLidas,
} from '@/app/actions/estudante';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import { requireAluno } from '@/lib/auth';
import { formatarDataHora } from '@/lib/format';
import type { Notificacao } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Notificações',
};

const ESTILOS: Record<
  string,
  { icone: typeof Info; caixa: string; texto: string }
> = {
  info: {
    icone: Info,
    caixa: 'bg-azul-claro text-azul-principal',
    texto: 'text-azul-principal',
  },
  sucesso: {
    icone: CheckCircle2,
    caixa: 'bg-emerald-50 text-emerald-600',
    texto: 'text-emerald-600',
  },
  alerta: {
    icone: TriangleAlert,
    caixa: 'bg-amber-50 text-amber-600',
    texto: 'text-amber-600',
  },
  erro: {
    icone: AlertCircle,
    caixa: 'bg-red-50 text-red-600',
    texto: 'text-red-600',
  },
};

export default async function NotificacoesPage() {
  const sessao = await requireAluno();
  const supabase = await createClient();

  const { data } = await supabase
    .from('notificacoes')
    .select('*')
    .eq('utilizador_id', sessao.userId)
    .order('criado_em', { ascending: false });

  const notificacoes = (data as Notificacao[]) ?? [];
  const naoLidas = notificacoes.filter((item) => !item.lida).length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Notificações"
        descricao="Alertas automáticos sobre documentos, matrícula, notas e mensagens da secretaria."
        acoes={
          naoLidas > 0 ? (
            <form action={marcarTodasNotificacoesLidas}>
              <button
                type="submit"
                className={buttonClasses({
                  variant: 'secondary',
                  size: 'sm',
                })}
              >
                <CheckCheck className="h-4 w-4" />
                Marcar todas como lidas
              </button>
            </form>
          ) : null
        }
      />

      <Card>
        <CardContent className="p-0 sm:p-0">
          {notificacoes.length === 0 ? (
            <div className="p-5 sm:p-6">
              <EmptyState
                icon={<Bell className="h-5 w-5" />}
                titulo="Sem notificações"
                descricao="Quando houver novidades sobre a sua candidatura, documentos ou aulas, aparecerão aqui."
              />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {notificacoes.map((notificacao) => {
                const estilo =
                  ESTILOS[notificacao.tipo] ?? ESTILOS.info;
                const Icone = estilo.icone;

                return (
                  <li
                    key={notificacao.id}
                    className={`flex gap-3 px-5 py-4 sm:px-6 ${
                      notificacao.lida ? 'bg-white' : 'bg-azul-claro/25'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${estilo.caixa}`}
                    >
                      <Icone className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {notificacao.titulo}
                          {!notificacao.lida ? (
                            <span className="ml-2 inline-flex items-center rounded-full bg-azul-principal px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                              Nova
                            </span>
                          ) : null}
                        </p>
                        <span className="text-[11px] text-slate-400">
                          {formatarDataHora(notificacao.criado_em)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {notificacao.mensagem}
                      </p>

                      {!notificacao.lida ? (
                        <form
                          action={marcarNotificacaoLida}
                          className="mt-2"
                        >
                          <input
                            type="hidden"
                            name="notificacao_id"
                            value={notificacao.id}
                          />
                          <button
                            type="submit"
                            className={`text-[11px] font-semibold ${estilo.texto} hover:underline`}
                          >
                            Marcar como lida
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-slate-400">
        {naoLidas > 0
          ? `Tem ${naoLidas} ${naoLidas === 1 ? 'notificação por ler' : 'notificações por ler'}.`
          : 'Todas as notificações estão lidas.'}
      </p>
    </div>
  );
}
