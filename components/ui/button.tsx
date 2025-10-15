import { cn } from '@/lib/cn';
import { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
};

export function Button({ className, variant = 'default', size = 'md', ...props }: Props) {
  const base =
    'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 disabled:opacity-60 disabled:cursor-not-allowed';
  const variants: Record<string, string> = {
    default: 'bg-black text-white hover:bg-black/90',
    outline:
      'border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800',
    ghost: 'hover:bg-black/5 dark:hover:bg-white/10',
  };
  const sizes: Record<string, string> = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-base',
  };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
