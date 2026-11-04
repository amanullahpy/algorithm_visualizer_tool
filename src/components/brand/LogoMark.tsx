'use client';

import React, { useId } from 'react';

export interface LogoMarkProps {
  size?: number | string;
  className?: string;
  variant?: 'default' | 'dark' | 'light' | 'monochrome';
  glow?: boolean;
  ariaLabel?: string;
}

/**
 * AlgoViz Official LogoMark
 * Scalable vector rendition of the official brand symbol artwork (Asset 2):
 * Stylized "A" letterform with inner algorithmic central node, orbiting C-arc,
 * and branching tree/graph execution nodes.
 */
export const LogoMark: React.FC<LogoMarkProps> = ({
  size = 32,
  className = '',
  variant = 'default',
  glow = false,
  ariaLabel = 'AlgoViz Symbol Mark',
}) => {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');

  const legGradId = `algoviz-leg-${id}`;
  const nodeGradId = `algoviz-node-${id}`;
  const branchGradId = `algoviz-branch-${id}`;
  const glowFilterId = `algoviz-glow-${id}`;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      className={`shrink-0 select-none ${className}`}
    >
      <defs>
        {/* Outer A gradient */}
        <linearGradient id={legGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="45%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>

        {/* Central computation node gradient */}
        <linearGradient id={nodeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>

        {/* Branching tree edge gradient */}
        <linearGradient id={branchGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>

        {/* Optional soft neon glow filter */}
        <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* Optional squircle background */}
      {variant === 'dark' && (
        <rect width="100" height="100" rx="22" fill="#0f172a" />
      )}
      {variant === 'light' && (
        <rect width="100" height="100" rx="22" fill="#f0fdf4" />
      )}

      {/* Glow layer */}
      {glow && (
        <circle
          cx="50"
          cy="52"
          r="30"
          fill="#10b981"
          opacity="0.22"
          filter={`url(#${glowFilterId})`}
        />
      )}

      {/* Stylized 'A' letterform frame */}
      <path
        d="M 46.8 13.8 C 48.3 10.8 51.7 10.8 53.2 13.8 L 84.8 77.2 C 86.4 80.4 84.1 84.2 80.5 84.2 L 72.4 84.2 C 70.2 84.2 68.2 82.9 67.2 80.9 L 52.8 48.5 C 51.8 46.2 48.2 46.2 47.2 48.5 L 32.8 80.9 C 31.8 82.9 29.8 84.2 27.6 84.2 L 19.5 84.2 C 15.9 84.2 13.6 80.4 15.2 77.2 Z
           M 50.0 32.5 C 50.8 32.5 51.5 33.1 51.9 33.9 L 60.5 52.8 C 57.5 49.8 53.5 48.2 49.2 48.5 C 44.2 48.8 40.2 51.2 38.0 54.8 L 48.1 33.9 C 48.5 33.1 49.2 32.5 50.0 32.5 Z"
        fill={variant === 'monochrome' ? 'currentColor' : `url(#${legGradId})`}
      />

      {/* Algorithmic Inner Structure */}
      <g id="algorithmic-inner">
        {/* Orbiting C-Arc */}
        <path
          d="M 54.2 49.2 C 48.8 47.5 42.5 49.8 40.2 55.2 C 37.8 60.8 40.5 67.2 46.2 69.5 C 49.5 70.8 53.0 70.2 55.5 68.4"
          stroke={variant === 'monochrome' ? 'currentColor' : `url(#${branchGradId})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Central Core Computation Node */}
        <circle
          cx="49.8"
          cy="58.6"
          r="4.8"
          fill={variant === 'monochrome' ? 'currentColor' : `url(#${nodeGradId})`}
        />

        {/* Branching Tree / Graph Edges */}
        <path
          d="M 53.5 67.2 L 59.2 63.8 M 59.2 63.8 L 65.5 58.2 M 59.2 63.8 L 65.8 70.5"
          stroke={variant === 'monochrome' ? 'currentColor' : `url(#${nodeGradId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Branch Node 1 (Upper-Right) */}
        <circle
          cx="65.8"
          cy="58.0"
          r="3.6"
          fill={variant === 'monochrome' ? 'currentColor' : `url(#${nodeGradId})`}
        />

        {/* Branch Node 2 (Lower-Right) */}
        <circle
          cx="66.2"
          cy="71.0"
          r="3.6"
          fill={variant === 'monochrome' ? 'currentColor' : `url(#${nodeGradId})`}
        />
      </g>
    </svg>
  );
};

export default LogoMark;
