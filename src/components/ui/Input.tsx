import React, { forwardRef, useId } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  isValid?: boolean;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      isValid,
      leftIcon,
      rightElement,
      id,
      disabled,
      className = '',
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const hasError = Boolean(error);

    const getBorderStyles = () => {
      if (hasError) {
        return 'border-accent-swap text-text-primary focus:border-accent-swap focus:ring-accent-swap/20';
      }
      if (isValid) {
        return 'border-accent-sorted text-text-primary focus:border-accent-sorted focus:ring-accent-sorted/20';
      }
      return 'border-border text-text-primary focus:border-primary focus:ring-primary/20 hover:border-border-strong';
    };

    return (
      <div className="flex flex-col gap-1 w-full text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-text-secondary select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center w-full">
          {leftIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-text-muted">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={hasError}
            aria-describedby={
              hasError ? errorId : helperText ? helperId : undefined
            }
            className={`w-full text-xs sm:text-sm font-sans bg-surface rounded-md border py-2 transition-all duration-150 placeholder:text-text-muted/60 focus:outline-none focus:ring-2 disabled:bg-surface-hover disabled:text-text-muted disabled:cursor-not-allowed shadow-2xs ${
              leftIcon ? 'pl-9' : 'pl-3'
            } ${rightElement ? 'pr-10' : 'pr-3'} ${getBorderStyles()} ${className}`}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-2 flex items-center">
              {rightElement}
            </div>
          )}
        </div>

        {hasError && (
          <p id={errorId} className="text-xs text-accent-swap font-medium mt-0.5">
            {error}
          </p>
        )}

        {!hasError && helperText && (
          <p id={helperId} className="text-[11px] text-text-muted mt-0.5">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
