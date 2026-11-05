"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';
import { BinarySearchOnAnswerState } from '../../../engine/algorithms/searching/binarySearchOnAnswer';
import { CheckCircle2, XCircle, Search, Sliders, Check, AlertCircle, ArrowRight } from 'lucide-react';

export interface AnswerSearchVisualizerProps {
  currentStep?: Step<BinarySearchOnAnswerState> | null;
  initialArray?: number[];
  target?: number;
  className?: string;
  showMetrics?: boolean;
}

export const AnswerSearchVisualizer: React.FC<AnswerSearchVisualizerProps> = ({
  currentStep,
  initialArray = [12, 19, 24, 33, 42, 49, 55, 63, 71, 78],
  target = 3,
  className = '',
  showMetrics = true,
}) => {
  const state: BinarySearchOnAnswerState = useMemo(() => {
    if (currentStep?.state && 'workloads' in currentStep.state) {
      return currentStep.state as BinarySearchOnAnswerState;
    }
    const maxVal = initialArray.length > 0 ? Math.max(...initialArray) : 0;
    const total = initialArray.reduce((acc, v) => acc + v, 0);
    return {
      array: initialArray,
      workloads: initialArray,
      low: maxVal,
      high: total,
      mid: Math.floor((maxVal + total) / 2),
      k: target || 3,
      isFeasible: null,
      partitionsNeeded: 0,
      bestAnswer: null,
      partitionGroups: [],
    };
  }, [currentStep, initialArray, target]);

  const { workloads, low, high, mid, k, isFeasible, partitionsNeeded, bestAnswer, partitionGroups } = state;
  const isFound = currentStep?.type === 'found';
  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Initializing binary search on monotonic answer space.';

  // Calculate domain progress percentage for visual bar
  const minDomain = workloads.length > 0 ? Math.max(...workloads) : 0;
  const maxDomain = workloads.reduce((acc, v) => acc + v, 0) || 1;
  const domainSpread = Math.max(1, maxDomain - minDomain);

  const lowPercent = Math.max(0, Math.min(100, ((low - minDomain) / domainSpread) * 100));
  const highPercent = Math.max(0, Math.min(100, ((high - minDomain) / domainSpread) * 100));
  const midPercent = Math.max(0, Math.min(100, ((mid - minDomain) / domainSpread) * 100));

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="answer-search-visualizer"
    >
      {/* Header Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <Sliders className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-text-primary">Binary Search on Answer</div>
              <div className="text-[11px] text-text-muted">
                Partition Limit K: <span className="font-mono font-bold text-primary">{k}</span> | Workload Sum: <span className="font-mono">{maxDomain}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {bestAnswer !== null && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-sorted/15 border border-accent-sorted/30 text-accent-sorted font-bold">
                <span>Best So Far:</span>
                <span className="font-mono">{bestAnswer}</span>
              </div>
            )}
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
            : isFeasible === true
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-medium'
            : isFeasible === false
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 font-medium'
            : 'bg-card border-border text-text-secondary'
        }`}
      >
        <div className="flex items-center gap-2">
          {isFound ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-sorted" />
          ) : isFeasible === true ? (
            <Check className="h-4 w-4 shrink-0 text-emerald-500" />
          ) : isFeasible === false ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
          ) : (
            <Search className="h-4 w-4 shrink-0 text-primary" />
          )}
          <span>{explanation}</span>
        </div>
      </div>

      {/* Answer Domain Slider / Range Visualizer */}
      <div className="mb-5 p-4 rounded-xl bg-card border border-border">
        <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
          <span>Answer Space Domain: [{minDomain} .. {maxDomain}]</span>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="text-teal-600 dark:text-teal-400 font-bold">low: {low}</span>
            <span className="text-violet-600 dark:text-violet-400 font-bold">mid: {mid}</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold">high: {high}</span>
          </div>
        </div>

        {/* Visual Domain Progress Track */}
        <div className="relative w-full h-8 bg-surface rounded-lg border border-border overflow-hidden flex items-center my-2">
          {/* Active Range Highlight */}
          <div
            className="absolute top-0 bottom-0 bg-primary/20 border-x-2 border-primary/40 transition-all duration-200"
            style={{
              left: `${Math.min(lowPercent, highPercent)}%`,
              width: `${Math.max(2, Math.abs(highPercent - lowPercent))}%`,
            }}
          />

          {/* Low pointer line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-teal-500 z-10 transition-all duration-200"
            style={{ left: `${lowPercent}%` }}
            title={`low: ${low}`}
          />

          {/* High pointer line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10 transition-all duration-200"
            style={{ left: `${highPercent}%` }}
            title={`high: ${high}`}
          />

          {/* Mid test marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-all duration-200"
            style={{ left: `${midPercent}%` }}
          >
            <div className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-violet-600 text-white shadow-sm border border-violet-400">
              mid={mid}
            </div>
          </div>
        </div>

        <div className="flex justify-between text-[10px] text-text-muted font-mono mt-1">
          <span>min possible: {minDomain}</span>
          <span>max possible: {maxDomain}</span>
        </div>
      </div>

      {/* Feasibility Evaluation Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {/* Predicate Status Card */}
        <div className="p-3.5 rounded-xl bg-card border border-border flex flex-col justify-between">
          <span className="text-xs font-semibold text-text-muted">Condition Verification</span>
          <div className="my-2">
            <div className="text-xs text-text-secondary mb-1">
              Test Capacity: <span className="font-mono font-bold text-text-primary">{mid}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-text-muted">Feasible:</span>
              {isFeasible === null ? (
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-surface text-text-muted border border-border">
                  Evaluating...
                </span>
              ) : isFeasible ? (
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-accent-sorted/20 text-accent-sorted border border-accent-sorted/40 flex items-center gap-1">
                  <Check className="h-3 w-3" /> YES (&le; {k} buckets)
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-500 border border-rose-500/40 flex items-center gap-1">
                  <XCircle className="h-3 w-3" /> NO ({partitionsNeeded} &gt; {k})
                </span>
              )}
            </div>
          </div>
          <span className="text-[11px] text-text-muted">
            Partitions required: <span className="font-mono font-bold text-text-primary">{partitionsNeeded}</span> / {k} max
          </span>
        </div>

        {/* Partition Groups Preview */}
        <div className="md:col-span-2 p-3.5 rounded-xl bg-card border border-border flex flex-col justify-between">
          <span className="text-xs font-semibold text-text-muted mb-1.5">
            Bucket Partition Allocation (Capacity ≤ {mid})
          </span>
          {partitionGroups && partitionGroups.length > 0 ? (
            <div className="flex flex-wrap gap-2 py-1">
              {partitionGroups.map((group, gIdx) => {
                const groupSum = group.reduce((acc, v) => acc + v, 0);
                const exceeds = groupSum > mid;
                return (
                  <div
                    key={`group-${gIdx}`}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex flex-col gap-0.5 ${
                      exceeds
                        ? 'bg-rose-500/10 border-rose-500/40 text-rose-500'
                        : 'bg-surface border-border text-text-primary'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] text-text-muted">
                      <span>Bucket #{gIdx + 1}</span>
                      <span className={`font-bold ${exceeds ? 'text-rose-500' : 'text-primary'}`}>
                        sum: {groupSum}
                      </span>
                    </div>
                    <div className="font-semibold text-text-primary">[{group.join(', ')}]</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-text-muted italic py-2">
              Run step forward to inspect partition groupings.
            </div>
          )}
          <span className="text-[10px] text-text-muted mt-1">
            {isFeasible
              ? 'Shrink upper bound: Look for smaller viable capacity in [low..mid-1]'
              : 'Expand lower bound: Current capacity mid is insufficient, shift to [mid+1..high]'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AnswerSearchVisualizer;
