import type { ZodError } from 'zod';

export type ActionState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const estadoInicial: ActionState = { status: 'idle' };

export function falha(
  message: string,
  fieldErrors?: Record<string, string[]>,
): ActionState {
  return { status: 'error', message, fieldErrors };
}

export function sucesso(message: string): ActionState {
  return { status: 'success', message };
}

export function errosDeZod(error: ZodError): ActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const campo = issue.path.join('.') || 'geral';
    fieldErrors[campo] = [...(fieldErrors[campo] ?? []), issue.message];
  }
  return {
    status: 'error',
    message: 'Verifique os campos assinalados e tente novamente.',
    fieldErrors,
  };
}

export function texto(formData: FormData, campo: string): string {
  const valor = formData.get(campo);
  return typeof valor === 'string' ? valor.trim() : '';
}

export function textoOuNulo(formData: FormData, campo: string): string | null {
  const valor = texto(formData, campo);
  return valor.length > 0 ? valor : null;
}

export function marcado(formData: FormData, campo: string): boolean {
  return formData.get(campo) === 'on' || formData.get(campo) === 'true';
}

export function ficheiro(formData: FormData, campo: string): File | null {
  const valor = formData.get(campo);
  return valor instanceof File && valor.size > 0 ? valor : null;
}

export function mensagemDeErro(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
