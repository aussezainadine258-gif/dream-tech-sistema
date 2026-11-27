import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  Inbox,
  MessagesSquare,
  Plus,
  Users,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarData, formatarDataHora, iniciais } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Painel administrativo',
};

interface EstudanteResumo {
  id: string;
  numero_estudante: string | null;
  criado_em: string;
  utilizadores:
    | { nome: string; email: string }
    | { nome: string; email: string }[];
  documentos_estudante:
    | { estado_validacao: string }[]
    | { estado_validacao: string }
    | null;
}

/**
 * A fila é lida a partir de `matriculas` (e não de `estudantes`), para que a
 * candidatura apareça mesmo quando ainda não tem turma atribuída
 * (`turma_id` nulo). O curso vem da própria matrícula.
 */
interface MatriculaFila {
  id: string;
  estado: string;
  criado_em: string;
  cursos: { nome: string } | { nome: string }[] | null;
  turmas: { codigo: string } | { codigo: string }[] | null;
  estudantes: EstudanteResumo | EstudanteResumo[] | null;
}

interface ConversaResumo {
  id: string;
  assunto: string;
  estado: string;
  ultima_mensagem_em: string;
  estudantes:
    | { utilizadores: { nome: string } | { nome: string }[] | null }
    | { utilizadores: { nome: string } | { nome: string }[] | null }[]
    | null;
}

