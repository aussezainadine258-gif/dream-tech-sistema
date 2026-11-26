import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { ESTADO_LABELS } from '@/lib/constants';

export type BadgeTone =
  | 'azul'
  | 'cinza'
  | 'verde'
  | 'ambar'
  | 'vermelho'
  | 'branco';

const tons: Record<BadgeTone, string> = {
  azul: 'border-blue-200 bg-blue-50 text-blue-700',
  cinza: 'border-slate-200 bg-slate-50 text-slate-600',
  verde: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  ambar: 'border-amber-200 bg-amber-50 text-amber-700',
  vermelho: 'border-red-200 bg-red-50 text-red-700',
  branco: 'border-white/20 bg-white/10 text-white',
};

export function Badge({
  tone = 'cinza',
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tons[tone],
        className,
      )}
      {...props}
    />
  );
}

const tomPorEstado: Record<string, BadgeTone> = {
  pendente: 'ambar',
  aprovado: 'verde',
  rejeitado: 'vermelho',
  ativa: 'azul',
  concluida: 'verde',
  bloqueada: 'vermelho',
  aberta: 'azul',
  em_curso: 'azul',
  cancelada: 'cinza',
  em_andamento: 'ambar',
  fechada: 'cinza',
  paga: 'verde',
  vencida: 'vermelho',
  novo: 'azul',
  em_analise: 'ambar',
  respondido: 'verde',
  fechado: 'cinza',
};

export function EstadoBadge({
  estado,
  label,
}: {
  estado: string;
  label?: string;
}) {
  const tone = tomPorEstado[estado] ?? 'cinza';
  return <Badge tone={tone}>{label ?? ESTADO_LABELS[estado] ?? estado}</Badge>;
}
