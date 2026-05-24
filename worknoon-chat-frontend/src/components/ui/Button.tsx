'use client';

import { cn } from '@/lib/utils/cn';
import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center rounded-xl font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:opacity-50',
          variant === 'primary' && 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
          variant === 'secondary' &&
            'border border-surface-border bg-surface-elevated hover:bg-surface-border/50',
          variant === 'ghost' && 'hover:bg-surface-elevated text-slate-600 dark:text-slate-300',
          variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700',
          size === 'sm' && 'px-3 py-1.5 text-sm',
          size === 'md' && 'px-4 py-2.5 text-sm',
          size === 'lg' && 'px-6 py-3',
          className
        )}
        {...props}
      >
        {isLoading ? 'Please wait…' : children}
      </button>
    );
  }
);
Button.displayName = 'Button';
