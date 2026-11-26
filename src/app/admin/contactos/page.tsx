import type { Metadata } from 'next';
import { CheckCircle2, Inbox, Mail, Phone } from 'lucide-react';
import { Badge, EstadoBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { marcarPedidoRespondido } from '@/app/actions/admin/contactos';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { formatarDataHora } from '@/lib/format';
import type { PedidoContacto } from '@/types/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pedidos de contacto',
};

export default async function AdminContactosPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from('pedidos_contacto')
    .select('*')
    .order('criado_em', { ascending: false });

  const pedidos = (data as PedidoContacto[]) ?? [];
  const novos = pedidos.filter((pedido) => pedido.estado === 'novo').length;

  return (
    <div className="space-y-6">
      <PageHeader
        titulo="Pedidos de contacto"
        descricao="Pedidos enviados pelo formulário “Contacte-nos” do portal do aluno."
        acoes={
          <Badge tone={novos > 0 ? 'ambar' : 'verde'}>
            {novos} novo(s) · {pedidos.length} total
          </Badge>
        }
      />

      {pedidos.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Inbox className="h-5 w-5" />}
              titulo="Sem pedidos de contacto"
              descricao="Os pedidos submetidos pelos estudantes aparecem aqui."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {pedidos.map((pedido) => (
            <Card key={pedido.id}>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {pedido.assunto}
                      </p>
                      <EstadoBadge estado={pedido.estado} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {pedido.nome} · {formatarDataHora(pedido.criado_em)}
                    </p>
                  </div>
                  {pedido.estado !== 'respondido' ? (
                    <form action={marcarPedidoRespondido}>
                      <input type="hidden" name="pedido_id" value={pedido.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Marcar como respondido
                      </button>
                    </form>
                  ) : null}
                </div>

                <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">
                  {pedido.mensagem}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <a
                    href={`mailto:${pedido.email}?subject=${encodeURIComponent(
                      `Resposta: ${pedido.assunto}`,
                    )}`}
                    className="inline-flex items-center gap-1.5 font-medium text-azul-principal hover:text-azul-escuro"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {pedido.email}
                  </a>
                  {pedido.telefone ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" />
                      {pedido.telefone}
                    </span>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