function nomeRelacao(
  valor: { nome: string } | { nome: string }[] | null | undefined,
): string {
  if (!valor) return '—';
  if (Array.isArray(valor)) return valor[0]?.nome ?? '—';
  return valor.nome;
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { count: candidaturasPendentes, error: erroCandidaturas },
    { count: documentosPendentes, error: erroDocumentos },
    { count: estudantesAtivos },
    { count: cursosAtivos },
    { count: mensagensAbertas },
    { count: pedidosNovos },
    { data: filaData, error: erroFila },
    { data: conversasData },
  ] = await Promise.all([
    supabase
      .from('matriculas')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'pendente'),
    supabase
      .from('documentos_estudante')
      .select('id', { count: 'exact', head: true })
      .eq('estado_validacao', 'pendente'),
    supabase
      .from('matriculas')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'ativa'),
    supabase
      .from('cursos')
      .select('id', { count: 'exact', head: true })
      .eq('ativo', true),
    supabase
      .from('conversas')
      .select('id', { count: 'exact', head: true })
      .neq('estado', 'fechada'),
    supabase
      .from('pedidos_contacto')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'novo'),
    supabase
      .from('matriculas')
      .select(
        'id, estado, criado_em, cursos (nome), turmas (codigo), estudantes!inner (id, numero_estudante, criado_em, utilizadores!inner (nome, email), documentos_estudante (estado_validacao))',
      )
      .eq('estado', 'pendente')
      .order('criado_em', { ascending: false })
      .limit(5),
    supabase
      .from('conversas')
      .select(
        'id, assunto, estado, ultima_mensagem_em, estudantes (utilizadores (nome))',
      )
      .order('ultima_mensagem_em', { ascending: false })
      .limit(5),
  ]);

  const erroCarga = erroCandidaturas ?? erroDocumentos ?? erroFila ?? null;
  if (erroCarga) {
    console.error('[admin] Falha ao carregar candidaturas/documentos:', {
      candidaturas: erroCandidaturas?.message,
      documentos: erroDocumentos?.message,
      fila: erroFila?.message,
      codigo: erroCarga.code,
      detalhe: erroCarga.details,
      sugestao: erroCarga.hint,
    });
  }

  const fila = (filaData as MatriculaFila[] | null) ?? [];
  const conversas = (conversasData as ConversaResumo[]) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Painel administrativo"
        descricao="Visão geral das candidaturas, documentação, cursos e comunicação com os estudantes."
        acoes={
          <>
            <Link
              href="/admin/candidaturas"
              className={buttonClasses({ variant: 'secondary', size: 'sm' })}
            >
              <ClipboardCheck className="h-4 w-4" />
              Ver candidaturas
            </Link>
            <Link
              href="/admin/cursos/novo"
              className={buttonClasses({ size: 'sm' })}
            >
              <Plus className="h-4 w-4" />
              Novo curso
            </Link>
          </>
        }
      />

      {erroCarga ? (
        <Alert tone="error" titulo="Não foi possível carregar candidaturas">
          {erroCarga.message}
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Candidaturas pendentes"
          value={candidaturasPendentes ?? 0}
          hint="Aguardam validação da secretaria"
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Documentos por validar"
          value={documentosPendentes ?? 0}
          hint="B.I., fotografias e certificados"
          icon={<FileWarning className="h-5 w-5" />}
        />
        <StatCard
          label="Matrículas activas"
          value={estudantesAtivos ?? 0}
          hint="Estudantes com matrícula em curso"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Cursos activos"
          value={cursosAtivos ?? 0}
          hint="Disponíveis para candidatura"
          icon={<BookOpen className="h-5 w-5" />}
        />
        <StatCard
          label="Conversas em aberto"
          value={mensagensAbertas ?? 0}
          hint="Mensagens de estudantes"
          icon={<MessagesSquare className="h-5 w-5" />}
        />
        <StatCard
          label="Pedidos de contacto"
          value={pedidosNovos ?? 0}
          hint="Novos pedidos do formulário"
          icon={<Inbox className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <CardTitle>Candidaturas recentes</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Fila de revisão de documentação e matrícula.
              </p>
            </div>
            <Link
              href="/admin/candidaturas"
              className="text-xs font-semibold text-azul-principal hover:text-azul-escuro"
            >
              Ver todas
            </Link>
          </CardHeader>
          <CardContent>
            {fila.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                titulo="Sem candidaturas pendentes"
                descricao="Todas as candidaturas recebidas já foram analisadas."
              />
            ) : (
              <ul className="divide-y divide-slate-100">
                {fila.map((matricula) => {
                  const estudante = Array.isArray(matricula.estudantes)
                    ? matricula.estudantes[0]
                    : matricula.estudantes;
                  if (!estudante) return null;

                  const utilizador = Array.isArray(estudante.utilizadores)
                    ? estudante.utilizadores[0]
                    : estudante.utilizadores;
                  const documentos = Array.isArray(
                    estudante.documentos_estudante,
                  )
                    ? estudante.documentos_estudante
                    : [];
                  const aprovados = documentos.filter(
                    (documento) =>
                      documento.estado_validacao === 'aprovado',
                  ).length;

                  return (
                    <li key={matricula.id}>
                      <Link
                        href={`/admin/candidaturas/${estudante.id}`}
                        className="group flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-azul-claro text-xs font-bold text-azul-escuro">
                          {iniciais(utilizador?.nome)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-azul-principal">
                            {utilizador?.nome ?? 'Estudante'}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {nomeRelacao(matricula.cursos)} ·{' '}
                            {formatarData(matricula.criado_em)}
                          </p>
                        </div>
                        <div className="hidden items-center gap-2 sm:flex">
                          <Badge
                            tone={aprovados === 3 ? 'verde' : 'ambar'}
                          >
                            {aprovados}/3 docs
                          </Badge>
                          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-azul-principal" />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Mensagens recentes</CardTitle>
              <Link
                href="/admin/mensagens"
                className="text-xs font-semibold text-azul-principal hover:text-azul-escuro"
              >
                Ver
              </Link>
            </CardHeader>
            <CardContent>
              {conversas.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Sem conversas por agora.
                </p>
              ) : (
                <ul className="space-y-3">
                  {conversas.map((conversa) => {
                    const estudante = Array.isArray(conversa.estudantes)
                      ? conversa.estudantes[0]
                      : conversa.estudantes;
                    return (
                      <li key={conversa.id}>
                        <Link
                          href={`/admin/mensagens/${conversa.id}`}
                          className="block rounded-xl border border-slate-200 p-3 transition-colors hover:border-blue-200 hover:bg-blue-50/40"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-slate-800">
                              {conversa.assunto}
                            </p>
                            <EstadoBadge estado={conversa.estado} />
                          </div>
                          <p className="mt-1 truncate text-[11px] text-slate-500">
                            {nomeRelacao(estudante?.utilizadores)} ·{' '}
                            {formatarDataHora(conversa.ultima_mensagem_em)}
                          </p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Atalhos</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              <Link
                href="/admin/turmas"
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 text-center text-xs font-medium text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"
              >
                <CalendarDays className="h-5 w-5 text-azul-principal" />
                Turmas e aulas
              </Link>
              <Link
                href="/admin/estudantes"
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 text-center text-xs font-medium text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"
              >
                <Users className="h-5 w-5 text-azul-principal" />
                Estudantes
              </Link>
              <Link
                href="/admin/documentos"
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 text-center text-xs font-medium text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"
              >
                <BookOpen className="h-5 w-5 text-azul-principal" />
                Documentos úteis
              </Link>
              <Link
                href="/admin/contactos"
                className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 text-center text-xs font-medium text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"
              >
                <Inbox className="h-5 w-5 text-azul-principal" />
                Pedidos
                {pedidosNovos ? (
                  <span className="rounded-full bg-azul-principal px-1.5 text-[9px] font-bold text-white">
                    {pedidosNovos}
                  </span>
                ) : null}
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
