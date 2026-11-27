'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { entrar } from '@/app/actions/auth';
import { Alert } from '@/components/ui/alert';
import { Campo, Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Turnstile } from '@/components/security/turnstile';
import { estadoInicial } from '@/lib/action-utils';

export function LoginForm() {
  const [estado, formAction] = useActionState(entrar, estadoInicial);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}

      <Campo
        label="E-mail"
        htmlFor="email"
        obrigatorio
        errors={estado.fieldErrors?.email}
      >
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="nome@exemplo.co.mz"
          required
          aria-invalid={Boolean(estado.fieldErrors?.email)}
        />
      </Campo>

      <Campo
        label="Palavra-passe"
        htmlFor="password"
        obrigatorio
        errors={estado.fieldErrors?.password}
      >
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={mostrarPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            required
            className="pr-11"
            aria-invalid={Boolean(estado.fieldErrors?.password)}
          />
          <button
            type="button"
            onClick={() => setMostrarPassword((valor) => !valor)}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label={
              mostrarPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'
            }
          >
            {mostrarPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </Campo>

      <Turnstile resetKey={estado} />

      <SubmitButton
        className="w-full"
        pendingText="A iniciar sessão…"
        size="lg"
      >
        <LogIn className="h-4 w-4" />
        Entrar na plataforma
      </SubmitButton>

      <p className="text-center text-xs text-slate-400">
        Ao iniciar sessão concorda com o regulamento interno da associação.
      </p>

      <div className="text-center">
        <Link
          href="/candidatura"
          className="text-xs font-medium text-slate-500 hover:text-azul-principal sm:hidden"
        >
          Ainda não tem conta? Candidate-se
        </Link>
      </div>
    </form>
  );
}
