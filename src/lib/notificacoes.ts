import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Cria uma notificação para um utilizador.
 * Deve ser chamado com o cliente service_role ou por um administrador.
 */
export async function notificarUtilizador(
  admin: SupabaseClient,
  utilizadorId: string,
  titulo: string,
  mensagem: string,
  tipo: 'info' | 'sucesso' | 'alerta' | 'erro' = 'info',
): Promise<void> {
  try {
    await admin.from('notificacoes').insert({
      utilizador_id: utilizadorId,
      titulo,
      mensagem,
      tipo,
    });
  } catch {
    // Uma falha de notificação não deve interromper a operação principal.
  }
}

export async function notificarAdmins(
  admin: SupabaseClient,
  titulo: string,
  mensagem: string,
  tipo: 'info' | 'sucesso' | 'alerta' | 'erro' = 'info',
): Promise<void> {
  try {
    const { data } = await admin
      .from('utilizadores')
      .select('id')
      .eq('perfil', 'admin')
      .eq('ativo', true);

    if (!data || data.length === 0) return;

    await admin.from('notificacoes').insert(
      data.map((item) => ({
        utilizador_id: item.id as string,
        titulo,
        mensagem,
        tipo,
      })),
    );
  } catch {
    // Ignora falhas de notificação.
  }
}
