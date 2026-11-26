'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { texto } from '@/lib/action-utils';

export async function marcarPedidoRespondido(formData: FormData): Promise<void> {
  const sessao = await requireAdmin();
  const pedidoId = texto(formData, 'pedido_id');
  if (!pedidoId) return;

  const admin = createAdminClient();
  await admin
    .from('pedidos_contacto')
    .update({
      estado: 'respondido',
      respondido_por: sessao.userId,
      respondido_em: new Date().toISOString(),
    })
    .eq('id', pedidoId);

  revalidatePath('/admin/contactos');
  revalidatePath('/admin');
}
