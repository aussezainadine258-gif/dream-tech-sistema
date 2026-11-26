import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sessao = await requireAdmin();

  return (
    <AppShell
      perfil="admin"
      nome={sessao.utilizador.nome}
      email={sessao.utilizador.email}
    >
      {children}
    </AppShell>
  );
}
