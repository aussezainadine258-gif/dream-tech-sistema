'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileText,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessagesSquare,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Brand } from '@/components/brand';
import { sair } from '@/app/actions/auth';
import { cn } from '@/lib/utils';
import { iniciais } from '@/lib/format';

type IconeNome =
  | 'inicio'
  | 'documentos'
  | 'mensagens'
  | 'notificacoes'
  | 'contacto'
  | 'candidaturas'
  | 'cursos'
  | 'turmas'
  | 'estudantes'
  | 'uteis'
  | 'pedidos';

const ICONES: Record<IconeNome, LucideIcon> = {
  inicio: LayoutDashboard,
  documentos: FileText,
  mensagens: MessagesSquare,
  notificacoes: Bell,
  contacto: LifeBuoy,
  candidaturas: ClipboardCheck,
  cursos: BookOpen,
  turmas: CalendarDays,
  estudantes: Users,
  uteis: FolderOpen,
  pedidos: Inbox,
};

interface ItemNav {
  href: string;
  label: string;
  icone: IconeNome;
  exact?: boolean;
  badge?: number;
}

const NAV_ALUNO: ItemNav[] = [
  { href: '/portal', label: 'Página inicial', icone: 'inicio', exact: true },
  { href: '/portal/documentos', label: 'Documentos', icone: 'documentos' },
  { href: '/portal/mensagens', label: 'Mensagens', icone: 'mensagens' },
  {
    href: '/portal/notificacoes',
    label: 'Notificações',
    icone: 'notificacoes',
  },
  { href: '/portal/contacto', label: 'Contacte-nos', icone: 'contacto' },
];

const NAV_ADMIN: ItemNav[] = [
  { href: '/admin', label: 'Painel', icone: 'inicio', exact: true },
  { href: '/admin/candidaturas', label: 'Candidaturas', icone: 'candidaturas' },
  { href: '/admin/cursos', label: 'Cursos', icone: 'cursos' },
  { href: '/admin/turmas', label: 'Turmas', icone: 'turmas' },
  { href: '/admin/estudantes', label: 'Estudantes', icone: 'estudantes' },
  { href: '/admin/documentos', label: 'Documentos úteis', icone: 'uteis' },
  { href: '/admin/mensagens', label: 'Mensagens', icone: 'mensagens' },
  { href: '/admin/contactos', label: 'Pedidos de contacto', icone: 'pedidos' },
];

export function AppShell({
  perfil,
  nome,
  email,
  numeroEstudante,
  naoLidas = 0,
  children,
}: {
  perfil: 'aluno' | 'admin';
  nome: string;
  email: string;
  numeroEstudante?: string | null;
  naoLidas?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuAberto, setMenuAberto] = useState(false);
  const itens = perfil === 'admin' ? NAV_ADMIN : NAV_ALUNO;
  const itensComBadge = itens.map((item) =>
    item.icone === 'notificacoes' ? { ...item, badge: naoLidas } : item,
  );

  useEffect(() => {
    setMenuAberto(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuAberto) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [menuAberto]);

  const estaActivo = (item: ItemNav) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const tituloArea = perfil === 'admin' ? 'Administração' : 'Área do aluno';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-azul-escuro lg:flex">
        <div className="flex h-20 items-center border-b border-white/10 px-6">
          <Brand escuro />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6 scrollbar-suave">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-300">
            Menu principal
          </p>
          {itensComBadge.map((item) => {
            const Icone = ICONES[item.icone];
            const activo = estaActivo(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  activo
                    ? 'bg-white/10 text-white'
                    : 'text-blue-100/80 hover:bg-white/5 hover:text-white',
                )}
              >
                <Icone
                  className={cn(
                    'h-[18px] w-[18px] shrink-0',
                    activo ? 'text-white' : 'text-blue-300',
                  )}
                />
                <span className="flex-1">{item.label}</span>
                {item.badge ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-bold text-azul-escuro">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-azul-claro text-sm font-bold text-azul-escuro">
              {iniciais(nome)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{nome}</p>
              <p className="truncate text-xs text-blue-200">
                {numeroEstudante ?? email}
              </p>
            </div>
            <form action={sair}>
              <button
                type="submit"
                title="Terminar sessão"
                aria-label="Terminar sessão"
                className="rounded-lg p-2 text-blue-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Drawer mobile */}
      {menuAberto ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMenuAberto(false)}
          />
          <aside className="relative flex h-full w-[85%] max-w-xs animate-aparecer flex-col bg-azul-escuro shadow-2xl">
            <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
              <Brand escuro />
              <button
                type="button"
                onClick={() => setMenuAberto(false)}
                className="rounded-lg p-2 text-blue-200 hover:bg-white/10 hover:text-white"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5 scrollbar-suave">
              {itensComBadge.map((item) => {
                const Icone = ICONES[item.icone];
                const activo = estaActivo(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium',
                      activo
                        ? 'bg-white/10 text-white'
                        : 'text-blue-100/80 hover:bg-white/5 hover:text-white',
                    )}
                  >
                    <Icone className="h-[18px] w-[18px] text-blue-300" />
                    <span className="flex-1">{item.label}</span>
                    {item.badge ? (
                      <span className="rounded-full bg-white px-1.5 text-[10px] font-bold text-azul-escuro">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-4">
              <p className="truncate text-sm font-semibold text-white">{nome}</p>
              <p className="mb-3 truncate text-xs text-blue-200">
                {numeroEstudante ?? email}
              </p>
              <form action={sair}>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" />
                  Terminar sessão
                </button>
              </form>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Conteúdo */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Brand compacto />
            </div>
            <p className="hidden text-sm font-semibold text-slate-500 lg:block">
              {tituloArea}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {perfil === 'aluno' ? (
              <Link
                href="/portal/notificacoes"
                className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100"
                aria-label="Notificações"
              >
                <Bell className="h-5 w-5" />
                {naoLidas > 0 ? (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-azul-principal px-1 text-[9px] font-bold text-white">
                    {naoLidas > 9 ? '9+' : naoLidas}
                  </span>
                ) : null}
              </Link>
            ) : null}
            <div className="hidden text-right sm:block">
              <p className="max-w-[180px] truncate text-sm font-semibold text-slate-800">
                {nome}
              </p>
              <p className="max-w-[180px] truncate text-xs text-slate-500">
                {perfil === 'admin' ? 'Administrador' : 'Estudante'}
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-azul-claro text-xs font-bold text-azul-escuro">
              {iniciais(nome)}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Navegação inferior mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="grid grid-cols-4">
          {itensComBadge.slice(0, 4).map((item) => {
            const Icone = ICONES[item.icone];
            const activo = estaActivo(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium',
                  activo ? 'text-azul-principal' : 'text-slate-500',
                )}
              >
                <Icone className="h-5 w-5" />
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="absolute right-1/4 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-azul-principal px-1 text-[9px] font-bold text-white">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
