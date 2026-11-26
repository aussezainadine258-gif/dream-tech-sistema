import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { Brand } from '@/components/brand';
import { getSessao } from '@/lib/auth';
import { SITE } from '@/lib/constants';
import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Acesso à área reservada da plataforma Dream Tech.',
};

export default async function LoginPage() {
  let sessao = null;
  try {
    sessao = await getSessao();
  } catch {
    sessao = null;
  }

  if (sessao) {
    const destino =
      sessao.utilizador.perfil === 'admin'
        ? '/admin'
        : sessao.utilizador.perfil === 'aluno'
          ? '/portal'
          : '/acesso-restrito';
    redirect(destino);
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      {/* Painel azul */}
      <div className="relative hidden overflow-hidden bg-azul-escuro p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-azul-principal/40 blur-3xl" />
        <div className="relative">
          <Link href="/" aria-label="Voltar ao site">
            <Brand escuro />
          </Link>
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
            Área reservada
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-tight text-white xl:text-4xl">
            O seu percurso académico, sempre à mão.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-blue-100/85">
            Consulte o estado da matrícula, documentos, mensagens da secretaria e
            avisos importantes num só lugar.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-blue-100">
            {[
              'Acompanhe a validação dos seus documentos',
              'Fale directamente com a secretaria',
              'Receba avisos sobre aulas e matrículas',
              'Descarregue regulamentos e declarações',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-blue-100">
          <ShieldCheck className="h-5 w-5 shrink-0 text-blue-300" />
          <p>
            Acesso pessoal e seguro. Nunca partilhe as suas credenciais com
            terceiros.
          </p>
        </div>
      </div>

      {/* Formulário */}
      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 lg:hidden">
          <Link href="/" aria-label="Voltar ao site">
            <Brand />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-azul-principal"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azul-principal">
                Dream Tech
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Iniciar sessão
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Introduza o e-mail e a palavra-passe da sua conta.
              </p>
            </div>

            <LoginForm />

            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-medium text-slate-800">
                Ainda não tem conta?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Submeta a sua candidatura online. Depois de criada a conta, poderá
                acompanhar a validação dos documentos.
              </p>
              <Link
                href="/candidatura"
                className="mt-3 inline-flex text-sm font-semibold text-azul-principal hover:text-azul-escuro"
              >
                Ir para a candidatura
              </Link>
            </div>

            <p className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Mail className="h-3.5 w-3.5" />
              Precisa de ajuda? {SITE.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
