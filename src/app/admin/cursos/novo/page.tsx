import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { CursoForm } from '@/components/forms/curso-form';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Novo curso',
};

export default async function NovoCursoPage() {
  await requireAdmin();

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
        titulo="Novo curso"
        descricao="Defina a carga horária, os pré-requisitos e os critérios de aprovação. Os módulos são adicionados depois de criar o curso."
      />

      <Card>
        <CardHeader>
          <CardTitle>Dados do curso</CardTitle>
        </CardHeader>
        <CardContent>
          <CursoForm modo="criar" />
        </CardContent>
      </Card>
    </div>
  );
}
