import 'server-only';

/**
 * Verificação server-side do CAPTCHA Cloudflare Turnstile.
 *
 * As chaves são lidas de variáveis de ambiente:
 *   - NEXT_PUBLIC_TURNSTILE_SITE_KEY (pública, usada pelo widget)
 *   - TURNSTILE_SECRET_KEY           (secreta, usada aqui)
 *
 * Se ambas não estiverem configuradas, a verificação é ignorada (útil em
 * desenvolvimento). Se apenas uma estiver configurada, considera-se má
 * configuração e a verificação também é ignorada, com aviso no servidor,
 * para não bloquear todos os formulários.
 */

const VERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function turnstileConfigurado(): boolean {
  return Boolean(
    process.env.TURNSTILE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  );
}

export interface ResultadoTurnstile {
  ok: boolean;
  configurado: boolean;
}

export async function verificarTurnstile(
  token: string | null,
  ip?: string,
): Promise<ResultadoTurnstile> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!secret || !siteKey) {
    if (secret || siteKey) {
      console.warn(
        '[turnstile] Configuração incompleta: defina TURNSTILE_SECRET_KEY e NEXT_PUBLIC_TURNSTILE_SITE_KEY em conjunto. Verificação ignorada.',
      );
    }
    return { ok: true, configurado: false };
  }

  if (!token) {
    return { ok: false, configurado: true };
  }

  try {
    const corpo = new URLSearchParams({
      secret,
      response: token,
    });
    if (ip && ip !== 'desconhecido') {
      corpo.set('remoteip', ip);
    }

    const resposta = await fetch(VERIFY_URL, {
      method: 'POST',
      body: corpo,
      cache: 'no-store',
    });

    if (!resposta.ok) {
      console.error(
        '[turnstile] Resposta inesperada do Cloudflare:',
        resposta.status,
      );
      return { ok: false, configurado: true };
    }

    const dados = (await resposta.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    if (dados.success !== true) {
      console.warn(
        '[turnstile] Verificação recusada:',
        dados['error-codes'] ?? [],
      );
    }

    return { ok: dados.success === true, configurado: true };
  } catch (erro) {
    console.error('[turnstile] Falha ao contactar o Cloudflare:', erro);
    return { ok: false, configurado: true };
  }
}
