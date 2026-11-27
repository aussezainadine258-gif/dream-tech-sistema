'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  FileText,
  LockKeyhole,
  UploadCloud,
  UserRound,
} from 'lucide-react';
import { submeterCandidatura } from '@/app/actions/candidatura';
import { Alert } from '@/components/ui/alert';
import { buttonClasses } from '@/components/ui/button';
import {
  Campo,
  FieldError,
  FieldHint,
  Input,
  Select,
  Textarea,
  inputClasses,
} from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Turnstile } from '@/components/security/turnstile';
import { estadoInicial } from '@/lib/action-utils';
import { PROVINCIAS } from '@/lib/constants';
import { formatarNumero } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Curso } from '@/types/db';

type CursoOpcao = Pick<Curso, 'id' | 'nome' | 'carga_horaria'>;

function CampoFicheiro({
  id,
  name,
  label,
  descricao,
  accept,
  errors,
}: {
  id: string;
  name: string;
  label: string;
  descricao: string;
  accept: string;
  errors?: string[];
}) {
  const [nomeFicheiro, setNomeFicheiro] = useState('');
  const [erroLocal, setErroLocal] = useState('');

  function aoSeleccionar(evento: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = evento.target.files?.[0];
    if (!ficheiro) {
      setNomeFicheiro('');
      setErroLocal('');
      return;
    }

    setNomeFicheiro(ficheiro.name);

    if (ficheiro.size > 5 * 1024 * 1024) {
      setErroLocal('O ficheiro não pode exceder 5 MB.');
      return;
    }

    const extensao = ficheiro.name.split('.').pop()?.toLowerCase() ?? '';
    const extensoesPermitidas = accept
      .split(',')
      .map((valor) => valor.trim().replace('.', '').toLowerCase());
    if (!extensoesPermitidas.includes(extensao)) {
      setErroLocal('Formato não permitido para este documento.');
      return;
    }

    setErroLocal('');
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
        <span className="ml-0.5 text-red-500">*</span>
      </label>
      <p className="mt-0.5 text-xs text-slate-500">{descricao}</p>

      <div className="mt-3">
        <input
          id={id}
          name={name}
          type="file"
          accept={accept}
          required
          onChange={aoSeleccionar}
          aria-invalid={Boolean(erroLocal || errors?.length)}
          className={cn(
            'block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-600 transition',
            'file:mr-3 file:rounded-lg file:border-0 file:bg-azul-claro file:px-3 file:py-2 file:text-xs file:font-semibold file:text-azul-escuro',
            'hover:border-azul-principal focus:outline-none focus:ring-4 focus:ring-azul-principal/10',
            erroLocal || errors?.length ? 'border-red-300' : '',
          )}
        />
      </div>

      {nomeFicheiro ? (
        <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-slate-500">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          {nomeFicheiro}
        </p>
      ) : null}

      <FieldError errors={erroLocal ? [erroLocal] : errors} />
    </div>
  );
}

function SeccaoTitulo({
  numero,
  titulo,
  descricao,
  icone,
}: {
  numero: string;
  titulo: string;
  descricao: string;
  icone: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-azul-claro text-azul-principal">
        {icone}
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-azul-principal">
          Passo {numero}
        </p>
        <h2 className="text-base font-semibold text-slate-900">{titulo}</h2>
        <p className="mt-0.5 text-xs text-slate-500">{descricao}</p>
      </div>
    </div>
  );
}

