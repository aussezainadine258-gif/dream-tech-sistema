import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Clock, Plus, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarNumero } from '@/lib/format';
import type { Curso } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Cursos e módulos',
};

type CursoComContagens = Curso & {
  disciplinas: { count: number }[] | null;
  turmas: { count: number }[] | null;
};

function contar(valor: { count: number }[] | null): number {
  if (!valor || valor.length === 0) return 0;
  return Number(valor[0]?.count ?? 0);
}

export default async function AdminCursosPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from('cursos')
    .select('*, disciplinas (count), turmas (count)')
    .order('nome');

  const cursos = (data as CursoComContagens[]) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Cursos e módulos"
        descricao="Cadastre os cursos de curta duração, a carga horária, os pré-requisitos e os critérios de aprovação."
        acoes={
          <Link href="/admin/cursos/novo" className={buttonClasses({ size: 'sm' })}>
            <Plus className="h-4 w-4" />
            Novo curso
          </Link>
        }
      />

      {cursos.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              titulo="Ainda não existem cursos"
              descricao="Crie o primeiro curso para começar a receber candidaturas."
              acao={
                <Link href="/admin/cursos/novo" className={buttonClasses()}>
                  <Plus className="h-4 w-4" />
                  Criar curso
                </Link>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cursos.map((curso) => (
            <Card key={curso.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <Badge tone={curso.ativo ? 'verde' : 'cinza'}>
                    {curso.ativo ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>

                <h2 className="mt-3 text-base font-semibold text-slate-900">
                  {curso.nome}
                </h2>
                <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                  {curso.descricao ?? 'Sem descrição.'}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="flex items-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3" />
                      Carga horária
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {formatarNumero(curso.carga_horaria)} h
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="flex items-center gap-1 text-slate-500">
                      <Users className="h-3 w-3" />
                      Turmas
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {contar(curso.turmas)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="text-slate-500">Módulos</p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {contar(curso.disciplinas)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <p className="text-slate-500">Aprovação</p>
                    <p className="mt-0.5 font-semibold text-slate-800">
                      {curso.nota_minima_aprovacao}/20 ·{' '}
                      {curso.frequencia_minima}%
                    </p>
                  </div>
                </div>

                <Link
                  href={`/admin/cursos/${curso.id}`}
                  className={buttonClasses({
                    variant: 'secondary',
                    size: 'sm',
                    className: 'mt-4 w-full',
                  })}
                >
                  Gerir curso e módulos
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
