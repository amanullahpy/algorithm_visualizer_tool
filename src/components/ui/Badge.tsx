import React from 'react';

export type BadgeVariant =
  | 'compare'
  | 'swap'
  | 'sorted'
  | 'pivot'
  | 'active'
  | 'default'
  | 'secondary';

export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulse?: boolean;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, { container: string; dot: string }> = {
  compare: {
    container:
      'bg-accent-compare-bg text-accent-compare-text border-accent-compare-border/70 border',
    dot: 'bg-accent-compare',
  },
  swap: {
    container:
      'bg-accent-swap-bg text-accent-swap-text border-accent-swap-border/70 border',
    dot: 'bg-accent-swap',
  },
  sorted: {
    container:
      'bg-accent-sorted-bg text-accent-sorted-text border-accent-sorted-border/70 border',
    dot: 'bg-accent-sorted',
  },
  pivot: {
    container:
      'bg-accent-pivot-bg text-accent-pivot-text border-accent-pivot-border/70 border',
    dot: 'bg-accent-pivot',
  },
  active: {
    container:
      'bg-accent-active-bg text-accent-active-text border-accent-active-border/70 border',
    dot: 'bg-accent-active',
  },
  default: {
    container:
      'bg-surface text-text-secondary border-border border',
    dot: 'bg-text-muted',
  },
  secondary: {
    container:
      'bg-surface-hover text-text-primary border-border border',
    dot: 'bg-primary',
  },
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'text-[10px] px-2 py-0.5 rounded gap-1 font-semibold tracking-wide uppercase',
  md: 'text-xs px-2.5 py-1 rounded-md gap-1.5 font-medium',
  lg: 'text-sm px-3 py-1.5 rounded-md gap-2 font-medium',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  dot = false,
  pulse = false,
  children,
  className = '',
  ...props
}) => {
  const styles = variantStyles[variant];

  return (
    <span
      className={`inline-flex items-center select-none shadow-2xs font-mono ${styles.container} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${styles.dot}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${styles.dot}`} />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
};
