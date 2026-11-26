'use client';

import { useActionState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { validarDocumento } from '@/app/actions/admin/candidaturas';
import { Alert } from '@/components/ui/alert';
import { EstadoBadge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';
import { FieldError, Label, Textarea } from '@/components/ui/input';
import { estadoInicial } from '@/lib/action-utils';

function BotoesDecisao() {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="submit"
        name="decisao"
        value="aprovado"
        disabled={pending}
        className={buttonClasses({ variant: 'success', size: 'sm' })}
      >
        <Check className="h-3.5 w-3.5" />
        Aprovar
      </button>
      <button
        type="submit"
        name="decisao"
        value="rejeitado"
        disabled={pending}
        className={buttonClasses({ variant: 'danger', size: 'sm' })}
      >
        <X className="h-3.5 w-3.5" />
        Rejeitar
      </button>
    </div>
  );
}

export function ValidarDocumentoForm({
  documentoId,
  tipoLabel,
  estadoActual,
  observacao,
  url,
  nomeFicheiro,
}: {
  documentoId: string;
  tipoLabel: string;
  estadoActual: string;
  observacao: string | null;
  url: string | null;
  nomeFicheiro: string;
}) {
  const [estado, formAction] = useActionState(validarDocumento, estadoInicial);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">{tipoLabel}</p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{nomeFicheiro}</p>
        </div>
        <EstadoBadge estado={estadoActual} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-azul-principal hover:text-azul-escuro"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir ficheiro
          </a>
        ) : (
          <span className="text-xs text-slate-400">Ficheiro indisponível</span>
        )}
      </div>

      {observacao ? (
        <p className="mt-2 rounded-lg border border-red-100 bg-red-50 p-2.5 text-xs leading-relaxed text-red-700">
          <span className="font-semibold">Observação: </span>
          {observacao}
        </p>
      ) : null}

      {estado.status === 'error' && estado.message ? (
        <div className="mt-3">
          <Alert tone="error">{estado.message}</Alert>
        </div>
      ) : null}
      {estado.status === 'success' && estado.message ? (
        <div className="mt-3">
          <Alert tone="success">{estado.message}</Alert>
        </div>
      ) : null}

      <form action={formAction} className="mt-3 space-y-3">
        <input type="hidden" name="documento_id" value={documentoId} />

        <div>
          <Label htmlFor={`observacao-${documentoId}`}>
            Observação (obrigatória em caso de rejeição)
          </Label>
          <Textarea
            id={`observacao-${documentoId}`}
            name="observacao"
            rows={2}
            placeholder="Ex.: A imagem está desfocada. Envie uma cópia legível."
            className="min-h-[64px] text-xs"
            aria-invalid={Boolean(estado.fieldErrors?.observacao)}
          />
          <FieldError errors={estado.fieldErrors?.observacao} />
        </div>

        <BotoesDecisao />
      </form>
    </div>
  );
}
