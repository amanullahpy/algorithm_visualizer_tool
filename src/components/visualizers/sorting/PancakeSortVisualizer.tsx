"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface PancakeSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const PancakeSortVisualizer: React.FC<PancakeSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Pancake Sort',
}) => {
  const array: number[] = useMemo(() => {
    if (!currentStep) return initialArray;
    if (Array.isArray(currentStep.state)) return currentStep.state;
    if (currentStep.state && Array.isArray((currentStep.state as any).array)) {
      return (currentStep.state as any).array;
    }
    return initialArray;
  }, [currentStep, initialArray]);

  const n = array.length;
  const stateExt = (currentStep?.state as any) || {};
  const spatulaIndex: number = stateExt.spatulaIndex ?? 0;
  const flipsCount: number = stateExt.flipsCount ?? (currentStep?.metrics?.flipsCount ?? 0);
  const maxIndex: number = stateExt.maxIndex ?? 0;
  const unsortedBoundary: number = stateExt.unsortedBoundary ?? n - 1;
  const phase: string = stateExt.phase || 'find_max';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Pancake Sort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="pancake-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Phase: {phase.replace(/_/g, ' ')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            {/* Spatula Flip Counter */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary/10 border border-primary/30">
              <span className="font-bold text-primary">Spatula Flips:</span>
              <span className="font-bold text-primary font-mono text-sm">{flipsCount}</span>
              <span className="text-[10px] text-text-muted">(&le; {Math.max(1, 2 * n - 3)})</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-text-muted"></span>
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Spatula Action Banner */}
      <div className="flex items-center justify-between p-3 mb-4 rounded-lg bg-canvas border border-border text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-primary">Spatula Position:</span>
          <span className="px-2 py-0.5 rounded bg-surface border border-border font-mono font-bold text-text-primary">
            Prefix [0..{spatulaIndex}] (flip size: {spatulaIndex + 1})
          </span>
        </div>
        <div className="flex items-center gap-2 text-text-muted">
          <span>Unsorted Boundary:</span>
          <span className="font-mono font-semibold text-text-primary">Index {unsortedBoundary}</span>
        </div>
      </div>

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area: Horizontal Pancake Stacks / Vertical Bars */}
      <div className="relative flex flex-col w-full bg-canvas rounded-lg border border-border p-4 overflow-hidden">
        <div
          className="relative flex items-end justify-center w-full min-h-[220px] h-[250px] gap-1.5 sm:gap-2 pt-6 pb-2"
          data-testid="bars-container"
        >
          {array.map((val, idx) => {
            const isFlippedPrefix = idx <= spatulaIndex && (currentStep?.type === 'swap' || currentStep?.type === 'move');
            const isMax = idx === maxIndex;
            const isSortedSuffix = idx > unsortedBoundary || currentStep?.type === 'complete';

            let bg = 'bg-accent-default';
            let text = 'text-text-muted';

            if (isSortedSuffix) {
              bg = 'bg-accent-sorted';
              text = 'text-accent-sorted font-bold';
            } else if (isFlippedPrefix) {
              bg = 'bg-accent-swap';
              text = 'text-accent-swap font-bold';
            } else if (isMax) {
              bg = 'bg-accent-pivot';
              text = 'text-accent-pivot font-bold';
            }

            const range = Math.max(1, maxVal - minVal);
            const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / range) * 88 + 12)));

            return (
              <div
                key={`pbar-${idx}`}
                className="flex flex-col items-center flex-1 h-full justify-end min-w-[6px] max-w-[48px] relative group"
              >
                {/* Spatula insertion pointer indicator */}
                {idx === spatulaIndex && (
                  <div className="absolute -top-6 text-[10px] font-bold text-primary uppercase">
                    ▼ Spatula
                  </div>
                )}

                <div
                  style={{ height: `${heightPercent}%` }}
                  className="w-full flex flex-col items-center justify-end relative"
                >
                  <span className={`absolute -top-5 text-[10px] font-semibold truncate ${text}`}>
                    {val}
                  </span>
                  <div className={`w-full h-full rounded-t-md transition-all duration-300 ${bg}`} />
                </div>
                <span className="text-[9px] font-mono mt-1 text-text-muted">
                  {idx}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PancakeSortVisualizer;
