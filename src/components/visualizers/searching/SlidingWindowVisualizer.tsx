"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';
import { SlidingWindowState } from '../../../engine/algorithms/searching/slidingWindowSearch';
import { CheckCircle2, XCircle, Search, SlidersHorizontal, ArrowRight, CornerRightDown } from 'lucide-react';

export interface SlidingWindowVisualizerProps {
  currentStep?: Step<SlidingWindowState> | null;
  initialArray?: number[];
  target?: number;
  className?: string;
  showMetrics?: boolean;
}

export const SlidingWindowVisualizer: React.FC<SlidingWindowVisualizerProps> = ({
  currentStep,
  initialArray = [12, 19, 24, 33, 42, 49, 55, 63, 71, 78],
  target = 76,
  className = '',
  showMetrics = true,
}) => {
  const state: SlidingWindowState = useMemo(() => {
    if (currentStep?.state && 'windowSum' in currentStep.state) {
      return currentStep.state as SlidingWindowState;
    }
    return {
      array: initialArray,
      left: 0,
      right: 0,
      windowSum: initialArray[0] ?? 0,
      windowLength: initialArray.length > 0 ? 1 : 0,
      target,
      foundWindow: null,
    };
  }, [currentStep, initialArray, target]);

  const { array, left, right, windowSum, windowLength, target: targetSum, foundWindow } = state;
  const isFound = currentStep?.type === 'found' || foundWindow !== null;
  const isNotFound = currentStep?.type === 'not_found';
  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? `Starting sliding window search for target sum ${targetSum}.`;

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="sliding-window-visualizer"
    >
      {/* Header Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-text-primary">Sliding Window Search</div>
              <div className="text-[11px] text-text-muted">
                Target Subarray Sum: <span className="font-mono font-bold text-primary">{targetSum}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border font-mono">
              <span className="text-text-muted">Window:</span>
              <span className="font-bold text-primary">[{left}..{right}]</span>
              <span className="text-text-muted">(len {windowLength})</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border font-mono">
              <span className="text-text-muted">Window Sum:</span>
              <span className={`font-bold ${isFound ? 'text-accent-sorted' : 'text-primary'}`}>
                {windowSum}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border">
              <span className="text-text-muted">Comparisons:</span>
              <span className="font-mono font-bold text-accent-compare">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border">
              <span className="text-text-muted">Operations:</span>
              <span className="font-mono font-bold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Narrative Explanation Banner */}
      <div
        className={`mb-4 px-3.5 py-2.5 rounded-lg text-xs leading-relaxed border transition-colors ${
          isFound
            ? 'bg-accent-sorted/10 border-accent-sorted/30 text-accent-sorted font-medium'
            : isNotFound
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 font-medium'
            : 'bg-card border-border text-text-secondary'
        }`}
      >
        <div className="flex items-center gap-2">
          {isFound && <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-sorted" />}
          {isNotFound && <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}
          {!isFound && !isNotFound && <Search className="h-4 w-4 shrink-0 text-primary" />}
          <span>{explanation}</span>
        </div>
      </div>

      {/* Sliding Window Bounding Box Array Display */}
      <div className="w-full overflow-x-auto py-4">
        <div className="flex flex-col items-center min-w-max pb-2">
          {/* Pointer indicators row */}
          <div className="flex items-center gap-2 mb-1">
            {array.map((_, idx) => {
              const isLeft = idx === left;
              const isRight = idx === right;

              return (
                <div key={`ptr-${idx}`} className="w-11 sm:w-13 h-5 flex items-center justify-center">
                  {isLeft && isRight ? (
                    <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-primary text-white">L=R</span>
                  ) : isLeft ? (
                    <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-teal-600 text-white">L</span>
                  ) : isRight ? (
                    <span className="px-1 py-0.2 rounded text-[9px] font-bold bg-amber-600 text-white">R</span>
                  ) : null}
                </div>
              );
            })}
          </div>

          {/* Array cells row with dynamic window bracket */}
          <div className="flex items-center gap-2">
            {array.map((val, idx) => {
              const inWindow = idx >= left && idx <= right && !isNotFound;
              const isBoundaryLeft = idx === left && inWindow;
              const isBoundaryRight = idx === right && inWindow;

              let cellClasses = 'bg-card border-border text-text-primary';
              if (isFound && inWindow) {
                cellClasses = 'bg-accent-sorted/25 border-accent-sorted text-accent-sorted font-bold scale-105 shadow-sm';
              } else if (inWindow) {
                cellClasses = 'bg-primary/15 border-primary/60 text-primary font-semibold';
              }

              return (
                <div key={`cell-${idx}`} className="relative flex flex-col items-center">
                  {/* Left bracket border */}
                  {isBoundaryLeft && (
                    <div className="absolute -left-1.5 top-0 bottom-0 w-1 rounded-l bg-primary" />
                  )}
                  {/* Right bracket border */}
                  {isBoundaryRight && (
                    <div className="absolute -right-1.5 top-0 bottom-0 w-1 rounded-r bg-primary" />
                  )}

                  <div
                    className={`w-11 h-11 sm:w-13 sm:h-13 flex items-center justify-center rounded-lg border text-sm font-mono transition-all duration-150 ${cellClasses}`}
                  >
                    {val}
                  </div>
                  <span className="text-[10px] text-text-muted font-mono mt-1">{idx}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dynamic Window Metrics Summary */}
      <div className="mt-2 p-3 rounded-xl bg-card border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-text-muted">Active Window:</span>
            <span className="font-mono font-bold text-primary">[{left}..{right}]</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-text-muted">Window Elements:</span>
            <span className="font-mono font-bold text-text-primary">
              [{array.slice(left, right + 1).join(' + ')}] = {windowSum}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-text-muted">Status:</span>
          {windowSum === targetSum ? (
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-accent-sorted/20 text-accent-sorted border border-accent-sorted/40 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" /> Exact Target Match!
            </span>
          ) : windowSum < targetSum ? (
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center gap-1">
              Sum &lt; Target: Advance Right Pointer <ArrowRight className="h-3 w-3" />
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-rose-500/10 text-rose-500 border border-rose-500/30 flex items-center gap-1">
              Sum &gt; Target: Contract Left Pointer
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SlidingWindowVisualizer;
