import { cn } from '@/lib/cn';
import { HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLDivElement> & { value: number };

export function Progress({ value, className, ...props }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('h-2 w-full rounded-full bg-neutral-200 dark:bg-neutral-800', className)}
      {...props}
    >
      <div
        className='h-2 rounded-full bg-green-600 transition-all'
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
