"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface TimSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

const RUN_COLORS = [
  'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400',
  'border-violet-500 bg-violet-500/10 text-violet-600 dark:text-violet-400',
  'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400',
];

export const TimSortVisualizer: React.FC<TimSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'TimSort',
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
  const runs: Array<{ start: number; length: number }> = stateExt.runs || [];
  const runStack: Array<{ start: number; length: number }> = stateExt.runStack || [];
  const minRun: number = stateExt.minRun || 4;
  const activeRun = stateExt.activeRun;
  const mergingRuns = stateExt.mergingRuns;
  const phase: string = stateExt.phase || 'run_detection';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize TimSort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  // Determine run membership for each index
  const getRunIndex = (idx: number): number => {
    for (let r = 0; r < runs.length; r++) {
      const { start, length } = runs[r];
      if (idx >= start && idx < start + length) {
        return r;
      }
    }
    return -1;
  };

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="timsort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              minRun: {minRun} | Phase: {phase.replace('_', ' ')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-swap"></span>
              <span>Swaps/Copies:</span>
              <span className="font-semibold text-text-primary">{swaps}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="flex flex-col gap-4 bg-canvas p-4 rounded-lg border border-border">
        {/* Run Stack Panel */}
        <div className="p-3 bg-surface rounded-lg border border-border">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>RUN STACK & COLLAPSE INVARIANTS (A &gt; B + C, B &gt; C)</span>
            <span className="text-[11px] font-mono">Stack Depth: {runStack.length}</span>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {runStack.length === 0 ? (
              <span className="text-xs text-text-muted italic">Run stack empty</span>
            ) : (
              runStack.map((r, sIdx) => {
                const colorClass = RUN_COLORS[sIdx % RUN_COLORS.length];
                const isTop = sIdx === runStack.length - 1;

                return (
                  <div
                    key={`stack-${sIdx}`}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono font-bold shadow-xs ${colorClass} ${
                      isTop ? 'ring-2 ring-primary/40' : ''
                    }`}
                  >
                    <span>Run [#{sIdx}]</span>
                    <span className="opacity-70 font-normal">[{r.start}..{r.start + r.length - 1}]</span>
                    <span className="px-1 rounded bg-black/10 dark:bg-white/10">len:{r.length}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Array Bars with Run Boundary Brackets */}
        <div className="relative flex flex-col w-full">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-1">
            <span>ARRAY RUN PARTITIONS</span>
            {mergingRuns && (
              <span className="text-primary font-bold animate-pulse text-xs">
                Merging Run A (len {mergingRuns[0].length}) with Run B (len {mergingRuns[1].length})
              </span>
            )}
          </div>

          <div
            className="relative flex items-end justify-center w-full min-h-[220px] h-[250px] gap-1.5 sm:gap-2 pt-6 pb-2"
            data-testid="bars-container"
          >
            {array.map((val, idx) => {
              const runIdx = getRunIndex(idx);
              const colorClass = runIdx >= 0 ? RUN_COLORS[runIdx % RUN_COLORS.length] : '';
              const isActive = currentStep?.activeIndices?.includes(idx);
              const isSecondary = currentStep?.secondaryIndices?.includes(idx);
              const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

              let barBg = 'bg-accent-default';
              if (isSorted) {
                barBg = 'bg-accent-sorted';
              } else if (isActive) {
                barBg = 'bg-accent-compare';
              } else if (isSecondary) {
                barBg = 'bg-accent-swap';
              } else if (runIdx >= 0) {
                barBg = 'bg-primary/70';
              }

              const range = Math.max(1, maxVal - minVal);
              const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / range) * 88 + 12)));

              return (
                <div
                  key={`tbar-${idx}`}
                  className="flex flex-col items-center flex-1 h-full justify-end min-w-[6px] max-w-[48px] relative group"
                >
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full flex flex-col items-center justify-end relative"
                  >
                    <span className="absolute -top-5 text-[10px] font-semibold text-text-primary truncate">
                      {val}
                    </span>
                    <div className={`w-full h-full rounded-t-md transition-all duration-300 ${barBg}`} />
                  </div>
                  <span className="text-[9px] font-mono mt-1 text-text-muted">
                    {idx}
                  </span>
                  {runIdx >= 0 && (
                    <span className="text-[8px] font-mono font-bold text-primary">
                      R{runIdx}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimSortVisualizer;
