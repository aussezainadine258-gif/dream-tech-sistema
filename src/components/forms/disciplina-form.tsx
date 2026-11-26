'use client';

import { useActionState } from 'react';
import { Plus } from 'lucide-react';
import { criarDisciplina } from '@/app/actions/admin/cursos';
import { FieldError, Input } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';

export function DisciplinaForm({ cursoId }: { cursoId: string }) {
  const [estado, formAction] = useActionState(criarDisciplina, estadoInicial);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="curso_id" value={cursoId} />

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

      <div className="grid gap-3 sm:grid-cols-[1fr_110px_90px_auto]">
        <div>
          <label
            htmlFor="disciplina_nome"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Nome do módulo
          </label>
          <Input
            id="disciplina_nome"
            name="nome"
            placeholder="Ex.: Folha de Cálculo"
            required
            aria-invalid={Boolean(estado.fieldErrors?.nome)}
          />
          <FieldError errors={estado.fieldErrors?.nome} />
        </div>
        <div>
          <label
            htmlFor="disciplina_carga"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Horas
          </label>
          <Input
            id="disciplina_carga"
            name="carga_horaria"
            type="number"
            min={0}
            max={1000}
            defaultValue={10}
            required
            aria-invalid={Boolean(estado.fieldErrors?.carga_horaria)}
          />
          <FieldError errors={estado.fieldErrors?.carga_horaria} />
        </div>
        <div>
          <label
            htmlFor="disciplina_ordem"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Ordem
          </label>
          <Input
            id="disciplina_ordem"
            name="ordem"
            type="number"
            min={1}
            max={100}
            defaultValue={1}
            required
            aria-invalid={Boolean(estado.fieldErrors?.ordem)}
          />
          <FieldError errors={estado.fieldErrors?.ordem} />
        </div>
        <div className="flex items-end">
          <SubmitButton size="sm" pendingText="A adicionar…" className="w-full">
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