export function CandidaturaForm({
  cursos,
  cursoInicial,
}: {
  cursos: CursoOpcao[];
  cursoInicial: string;
}) {
  const [estado, formAction] = useActionState(
    submeterCandidatura,
    estadoInicial,
  );

  if (estado.status === 'success') {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-card sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-slate-900">
          Candidatura submetida
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
          {estado.message}
        </p>
        <div className="mx-auto mt-5 max-w-lg rounded-xl border border-blue-100 bg-blue-50 p-4 text-left text-sm text-blue-900">
          <p className="font-semibold">Próximos passos</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-blue-800">
            <li>Inicie sessão no portal com o e-mail e a palavra-passe escolhidos.</li>
            <li>Aguarde a validação dos documentos pela secretaria.</li>
            <li>Acompanhe as notificações para saber quando a matrícula for activada.</li>
          </ol>
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/login" className={buttonClasses({ size: 'lg' })}>
            Iniciar sessão
          </Link>
          <Link
            href="/"
            className={buttonClasses({ size: 'lg', variant: 'secondary' })}
          >
            Voltar ao site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7"
    >
      {estado.status === 'error' && estado.message ? (
        <Alert tone="error" titulo="Não foi possível submeter">
          {estado.message}
        </Alert>
      ) : null}

      <div>
        <SeccaoTitulo
          numero="1"
          titulo="Dados pessoais"
          descricao="Informação necessária para o registo académico."
          icone={<UserRound className="h-4 w-4" />}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            label="Nome completo"
            htmlFor="nome"
            obrigatorio
            errors={estado.fieldErrors?.nome}
            className="sm:col-span-2"
          >
            <Input
              id="nome"
              name="nome"
              placeholder="Ex.: Ana Maria Nhaca"
              autoComplete="name"
              required
              aria-invalid={Boolean(estado.fieldErrors?.nome)}
            />
          </Campo>

          <Campo
            label="Data de nascimento"
            htmlFor="data_nascimento"
            obrigatorio
            errors={estado.fieldErrors?.data_nascimento}
          >
            <Input
              id="data_nascimento"
              name="data_nascimento"
              type="date"
              required
              aria-invalid={Boolean(estado.fieldErrors?.data_nascimento)}
            />
          </Campo>

          <Campo
            label="Número do B.I."
            htmlFor="bi_numero"
            obrigatorio
            errors={estado.fieldErrors?.bi_numero}
          >
            <Input
              id="bi_numero"
              name="bi_numero"
              placeholder="Ex.: 110100123456A"
              required
              aria-invalid={Boolean(estado.fieldErrors?.bi_numero)}
            />
          </Campo>

          <Campo
            label="Telefone"
            htmlFor="telefone"
            obrigatorio
            errors={estado.fieldErrors?.telefone}
          >
            <Input
              id="telefone"
              name="telefone"
              type="tel"
              placeholder="+258 84 000 0000"
              autoComplete="tel"
              required
              aria-invalid={Boolean(estado.fieldErrors?.telefone)}
            />
          </Campo>

          <Campo
            label="Província"
            htmlFor="provincia"
            errors={estado.fieldErrors?.provincia}
          >
            <Select id="provincia" name="provincia" defaultValue="">
              <option value="">Seleccione…</option>
              {PROVINCIAS.map((provincia) => (
                <option key={provincia} value={provincia}>
                  {provincia}
                </option>
              ))}
            </Select>
          </Campo>

          <Campo
            label="Endereço (bairro, rua, número)"
            htmlFor="endereco"
            errors={estado.fieldErrors?.endereco}
            className="sm:col-span-2"
          >
            <Textarea
              id="endereco"
              name="endereco"
              rows={2}
              placeholder="Ex.: Bairro Central, Rua da Alfândega, nº 45"
              className="min-h-[72px]"
            />
          </Campo>
        </div>
      </div>

      <div>
        <SeccaoTitulo
          numero="2"
          titulo="Curso pretendido"
          descricao="Escolha a formação de curta duração que pretende frequentar."
          icone={<UploadCloud className="h-4 w-4" />}
        />
        <Campo
          label="Curso"
          htmlFor="curso_id"
          obrigatorio
          errors={estado.fieldErrors?.curso_id}
        >
          <Select
            id="curso_id"
            name="curso_id"
            defaultValue={cursoInicial}
            required
            aria-invalid={Boolean(estado.fieldErrors?.curso_id)}
          >
            <option value="">Seleccione o curso…</option>
            {cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nome} ({formatarNumero(curso.carga_horaria)} horas)
              </option>
            ))}
          </Select>
        </Campo>
      </div>

      <div>
        <SeccaoTitulo
          numero="3"
          titulo="Documentos"
          descricao="Todos os documentos são obrigatórios para a validação da candidatura."
          icone={<UploadCloud className="h-4 w-4" />}
        />
        <div className="space-y-3">
          <CampoFicheiro
            id="doc_bi"
            name="doc_bi"
            label="Cópia do B.I."
            descricao="Frente e verso, em PDF ou imagem legível (máx. 5 MB)."
            accept=".pdf,.jpg,.jpeg,.png"
            errors={estado.fieldErrors?.doc_bi}
          />
          <CampoFicheiro
            id="doc_foto"
            name="doc_foto"
            label="Fotografia tipo passe"
            descricao="Uma fotografia recente ou ficheiro digital de alta resolução (JPG/PNG, máx. 5 MB)."
            accept=".jpg,.jpeg,.png"
            errors={estado.fieldErrors?.doc_foto}
          />
          <CampoFicheiro
            id="doc_certificado"
            name="doc_certificado"
            label="Certificado de Habilitações Literárias"
            descricao="Certificado da 10.ª ou 12.ª classe, conforme o pré-requisito (PDF/JPG/PNG, máx. 5 MB)."
            accept=".pdf,.jpg,.jpeg,.png"
            errors={estado.fieldErrors?.doc_certificado}
          />
        </div>
      </div>

      <div>
        <SeccaoTitulo
          numero="4"
          titulo="Acesso ao portal"
          descricao="Estas credenciais permitem acompanhar a candidatura e a matrícula."
          icone={<LockKeyhole className="h-4 w-4" />}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            label="E-mail"
            htmlFor="email"
            obrigatorio
            errors={estado.fieldErrors?.email}
            hint="Será o seu identificador de acesso."
          >
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nome@exemplo.co.mz"
              required
              aria-invalid={Boolean(estado.fieldErrors?.email)}
            />
          </Campo>

          <Campo
            label="Palavra-passe"
            htmlFor="password"
            obrigatorio
            errors={estado.fieldErrors?.password}
            hint="Mínimo de 8 caracteres."
          >
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              minLength={8}
              required
              aria-invalid={Boolean(estado.fieldErrors?.password)}
            />
          </Campo>
        </div>
      </div>

      <Turnstile resetKey={estado} />

      <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <FieldHint className="max-w-sm">
          Ao submeter, confirma que a informação e os documentos são verdadeiros.
        </FieldHint>
        <SubmitButton size="lg" pendingText="A submeter candidatura…">
          Submeter candidatura
        </SubmitButton>
      </div>
    </form>
  );
}
