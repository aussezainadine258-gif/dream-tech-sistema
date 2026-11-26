'use client';

import { useActionState } from 'react';
import { UploadCloud } from 'lucide-react';
import { carregarDocumentoUtil } from '@/app/actions/admin/documentos';
import { Alert } from '@/components/ui/alert';
import {
  Campo,
  Input,
  Select,
  Textarea,
} from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { estadoInicial } from '@/lib/action-utils';
import { CATEGORIAS_DOCUMENTOS } from '@/lib/constants';

export function DocumentoUtilForm({
  cursos,
}: {
  cursos: { id: string; nome: string }[];
}) {
  const [estado, formAction] = useActionState(
    carregarDocumentoUtil,
    estadoInicial,
  );

  return (
    <form action={formAction} className="space-y-4">
      {estado.status === 'error' && estado.message ? (
        <Alert tone="error">{estado.message}</Alert>
      ) : null}
      {estado.status === 'success' && estado.message ? (
        <Alert tone="success">{estado.message}</Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          label="Título"
          htmlFor="titulo"
          obrigatorio
          errors={estado.fieldErrors?.titulo}
          className="sm:col-span-2"
        >
          <Input
            id="titulo"
            name="titulo"
            placeholder="Ex.: Regulamento interno 2026"
            required
            aria-invalid={Boolean(estado.fieldErrors?.titulo)}
          />
        </Campo>

        <Campo
          label="Categoria"
          htmlFor="categoria"
          errors={estado.fieldErrors?.categoria}
        >
          <Select id="categoria" name="categoria" defaultValue="Regulamento">
            {CATEGORIAS_DOCUMENTOS.map((categoria) => (
              <option key={categoria} value={categoria}>
                {categoria}
              </option>
            ))}
          </Select>
        </Campo>

        <Campo
          label="Curso (opcional)"
          htmlFor="curso_id"
          errors={estado.fieldErrors?.curso_id}
        >
          <Select id="curso_id" name="curso_id" defaultValue="">
            <option value="">Todos os cursos</option>
            {cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nome}
              </option>
            ))}
          </Select>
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
            rows={2}
            placeholder="Breve descrição do conteúdo do documento…"
          />
        </Campo>

        <Campo
          label="Ficheiro"
          htmlFor="ficheiro_util"
          obrigatorio
          errors={estado.fieldErrors?.ficheiro}
          hint="PDF, Word, Excel, JPG ou PNG · máximo 20 MB."
          className="sm:col-span-2"
        >
          <input
            id="ficheiro_util"
            name="ficheiro"
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
            required
            aria-invalid={Boolean(estado.fieldErrors?.ficheiro)}
            className="block w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-azul-claro file:px-3 file:py-2 file:text-xs file:font-semibold file:text-azul-escuro"
          />
        </Campo>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
        <input
          type="checkbox"
          name="publico"
          defaultChecked
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-azul-principal focus:ring-azul-principal/30"
        />
        <span>
          <span className="block text-sm font-medium text-slate-800">
            Visível para os estudantes
          </span>
          <span className="block text-xs text-slate-500">
            Os documentos públicos aparecem em “Documentos úteis” no portal do
            aluno.
          </span>
        </span>
      </label>

      <div className="flex justify-end">
        <SubmitButton pendingText="A publicar…">
          <UploadCloud className="h-4 w-4" />
          Publicar documento
        </SubmitButton>
      </div>
    </form>
  );
}
