'use client';

import React from 'react';
import {
  Clock,
  Database,
  Sparkles,
  CheckCircle,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { ComplexityProps } from './types';

export interface ComplexityCardProps {
  complexity?: ComplexityProps;
  useCases?: string[];
  className?: string;
  title?: string;
}

export const ComplexityCard: React.FC<ComplexityCardProps> = ({
  complexity,
  useCases = [],
  className = '',
  title = 'Complexity & Applications',
}) => {
  const time = complexity?.time || {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    explanation: 'Standard comparison and swap complexity breakdown.',
  };

  const space = complexity?.space || {
    worst: 'O(1)',
    explanation: 'In-place auxiliary memory with no extra allocation required.',
  };

  // Helper for color rating badges based on Big-O growth
  const getComplexityBadgeClass = (notation: string) => {
    const clean = notation.replace(/\s+/g, '').toLowerCase();
    if (clean.includes('1') || clean.includes('logn')) {
      return 'bg-accent-sorted-bg text-accent-sorted-text border-accent-sorted-border/70';
    }
    if (clean.includes('nlogn') || clean.includes('n')) {
      return 'bg-accent-active-bg text-accent-active-text border-accent-active-border/70';
    }
    if (clean.includes('n2') || clean.includes('n^2') || clean.includes('2^n')) {
      return 'bg-accent-swap-bg text-accent-swap-text border-accent-swap-border/70';
    }
    return 'bg-surface text-text-primary border-border';
  };

  return (
    <div
      role="region"
      aria-label="Algorithm complexity analysis"
      data-testid="complexity-card"
      className={`flex flex-col h-full rounded-xl border border-border bg-card overflow-hidden shadow-sm ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-border bg-surface/70 select-none">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold text-text-primary tracking-wide uppercase">
            {title}
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-4">
        {/* Time Complexity Section */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Time Complexity</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {/* Best Case */}
            <div
              data-testid="time-complexity-best"
              className="flex flex-col p-2.5 rounded-lg bg-surface border border-border/80"
            >
              <span className="text-[10px] font-mono font-medium text-text-muted uppercase tracking-wider">
                Best Case
              </span>
              <span
                className={`mt-1 font-mono font-bold text-sm px-2 py-0.5 rounded border inline-block w-fit ${getComplexityBadgeClass(
                  time.best
                )}`}
              >
                {time.best}
              </span>
            </div>

            {/* Average Case */}
            <div
              data-testid="time-complexity-average"
              className="flex flex-col p-2.5 rounded-lg bg-surface border border-border/80"
            >
              <span className="text-[10px] font-mono font-medium text-text-muted uppercase tracking-wider">
                Average Case
              </span>
              <span
                className={`mt-1 font-mono font-bold text-sm px-2 py-0.5 rounded border inline-block w-fit ${getComplexityBadgeClass(
                  time.average
                )}`}
              >
                {time.average}
              </span>
            </div>

            {/* Worst Case */}
            <div
              data-testid="time-complexity-worst"
              className="flex flex-col p-2.5 rounded-lg bg-surface border border-border/80"
            >
              <span className="text-[10px] font-mono font-medium text-text-muted uppercase tracking-wider">
                Worst Case
              </span>
              <span
                className={`mt-1 font-mono font-bold text-sm px-2 py-0.5 rounded border inline-block w-fit ${getComplexityBadgeClass(
                  time.worst
                )}`}
              >
                {time.worst}
              </span>
            </div>
          </div>

          {time.explanation && (
            <p className="text-[11px] text-text-secondary leading-relaxed bg-surface/50 p-2 rounded border border-border/60">
              {time.explanation}
            </p>
          )}
        </div>

        {/* Space Complexity Section */}
        <div className="flex flex-col gap-2 pt-2 border-t border-border/80">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span>Space Complexity</span>
          </div>

          <div
            data-testid="space-complexity-card"
            className="flex items-center justify-between p-2.5 rounded-lg bg-surface border border-border/80"
          >
            <div>
              <span className="text-[10px] font-mono font-medium text-text-muted uppercase tracking-wider block">
                Auxiliary Memory
              </span>
              <span className="text-xs text-text-secondary mt-0.5 block">
                {space.explanation || 'Auxiliary memory usage'}
              </span>
            </div>
            <span
              className={`font-mono font-bold text-sm px-2.5 py-1 rounded border shrink-0 ${getComplexityBadgeClass(
                space.worst
              )}`}
            >
              {space.worst}
            </span>
          </div>
        </div>

        {/* Real-World Use Cases Section */}
        {useCases && useCases.length > 0 && (
          <div className="flex flex-col gap-2 pt-2 border-t border-border/80">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
              <Sparkles className="h-3.5 w-3.5 text-accent-active" />
              <span>Practical Real-World Applications</span>
            </div>

            <ul
              data-testid="use-cases-list"
              className="flex flex-col gap-1.5 m-0 p-0 list-none"
            >
              {useCases.map((useCase, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-text-secondary bg-surface/50 p-2 rounded-md border border-border/50"
                >
                  <CheckCircle className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{useCase}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
