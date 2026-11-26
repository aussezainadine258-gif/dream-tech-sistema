import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tone = 'info' | 'success' | 'warning' | 'error';

const estilos: Record<Tone, { caixa: string; icone: string; Icone: typeof Info }> = {
  info: {
    caixa: 'border-blue-200 bg-blue-50 text-blue-900',
    icone: 'text-blue-600',
    Icone: Info,
  },
  success: {
    caixa: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icone: 'text-emerald-600',
    Icone: CheckCircle2,
  },
  warning: {
    caixa: 'border-amber-200 bg-amber-50 text-amber-900',
    icone: 'text-amber-600',
    Icone: TriangleAlert,
  },
  error: {
    caixa: 'border-red-200 bg-red-50 text-red-900',
    icone: 'text-red-600',
    Icone: AlertCircle,
  },
};

export function Alert({
  tone = 'info',
  titulo,
  children,
  className,
}: {
  tone?: Tone;
  titulo?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const estilo = estilos[tone];
  const Icone = estilo.Icone;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4 text-sm',
        estilo.caixa,
        className,
      )}
    >
      <Icone className={cn('mt-0.5 h-4 w-4 shrink-0', estilo.icone)} />
      <div className="min-w-0 space-y-1">
        {titulo ? <p className="font-semibold">{titulo}</p> : null}
        {children ? <div className="leading-relaxed">{children}</div> : null}
      </div>
    </div>
  );
}
