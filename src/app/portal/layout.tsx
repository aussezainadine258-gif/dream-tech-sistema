import Link from 'next/link';
import { LogOut, Mail } from 'lucide-react';
import { sair } from '@/app/actions/auth';
import { Brand } from '@/components/brand';
import { AppShell } from '@/components/app-shell';
import { buttonClasses } from '@/components/ui/button';
import {
  contarNotificacoesNaoLidas,
  getEstudanteDoUtilizador,
  requireAluno,
} from '@/lib/auth';
import { SITE } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessao = await requireAluno();
  const estudante = await getEstudanteDoUtilizador(sessao.userId);

  if (!estudante) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-20 max-w-4xl items-center px-4 sm:px-6">
            <Link href="/">
              <Brand />
            </Link>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card sm:p-10">
            <h1 className="text-xl font-bold text-slate-900">
              Registo de estudante não encontrado
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A sua conta existe, mas ainda não tem um registo de estudante
              associado. Contacte a secretaria para regularizar a situação.
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={`mailto:${SITE.email}`}
                className={buttonClasses({ variant: 'primary' })}
              >
                <Mail className="h-4 w-4" />
                Contactar a secretaria
              </a>
              <form action={sair}>
                <button
                  type="submit"
                  className={buttonClasses({
                    variant: 'secondary',
                    className: 'w-full',
                  })}
                >
                  <LogOut className="h-4 w-4" />
                  Terminar sessão
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const naoLidas = await contarNotificacoesNaoLidas(sessao.userId);

  return (
    <AppShell
      perfil="aluno"
      nome={sessao.utilizador.nome}
      email={sessao.utilizador.email}
      numeroEstudante={estudante.numero_estudante}
      naoLidas={naoLidas}
    >
      {children}
    </AppShell>
  );
}
