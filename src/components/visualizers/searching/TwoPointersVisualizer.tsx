"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';
import { TwoPointersState } from '../../../engine/algorithms/searching/twoPointersSearch';
import { CheckCircle2, XCircle, Search, ArrowRight, ArrowLeft, GitCommit } from 'lucide-react';

export interface TwoPointersVisualizerProps {
  currentStep?: Step<TwoPointersState> | null;
  initialArray?: number[];
  target?: number;
  className?: string;
  showMetrics?: boolean;
}

export const TwoPointersVisualizer: React.FC<TwoPointersVisualizerProps> = ({
  currentStep,
  initialArray = [10, 15, 23, 34, 45, 56, 67, 78, 89, 95],
  target = 79,
  className = '',
  showMetrics = true,
}) => {
  const state: TwoPointersState = useMemo(() => {
    if (currentStep?.state && 'left' in currentStep.state && 'right' in currentStep.state) {
      return currentStep.state as TwoPointersState;
    }
    const sorted = [...initialArray].sort((a, b) => a - b);
    const n = sorted.length;
    const l = 0;
    const r = Math.max(0, n - 1);
    return {
      array: sorted,
      left: l,
      right: r,
      currentSum: n >= 2 ? sorted[l] + sorted[r] : sorted[0] ?? 0,
      target,
      foundPair: null,
    };
  }, [currentStep, initialArray, target]);

  const { array, left, right, currentSum, target: targetSum, foundPair } = state;
  const n = array.length;
  const isFound = currentStep?.type === 'found' || foundPair !== null;
  const isNotFound = currentStep?.type === 'not_found';
  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? `Starting two-pointer search for target sum ${targetSum}.`;

  const leftVal = array[left] ?? 0;
  const rightVal = array[right] ?? 0;

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="two-pointers-visualizer"
    >
      {/* Header Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <GitCommit className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-text-primary">Two Pointers Technique</div>
              <div className="text-[11px] text-text-muted">
                Target Pair Sum: <span className="font-mono font-bold text-primary">{targetSum}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border font-mono">
              <span className="text-text-muted">Current Sum:</span>
              <span className={`font-bold ${isFound ? 'text-accent-sorted' : 'text-primary'}`}>
                {leftVal} + {rightVal} = {currentSum}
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

      {/* Array Elements with Converging Pointers */}
      <div className="w-full overflow-x-auto py-4">
        <div className="flex items-center justify-center gap-2 min-w-max pb-2">
          {array.map((val, idx) => {
            const isLeft = left === idx;
            const isRight = right === idx;
            const isPair = (isLeft || isRight) && isFound;
            const isEliminated = !isFound && (idx < left || idx > right);

            let cellClasses = 'bg-card border-border text-text-primary';
            if (isPair) {
              cellClasses = 'bg-accent-sorted/25 border-accent-sorted text-accent-sorted font-bold scale-110 shadow-md ring-2 ring-accent-sorted/40';
            } else if (isLeft) {
              cellClasses = 'bg-teal-500/20 border-teal-500 text-teal-600 dark:text-teal-300 font-bold scale-105';
            } else if (isRight) {
              cellClasses = 'bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-300 font-bold scale-105';
            } else if (isEliminated) {
              cellClasses = 'opacity-35 line-through bg-surface/50 border-border/50 text-text-muted';
            }

            return (
              <div key={`cell-${idx}`} className="flex flex-col items-center">
                {/* Pointer Tag above cell */}
                <div className="h-6 flex items-center justify-center mb-1">
                  {isLeft && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-teal-600 text-white flex items-center gap-0.5 shadow-xs">
                      L <ArrowRight className="h-2.5 w-2.5" />
                    </span>
                  )}
                  {isRight && !isLeft && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-600 text-white flex items-center gap-0.5 shadow-xs">
                      <ArrowLeft className="h-2.5 w-2.5" /> R
                    </span>
                  )}
                </div>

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

      {/* Pointer Direction Decision Indicator */}
      {!isFound && !isNotFound && n >= 2 && (
        <div className="mt-3 p-3 rounded-lg bg-card border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-text-muted font-medium">Comparison:</span>
            <span className="font-mono font-bold text-text-primary">
              {leftVal} + {rightVal} = {currentSum}
            </span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
              currentSum < targetSum
                ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
            }`}>
              {currentSum < targetSum ? `< Target (${targetSum})` : `> Target (${targetSum})`}
            </span>
          </div>

          <div className="flex items-center gap-2 text-text-muted">
            <span>Action:</span>
            {currentSum < targetSum ? (
              <span className="font-semibold text-teal-600 dark:text-teal-400 flex items-center gap-1">
                Advance Left Pointer (left++) <ArrowRight className="h-3 w-3" />
              </span>
            ) : (
              <span className="font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <ArrowLeft className="h-3 w-3" /> Decrement Right Pointer (right--)
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TwoPointersVisualizer;
