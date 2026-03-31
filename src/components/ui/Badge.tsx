import { cn } from '@/lib/utils';
import { UrgencyLevel, URGENCY_CONFIG } from '@/types';

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

// Urgency-specific badge
export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  const config = URGENCY_CONFIG[urgency];
  
  const variantMap: Record<UrgencyLevel, BadgeProps['variant']> = {
    low: 'success',
    medium: 'warning',
    high: 'warning',
    critical: 'danger',
  };

  return (
    <Badge variant={variantMap[urgency]}>
      {config.dot} {config.label}
    </Badge>
  );
}
