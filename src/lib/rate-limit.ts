import 'server-only';
import { headers } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Rate limiting por IP (e, opcionalmente, por conta) guardado em Postgres.
 *
 * A função SQL `consumir_rate_limit` é security definer e só está acessível
 * ao service_role. Se a migração 0006 ainda não estiver aplicada — ou se a
 * base de dados estiver indisponível — o pedido é permitido e o erro fica
 * registado, para não bloquear o acesso legítimo. A protecção efectiva só
 * fica activa depois de correr a 0006.
 */

const JANELA_MAXIMA = 60 * 60; // 1 hora

export async function obterIp(): Promise<string> {
  const cabecalhos = await headers();

  // Cloudflare (Turnstile/proxy) envia o IP real neste cabeçalho.
  const cf = cabecalhos.get('cf-connecting-ip');
  if (cf) return cf.trim();

  const real = cabecalhos.get('x-real-ip');
  if (real) return real.trim();

  const encaminhado = cabecalhos.get('x-forwarded-for');
  if (encaminhado) {
    const primeiro = encaminhado.split(',')[0]?.trim();
    if (primeiro) return primeiro;
  }

  return 'desconhecido';
}

export interface ResultadoRateLimit {
  permitido: boolean;
  ip: string;
}

export async function consumirRateLimit(opcoes: {
  acao: string;
  limite: number;
  janelaSegundos: number;
  /** Valor adicional à chave (ex.: e-mail), para limitar por conta. */
  chave?: string;
}): Promise<ResultadoRateLimit> {
  const ip = await obterIp();
  const janela = Math.min(
    Math.max(1, Math.trunc(opcoes.janelaSegundos)),
    JANELA_MAXIMA,
  );
  const chave = opcoes.chave
    ? `${ip}|${opcoes.chave.toLowerCase()}`
    : ip;

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc('consumir_rate_limit', {
      p_chave: chave,
      p_acao: opcoes.acao,
      p_limite: Math.max(1, Math.trunc(opcoes.limite)),
      p_janela_segundos: janela,
    });

    if (error) {
      console.error('[rate-limit] RPC indisponível; pedido permitido:', {
        acao: opcoes.acao,
        codigo: error.code,
        mensagem: error.message,
      });
      return { permitido: true, ip };
    }

    return { permitido: data === true, ip };
  } catch (erro) {
    console.error('[rate-limit] Erro inesperado; pedido permitido:', erro);
    return { permitido: true, ip };
  }
}
