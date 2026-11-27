'use client';

import { useActionState } from 'react';
import { Send } from 'lucide-react';
import { enviarContacto } from '@/app/actions/estudante';
import { Alert } from '@/components/ui/alert';
import { Campo, Input, Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Turnstile } from '@/components/security/turnstile';
import { estadoInicial } from '@/lib/action-utils';

export function ContactoForm({
  nomeInicial,
  emailInicial,
}: {
  nomeInicial: string;
  emailInicial: string;
}) {
  const [estado, formAction] = useActionState(enviarContacto, estadoInicial);

  return (
    <form action={formAction} className="space-y-4">
      {estado.status === 'success' && estado.message ? (
        <Alert tone="success" titulo="Pedido enviado">
          {estado.message}
        </Alert>
      ) : null}
      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          label="Nome completo"
          htmlFor="contacto_nome"
          obrigatorio
          errors={estado.fieldErrors?.nome}
        >
          <Input
            id="contacto_nome"
            name="nome"
            defaultValue={nomeInicial}
            required
            aria-invalid={Boolean(estado.fieldErrors?.nome)}
          />
        </Campo>

        <Campo
          label="E-mail"
          htmlFor="contacto_email"
          obrigatorio
          errors={estado.fieldErrors?.email}
        >
          <Input
            id="contacto_email"
            name="email"
            type="email"
            defaultValue={emailInicial}
            required
            aria-invalid={Boolean(estado.fieldErrors?.email)}
          />
        </Campo>

        <Campo
          label="Telefone"
          htmlFor="contacto_telefone"
          errors={estado.fieldErrors?.telefone}
        >
          <Input
            id="contacto_telefone"
            name="telefone"
            type="tel"
            placeholder="+258 84 000 0000"
          />
        </Campo>

        <Campo
          label="Assunto"
          htmlFor="contacto_assunto"
          obrigatorio
          errors={estado.fieldErrors?.assunto}
        >
          <Input
            id="contacto_assunto"
            name="assunto"
            placeholder="Ex.: Pedido de declaração"
            maxLength={140}
            required
            aria-invalid={Boolean(estado.fieldErrors?.assunto)}
          />
        </Campo>
      </div>

      <Campo
        label="Mensagem"
        htmlFor="contacto_mensagem"
        obrigatorio
        errors={estado.fieldErrors?.mensagem}
      >
        <Textarea
          id="contacto_mensagem"
          name="mensagem"
          rows={5}
          placeholder="Descreva o seu pedido…"
          required
          aria-invalid={Boolean(estado.fieldErrors?.mensagem)}
        />
      </Campo>

      <Turnstile resetKey={estado} />

      <div className="flex justify-end">
        <SubmitButton pendingText="A enviar…">
          <Send className="h-4 w-4" />
          Enviar pedido
        </SubmitButton>
      </div>
    </form>
  );
}
