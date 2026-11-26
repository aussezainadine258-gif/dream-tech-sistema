'use client';

import { useActionState } from 'react';
import { Send } from 'lucide-react';
import { responderComoAdmin } from '@/app/actions/admin/mensagens';
import { Alert } from '@/components/ui/alert';
import { FieldError, Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';

export function ResponderAdminForm({ conversaId }: { conversaId: string }) {
  const [estado, formAction] = useActionState(
    responderComoAdmin,
    estadoInicial,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="conversa_id" value={conversaId} />

      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}
      {estado.status === 'success' && estado.message ? (
        <Alert tone="success">{estado.message}</Alert>
      ) : null}

      <Textarea
        name="conteudo"
        rows={3}
        placeholder="Escreva a resposta ao estudante…"
        required
        aria-label="Resposta ao estudante"
        aria-invalid={Boolean(estado.fieldErrors?.conteudo)}
        className="min-h-[90px]"
      />
      <FieldError errors={estado.fieldErrors?.conteudo} />
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingText="A enviar…">
          <Send className="h-3.5 w-3.5" />
          Enviar resposta
        </SubmitButton>
      </div>
    </form>
  );
}
