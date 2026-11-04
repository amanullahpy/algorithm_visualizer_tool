"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface SortingVisualizerProps {
  /** Active step snapshot from playback engine */
  currentStep?: Step<number[]> | null;
  /** Fallback raw array if step snapshot is not ready */
  initialArray?: number[];
  /** Optional custom CSS class */
  className?: string;
  /** Whether to show live metrics bar (default: true) */
  showMetrics?: boolean;
  /** Whether to show narrative explanation banner (default: true) */
  showExplanation?: boolean;
  /** Whether to show legend (default: true) */
  showLegend?: boolean;
  /** Optional title or algorithm name */
  title?: string;
  /** Presentation variant: 'card' (standalone with borders) or 'embedded' (seamless within parent) */
  variant?: 'card' | 'embedded';
}

export type BarState = 'comparing' | 'swapping' | 'sorted' | 'pivot' | 'active' | 'default';

export const SortingVisualizer: React.FC<SortingVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  showLegend = true,
  title,
  variant = 'card',
}) => {
  // Extract array snapshot
  const array: number[] = useMemo(() => {
    if (!currentStep) return initialArray;
    if (Array.isArray(currentStep.state)) return currentStep.state;
    if (currentStep.state && Array.isArray((currentStep.state as any).array)) {
      return (currentStep.state as any).array;
    }
    return initialArray;
  }, [currentStep, initialArray]);

  const n = array.length;

  // Calculate min and max for height normalization
  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    let min = array[0];
    let max = array[0];
    for (let i = 1; i < n; i++) {
      if (array[i] < min) min = array[i];
      if (array[i] > max) max = array[i];
    }
    return { minVal: min, maxVal: max };
  }, [array, n]);

  // Determine state of each bar
  const getBarState = (index: number): BarState => {
    if (!currentStep) return 'default';

    const isComplete = currentStep.type === 'complete';
    if (isComplete) return 'sorted';

    const isActive = currentStep.activeIndices?.includes(index);
    const isSecondary = currentStep.secondaryIndices?.includes(index);

    // Pointer matching (e.g. pivotIndex or pivot pointer)
    const isPivotPointer =
      currentStep.pointers &&
      (currentStep.pointers.pivot === index ||
        currentStep.pointers.pivotIndex === index ||
        currentStep.pointers.pivotFinal === index);

    if (isPivotPointer || (isActive && currentStep.type === 'pivot')) {
      return 'pivot';
    }

    if (isActive) {
      if (currentStep.type === 'compare') return 'comparing';
      if (currentStep.type === 'swap' || currentStep.type === 'move' || currentStep.type === 'insert') {
        return 'swapping';
      }
      if (currentStep.type === 'sorted') return 'sorted';
      return 'active';
    }

    if (isSecondary) {
      if (currentStep.type === 'sorted') return 'sorted';
      return 'active';
    }

    return 'default';
  };

  // State-specific styling adhering to semantic tokens across Light and Dark themes
  const getBarColorClasses = (state: BarState): { bg: string; border: string; text: string } => {
    switch (state) {
      case 'comparing':
        return {
          bg: 'bg-accent-compare shadow-sm shadow-accent-compare/30',
          border: 'border-accent-compare-border',
          text: 'text-accent-compare font-bold',
        };
      case 'swapping':
        return {
          bg: 'bg-accent-swap shadow-sm shadow-accent-swap/30',
          border: 'border-accent-swap-border',
          text: 'text-accent-swap font-bold',
        };
      case 'sorted':
        return {
          bg: 'bg-accent-sorted shadow-xs shadow-accent-sorted/25',
          border: 'border-accent-sorted-border',
          text: 'text-accent-sorted font-bold',
        };
      case 'pivot':
        return {
          bg: 'bg-accent-pivot shadow-sm shadow-accent-pivot/30',
          border: 'border-accent-pivot-border',
          text: 'text-accent-pivot font-bold',
        };
      case 'active':
        return {
          bg: 'bg-accent-active shadow-sm shadow-accent-active/25',
          border: 'border-accent-active-border',
          text: 'text-accent-active font-bold',
        };
      case 'default':
      default:
        return {
          bg: 'bg-accent-default hover:bg-accent-default/80',
          border: 'border-border',
          text: 'text-text-secondary',
        };
    }
  };

  // Metrics extraction
  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? (n === 0 ? 'No array elements to display.' : 'Ready to visualize.');

  const wrapperClasses =
    variant === 'card'
      ? `flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`
      : `flex flex-col w-full transition-all ${className}`;

  return (
    <div className={wrapperClasses} data-testid="sorting-visualizer">
      {/* Visualizer Header & Live Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            {title && (
              <span className="text-sm font-semibold text-text-primary">
                {title}
              </span>
            )}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider ${
                currentStep?.type === 'compare'
                  ? 'bg-accent-compare/15 text-accent-compare dark:bg-accent-compare/20 dark:text-accent-compare'
                  : currentStep?.type === 'swap' || currentStep?.type === 'move'
                  ? 'bg-accent-swap/15 text-accent-swap dark:bg-accent-swap/20 dark:text-accent-swap'
                  : currentStep?.type === 'sorted' || currentStep?.type === 'complete'
                  ? 'bg-accent-sorted/15 text-accent-sorted dark:bg-accent-sorted/20 dark:text-accent-sorted'
                  : currentStep?.type === 'pivot'
                  ? 'bg-accent-pivot/15 text-accent-pivot dark:bg-accent-pivot/20 dark:text-accent-pivot'
                  : 'bg-surface border border-border text-text-muted'
              }`}
              data-testid="step-type-badge"
            >
              {currentStep ? currentStep.type : 'idle'}
            </span>
          </div>

          {/* Metric Counters */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-swaps">
              <span className="w-2 h-2 rounded-full bg-accent-swap"></span>
              <span>Swaps / Moves:</span>
              <span className="font-semibold text-text-primary">{swaps}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-operations">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Narrative Explanation Banner */}
      {showExplanation && (
        <div
          className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary transition-colors"
          data-testid="step-explanation"
        >
          {explanation}
        </div>
      )}

      {/* Main Canvas Area: Vertical Bars */}
      <div
        className="relative flex items-end justify-center w-full min-h-[260px] sm:min-h-[300px] h-[330px] px-3 sm:px-6 pt-8 pb-3 bg-canvas rounded-lg border border-border gap-1.5 sm:gap-2 overflow-hidden"
        data-testid="bars-container"
      >
        {n === 0 ? (
          <div className="flex flex-col items-center justify-center m-auto text-text-muted text-sm">
            <p>Array is empty. Add elements or generate random array.</p>
          </div>
        ) : (
          array.map((val, idx) => {
            const state = getBarState(idx);
            const { bg, text } = getBarColorClasses(state);

            // Compute normalized height percentage with min bounds to prevent 0px bars
            let heightPercent: number;
            if (maxVal === minVal) {
              heightPercent = 60;
            } else if (minVal >= 0) {
              if (maxVal <= 0) {
                heightPercent = 50;
              } else {
                heightPercent = Math.max(8, Math.min(100, Math.round((val / maxVal) * 92 + 8)));
              }
            } else {
              const range = maxVal - minVal;
              heightPercent = Math.max(8, Math.min(100, Math.round(((val - minVal) / range) * 92 + 8)));
            }

            return (
              <div
                key={`bar-${idx}`}
                className="flex flex-col items-center flex-1 h-full justify-end min-w-[6px] max-w-[48px] group relative"
                data-testid={`bar-item-${idx}`}
                data-state={state}
              >
                {/* Dedicated bar track to prevent clipping */}
                <div className="w-full flex-1 min-h-0 flex flex-col justify-end items-center relative">
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full flex flex-col items-center justify-end relative"
                  >
                    {/* Value Label (shown above bar or on hover) */}
                    <div
                      className={`absolute -top-5.5 left-1/2 -translate-x-1/2 text-[10px] sm:text-xs font-semibold whitespace-nowrap transition-transform group-hover:scale-110 truncate ${
                        state !== 'default' ? text : 'text-text-muted'
                      } ${n > 25 ? 'hidden group-hover:block z-20 px-1 py-0.5 rounded bg-surface border border-border text-text-primary text-[9px]' : ''}`}
                    >
                      {val}
                    </div>

                    {/* Animated Vertical Bar */}
                    <div
                      className={`w-full h-full rounded-t-md transition-all duration-300 ease-out ${bg}`}
                      title={`Index: ${idx}, Value: ${val}, State: ${state}`}
                    />
                  </div>
                </div>

                {/* Index Label (shown below bar) */}
                <span
                  className={`text-[9px] sm:text-[10px] font-mono mt-1 text-text-muted shrink-0 ${
                    n > 20 && idx % 2 !== 0 && idx !== n - 1 ? 'hidden' : ''
                  }`}
                >
                  {idx}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Legend */}
      {showLegend && (
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 pt-3 border-t border-border text-xs text-text-secondary">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-accent-compare"></span>
            <span>Comparing</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-accent-swap"></span>
            <span>Swapping / Moving</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-accent-pivot"></span>
            <span>Pivot / Current</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-accent-sorted"></span>
            <span>Sorted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-accent-default"></span>
            <span>Default</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SortingVisualizer;
