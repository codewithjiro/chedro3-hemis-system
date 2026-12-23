import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export default function LoadingSpinner({ className, size = 'md', label }: LoadingSpinnerProps) {
  const sizeClasses = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };

  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-12', className)}>
      <Loader2 className={cn('animate-spin text-primary-600 dark:text-primary-300', sizeClasses[size])} />
      {label && <p className="text-sm text-gray-500">{label}</p>}
    </div>
  );
}
