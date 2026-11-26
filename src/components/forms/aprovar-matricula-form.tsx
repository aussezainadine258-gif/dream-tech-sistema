'use client';

import { useActionState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { aprovarMatricula } from '@/app/actions/admin/candidaturas';
import { Alert } from '@/components/ui/alert';
import { Campo, Select } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';

export function AprovarMatriculaForm({
  matriculaId,
  turmas,
  todosAprovados,
  estadoMatricula,
  turmaActual,
}: {
  matriculaId: string;
  turmas: { id: string; codigo: string; nome: string | null }[];
  todosAprovados: boolean;
  estadoMatricula: string;
  turmaActual: string | null;
}) {
  const [estado, formAction] = useActionState(aprovarMatricula, estadoInicial);

  if (estadoMatricula === 'ativa') {
    const turma = turmas.find((item) => item.id === turmaActual);
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Matrícula activa
        </p>
        <p className="mt-1 text-xs text-emerald-700">
          Turma atribuída: {turma?.codigo ?? 'A designar'}
          {turma?.nome ? ` — ${turma.nome}` : ''}.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}
      {estado.status === 'success' && estado.message ? (
        <Alert tone="success">{estado.message}</Alert>
      ) : null}

      {!todosAprovados ? (
        <Alert tone="warning" titulo="Documentação incompleta">
          Aprove os três documentos obrigatórios antes de activar a matrícula.
        </Alert>
      ) : null}

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="matricula_id" value={matriculaId} />

        <Campo
          label="Turma (opcional)"
          htmlFor="turma_id"
          errors={estado.fieldErrors?.turma_id}
          hint="Pode atribuir a turma agora ou mais tarde, na gestão de turmas."
        >
          <Select
            id="turma_id"
            name="turma_id"
            defaultValue={turmaActual ?? ''}
          >
            <option value="">Sem turma atribuída</option>
            {turmas.map((turma) => (
              <option key={turma.id} value={turma.id}>
                {turma.codigo}
                {turma.nome ? ` — ${turma.nome}` : ''}
              </option>
            ))}
          </Select>
        </Campo>

        <SubmitButton
          pendingText="A activar matrícula…"
          disabled={!todosAprovados}
          className="w-full"
        >
          <CheckCircle2 className="h-4 w-4" />
          Aprovar e activar matrícula
        </SubmitButton>
        <p className="text-center text-[11px] text-slate-400">
          Ao aprovar, é gerado o número de estudante e o aluno é notificado.
        </p>
      </form>
    </div>
  );
}
