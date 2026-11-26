import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Info,
  Mail,
  MapPin,
  MessagesSquare,
  Phone,
  TriangleAlert,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { createClient } from '@/lib/supabase/server';
import {
  getEstudanteDoUtilizador,
  requireAluno,
} from '@/lib/auth';
import {
  ESTADO_LABELS,
  NOMES_DOCUMENTOS,
  SITE,
} from '@/lib/constants';
import {
  formatarData,
  formatarDataHora,
  formatarHora,
  primeiroNome,
} from '@/lib/format';
import type {
  Aula,
  Curso,
  DocumentoEstudante,
  Matricula,
  Nota,
  Notificacao,
  Turma,
} from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Página inicial',
};

type MatriculaDetalhe = Matricula & {
  cursos: Curso | null;
  turmas: (Turma & { formadores: { nome: string } | null }) | null;
};

type AulaDetalhe = Aula & { disciplinas: { nome: string } | null };

const ICONE_NOTIFICACAO: Record<string, typeof Info> = {
  info: Info,
  sucesso: CheckCircle2,
  alerta: TriangleAlert,
  erro: AlertCircle,
};

export default async function PortalDashboardPage() {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) redirect('/acesso-restrito');

  const supabase = await createClient();

  const { data: matriculasData } = await supabase
    .from('matriculas')
    .select(
      '*, cursos (*), turmas (*, formadores:utilizadores!turmas_formador_id_fkey (nome))',
    )
    .eq('estudante_id', estudante.id)
    .order('criado_em', { ascending: false })
    .limit(1);

  const matricula = (matriculasData?.[0] ?? null) as MatriculaDetalhe | null;
  const matriculaId =
    matricula?.id ?? '00000000-0000-0000-0000-000000000000';
  const turmaId = matricula?.turma_id ?? '00000000-0000-0000-0000-000000000000';

  const [
    { data: documentosData },
    { data: notificacoesData },
    { data: notasData },
    { data: aulasData },
    { count: totalDisciplinas },
  ] = await Promise.all([
    supabase
      .from('documentos_estudante')
      .select('*')
      .eq('estudante_id', estudante.id),
    supabase
      .from('notificacoes')
      .select('*')
      .eq('utilizador_id', sessao.userId)
      .order('criado_em', { ascending: false })
      .limit(4),
    supabase.from('notas').select('*').eq('matricula_id', matriculaId),
    supabase
      .from('aulas')
      .select('*, disciplinas (nome)')
      .eq('turma_id', turmaId)
      .gte('data_hora', new Date().toISOString())
      .order('data_hora')
      .limit(3),
    matricula
      ? supabase
          .from('disciplinas')
          .select('id', { count: 'exact', head: true })
          .eq('curso_id', matricula.curso_id)
      : Promise.resolve({ count: 0 }),
  ]);

  const documentos = (documentosData as DocumentoEstudante[]) ?? [];
  const notificacoes = (notificacoesData as Notificacao[]) ?? [];
  const notas = (notasData as Nota[]) ?? [];
  const aulas = (aulasData as AulaDetalhe[]) ?? [];

  const documentosRejeitados = documentos.filter(
    (documento) => documento.estado_validacao === 'rejeitado',
  );
  const modulosAprovados = notas.filter((nota) => nota.aprovado === true).length;
  const progresso =
    totalDisciplinas && totalDisciplinas > 0
      ? Math.round((modulosAprovados / totalDisciplinas) * 100)
      : 0;


  return (
    <div className="space-y-6">
      <PageHeader
        titulo={`Olá, ${primeiroNome(sessao.utilizador.nome)}`}
        descricao="Acompanhe aqui o estado da sua matrícula, aulas e comunicação com a secretaria."
        acoes={
          <Link
            href="/portal/documentos"
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            <FileText className="h-4 w-4" />
            Os meus documentos
          </Link>
        }
      />

      {documentosRejeitados.length > 0 ? (
        <Alert
          tone="warning"
          titulo="Existem documentos que precisam de correcção"
        >
          <p>
            {documentosRejeitados.length === 1
              ? 'Um dos seus documentos foi rejeitado.'
              : `${documentosRejeitados.length} documentos foram rejeitados.`}{' '}
            Consulte a observação da secretaria e reenvie os ficheiros corrigidos.
          </p>
          <Link
            href="/portal/documentos"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 underline underline-offset-2"
          >
            Corrigir documentos
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Alert>
      ) : null}

      {matricula?.estado === 'pendente' && documentosRejeitados.length === 0 ? (
        <Alert tone="info" titulo="Candidatura em análise">
          A sua candidatura foi recebida. A secretaria está a validar os documentos
          e irá notificá-lo assim que a matrícula for activada.
        </Alert>
      ) : null}

      {matricula?.estado === 'bloqueada' ? (
        <Alert tone="error" titulo="Matrícula bloqueada">
          A sua matrícula encontra-se temporariamente bloqueada. Contacte a
          secretaria para regularizar a situação.
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Matrícula */}
          {matricula ? (
            <section className="overflow-hidden rounded-2xl bg-azul-escuro text-white shadow-card">
              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">
                      Curso em que está inscrito
                    </p>
                    <h2 className="mt-1.5 text-xl font-bold sm:text-2xl">
                      {matricula.cursos?.nome ?? 'Curso'}
                    </h2>
                  </div>
                  <Badge tone="branco">
                    {ESTADO_LABELS[matricula.estado] ?? matricula.estado}
                  </Badge>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-blue-200">
                      Nº de estudante
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold">
                      {estudante.numero_estudante ?? 'A atribuir'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-blue-200">
                      Turma
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold">
                      {matricula.turmas?.codigo ?? 'A designar'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-blue-200">
                      Horário
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold">
                      {matricula.turmas?.horario ?? 'A informar'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wide text-blue-200">
                      Data de matrícula
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatarData(matricula.data_matricula)}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs text-blue-100">
                    <span>Progresso no curso</span>
                    <span className="font-semibold text-white">
                      {progresso}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{ width: `${progresso}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-blue-200">
                    {notas.length === 0
                      ? 'As notas serão publicadas pela secretaria ao longo da formação.'
                      : `${modulosAprovados} de ${totalDisciplinas ?? 0} módulos aprovados.`}
                  </p>
                </div>

                {matricula.turmas?.formadores?.nome ? (
                  <p className="mt-4 flex items-center gap-2 text-xs text-blue-100">
                    <GraduationCap className="h-3.5 w-3.5 text-blue-300" />
                    Formador(a): {matricula.turmas.formadores.nome}
                  </p>
                ) : null}
              </div>
            </section>
          ) : (
            <Card>
              <CardContent>
                <EmptyState
                  icon={<GraduationCap className="h-5 w-5" />}
                  titulo="Ainda não tem uma matrícula registada"
                  descricao="Se submeteu uma candidatura recentemente, aguarde a validação da secretaria. Caso contrário, contacte-nos."
                  acao={
                    <Link
                      href="/portal/contacto"
                      className={buttonClasses({ size: 'sm' })}
                    >
                      Contactar a secretaria
                    </Link>
                  }
                />
              </CardContent>
            </Card>
          )}

          {/* Próximas aulas */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>Próximas aulas</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Sessões agendadas para a sua turma.
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                <CalendarDays className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              {aulas.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-5 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    Ainda não há aulas agendadas
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {matricula?.turmas?.horario
                      ? `Horário da turma: ${matricula.turmas.horario}.`
                      : 'A secretaria irá publicar o calendário de aulas em breve.'}
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {aulas.map((aula) => {
                    const dataAula = new Date(aula.data_hora);
                    const dia = new Intl.DateTimeFormat('pt-PT', {
                      weekday: 'short',
                      day: '2-digit',
                      month: 'short',
                      timeZone: 'Africa/Maputo',
                    }).format(dataAula);
                    return (
                      <li
                        key={aula.id}
                        className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                          <CalendarDays className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {aula.tema ??
                              aula.disciplinas?.nome ??
                              'Sessão de formação'}
                          </p>
                          <p className="mt-0.5 text-xs capitalize text-slate-500">
                            {dia} · {formatarHora(aula.data_hora)} ·{' '}
                            {aula.duracao_minutos} min
                          </p>
                          {aula.local ? (
                            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3" />
                              {aula.local}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* O módulo financeiro (propinas, pagamentos e comprovativos)
              será disponibilizado na Fase 2. */}
        </div>

        {/* Coluna lateral */}
        <div className="space-y-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Avisos rápidos</CardTitle>
              <Link
                href="/portal/notificacoes"
                className="text-xs font-semibold text-azul-principal hover:text-azul-escuro"
              >
                Ver todas
              </Link>
            </CardHeader>
            <CardContent>
              {notificacoes.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Sem notificações por agora.
                </p>
              ) : (
                <ul className="space-y-3">
                  {notificacoes.map((notificacao) => {
                    const Icone =
                      ICONE_NOTIFICACAO[notificacao.tipo] ?? Info;
                    return (
                      <li key={notificacao.id} className="flex gap-3">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            notificacao.lida
                              ? 'bg-slate-100 text-slate-500'
                              : 'bg-azul-claro text-azul-principal'
                          }`}
                        >
                          <Icone className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                            <span className="truncate">{notificacao.titulo}</span>
                            {!notificacao.lida ? (
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-azul-principal" />
                            ) : null}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                            {notificacao.mensagem}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {formatarDataHora(notificacao.criado_em)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Documentos</CardTitle>
              <Link
                href="/portal/documentos"
                className="text-xs font-semibold text-azul-principal hover:text-azul-escuro"
              >
                Gerir
              </Link>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {(['BI', 'FOTO', 'CERTIFICADO'] as const).map((tipo) => {
                  const documento = documentos.find(
                    (item) => item.tipo === tipo,
                  );
                  return (
                    <li
                      key={tipo}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                    >
                      <span className="truncate text-xs text-slate-600">
                        {NOMES_DOCUMENTOS[tipo]}
                      </span>
                      {documento ? (
                        <EstadoBadge estado={documento.estado_validacao} />
                      ) : (
                        <Badge tone="cinza">Em falta</Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Precisa de ajuda?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-600">
              <p className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-azul-principal" />
                <span className="break-all">{SITE.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-azul-principal" />
                {SITE.telefone}
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-azul-principal" />
                {SITE.horario}
              </p>
              <div className="flex gap-2 pt-1">
                <Link
                  href="/portal/mensagens"
                  className={buttonClasses({
                    size: 'sm',
                    variant: 'secondary',
                    className: 'flex-1',
                  })}
                >
                  <MessagesSquare className="h-3.5 w-3.5" />
                  Mensagens
                </Link>
                <Link
                  href="/portal/contacto"
                  className={buttonClasses({ size: 'sm', className: 'flex-1' })}
                >
                  Contacto
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="rounded-2xl border border-blue-100 bg-azul-claro/50 p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-azul-escuro">
              <BookOpen className="h-4 w-4" />
              Documentos úteis
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Regulamento interno, calendário académico, horários e manuais estão
              disponíveis para download.
            </p>
            <Link
              href="/portal/documentos"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-azul-principal"
            >
              Consultar
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
