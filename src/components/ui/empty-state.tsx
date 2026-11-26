import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function EmptyState({
  icon,
  titulo,
  descricao,
  acao,
  className,
}: {
  icon?: ReactNode;
  titulo: string;
  descricao?: string;
  acao?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center',
        className,
      )}
    >
      {icon ? (
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-azul-claro text-azul-principal">
          {icon}
        </span>
      ) : null}
      <p className="text-sm font-semibold text-slate-800">{titulo}</p>
      {descricao ? (
        <p className="mt-1 max-w-md text-sm leading-relaxed text-slate-500">
          {descricao}
        </p>
      ) : null}
      {acao ? <div className="mt-4">{acao}</div> : null}
    </div>
  );
}
