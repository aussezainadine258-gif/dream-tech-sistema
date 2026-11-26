import 'server-only';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import {
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from '@/lib/env';

/**
 * Cliente com a chave service_role.
 * Só pode ser importado do lado do servidor. Ignora RLS, por isso todas as
 * verificações de permissão devem ser feitas antes de o utilizar.
 */
export function createAdminClient() {
  return createSupabaseClient(
    getSupabaseUrl(),
    getSupabaseServiceRoleKey(),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
