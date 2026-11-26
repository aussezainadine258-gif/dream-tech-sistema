'use client';

import { useActionState } from 'react';
import { reenviarDocumento } from '@/app/actions/estudante';
import { FieldError } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';
import type { TipoDocumento } from '@/types/db';

const ACCEPT: Record<TipoDocumento, string> = {
  BI: '.pdf,.jpg,.jpeg,.png',
  FOTO: '.jpg,.jpeg,.png',
  CERTIFICADO: '.pdf,.jpg,.jpeg,.png',
};

export function ReenviarDocumentoForm({
  tipo,
  rotulo,
}: {
  tipo: TipoDocumento;
  rotulo: string;
}) {
  const [estado, formAction] = useActionState(
    reenviarDocumento,
    estadoInicial,
  );

  return (
    <form action={formAction} className="mt-4 space-y-2">
      <input type="hidden" name="tipo" value={tipo} />

      {estado.status === 'error' && estado.message ? (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {estado.message}
        </p>
      ) : null}

      {estado.status === 'success' && estado.message ? (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
          {estado.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="file"
          name="ficheiro"
          accept={ACCEPT[tipo]}
          required
          aria-label={`Substituir ${rotulo}`}
          className="block w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-azul-claro file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-azul-escuro"
        />
        <SubmitButton
          size="sm"
          variant="secondary"
          pendingText="A enviar…"
          className="shrink-0"
        >
          Substituir
        </SubmitButton>
      </div>

      <FieldError errors={estado.fieldErrors?.ficheiro} />
      <p className="text-[11px] text-slate-400">
        PDF, JPG ou PNG · máximo 5 MB.
      </p>
    </form>
  );
}
