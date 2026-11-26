import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

export const inputClasses =
  'block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-azul-principal focus:outline-none focus:ring-4 focus:ring-azul-principal/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 aria-[invalid=true]:border-red-400 aria-[invalid=true]:focus:ring-red-100';

export function Label({
  className,
  children,
  obrigatorio,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement> & { obrigatorio?: boolean }) {
  return (
    <label
      className={cn('mb-1.5 block text-sm font-medium text-slate-700', className)}
      {...props}
    >
      {children}
      {obrigatorio ? (
        <span className="ml-0.5 text-red-500" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClasses, className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(inputClasses, 'min-h-[110px] resize-y', className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputClasses, 'pr-9', className)} {...props}>
      {children}
    </select>
  );
}

export function FieldError({
  errors,
  className,
}: {
  errors?: string[];
  className?: string;
}) {
  if (!errors || errors.length === 0) return null;
  return (
    <p className={cn('mt-1.5 text-xs font-medium text-red-600', className)}>
      {errors[0]}
    </p>
  );
}

export function FieldHint({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('mt-1.5 text-xs leading-relaxed text-slate-500', className)}>
      {children}
    </p>
  );
}

export function Campo({
  label,
  htmlFor,
  obrigatorio,
  errors,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  obrigatorio?: boolean;
  errors?: string[];
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor} obrigatorio={obrigatorio}>
        {label}
      </Label>
      {children}
      {hint ? <FieldHint>{hint}</FieldHint> : null}
      <FieldError errors={errors} />
    </div>
  );
}
