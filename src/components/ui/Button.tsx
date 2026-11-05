import React, { forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary-hover active:opacity-95 shadow-sm border border-transparent',
  secondary:
    'bg-surface text-text-primary hover:bg-surface-hover active:bg-border/60 border border-border shadow-sm',
  outline:
    'bg-transparent text-text-primary hover:bg-surface hover:text-text-primary border border-border-strong active:bg-surface-hover',
  ghost:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-hover active:bg-surface',
  danger:
    'bg-accent-swap text-white hover:bg-accent-swap-hover active:opacity-95 border border-transparent shadow-sm',
  icon:
    'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-hover active:bg-surface border border-transparent p-2',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'text-xs px-2.5 py-1.5 rounded-md gap-1.5 font-medium',
  md: 'text-xs sm:text-sm px-3.5 py-2 rounded-md gap-2 font-medium',
  lg: 'text-sm sm:text-base px-5 py-2.5 rounded-lg gap-2.5 font-semibold',
  icon: 'p-2 rounded-md justify-center items-center',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isActuallyDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isActuallyDisabled}
        aria-busy={isLoading}
        aria-disabled={isActuallyDisabled}
        className={`inline-flex flex-row items-center justify-center whitespace-nowrap select-none transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98] ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin h-3.5 w-3.5 text-current shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
            data-testid="button-spinner"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
            />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="shrink-0 inline-flex items-center">{leftIcon}</span>}
        {children}
        {!isLoading && rightIcon && <span className="shrink-0 inline-flex items-center">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
