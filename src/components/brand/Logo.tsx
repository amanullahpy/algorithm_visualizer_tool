'use client';

import React from 'react';
import Link from 'next/link';
import { LogoMark } from './LogoMark';

export interface LogoProps {
  variant?: 'primary' | 'secondary' | 'symbol' | 'compact';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  withSubtitle?: boolean;
  subtitle?: string;
  theme?: 'auto' | 'light' | 'dark';
  href?: string;
  className?: string;
}

const sizeConfig = {
  sm: {
    markSize: 24,
    textSize: 'text-base',
    subTextSize: 'text-[9px]',
    gap: 'gap-2',
  },
  md: {
    markSize: 32,
    textSize: 'text-lg',
    subTextSize: 'text-[10px]',
    gap: 'gap-2.5',
  },
  lg: {
    markSize: 42,
    textSize: 'text-2xl',
    subTextSize: 'text-xs',
    gap: 'gap-3',
  },
  xl: {
    markSize: 56,
    textSize: 'text-3xl',
    subTextSize: 'text-sm',
    gap: 'gap-3.5',
  },
};

/**
 * AlgoViz Official Logo Component
 * Supports Primary, Secondary (with subtitle "Algorithm Visualization Lab"),
 * Compact, and Symbol-only variations with theme awareness.
 */
export const Logo: React.FC<LogoProps> = ({
  variant = 'primary',
  size = 'md',
  withSubtitle,
  subtitle = 'Algorithm Visualization Lab',
  theme = 'auto',
  href = '/',
  className = '',
}) => {
  const cfg = sizeConfig[size] || sizeConfig.md;
  const showSubtitle =
    withSubtitle !== undefined
      ? withSubtitle
      : variant === 'secondary' || (variant === 'primary' && (size === 'lg' || size === 'xl'));

  // Theme text styling
  const textColor =
    theme === 'dark'
      ? 'text-white'
      : theme === 'light'
      ? 'text-slate-900'
      : 'text-text-primary';

  const subColor =
    theme === 'dark'
      ? 'text-slate-400'
      : theme === 'light'
      ? 'text-slate-500'
      : 'text-text-muted';

  const content = (
    <div
      className={`inline-flex items-center ${cfg.gap} select-none group transition-transform duration-150 ${className}`}
    >
      {/* Official Symbol Mark */}
      <div className="relative flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
        <LogoMark
          size={cfg.markSize}
          variant={theme === 'dark' ? 'default' : theme === 'light' ? 'default' : 'default'}
          glow={theme === 'dark' || theme === 'auto'}
        />
      </div>

      {/* Typography: Wordmark + Optional Subtitle */}
      {variant !== 'symbol' && (
        <div className="flex flex-col min-w-0">
          <div
            className={`font-extrabold tracking-tight leading-none ${cfg.textSize} ${textColor}`}
          >
            Algo<span className="text-primary text-emerald-500">Viz</span>
            <span className="text-emerald-400">.</span>
          </div>

          {showSubtitle && (
            <span
              className={`font-medium tracking-normal mt-0.5 truncate ${cfg.subTextSize} ${subColor}`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md inline-flex items-center"
        aria-label="AlgoViz Home"
      >
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
