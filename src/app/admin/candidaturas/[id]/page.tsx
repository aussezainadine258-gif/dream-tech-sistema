import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { ValidarDocumentoForm } from '@/components/forms/validar-documento-form';
import { AprovarMatriculaForm } from '@/components/forms/aprovar-matricula-form';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { NOMES_DOCUMENTOS } from '@/lib/constants';
import { formatarData, iniciais } from '@/lib/format';
import { urlsAssinadas } from '@/lib/storage';
import type { Curso, DocumentoEstudante, Estudante, Matricula, Turma, Utilizador } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Revisão de candidatura',
};

type EstudanteDetalhe = Estudante & {
  utilizadores: Utilizador | Utilizador[];
  documentos_estudante:
    | DocumentoEstudante[]
    | DocumentoEstudante
    | null;
  matriculas:
    | (Matricula & {
        cursos: Curso | Curso[] | null;
        turmas: Turma | Turma[] | null;
      })[]
    | null;
};

function unico<T>(valor: T | T[] | null | undefined): T | null {
  if (!valor) return null;
  if (Array.isArray(valor)) return valor[0] ?? null;
  return valor;
}

export default async function RevisaoCandidaturaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('estudantes')
    .select(
      '*, utilizadores!inner (*), documentos_estudante (*), matriculas (*, cursos (*), turmas (*))',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[admin/candidaturas] Falha ao carregar estudante:', {
      id,
      mensagem: error.message,
      codigo: error.code,
      detalhe: error.details,
      sugestao: error.hint,
    });
  }

  if (!data) notFound();

  const estudante = data as unknown as EstudanteDetalhe;
  const utilizador = unico(estudante.utilizadores);
  const documentosBrutos = estudante.documentos_estudante;
  const documentos = Array.isArray(documentosBrutos)
    ? documentosBrutos
    : documentosBrutos
      ? [documentosBrutos]
      : [];

  const matriculas = (estudante.matriculas ?? []).slice().sort((a, b) =>
    b.criado_em.localeCompare(a.criado_em),
  );
  const matricula = matriculas[0] ?? null;
  const curso = unico(matricula?.cursos ?? null);

  const { data: turmasData } = matricula
    ? await supabase
        .from('turmas')
        .select('id, codigo, nome, data_inicio, data_fim, estado')
        .eq('curso_id', matricula.curso_id)
        .order('data_inicio', { ascending: true })
    : { data: [] };

  const turmas = (turmasData as Pick<
    Turma,
    'id' | 'codigo' | 'nome' | 'data_inicio' | 'data_fim' | 'estado'
  >[]) ?? [];

  const urls = await urlsAssinadas(
    'documentos',
    documentos.map((documento) => documento.url_ficheiro),
  );

  const tipos = ['BI', 'FOTO', 'CERTIFICADO'] as const;
  const todosAprovados = tipos.every((tipo) =>
    documentos.some(
      (documento) =>
        documento.tipo === tipo && documento.estado_validacao === 'aprovado',
    ),
  );

  return (
    <div className="space-y-6">
      <Link
        href="/admin/candidaturas"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar às candidaturas
      </Link>

      <PageHeader
        titulo={utilizador?.nome ?? 'Candidatura'}
        descricao={`Candidatura submetida em ${formatarData(
          matricula?.criado_em ?? estudante.criado_em,
        )}`}
        acoes={
          <div className="flex flex-wrap items-center gap-2">
            {estudante.numero_estudante ? (
              <Badge tone="azul">{estudante.numero_estudante}</Badge>
            ) : (
              <Badge tone="cinza">Nº a atribuir</Badge>
            )}
            {matricula ? <EstadoBadge estado={matricula.estado} /> : null}
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Documentação</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Abra cada ficheiro e registe a decisão. Em caso de rejeição, a
                observação é enviada ao estudante.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {tipos.map((tipo) => {
                const documento = documentos.find((item) => item.tipo === tipo);
                if (!documento) {
                  return (
                    <div
                      key={tipo}
                      className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4"
                    >
                      <p className="text-sm font-semibold text-slate-700">
                        {NOMES_DOCUMENTOS[tipo]}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Documento não enviado.
                      </p>
                    </div>
                  );
                }

                return (
                  <ValidarDocumentoForm
                    key={documento.id}
                    documentoId={documento.id}
                    tipoLabel={NOMES_DOCUMENTOS[documento.tipo]}
                    estadoActual={documento.estado_validacao}
                    observacao={documento.observacao}
                    url={urls[documento.url_ficheiro] ?? null}
                    nomeFicheiro={documento.nome_ficheiro}
                  />
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Histórico de matrículas</CardTitle>
            </CardHeader>
            <CardContent>
              {matriculas.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Sem matrículas associadas a este estudante.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {matriculas.map((item) => {
                    const cursoItem = unico(item.cursos);
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-800">
                            {cursoItem?.nome ?? 'Curso'}
                          </p>
                          <p className="text-xs text-slate-500">
                            Matrícula de {formatarData(item.data_matricula)}
                          </p>
                        </div>
                        <EstadoBadge estado={item.estado} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Dados do candidato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-3 pb-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-azul-claro text-sm font-bold text-azul-escuro">
                  {iniciais(utilizador?.nome)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {utilizador?.nome ?? '—'}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {utilizador?.email ?? '—'}
                  </p>
                </div>
              </div>

              <p className="flex items-center gap-2 text-slate-600">
                <Phone className="h-4 w-4 shrink-0 text-azul-principal" />
                {estudante.telefone ?? 'Sem telefone'}
              </p>
              <p className="flex items-center gap-2 text-slate-600">
                <UserRound className="h-4 w-4 shrink-0 text-azul-principal" />
                B.I.: {estudante.bi_numero ?? '—'}
              </p>
              <p className="flex items-center gap-2 text-slate-600">
                <CalendarDays className="h-4 w-4 shrink-0 text-azul-principal" />
                Nascimento: {formatarData(estudante.data_nascimento)}
              </p>
              <p className="flex items-start gap-2 text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-azul-principal" />
                <span>
                  {estudante.endereco ?? 'Endereço não indicado'}
                  {estudante.provincia ? `, ${estudante.provincia}` : ''}
                </span>
              </p>
              <p className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 shrink-0 text-azul-principal" />
                <span className="truncate">{utilizador?.email ?? '—'}</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Matrícula</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {matricula ? (
                <>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <GraduationCap className="h-4 w-4 text-azul-principal" />
                      {curso?.nome ?? 'Curso'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {curso
                        ? `${curso.carga_horaria} horas · nota mínima ${curso.nota_minima_aprovacao}/20 · frequência mínima ${curso.frequencia_minima}%`
                        : 'Critérios definidos no curso.'}
                    </p>
                  </div>

                  <AprovarMatriculaForm
                    matriculaId={matricula.id}
                    turmas={turmas.map((turma) => ({
                      id: turma.id,
                      codigo: turma.codigo,
                      nome: turma.nome,
                    }))}
                    todosAprovados={todosAprovados}
                    estadoMatricula={matricula.estado}
                    turmaActual={matricula.turma_id}
                  />
                </>
              ) : (
                <Alert tone="warning" titulo="Sem matrícula">
                  Este estudante não tem uma matrícula associada.
                </Alert>
              )}
            </CardContent>
          </Card>

          <div className="rounded-2xl border border-blue-100 bg-azul-claro/50 p-4 text-xs leading-relaxed text-slate-600">
            <p className="flex items-center gap-2 font-semibold text-azul-escuro">
              <FileText className="h-4 w-4" />
              Checklist de aprovação
            </p>
            <ul className="mt-2 space-y-1.5">
              {tipos.map((tipo) => {
                const documento = documentos.find((item) => item.tipo === tipo);
                const aprovado = documento?.estado_validacao === 'aprovado';
                return (
                  <li key={tipo} className="flex items-center gap-2">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        aprovado ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    {NOMES_DOCUMENTOS[tipo]}:{' '}
                    {aprovado ? 'aprovado' : 'pendente'}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
