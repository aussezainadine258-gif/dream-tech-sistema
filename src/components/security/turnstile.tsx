'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

/**
 * Widget Cloudflare Turnstile (renderização explícita).
 *
 * O token é enviado no campo `cf-turnstile-response` e validado no servidor
 * por `src/lib/turnstile.ts`. Sem `NEXT_PUBLIC_TURNSTILE_SITE_KEY` o widget
 * não é renderizado e a verificação server-side é ignorada (desenvolvimento).
 */

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: 'light' | 'dark' | 'auto';
      language?: string;
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    },
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function Turnstile({
  className,
  resetKey,
}: {
  className?: string;
  /** Muda sempre que uma submissão termina, para pedir um novo token. */
  resetKey?: unknown;
}) {
  const contentor = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [pronto, setPronto] = useState(false);
  const [token, setToken] = useState('');

  // Se o script já estava carregado (navegação interna), não esperar pelo onLoad.
  useEffect(() => {
    if (window.turnstile) setPronto(true);
  }, []);

  useEffect(() => {
    if (!SITE_KEY || !pronto || !contentor.current || widgetId.current) return;
    if (!window.turnstile) return;

    widgetId.current = window.turnstile.render(contentor.current, {
      sitekey: SITE_KEY,
      theme: 'light',
      language: 'pt-BR',
      callback: (novoToken) => setToken(novoToken),
      'expired-callback': () => setToken(''),
      'error-callback': () => setToken(''),
    });

    return () => {
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
      }
      widgetId.current = null;
    };
  }, [pronto]);

  // Cada token Turnstile é de uso único. Depois de uma submissão (mesmo com
  // erro), pede-se um novo desafio para a tentativa seguinte.
  useEffect(() => {
    if (!widgetId.current || !window.turnstile) return;
    window.turnstile.reset(widgetId.current);
    setToken('');
  }, [resetKey]);

  if (!SITE_KEY) return null;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setPronto(true)}
      />
      <div ref={contentor} className={className} />
      <input
        type="hidden"
        name="cf-turnstile-response"
        value={token}
        readOnly
      />
    </>
  );
}
