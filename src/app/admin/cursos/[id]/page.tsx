import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, GripVertical, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { CursoForm } from '@/components/forms/curso-form';
import { DisciplinaForm } from '@/components/forms/disciplina-form';
import { eliminarDisciplina } from '@/app/actions/admin/cursos';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarNumero } from '@/lib/format';
import type { Curso, Disciplina } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Gerir curso',
};

export default async function CursoDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: curso }, { data: disciplinasData }] = await Promise.all([
    supabase.from('cursos').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('disciplinas')
      .select('*')
      .eq('curso_id', id)
      .order('ordem'),
  ]);

  if (!curso) notFound();

  const cursoDetalhe = curso as Curso;
  const disciplinas = (disciplinasData as Disciplina[]) ?? [];
  const totalModulos = disciplinas.reduce(
    (total, disciplina) => total + disciplina.carga_horaria,
    0,
  );

  return (
    <div className="space-y-6">
      <Link
        href="/admin/cursos"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar aos cursos
      </Link>

      <PageHeader
        titulo={cursoDetalhe.nome}
        descricao="Actualize os dados do curso e organize os módulos pela ordem de leccionação."
        acoes={
          <Badge tone={cursoDetalhe.ativo ? 'verde' : 'cinza'}>
            {cursoDetalhe.ativo ? 'Activo' : 'Inactivo'}
          </Badge>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Dados do curso</CardTitle>
            </CardHeader>
            <CardContent>
              <CursoForm curso={cursoDetalhe} modo="editar" />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-600">
              <p className="flex justify-between gap-3">
                <span>Carga horária do curso</span>
                <span className="font-semibold text-slate-900">
                  {formatarNumero(cursoDetalhe.carga_horaria)} h
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Soma dos módulos</span>
                <span className="font-semibold text-slate-900">
                  {formatarNumero(totalModulos)} h
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Nº de módulos</span>
                <span className="font-semibold text-slate-900">
                  {disciplinas.length}
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Nota mínima</span>
                <span className="font-semibold text-slate-900">
                  {cursoDetalhe.nota_minima_aprovacao}/20
                </span>
              </p>
              <p className="flex justify-between gap-3">
                <span>Frequência mínima</span>
                <span className="font-semibold text-slate-900">
                  {cursoDetalhe.frequencia_minima}%
                </span>
              </p>
              {totalModulos !== cursoDetalhe.carga_horaria ? (
                <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-700">
                  A soma dos módulos difere da carga horária total. Verifique a
                  distribuição das horas.
                </p>
              ) : null}
            </CardContent>
          </Card>

          <div className="rounded-2xl border border-blue-100 bg-azul-claro/50 p-4 text-xs leading-relaxed text-slate-600">
            <p className="flex items-center gap-2 font-semibold text-azul-escuro">
              <BookOpen className="h-4 w-4" />
              Sobre os módulos
            </p>
            <p className="mt-2">
              A ordem define a sequência apresentada ao estudante e a base para o
              lançamento de notas. Cada posição deve ser única dentro do curso.
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle>Módulos / disciplinas</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Adicione ou remova módulos deste curso.
            </p>
          </div>
          <Badge tone="azul">{disciplinas.length} módulos</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <DisciplinaForm cursoId={cursoDetalhe.id} />

          {disciplinas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-500">
              Ainda não existem módulos. Utilize o formulário acima para adicionar
              o primeiro.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {disciplinas.map((disciplina) => (
                <li
                  key={disciplina.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500">
                    {disciplina.ordem}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {disciplina.nome}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatarNumero(disciplina.carga_horaria)} horas
                    </p>
                  </div>
                  <form action={eliminarDisciplina}>
                    <input
                      type="hidden"
                      name="disciplina_id"
                      value={disciplina.id}
                    />
                    <input
                      type="hidden"
                      name="curso_id"
                      value={cursoDetalhe.id}
                    />
                    <button
                      type="submit"
                      title="Eliminar módulo"
                      aria-label={`Eliminar ${disciplina.nome}`}
                      className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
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

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/admin/turmas/novo?curso=${cursoDetalhe.id}`}
          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
        >
          <GripVertical className="h-3.5 w-3.5" />
          Abrir turma para este curso
        </Link>
      </div>
    </div>
  );
}
