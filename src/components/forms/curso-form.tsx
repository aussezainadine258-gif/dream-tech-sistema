'use client';

import { useActionState } from 'react';
import { BookOpen } from 'lucide-react';
import {
  actualizarCurso,
  criarCurso,
} from '@/app/actions/admin/cursos';
import { Alert } from '@/components/ui/alert';
import {
  Campo,
  FieldHint,
  Input,
  Textarea,
} from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';
import type { Curso } from '@/types/db';

export function CursoForm({
  curso,
  modo,
}: {
  curso?: Curso;
  modo: 'criar' | 'editar';
}) {
  const [estado, formAction] = useActionState(
    modo === 'criar' ? criarCurso : actualizarCurso,
    estadoInicial,
  );

  return (
    <form action={formAction} className="space-y-5">
      {curso ? <input type="hidden" name="curso_id" value={curso.id} /> : null}

      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}
      {estado.status === 'success' && estado.message ? (
        <Alert tone="success">{estado.message}</Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          label="Nome do curso"
          htmlFor="nome"
          obrigatorio
          errors={estado.fieldErrors?.nome}
          className="sm:col-span-2"
        >
          <Input
            id="nome"
            name="nome"
            defaultValue={curso?.nome ?? ''}
            placeholder="Ex.: Informática Básica"
            required
            aria-invalid={Boolean(estado.fieldErrors?.nome)}
          />
        </Campo>

        <Campo
          label="Descrição"
          htmlFor="descricao"
          errors={estado.fieldErrors?.descricao}
          className="sm:col-span-2"
        >
          <Textarea
            id="descricao"
            name="descricao"
            rows={3}
            defaultValue={curso?.descricao ?? ''}
            placeholder="Objectivos e conteúdo geral do curso…"
          />
        </Campo>

        <Campo
          label="Carga horária total (horas)"
          htmlFor="carga_horaria"
          obrigatorio
          errors={estado.fieldErrors?.carga_horaria}
        >
          <Input
            id="carga_horaria"
            name="carga_horaria"
            type="number"
            min={1}
            max={2000}
            defaultValue={curso?.carga_horaria ?? 40}
            required
            aria-invalid={Boolean(estado.fieldErrors?.carga_horaria)}
          />
        </Campo>

        <Campo
          label="Nota mínima de aprovação (0–20)"
          htmlFor="nota_minima_aprovacao"
          obrigatorio
          errors={estado.fieldErrors?.nota_minima_aprovacao}
        >
          <Input
            id="nota_minima_aprovacao"
            name="nota_minima_aprovacao"
            type="number"
            min={0}
            max={20}
            step={0.5}
            defaultValue={curso?.nota_minima_aprovacao ?? 10}
            required
            aria-invalid={Boolean(estado.fieldErrors?.nota_minima_aprovacao)}
          />
        </Campo>

        <Campo
          label="Frequência mínima (%)"
          htmlFor="frequencia_minima"
          obrigatorio
          errors={estado.fieldErrors?.frequencia_minima}
        >
          <Input
            id="frequencia_minima"
            name="frequencia_minima"
            type="number"
            min={0}
            max={100}
            step={1}
            defaultValue={curso?.frequencia_minima ?? 75}
            required
            aria-invalid={Boolean(estado.fieldErrors?.frequencia_minima)}
          />
        </Campo>

        <Campo
          label="Pré-requisitos"
          htmlFor="prerequisitos_texto"
          errors={estado.fieldErrors?.prerequisitos_texto}
          className="sm:col-span-2"
          hint="Ex.: certificado da 10.ª classe, conhecimentos básicos de informática."
        >
          <Textarea
            id="prerequisitos_texto"
            name="prerequisitos_texto"
            rows={2}
            defaultValue={curso?.prerequisitos_texto ?? ''}
            placeholder="Descreva os pré-requisitos de acesso…"
          />
        </Campo>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
        <input
          type="checkbox"
          name="ativo"
          defaultChecked={curso?.ativo ?? true}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-azul-principal focus:ring-azul-principal/30"
        />
        <span>
          <span className="block text-sm font-medium text-slate-800">
            Curso activo
          </span>
          <span className="block text-xs text-slate-500">
            Os cursos activos aparecem no formulário público de candidatura.
          </span>
        </span>
      </label>

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <FieldHint className="max-w-sm">
          Os critérios de aprovação serão aplicados no lançamento de notas.
        </FieldHint>
        <SubmitButton pendingText="A guardar…">
          <BookOpen className="h-4 w-4" />
          {modo === 'criar' ? 'Criar curso' : 'Guardar alterações'}
        </SubmitButton>
      </div>
    </form>
  );
}
