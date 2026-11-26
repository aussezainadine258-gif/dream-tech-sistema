'use client';

import { useActionState } from 'react';
import { criarConversa } from '@/app/actions/estudante';
import { Alert } from '@/components/ui/alert';
import { Campo, Input, Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';

export function NovaConversaForm() {
  const [estado, formAction] = useActionState(criarConversa, estadoInicial);

  return (
    <form action={formAction} className="space-y-4">
      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}

      <Campo
        label="Assunto"
        htmlFor="assunto"
        obrigatorio
        errors={estado.fieldErrors?.assunto}
      >
        <Input
          id="assunto"
          name="assunto"
          placeholder="Ex.: Dúvida sobre horário da turma"
          maxLength={140}
          required
          aria-invalid={Boolean(estado.fieldErrors?.assunto)}
        />
      </Campo>

      <Campo
        label="Mensagem"
        htmlFor="conteudo"
        obrigatorio
        errors={estado.fieldErrors?.conteudo}
      >
        <Textarea
          id="conteudo"
          name="conteudo"
          rows={5}
          placeholder="Descreva a sua questão com o máximo de detalhe possível…"
          required
          aria-invalid={Boolean(estado.fieldErrors?.conteudo)}
        />
      </Campo>

      <SubmitButton className="w-full" pendingText="A enviar…">
        Abrir conversa
      </SubmitButton>
      <p className="text-center text-[11px] text-slate-400">
        A secretaria responde normalmente em 1–2 dias úteis.
      </p>
    </form>
  );
}
