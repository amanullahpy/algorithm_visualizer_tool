import React from 'react';

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  label?: string;
  valueDisplay?: string | ((val: number) => string);
  onChange: (value: number) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({
  value,
  min,
  max,
  step = 1,
  label,
  valueDisplay,
  onChange,
  disabled = false,
  ariaLabel,
  className = '',
}) => {
  const percentage = Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);

  const formattedDisplay =
    typeof valueDisplay === 'function'
      ? valueDisplay(value)
      : valueDisplay !== undefined
      ? valueDisplay
      : `${value}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  return (
    <div className={`flex flex-col gap-1.5 select-none ${className}`}>
      {(label || valueDisplay !== undefined) && (
        <div className="flex items-center justify-between text-xs">
          {label && (
            <label className="font-medium text-text-secondary cursor-pointer">
              {label}
            </label>
          )}
          {formattedDisplay && (
            <span className="font-mono font-medium text-text-primary px-1.5 py-0.5 rounded bg-surface border border-border text-[11px]">
              {formattedDisplay}
            </span>
          )}
        </div>
      )}

      <div className="relative flex items-center h-6 w-full touch-none">
        {/* Track background */}
        <div className="absolute h-1.5 w-full rounded-full bg-border-strong overflow-hidden">
          {/* Progress fill */}
          <div
            className={`h-full transition-all duration-75 ${
              disabled ? 'bg-text-muted/40' : 'bg-primary'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Accessible native input overlaid */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={handleChange}
          aria-label={ariaLabel || label || 'Slider'}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={formattedDisplay}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
        />

        {/* Visual thumb for precise positioning */}
        <div
          aria-hidden="true"
          className={`absolute h-4 w-4 rounded-full border-2 border-surface shadow-sm pointer-events-none transition-transform duration-75 ${
            disabled ? 'bg-text-muted' : 'bg-primary ring-2 ring-primary/20'
          }`}
          style={{
            left: `calc(${percentage}% - 8px)`,
          }}
        />
      </div>
    </div>
  );
};
