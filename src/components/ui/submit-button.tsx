'use client';

import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import {
  buttonClasses,
  type ButtonSize,
  type ButtonVariant,
} from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SubmitButton({
  children,
  pendingText = 'A processar…',
  variant = 'primary',
  size = 'md',
  className,
  disabled,
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={cn(buttonClasses({ variant, size, className }))}
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
