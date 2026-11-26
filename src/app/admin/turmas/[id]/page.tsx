import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Trash2,
  Users,
} from 'lucide-react';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { TurmaForm } from '@/components/forms/turma-form';
import { AulaForm } from '@/components/forms/aula-form';
import { eliminarAula } from '@/app/actions/admin/turmas';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarData, formatarDataHora, iniciais } from '@/lib/format';
import type {
  Aula,
  Curso,
  Disciplina,
  Estudante,
  Matricula,
  Turma,
  Utilizador,
} from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Gerir turma',
};

type TurmaDetalhe = Turma & {
  cursos: Curso | Curso[] | null;
  formadores: Utilizador | Utilizador[] | null;
};

type MatriculaAluno = Matricula & {
  estudantes:
    | (Estudante & { utilizadores: Utilizador | Utilizador[] })
    | (Estudante & { utilizadores: Utilizador | Utilizador[] })[]
    | null;
};

function unico<T>(valor: T | T[] | null | undefined): T | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0] ?? null;
  return valor;
}

export default async function TurmaDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from('turmas')
    .select(
      '*, cursos (*), formadores:utilizadores!turmas_formador_id_fkey (*)',
    )
    .eq('id', id)
    .maybeSingle();

  if (!data) notFound();

  const turma = data as unknown as TurmaDetalhe;
  const curso = unico(turma.cursos);

  const [
    { data: cursosData },
    { data: formadoresData },
    { data: disciplinasData },
    { data: aulasData },
    { data: matriculasData },
  ] = await Promise.all([
    supabase.from('cursos').select('id, nome').order('nome'),
    supabase
      .from('utilizadores')
      .select('id, nome')
      .eq('perfil', 'formador')
      .eq('ativo', true)
      .order('nome'),
    supabase
      .from('disciplinas')
      .select('id, nome')
      .eq('curso_id', turma.curso_id)
      .order('ordem'),
    supabase
      .from('aulas')
      .select('*')
      .eq('turma_id', turma.id)
      .order('data_hora'),
    supabase
      .from('matriculas')
      .select('*, estudantes (*, utilizadores!inner (nome, email))')
      .eq('turma_id', turma.id)
      .order('criado_em'),
  ]);

  const cursos = (cursosData as { id: string; nome: string }[]) ?? [];
  const formadores = (formadoresData as { id: string; nome: string }[]) ?? [];
  const disciplinas = (disciplinasData as Pick<Disciplina, 'id' | 'nome'>[]) ?? [];
  const aulas = (aulasData as Aula[]) ?? [];
  const matriculas = (matriculasData as MatriculaAluno[]) ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/turmas"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar às turmas
      </Link>

      <PageHeader
        titulo={`${turma.codigo}${turma.nome ? ` — ${turma.nome}` : ''}`}
        descricao={`${curso?.nome ?? 'Curso'} · ${formatarData(
          turma.data_inicio,
        )}${turma.data_fim ? ` a ${formatarData(turma.data_fim)}` : ''}`}
        acoes={<EstadoBadge estado={turma.estado} />}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Dados da turma</CardTitle>
            </CardHeader>
            <CardContent>
              <TurmaForm
                turma={turma}
                cursos={cursos}
                formadores={formadores}
                modo="editar"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>Aulas agendadas</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  As próximas aulas aparecem no painel dos estudantes.
                </p>
              </div>
              <Badge tone="azul">{aulas.length} aulas</Badge>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Agendar nova aula
                </p>
                <AulaForm
                  turmaId={turma.id}
                  disciplinas={disciplinas.map((disciplina) => ({
                    id: disciplina.id,
                    nome: disciplina.nome,
                  }))}
                />
              </div>

              {aulas.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">
                  Ainda não há aulas agendadas para esta turma.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {aulas.map((aula) => (
                    <li
                      key={aula.id}
                      className="flex items-start gap-3 px-4 py-3"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-azul-claro text-azul-principal">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {aula.tema ?? 'Sessão de formação'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatarDataHora(aula.data_hora)} ·{' '}
                          {aula.duracao_minutos} min
                        </p>
                        {aula.local ? (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                            <MapPin className="h-3 w-3" />
                            {aula.local}
                          </p>
                        ) : null}
                      </div>
                      <form action={eliminarAula}>
                        <input type="hidden" name="aula_id" value={aula.id} />
                        <input
                          type="hidden"
                          name="turma_id"
                          value={turma.id}
                        />
                        <button
                          type="submit"
                          aria-label="Eliminar aula"
                          title="Eliminar aula"
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm text-slate-600">
              <p className="flex justify-between gap-3">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-azul-principal" />
                  Horário
                </span>
                <span className="text-right font-medium text-slate-800">
                  {turma.horario ?? 'A informar'}
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-azul-principal" />
                  Inscritos
                </span>
                <span className="font-medium text-slate-800">
                  {matriculas.length}
                  {turma.vagas ? ` / ${turma.vagas}` : ''}
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Formador(a)</span>
                <span className="text-right font-medium text-slate-800">
                  {unico(turma.formadores)?.nome ?? 'A designar'}
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Curso</span>
                <span className="text-right font-medium text-slate-800">
                  {curso?.nome ?? '—'}
                </span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Estudantes</CardTitle>
              <Badge tone="azul">{matriculas.length}</Badge>
            </CardHeader>
            <CardContent>
              {matriculas.length === 0 ? (
                <EmptyState
                  icon={<Users className="h-5 w-5" />}
                  titulo="Sem estudantes"
                  descricao="Atribua esta turma durante a aprovação de uma candidatura."
                />
              ) : (
                <ul className="space-y-2.5">
                  {matriculas.map((matricula) => {
                    const estudante = unico(matricula.estudantes);
                    const utilizador = unico(estudante?.utilizadores);
                    return (
                      <li
                        key={matricula.id}
                        className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-azul-escuro shadow-sm">
                          {iniciais(utilizador?.nome)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {utilizador?.nome ?? 'Estudante'}
                          </p>
                          <p className="truncate text-[10px] text-slate-500">
                            {estudante?.numero_estudante ?? 'Sem número'}
                          </p>
                        </div>
                        <EstadoBadge estado={matricula.estado} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Link
            href="/admin/candidaturas?estado=pendente"
            className={buttonClasses({
              variant: 'secondary',
              size: 'sm',
              className: 'w-full',
            })}
          >
            Ver candidaturas pendentes
          </Link>
        </div>
      </div>
    </div>
  );
}
