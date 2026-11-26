import type { Metadata } from 'next';
import { Download, FileText, FolderOpen, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { DocumentoUtilForm } from '@/components/forms/documento-util-form';
import { eliminarDocumentoUtil } from '@/app/actions/admin/documentos';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarData } from '@/lib/format';
import { urlsAssinadas } from '@/lib/storage';
import type { DocumentoUtil } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Documentos úteis',
};

export default async function AdminDocumentosPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: documentosData }, { data: cursosData }] = await Promise.all([
    supabase
      .from('documentos_uteis')
      .select('*')
      .order('criado_em', { ascending: false }),
    supabase.from('cursos').select('id, nome').order('nome'),
  ]);

  const documentos = (documentosData as DocumentoUtil[]) ?? [];
  const cursos = (cursosData as { id: string; nome: string }[]) ?? [];
  const urls = await urlsAssinadas(
    'documentos-uteis',
    documentos.map((documento) => documento.url_ficheiro),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Documentos úteis"
        descricao="Publique regulamentos, calendários, horários, manuais e outros documentos para download no portal do aluno."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Publicar documento</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                O ficheiro fica guardado no Storage; a base de dados registra
                apenas o caminho.
              </p>
            </CardHeader>
            <CardContent>
              <DocumentoUtilForm cursos={cursos} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>Documentos publicados</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  {documentos.length}{' '}
                  {documentos.length === 1 ? 'documento' : 'documentos'}
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                <FolderOpen className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              {documentos.length === 0 ? (
                <EmptyState
                  icon={<FolderOpen className="h-5 w-5" />}
                  titulo="Ainda não há documentos publicados"
                  descricao="Utilize o formulário para publicar o regulamento, calendário académico e outros documentos de apoio."
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {documentos.map((documento) => {
                    const url = urls[documento.url_ficheiro];
                    return (
                      <li
                        key={documento.id}
                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800">
                              {documento.titulo}
                            </p>
                            {documento.descricao ? (
                              <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                                {documento.descricao}
                              </p>
                            ) : null}
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              {documento.categoria ? (
                                <Badge tone="azul">{documento.categoria}</Badge>
                              ) : null}
                              <Badge tone={documento.publico ? 'verde' : 'cinza'}>
                                {documento.publico ? 'Público' : 'Interno'}
                              </Badge>
                              <span className="text-[11px] text-slate-400">
                                {formatarData(documento.criado_em)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-azul-principal"
                              title="Descarregar"
                              aria-label={`Descarregar ${documento.titulo}`}
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          ) : null}
                          <form action={eliminarDocumentoUtil}>
                            <input
                              type="hidden"
                              name="documento_id"
                              value={documento.id}
                            />
                            <button
                              type="submit"
                              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Eliminar"
                              aria-label={`Eliminar ${documento.titulo}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </form>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
