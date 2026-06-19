import { cn } from '@/lib/utils/cn';
import { Progress } from '@/components/ui/progress';

interface ProgressBarProps {
  completed: number;
  total: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({
  completed,
  total,
  size = 'md',
  showLabel = true,
  className,
}: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  // Map lg to md since Progress only supports sm and md
  const progressSize: 'sm' | 'md' = size === 'lg' ? 'md' : size;

  return (
    <div className={cn('space-y-2', className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted">
            {completed} of {total} completed
          </span>
          <span className="font-medium text-foreground">{percentage}%</span>
        </div>
      )}
      <Progress value={percentage} size={progressSize} variant="accent" />
    </div>
  );
}
