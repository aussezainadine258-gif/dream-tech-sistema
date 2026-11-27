import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileCheck2,
  GraduationCap,
  LogIn,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import { HeroImagem } from '@/components/hero-imagem';
import { buttonClasses } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { SITE } from '@/lib/constants';
import { formatarNumero } from '@/lib/format';
import type { Curso } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Formação de curta duração',
  description:
    'Candidate-se aos cursos de curta duração da Associação Dream Tech. Candidatura online, documentos digitais e acompanhamento próximo.',
};

async function carregarCursos(): Promise<Pick<
  Curso,
  'id' | 'nome' | 'descricao' | 'carga_horaria' | 'prerequisitos_texto'
>[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('cursos')
      .select('id, nome, descricao, carga_horaria, prerequisitos_texto')
      .eq('ativo', true)
      .order('nome');
    return (data as Curso[]) ?? [];
  } catch {
    return [];
  }
}

export default async function PaginaInicial() {
  const cursos = await carregarCursos();

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Dream Tech — início">
            <Brand />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#cursos" className="transition-colors hover:text-azul-principal">
              Cursos
            </a>
            <a
              href="#como-funciona"
              className="transition-colors hover:text-azul-principal"
            >
              Como funciona
            </a>
            <a
              href="#contactos"
              className="transition-colors hover:text-azul-principal"
            >
              Contactos
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className={buttonClasses({ variant: 'ghost', size: 'sm' })}
            >
              <LogIn className="h-4 w-4" />
              Entrar
            </Link>
            <Link
              href="/candidatura"
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              Candidatar-me
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-azul-escuro">
          <HeroImagem />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1E3A8A]/90 to-[#1D4ED8]/90 sm:from-[#1E3A8A]/95 sm:to-[#1D4ED8]/70" />
          <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-azul-principal/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 -left-24 h-[26rem] w-[26rem] rounded-full bg-blue-500/20 blur-3xl" />
          <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
            <div className="animate-aparecer">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-blue-100">
                <MapPin className="h-3.5 w-3.5" />
                Associação Dream Tech · Maputo
              </span>
              <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Formação prática que abre portas.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
                Cursos de curta duração desenhados para o mercado de trabalho.
                Faça a candidatura online, envie os documentos e acompanhe todo o
                processo numa plataforma simples e segura.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/candidatura"
                  className={buttonClasses({
                    size: 'lg',
                    className:
                      '!bg-white !text-azul-escuro hover:!bg-blue-50',
                  })}
                >
                  Fazer candidatura
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className={buttonClasses({
                    size: 'lg',
                    variant: 'ghost',
                    className:
                      'border border-white/20 text-white hover:bg-white/10 hover:text-white',
                  })}
                >
                  Já sou estudante
                </Link>
              </div>

              <ul className="mt-10 grid gap-3 text-sm text-blue-100 sm:grid-cols-2">
                {[
                  'Candidatura 100% online',
                  'Documentos validados pela secretaria',
                  'Acompanhamento do percurso',
                  'Avisos e mensagens num só lugar',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="animate-aparecer lg:justify-self-end">
              <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white/10 p-6 shadow-elevar backdrop-blur sm:p-8">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">
                    Como funciona a candidatura
                  </p>
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-blue-100">
                    3 passos
                  </span>
                </div>

                <ol className="mt-6 space-y-5">
                  {[
                    {
                      n: '01',
                      titulo: 'Preencha os seus dados',
                      texto:
                        'Escolha o curso pretendido e indique os dados pessoais e de contacto.',
                    },
                    {
                      n: '02',
                      titulo: 'Anexe os documentos',
                      texto:
                        'B.I., fotografia tipo passe e certificado de habilitações, em PDF ou imagem.',
                    },
                    {
                      n: '03',
                      titulo: 'Aguarde validação',
                      texto:
                        'A secretaria analisa os documentos e activa a matrícula com o seu número de estudante.',
                    },
                  ].map((passo) => (
                    <li key={passo.n} className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xs font-bold text-white">
                        {passo.n}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {passo.titulo}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-blue-100/80">
                          {passo.texto}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-7 flex items-start gap-3 rounded-xl bg-white/10 p-3.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-200" />
                  <p className="text-xs leading-relaxed text-blue-100">
                    Os seus ficheiros são guardados em armazenamento seguro e só
                    são visíveis para a secretaria.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Faixa de confiança */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
            {[
              {
                icone: BookOpen,
                titulo: 'Cursos de curta duração',
                texto: 'Formação focada e aplicada ao dia-a-dia profissional.',
              },
              {
                icone: Users,
                titulo: 'Secretaria digital',
                texto: 'Documentos, mensagens e avisos num único portal.',
              },
              {
                icone: CalendarDays,
                titulo: 'Acompanhamento próximo',
                texto: 'Turmas, horários e próximas aulas sempre visíveis.',
              },
            ].map((item) => {
              const Icone = item.icone;
              return (
                <div key={item.titulo} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                    <Icone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.titulo}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      {item.texto}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cursos */}
        <section id="cursos" className="scroll-mt-24 bg-slate-50/70 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azul-principal">
                Oferta formativa
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Cursos disponíveis
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Consulte a carga horária e os pré-requisitos de cada curso antes de
                submeter a sua candidatura.
              </p>
            </div>

            {cursos.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <GraduationCap className="mx-auto h-8 w-8 text-azul-principal" />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  A oferta formativa está a ser actualizada
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Contacte a secretaria para conhecer os próximos cursos e datas de
                  início.
                </p>
                <a
                  href={`mailto:${SITE.email}`}
                  className={buttonClasses({
                    variant: 'secondary',
                    size: 'sm',
                    className: 'mt-4',
                  })}
                >
                  <Mail className="h-4 w-4" />
                  Falar com a secretaria
                </a>
              </div>
            ) : (
              <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {cursos.map((curso) => (
                  <article
                    key={curso.id}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-shadow hover:shadow-elevar"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">
                      {curso.nome}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">
                      {curso.descricao ??
                        'Formação de curta duração orientada para a prática.'}
                    </p>

                    <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-azul-principal" />
                        Carga horária: {formatarNumero(curso.carga_horaria)} horas
                      </p>
                      <p className="flex items-start gap-2">
                        <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-azul-principal" />
                        <span>
                          Pré-requisitos:{' '}
                          {curso.prerequisitos_texto ??
                            'Consultar a secretaria.'}
                        </span>
                      </p>
                    </div>

                    <Link
                      href={`/candidatura?curso=${curso.id}`}
                      className={buttonClasses({
                        variant: 'secondary',
                        size: 'sm',
                        className: 'mt-5 w-full',
                      })}
                    >
                      Candidatar-me
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="scroll-mt-24 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azul-principal">
                Processo simples
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Da candidatura à matrícula
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Tudo o que precisa para começar, sem deslocações desnecessárias.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {[
                {
                  n: '1',
                  icone: FileCheck2,
                  titulo: 'Candidatura online',
                  texto:
                    'Preencha o formulário público e anexe o B.I., a fotografia e o certificado de habilitações.',
                },
                {
                  n: '2',
                  icone: ShieldCheck,
                  titulo: 'Validação de documentos',
                  texto:
                    'A secretaria revê cada documento. Se algo estiver incorrecto, receberá uma observação e poderá reenviar.',
                },
                {
                  n: '3',
                  icone: GraduationCap,
                  titulo: 'Matrícula activa',
                  texto:
                    'Com a documentação aprovada, a matrícula é activada e recebe o seu número de estudante e acesso ao portal.',
                },
              ].map((passo) => {
                const Icone = passo.icone;
                return (
                  <div
                    key={passo.n}
                    className="relative rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
                  >
                    <span className="absolute right-5 top-5 text-4xl font-bold text-azul-claro">
                      {passo.n}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-azul-principal shadow-sm">
                      <Icone className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      {passo.titulo}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {passo.texto}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-azul-claro/70 py-14">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-azul-escuro sm:text-3xl">
                Pronto para dar o próximo passo?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                A candidatura demora poucos minutos. Precisará apenas dos seus
                documentos digitalizados.
              </p>
            </div>
            <Link
              href="/candidatura"
              className={buttonClasses({ size: 'lg', className: 'shrink-0' })}
            >
              Submeter candidatura
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer id="contactos" className="scroll-mt-24 bg-azul-escuro text-blue-100">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <Brand escuro />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-blue-100/80">
              {SITE.descricao}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
              Contactos
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                {SITE.endereco}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-300" />
                {SITE.telefone}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-300" />
                {SITE.email}
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
              Atendimento
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                {SITE.horario}
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                {SITE.horarioSabado}
              </li>
            </ul>
            <Link
              href="/login"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-200"
            >
              Área reservada
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-blue-200/70 sm:flex-row sm:px-6 lg:px-8">
            <p>
              © {new Date().getFullYear()} {SITE.nomeCompleto}. Todos os direitos
              reservados.
            </p>
            <p>Maputo, Moçambique · Valores em MZN</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
