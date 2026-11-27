import { GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Brand({
  escuro = false,
  compacto = false,
  className,
}: {
  escuro?: boolean;
  compacto?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span
        className={cn(
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
          escuro
            ? 'bg-white text-azul-escuro'
            : 'bg-azul-escuro text-white shadow-sm',
        )}
      >
        <GraduationCap className="h-5 w-5" />
      </span>
      {!compacto ? (
        <span className="leading-tight">
          <span
            className={cn(
              'block text-base font-bold tracking-tight',
              escuro ? 'text-white' : 'text-azul-escuro',
            )}
          >
            APEC
          </span>
          <span
            className={cn(
              'block text-[11px] font-medium uppercase tracking-widest',
              escuro ? 'text-blue-200' : 'text-slate-500',
            )}
          >
            Associação para promocao do emprego 
          </span>
        </span>
      ) : null}
    </div>
  );
}
