import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { TurmaForm } from '@/components/forms/turma-form';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nova turma',
};

export default async function NovaTurmaPage({
  searchParams,
}: {
  searchParams: Promise<{ curso?: string }>;
}) {
  await requireAdmin();
  const { curso: cursoInicial } = await searchParams;
  const supabase = await createClient();

  const [{ data: cursosData }, { data: formadoresData }] = await Promise.all([
    supabase.from('cursos').select('id, nome').order('nome'),
    supabase
      .from('utilizadores')
      .select('id, nome')
      .eq('perfil', 'formador')
      .eq('ativo', true)
      .order('nome'),
  ]);

  const cursos = (cursosData as { id: string; nome: string }[]) ?? [];
  const formadores = (formadoresData as { id: string; nome: string }[]) ?? [];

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
        titulo="Nova turma"
        descricao="Abra uma nova edição do curso, defina datas, horário, vagas e formador responsável."
      />

      {cursos.length === 0 ? (
        <Alert tone="warning" titulo="Nenhum curso disponível">
          Crie primeiro um curso para poder abrir uma turma.
          <Link
            href="/admin/cursos/novo"
            className={buttonClasses({
              variant: 'secondary',
              size: 'sm',
              className: 'mt-3',
            })}
          >
            Criar curso
          </Link>
        </Alert>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Dados da turma</CardTitle>
          </CardHeader>
          <CardContent>
            <TurmaForm
              modo="criar"
              cursos={cursos}
              formadores={formadores}
              cursoInicial={cursoInicial}
            />
          </CardContent>
        </Card>
      )}

      {formadores.length === 0 ? (
        <Alert tone="info" titulo="Sem formadores registados">
          Pode criar a turma agora e atribuir o formador mais tarde. Para criar
          contas de formador, utilize o painel de autenticação do Supabase.
        </Alert>
      ) : null}
    </div>
  );
}
