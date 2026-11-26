import { cn } from '@/lib/utils';

export function PageHeader({
  titulo,
  descricao,
  acoes,
  className,
}: {
  titulo: string;
  descricao?: string;
  acoes?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {titulo}
        </h1>
        {descricao ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            {descricao}
          </p>
        ) : null}
      </div>
      {acoes ? (
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{acoes}</div>
      ) : null}
    </div>
  );
}
