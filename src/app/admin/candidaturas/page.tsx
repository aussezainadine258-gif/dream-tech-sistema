import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardCheck, FileCheck2, FileWarning, Search } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarData, iniciais } from '@/lib/format';
import type { EstadoDocumento } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Candidaturas',
};

type Filtro = 'pendente' | 'ativa' | 'todas';

interface EstudanteFila {
  id: string;
  numero_estudante: string | null;
  telefone: string | null;
  utilizadores:
    | { nome: string; email: string }
    | { nome: string; email: string }[];
  documentos_estudante:
    | { tipo: string; estado_validacao: EstadoDocumento }[]
    | { tipo: string; estado_validacao: EstadoDocumento }
    | null;
}

/**
 * A lista é construída a partir de `matriculas`, para não perder candidaturas
 * sem turma (`turma_id` nulo). O curso vem da matrícula; a turma é opcional
 * (left join), por isso o PostgREST devolve `turmas: null` quando não existe.
 */
interface MatriculaLinha {
  id: string;
  estado: string;
  criado_em: string;
  cursos: { nome: string } | { nome: string }[] | null;
  turmas: { codigo: string } | { codigo: string }[] | null;
  estudantes: EstudanteFila | EstudanteFila[] | null;
}

const TABS: { valor: Filtro; label: string }[] = [
  { valor: 'pendente', label: 'Pendentes' },
  { valor: 'ativa', label: 'Activas' },
  { valor: 'todas', label: 'Todas' },
];

function nomeCurso(valor: MatriculaLinha['cursos']): string {
  if (!valor) return 'Curso';
  if (Array.isArray(valor)) return valor[0]?.nome ?? 'Curso';
  return valor.nome;
}

function codigoTurma(valor: MatriculaLinha['turmas']): string | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0]?.codigo ?? null;
  return valor.codigo;
}

export default async function AdminCandidaturasPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  await requireAdmin();
  const { estado: estadoParam } = await searchParams;
  const filtro: Filtro =
    estadoParam === 'ativa' || estadoParam === 'todas'
      ? estadoParam
      : 'pendente';

  const supabase = await createClient();

  let consulta = supabase
    .from('matriculas')
    .select(
      'id, estado, criado_em, cursos (nome), turmas (codigo), estudantes!inner (id, numero_estudante, telefone, utilizadores!inner (nome, email), documentos_estudante (tipo, estado_validacao))',
    )
    .order('criado_em', { ascending: false });

  if (filtro !== 'todas') {
    consulta = consulta.eq('estado', filtro);
  }

  const [
    { data, error: erroLista },
    { count: totalPendentes, error: erroPendentes },
    { count: totalAtivas },
    { count: totalTodas },
  ] = await Promise.all([
    consulta,
    supabase
      .from('matriculas')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'pendente'),
    supabase
      .from('matriculas')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'ativa'),
    supabase.from('matriculas').select('id', { count: 'exact', head: true }),
  ]);

  const erroCarga = erroLista ?? erroPendentes ?? null;
  if (erroCarga) {
    console.error('[admin/candidaturas] Falha ao carregar matrículas:', {
      lista: erroLista?.message,
      pendentes: erroPendentes?.message,
      codigo: erroCarga.code,
      detalhe: erroCarga.details,
      sugestao: erroCarga.hint,
    });
  }

  const linhas = ((data as MatriculaLinha[] | null) ?? [])
    .map((matricula) => {
      const estudante = Array.isArray(matricula.estudantes)
        ? matricula.estudantes[0]
        : matricula.estudantes;
      if (!estudante) return null;
      if (filtro !== 'todas' && matricula.estado !== filtro) return null;
      return { estudante, matricula };
    })
    .filter(
      (
        linha,
      ): linha is { estudante: EstudanteFila; matricula: MatriculaLinha } =>
        linha !== null,
    );

  const totais: Record<Filtro, number> = {
    pendente: totalPendentes ?? 0,
    ativa: totalAtivas ?? 0,
    todas: totalTodas ?? 0,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Candidaturas"
        descricao="Revise a documentação, aprove ou rejeite documentos e active as matrículas aprovadas."
      />

      {erroCarga ? (
        <Alert tone="error" titulo="Não foi possível carregar as candidaturas">
          {erroCarga.message}
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const activo = filtro === tab.valor;
          return (
            <Link
              key={tab.valor}
              href={`/admin/candidaturas?estado=${tab.valor}`}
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

      {linhas.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<ClipboardCheck className="h-5 w-5" />}
              titulo={
                filtro === 'pendente'
                  ? 'Sem candidaturas pendentes'
                  : 'Sem registos para este filtro'
              }
              descricao={
                filtro === 'pendente'
                  ? 'Todas as candidaturas recebidas já foram analisadas.'
                  : 'Experimente outro filtro para consultar as matrículas.'
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {linhas.map(({ estudante, matricula }) => {
            const utilizador = Array.isArray(estudante.utilizadores)
              ? estudante.utilizadores[0]
              : estudante.utilizadores;
            const documentos = Array.isArray(estudante.documentos_estudante)
              ? estudante.documentos_estudante
              : [];
            const aprovados = documentos.filter(
              (documento) => documento.estado_validacao === 'aprovado',
            ).length;
            const rejeitados = documentos.filter(
              (documento) => documento.estado_validacao === 'rejeitado',
            ).length;

            return (
              <Card key={`${estudante.id}-${matricula.id}`}>
                <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-azul-claro text-sm font-bold text-azul-escuro">
                      {iniciais(utilizador?.nome)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {utilizador?.nome ?? 'Estudante'}
                        </p>
                        <EstadoBadge estado={matricula.estado} />
                        {estudante.numero_estudante ? (
                          <Badge tone="azul">
                            {estudante.numero_estudante}
                          </Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {utilizador?.email}
                        {estudante.telefone ? ` · ${estudante.telefone}` : ''}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-600">
                        {nomeCurso(matricula.cursos)}
                        {codigoTurma(matricula.turmas)
                          ? ` · Turma ${codigoTurma(matricula.turmas)}`
                          : ''}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge tone={aprovados === 3 ? 'verde' : 'ambar'}>
                          <FileCheck2 className="h-3 w-3" />
                          {aprovados}/3 documentos aprovados
                        </Badge>
                        {rejeitados > 0 ? (
                          <Badge tone="vermelho">
                            <FileWarning className="h-3 w-3" />
                            {rejeitados} rejeitado(s)
                          </Badge>
                        ) : null}
                        <span className="text-[11px] text-slate-400">
                          Candidatura de {formatarData(matricula.criado_em)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Link
                      href={`/admin/candidaturas/${estudante.id}`}
                      className={buttonClasses({ size: 'sm' })}
                    >
                      <Search className="h-3.5 w-3.5" />
                      Revisar
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
