import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  FileCheck2,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import { Alert } from '@/components/ui/alert';
import { buttonClasses } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { SITE } from '@/lib/constants';
import { formatarNumero } from '@/lib/format';
import { CandidaturaForm } from './candidatura-form';
import type { Curso } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Candidatura online',
  description:
    'Submeta a sua candidatura aos cursos de curta duração da Associação Dream Tech.',
};

async function carregarCursos(): Promise<
  Pick<Curso, 'id' | 'nome' | 'carga_horaria'>[]
> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('cursos')
      .select('id, nome, carga_horaria')
      .eq('ativo', true)
      .order('nome');
    return (data as Curso[]) ?? [];
  } catch {
    return [];
  }
}

export default async function CandidaturaPage({
  searchParams,
}: {
  searchParams: Promise<{ curso?: string }>;
}) {
  const [parametros, cursos] = await Promise.all([
    searchParams,
    carregarCursos(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Dream Tech — início">
            <Brand />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal sm:inline-flex"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar ao site
            </Link>
            <Link
              href="/login"
              className={buttonClasses({ variant: 'secondary', size: 'sm' })}
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-azul-escuro">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
            <GraduationCap className="h-3.5 w-3.5" />
            Candidatura · Cursos de curta duração
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Submeta a sua candidatura
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/85">
            Preencha os dados pessoais, escolha o curso e anexe os três documentos
            obrigatórios. A secretaria irá validar a informação e comunicar a
            decisão pela plataforma.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {cursos.length === 0 ? (
          <div className="mx-auto max-w-2xl">
            <Alert tone="warning" titulo="Candidaturas temporariamente indisponíveis">
              Não foi possível carregar a oferta formativa. Contacte a secretaria
              para conhecer os próximos cursos e datas de início.
            </Alert>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${SITE.email}`}
                className={buttonClasses({ variant: 'primary' })}
              >
                <Mail className="h-4 w-4" />
                {SITE.email}
              </a>
              <a
                href={`tel:${SITE.telefone.replace(/\s/g, '')}`}
                className={buttonClasses({ variant: 'secondary' })}
              >
                <Phone className="h-4 w-4" />
                {SITE.telefone}
              </a>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <CandidaturaForm
              cursos={cursos}
              cursoInicial={parametros.curso ?? ''}
            />

            <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
                    <FileCheck2 className="h-4 w-4" />
                  </span>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Documentos obrigatórios
                  </h2>
                </div>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li>
                    <p className="font-medium text-slate-800">Cópia do B.I.</p>
                    <p className="text-xs text-slate-500">
                      Frente e verso, em PDF ou imagem legível.
                    </p>
                  </li>
                  <li>
                    <p className="font-medium text-slate-800">
                      Fotografia tipo passe
                    </p>
                    <p className="text-xs text-slate-500">
                      Uma fotografia recente ou ficheiro digital de alta resolução.
                    </p>
                  </li>
                  <li>
                    <p className="font-medium text-slate-800">
                      Certificado de habilitações
                    </p>
                    <p className="text-xs text-slate-500">
                      10.ª ou 12.ª classe, conforme o curso escolhido.
                    </p>
                  </li>
                </ul>
                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
                  Formatos aceites: PDF, JPG ou PNG. Tamanho máximo: 5 MB por
                  ficheiro.
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-azul-principal" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Privacidade
                  </h2>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Os documentos são guardados em armazenamento seguro, acessível
                  apenas à secretaria e à coordenação. Os dados são utilizados
                  exclusivamente para a gestão da candidatura e da matrícula.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <h2 className="text-sm font-semibold text-slate-900">
                  Precisa de ajuda?
                </h2>
                <ul className="mt-3 space-y-2 text-xs text-slate-500">
                  <li className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-azul-principal" />
                    {SITE.email}
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-azul-principal" />
                    {SITE.telefone}
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-azul-principal" />
                    {SITE.horario}
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {SITE.nomeCompleto}
          </p>
          <p>Maputo, Moçambique · Valores em MZN</p>
        </div>
      </footer>
    </div>
  );
}
