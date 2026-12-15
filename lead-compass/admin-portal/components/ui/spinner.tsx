import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SpinnerProps {
  className?: string;
  label?: string;
}

export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  return (
    <span className="inline-flex shrink-0" role="status" aria-label={label}>
      <LoaderCircle className={cn('h-4 w-4 animate-spin', className)} aria-hidden="true" />
    </span>
  );
}
