import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  Download,
  FileCheck2,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { ReenviarDocumentoForm } from '@/components/forms/reenviar-documento-form';
import { createClient } from '@/lib/supabase/server';
import { getEstudanteDoUtilizador, requireAluno } from '@/lib/auth';
import {
  DESCRICAO_DOCUMENTOS,
  NOMES_DOCUMENTOS,
  SITE,
} from '@/lib/constants';
import { urlsAssinadas } from '@/lib/storage';
import { formatarData } from '@/lib/format';
import type { DocumentoEstudante, DocumentoUtil } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Documentos',
};

const ICONES_DOCUMENTO = {
  BI: FileText,
  FOTO: ImageIcon,
  CERTIFICADO: FileCheck2,
} as const;

export default async function DocumentosPage() {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) redirect('/acesso-restrito');

  const supabase = await createClient();

  const [{ data: documentosData }, { data: uteisData }] = await Promise.all([
    supabase
      .from('documentos_estudante')
      .select('*')
      .eq('estudante_id', estudante.id),
    supabase
      .from('documentos_uteis')
      .select('*')
      .eq('publico', true)
      .order('criado_em', { ascending: false }),
  ]);

  const documentos = (documentosData as DocumentoEstudante[]) ?? [];
  const uteis = (uteisData as DocumentoUtil[]) ?? [];

  const urlsDocumentos = await urlsAssinadas(
    'documentos',
    documentos.map((documento) => documento.url_ficheiro),
  );
  const urlsUteis = await urlsAssinadas(
    'documentos-uteis',
    uteis.map((documento) => documento.url_ficheiro),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Documentos"
        descricao="Consulte o estado dos seus documentos pessoais e descarregue os documentos úteis da associação."
      />

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Os meus documentos</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Documentos submetidos com a candidatura. Os documentos aprovados não
              podem ser substituídos.
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
            <ShieldCheck className="h-4 w-4" />
          </span>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {(['BI', 'FOTO', 'CERTIFICADO'] as const).map((tipo) => {
              const documento = documentos.find((item) => item.tipo === tipo);
              const Icone = ICONES_DOCUMENTO[tipo];
              const url = documento
                ? urlsDocumentos[documento.url_ficheiro]
                : null;

              return (
                <div
                  key={tipo}
                  className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-azul-principal shadow-sm">
                      <Icone className="h-4 w-4" />
                    </span>
                    {documento ? (
                      <EstadoBadge estado={documento.estado_validacao} />
                    ) : (
                      <Badge tone="cinza">Em falta</Badge>
                    )}
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-800">
                    {NOMES_DOCUMENTOS[tipo]}
                  </p>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-500">
                    {DESCRICAO_DOCUMENTOS[tipo]}
                  </p>

                  {documento ? (
                    <div className="mt-3 space-y-2">
                      <p className="truncate text-[11px] text-slate-500">
                        {documento.nome_ficheiro}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          {formatarData(documento.criado_em)}
                        </span>
                        {url ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-azul-principal hover:text-azul-escuro"
                          >
                            <Download className="h-3 w-3" />
                            Ver
                          </a>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Indisponível
                          </span>
                        )}
                      </div>

                      {documento.estado_validacao === 'rejeitado' &&
                      documento.observacao ? (
                        <div className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-[11px] leading-relaxed text-red-700">
                          <span className="font-semibold">Observação: </span>
                          {documento.observacao}
                        </div>
                      ) : null}

                      {documento.estado_validacao !== 'aprovado' ? (
                        <ReenviarDocumentoForm
                          tipo={tipo}
                          rotulo={NOMES_DOCUMENTOS[tipo]}
                        />
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-slate-500">
                      Contacte a secretaria para enviar este documento.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Documentos úteis</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Regulamento, calendário académico, horários, manuais e declarações.
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
            <FolderOpen className="h-4 w-4" />
          </span>
        </CardHeader>
        <CardContent>
          {uteis.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="h-5 w-5" />}
              titulo="Ainda não existem documentos publicados"
              descricao="A secretaria irá disponibilizar aqui o regulamento, calendário, horários e outros documentos de apoio."
              acao={
                <Link
                  href="/portal/contacto"
                  className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                >
                  <Mail className="h-4 w-4" />
                  Falar com a secretaria
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {uteis.map((documento) => {
                const url = urlsUteis[documento.url_ficheiro];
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
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                            {documento.descricao}
                          </p>
                        ) : null}
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          {documento.categoria ? (
                            <Badge tone="azul">{documento.categoria}</Badge>
                          ) : null}
                          <span className="text-[11px] text-slate-400">
                            {formatarData(documento.criado_em)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClasses({
                          variant: 'secondary',
                          size: 'sm',
                          className: 'shrink-0',
                        })}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Descarregar
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Ficheiro indisponível
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-slate-400">
        <Mail className="h-3.5 w-3.5" />
        Não encontra o documento que precisa? Escreva para {SITE.email}.
      </p>
    </div>
  );
}
