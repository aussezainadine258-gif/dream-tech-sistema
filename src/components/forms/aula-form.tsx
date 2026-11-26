'use client';

import { useActionState } from 'react';
import { Plus } from 'lucide-react';
import { criarAula } from '@/app/actions/admin/turmas';
import { FieldError, Input, Select } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';
import { hojeISO } from '@/lib/format';

export function AulaForm({
  turmaId,
  disciplinas,
}: {
  turmaId: string;
  disciplinas: { id: string; nome: string }[];
}) {
  const [estado, formAction] = useActionState(criarAula, estadoInicial);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="turma_id" value={turmaId} />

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

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="aula_data"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Data
          </label>
          <Input
            id="aula_data"
            name="data"
            type="date"
            defaultValue={hojeISO()}
            required
            aria-invalid={Boolean(estado.fieldErrors?.data)}
          />
          <FieldError errors={estado.fieldErrors?.data} />
        </div>
        <div>
          <label
            htmlFor="aula_hora"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Hora
          </label>
          <Input
            id="aula_hora"
            name="hora"
            type="time"
            defaultValue="17:00"
            required
            aria-invalid={Boolean(estado.fieldErrors?.hora)}
          />
          <FieldError errors={estado.fieldErrors?.hora} />
        </div>
        <div>
          <label
            htmlFor="aula_duracao"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Duração (min)
          </label>
          <Input
            id="aula_duracao"
            name="duracao_minutos"
            type="number"
            min={15}
            max={480}
            defaultValue={120}
            required
            aria-invalid={Boolean(estado.fieldErrors?.duracao_minutos)}
          />
          <FieldError errors={estado.fieldErrors?.duracao_minutos} />
        </div>
        <div>
          <label
            htmlFor="aula_disciplina"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Módulo
          </label>
          <Select id="aula_disciplina" name="disciplina_id" defaultValue="">
            <option value="">Sem módulo associado</option>
            {disciplinas.map((disciplina) => (
              <option key={disciplina.id} value={disciplina.id}>
                {disciplina.nome}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label
            htmlFor="aula_tema"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Tema
          </label>
          <Input
            id="aula_tema"
            name="tema"
            placeholder="Ex.: Fórmulas e funções"
          />
        </div>
        <div>
          <label
            htmlFor="aula_local"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Local
          </label>
          <Input
            id="aula_local"
            name="local"
            placeholder="Ex.: Sala 2"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <SubmitButton size="sm" pendingText="A agendar…">
          <Plus className="h-3.5 w-3.5" />
          Agendar aula
        </SubmitButton>
      </div>
    </form>
  );
}
