import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, Clock, Plus, Users } from 'lucide-react';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarData } from '@/lib/format';
import type { Turma } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Turmas e aulas',
};

type TurmaLista = Turma & {
  cursos: { nome: string } | { nome: string }[] | null;
  formadores: { nome: string } | { nome: string }[] | null;
  matriculas: { count: number }[] | null;
};

function nome(
  valor: { nome: string } | { nome: string }[] | null | undefined,
): string | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0]?.nome ?? null;
  return valor.nome;
}

export default async function AdminTurmasPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from('turmas')
    .select(
      '*, cursos (nome), formadores:utilizadores!turmas_formador_id_fkey (nome), matriculas (count)',
    )
    .order('data_inicio', { ascending: false });

  const turmas = (data as TurmaLista[]) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Turmas e aulas"
        descricao="Abra edições por data, aloque formadores e agende as sessões de formação."
        acoes={
          <Link
            href="/admin/turmas/novo"
            className={buttonClasses({ size: 'sm' })}
          >
            <Plus className="h-4 w-4" />
            Nova turma
          </Link>
        }
      />

      {turmas.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              titulo="Ainda não existem turmas"
              descricao="Crie uma turma para associar estudantes, formadores e aulas."
              acao={
                <Link href="/admin/turmas/novo" className={buttonClasses()}>
                  <Plus className="h-4 w-4" />
                  Criar turma
                </Link>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {turmas.map((turma) => {
            const inscritos = Number(turma.matriculas?.[0]?.count ?? 0);
            return (
              <Card key={turma.id}>
                <CardContent>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-azul-principal">
                        {turma.codigo}
                      </p>
                      <h2 className="mt-1 text-base font-semibold text-slate-900">
                        {nome(turma.cursos) ?? 'Curso'}
                      </h2>
                      {turma.nome ? (
                        <p className="text-xs text-slate-500">{turma.nome}</p>
                      ) : null}
                    </div>
                    <EstadoBadge estado={turma.estado} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <p className="flex items-center gap-1 text-slate-500">
                        <CalendarDays className="h-3 w-3" />
                        Início
                      </p>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {formatarData(turma.data_inicio)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <p className="flex items-center gap-1 text-slate-500">
                        <Clock className="h-3 w-3" />
                        Horário
                      </p>
                      <p className="mt-0.5 truncate font-semibold text-slate-800">
                        {turma.horario ?? 'A informar'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <p className="flex items-center gap-1 text-slate-500">
                        <Users className="h-3 w-3" />
                        Inscritos
                      </p>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {inscritos}
                        {turma.vagas ? ` / ${turma.vagas}` : ''}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2.5">
                      <p className="text-slate-500">Formador(a)</p>
                      <p className="mt-0.5 truncate font-semibold text-slate-800">
                        {nome(turma.formadores) ?? 'A designar'}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/admin/turmas/${turma.id}`}
                    className={buttonClasses({
                      variant: 'secondary',
                      size: 'sm',
                      className: 'mt-4 w-full',
                    })}
                  >
                    Gerir turma e aulas
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
