'use client';

import { useActionState } from 'react';
import { CalendarDays } from 'lucide-react';
import {
  actualizarTurma,
  criarTurma,
} from '@/app/actions/admin/turmas';
import { Alert } from '@/components/ui/alert';
import {
  Campo,
  Input,
  Select,
} from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';
import { ESTADO_LABELS } from '@/lib/constants';
import type { Turma } from '@/types/db';

export function TurmaForm({
  turma,
  cursos,
  formadores,
  modo,
  cursoInicial,
}: {
  turma?: Turma;
  cursos: { id: string; nome: string }[];
  formadores: { id: string; nome: string }[];
  modo: 'criar' | 'editar';
  cursoInicial?: string;
}) {
  const [estado, formAction] = useActionState(
    modo === 'criar' ? criarTurma : actualizarTurma,
    estadoInicial,
  );

  return (
    <form action={formAction} className="space-y-5">
      {turma ? <input type="hidden" name="turma_id" value={turma.id} /> : null}

      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}
      {estado.status === 'success' && estado.message ? (
        <Alert tone="success">{estado.message}</Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          label="Curso"
          htmlFor="curso_id"
          obrigatorio
          errors={estado.fieldErrors?.curso_id}
          className="sm:col-span-2"
        >
          <Select
            id="curso_id"
            name="curso_id"
            defaultValue={turma?.curso_id ?? cursoInicial ?? ''}
            required
            aria-invalid={Boolean(estado.fieldErrors?.curso_id)}
          >
            <option value="">Seleccione o curso…</option>
            {cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nome}
              </option>
            ))}
          </Select>
        </Campo>

        <Campo
          label="Código da turma"
          htmlFor="codigo"
          obrigatorio
          errors={estado.fieldErrors?.codigo}
          hint="Identificador único, ex.: DT-INFO-2026-01."
        >
          <Input
            id="codigo"
            name="codigo"
            defaultValue={turma?.codigo ?? ''}
            placeholder="DT-INFO-2026-01"
            required
            aria-invalid={Boolean(estado.fieldErrors?.codigo)}
          />
        </Campo>

        <Campo
          label="Nome da turma"
          htmlFor="nome"
          errors={estado.fieldErrors?.nome}
        >
          <Input
            id="nome"
            name="nome"
            defaultValue={turma?.nome ?? ''}
            placeholder="Ex.: Turma da tarde"
          />
        </Campo>

        <Campo
          label="Data de início"
          htmlFor="data_inicio"
          obrigatorio
          errors={estado.fieldErrors?.data_inicio}
        >
          <Input
            id="data_inicio"
            name="data_inicio"
            type="date"
            defaultValue={turma?.data_inicio?.slice(0, 10) ?? ''}
            required
            aria-invalid={Boolean(estado.fieldErrors?.data_inicio)}
          />
        </Campo>

        <Campo
          label="Data de fim"
          htmlFor="data_fim"
          errors={estado.fieldErrors?.data_fim}
        >
          <Input
            id="data_fim"
            name="data_fim"
            type="date"
            defaultValue={turma?.data_fim?.slice(0, 10) ?? ''}
            aria-invalid={Boolean(estado.fieldErrors?.data_fim)}
          />
        </Campo>

        <Campo
          label="Horário"
          htmlFor="horario"
          errors={estado.fieldErrors?.horario}
          hint="Ex.: Segunda e quarta, 17h00–19h00."
        >
          <Input
            id="horario"
            name="horario"
            defaultValue={turma?.horario ?? ''}
            placeholder="Segunda e quarta, 17h00–19h00"
          />
        </Campo>

        <Campo
          label="Vagas"
          htmlFor="vagas"
          errors={estado.fieldErrors?.vagas}
        >
          <Input
            id="vagas"
            name="vagas"
            type="number"
            min={1}
            max={1000}
            defaultValue={turma?.vagas ?? 25}
          />
        </Campo>

        <Campo
          label="Formador(a)"
          htmlFor="formador_id"
          errors={estado.fieldErrors?.formador_id}
          className="sm:col-span-2"
        >
          <Select
            id="formador_id"
            name="formador_id"
            defaultValue={turma?.formador_id ?? ''}
          >
            <option value="">Sem formador atribuído</option>
            {formadores.map((formador) => (
              <option key={formador.id} value={formador.id}>
                {formador.nome}
              </option>
            ))}
          </Select>
        </Campo>

        <Campo
          label="Estado"
          htmlFor="estado"
          obrigatorio
          errors={estado.fieldErrors?.estado}
        >
          <Select
            id="estado"
            name="estado"
            defaultValue={turma?.estado ?? 'aberta'}
            required
          >
            {(['aberta', 'em_curso', 'concluida', 'cancelada'] as const).map(
              (valor) => (
                <option key={valor} value={valor}>
                  {ESTADO_LABELS[valor]}
                </option>
              ),
            )}
          </Select>
        </Campo>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <SubmitButton pendingText="A guardar…">
          <CalendarDays className="h-4 w-4" />
          {modo === 'criar' ? 'Criar turma' : 'Guardar alterações'}
        </SubmitButton>
      </div>
    </form>
  );
}
