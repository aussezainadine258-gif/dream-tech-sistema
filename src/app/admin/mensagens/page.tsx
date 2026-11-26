import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, MessagesSquare } from 'lucide-react';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarDataHora, iniciais } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mensagens',
};

type Filtro = 'abertas' | 'fechadas' | 'todas';

interface ConversaLista {
  id: string;
  assunto: string;
  estado: string;
  ultima_mensagem_em: string;
  estudantes:
    | {
        utilizadores:
          | { nome: string; email: string }
          | { nome: string; email: string }[];
      }
    | {
        utilizadores:
          | { nome: string; email: string }
          | { nome: string; email: string }[];
      }[]
    | null;
}

function unico<T>(valor: T | T[] | null | undefined): T | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0] ?? null;
  return valor;
}

const TABS: { valor: Filtro; label: string }[] = [
  { valor: 'abertas', label: 'Em aberto' },
  { valor: 'fechadas', label: 'Fechadas' },
  { valor: 'todas', label: 'Todas' },
];

export default async function AdminMensagensPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  await requireAdmin();
  const { estado: estadoParam } = await searchParams;
  const filtro: Filtro =
    estadoParam === 'fechadas' || estadoParam === 'todas'
      ? estadoParam
      : 'abertas';

  const supabase = await createClient();

  let consulta = supabase
    .from('conversas')
    .select(
      'id, assunto, estado, ultima_mensagem_em, estudantes (utilizadores (nome, email))',
    )
    .order('ultima_mensagem_em', { ascending: false });

  if (filtro === 'abertas') {
    consulta = consulta.neq('estado', 'fechada');
  } else if (filtro === 'fechadas') {
    consulta = consulta.eq('estado', 'fechada');
  }

  const [{ data }, { count: abertas }, { count: fechadas }] =
    await Promise.all([
      consulta,
      supabase
        .from('conversas')
        .select('id', { count: 'exact', head: true })
        .neq('estado', 'fechada'),
      supabase
        .from('conversas')
        .select('id', { count: 'exact', head: true })
        .eq('estado', 'fechada'),
    ]);

  const conversas = (data as ConversaLista[]) ?? [];
  const totais: Record<Filtro, number> = {
    abertas: abertas ?? 0,
    fechadas: fechadas ?? 0,
    todas: (abertas ?? 0) + (fechadas ?? 0),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Mensagens"
        descricao="Responda às questões dos estudantes e mantenha o histórico de suporte organizado."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const activo = filtro === tab.valor;
          return (
            <Link
              key={tab.valor}
              href={`/admin/mensagens?estado=${tab.valor}`}
              className={
                activo
                  ? 'inline-flex items-center gap-2 rounded-full bg-azul-principal px-4 py-2 text-xs font-semibold text-white shadow-sm'
                  : 'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:border-blue-200 hover:text-azul-principal'
              }
            >
              {tab.label}
              <span
                className={
                  activo
                    ? 'rounded-full bg-white/20 px-1.5 text-[10px]'
                    : 'rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-500'
                }
              >
                {totais[tab.valor]}
              </span>
            </Link>
          );
        })}
      </div>

      {conversas.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<MessagesSquare className="h-5 w-5" />}
              titulo="Sem conversas neste filtro"
              descricao="As mensagens enviadas pelos estudantes aparecem aqui."
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0 sm:p-0">
            <ul className="divide-y divide-slate-100">
              {conversas.map((conversa) => {
                const estudante = unico(conversa.estudantes);
                const utilizador = unico(estudante?.utilizadores);
                return (
                  <li key={conversa.id}>
                    <Link
                      href={`/admin/mensagens/${conversa.id}`}
                      className="group flex items-center gap-3 px-5 py-4 hover:bg-blue-50/30 sm:px-6"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-azul-claro text-xs font-bold text-azul-escuro">
                        {iniciais(utilizador?.nome)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-azul-principal">
                            {conversa.assunto}
                          </p>
                          <EstadoBadge estado={conversa.estado} />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {utilizador?.nome ?? 'Estudante'} ·{' '}
                          {utilizador?.email ?? '—'}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Última mensagem: {formatarDataHora(conversa.ultima_mensagem_em)}
                        </p>
                      </div>
                      <Badge tone="azul" className="hidden sm:inline-flex">
                        Abrir
                      </Badge>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-azul-principal" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
