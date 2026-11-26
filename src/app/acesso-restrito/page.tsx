import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, LockKeyhole, LogOut, ShieldAlert } from 'lucide-react';
import { sair } from '@/app/actions/auth';
import { Brand } from '@/components/brand';
import { buttonClasses } from '@/components/ui/button';
import { getSessao } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Acesso restrito',
};

export default async function AcessoRestritoPage() {
  let sessao = null;
  try {
    sessao = await getSessao();
  } catch {
    sessao = null;
  }

  const perfil = sessao?.utilizador.perfil;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-20 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/">
            <Brand />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-azul-principal"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-azul-claro text-azul-escuro">
            {perfil === 'formador' ? (
              <LockKeyhole className="h-7 w-7" />
            ) : (
              <ShieldAlert className="h-7 w-7" />
            )}
          </span>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            {perfil === 'formador'
              ? 'Área do formador em preparação'
              : 'Área não disponível'}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            {perfil === 'formador'
              ? 'A área de formador será disponibilizada numa fase seguinte do projecto. Para já, a gestão de turmas e pautas é feita pela coordenação.'
              : perfil
                ? 'O seu perfil não tem acesso a esta área. Contacte a secretaria se acredita que se trata de um erro.'
                : 'Precisa de iniciar sessão para aceder a esta área.'}
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {perfil === 'admin' ? (
              <Link href="/admin" className={buttonClasses()}>
                Ir para a administração
              </Link>
            ) : null}
            {perfil === 'aluno' ? (
              <Link href="/portal" className={buttonClasses()}>
                Ir para o portal do aluno
              </Link>
            ) : null}
            {!sessao ? (
              <Link href="/login" className={buttonClasses()}>
                Iniciar sessão
              </Link>
            ) : null}
            <Link
              href="/"
              className={buttonClasses({ variant: 'secondary' })}
            >
              Voltar ao site
            </Link>
          </div>

          {sessao ? (
            <form action={sair} className="mt-5">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Terminar sessão
              </button>
            </form>
          ) : null}
        </div>
      </main>
    </div>
  );
}
