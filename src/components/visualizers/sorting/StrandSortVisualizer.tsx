"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface StrandSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const StrandSortVisualizer: React.FC<StrandSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Strand Sort',
}) => {
  const array: number[] = useMemo(() => {
    if (!currentStep) return initialArray;
    if (Array.isArray(currentStep.state)) return currentStep.state;
    if (currentStep.state && Array.isArray((currentStep.state as any).array)) {
      return (currentStep.state as any).array;
    }
    return initialArray;
  }, [currentStep, initialArray]);

  const stateExt = (currentStep?.state as any) || {};
  const remainingList: number[] = stateExt.remainingList || [];
  const activeStrand: number[] = stateExt.activeStrand || [];
  const accumulatedOutput: number[] = stateExt.accumulatedOutput || [];
  const phase: string = stateExt.phase || 'pull_strand';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Strand Sort.';

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="strand-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Phase: {phase.replace('_', ' ')}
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
              <span>Merge Steps:</span>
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

      {/* 3-Tier Layout */}
      <div className="flex flex-col gap-4 bg-canvas p-4 rounded-lg border border-border">
        {/* Tier 1: Unsorted Remainder Pool */}
        <div className="p-3 rounded-lg bg-surface border border-border">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>1. UNSORTED REMAINDER POOL (Remaining Items: {remainingList.length})</span>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[42px] items-center">
            {remainingList.length === 0 ? (
              <span className="text-xs text-text-muted italic">Pool exhausted (all items pulled into strands)</span>
            ) : (
              remainingList.map((val, idx) => (
                <span
                  key={`rem-${idx}`}
                  className="px-2.5 py-1 rounded-md bg-canvas border border-border text-xs font-mono font-semibold text-text-primary shadow-xs"
                >
                  {val}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Tier 2: Active Extracted Strand */}
        <div className="p-3 rounded-lg bg-surface border border-primary/40 ring-1 ring-primary/20">
          <div className="flex items-center justify-between text-xs font-semibold text-primary mb-2">
            <span>2. ACTIVE EXTRACTED STRAND (Greedy Non-Decreasing Chain)</span>
            <span className="text-[11px] font-mono">Length: {activeStrand.length}</span>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[42px] items-center">
            {activeStrand.length === 0 ? (
              <span className="text-xs text-text-muted italic">No active strand in extraction</span>
            ) : (
              activeStrand.map((val, idx) => (
                <span
                  key={`strand-${idx}`}
                  className="px-2.5 py-1 rounded-md bg-primary text-white text-xs font-mono font-bold shadow-xs animate-in zoom-in-95"
                >
                  {val}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Tier 3: Accumulated Output List */}
        <div className="p-3 rounded-lg bg-surface border border-border">
          <div className="flex items-center justify-between text-xs font-semibold text-accent-sorted mb-2">
            <span>3. ACCUMULATED SORTED OUTPUT LIST (Merge Target)</span>
            <span className="text-[11px] font-mono">Sorted Count: {accumulatedOutput.length}</span>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[42px] items-center">
            {accumulatedOutput.length === 0 ? (
              <span className="text-xs text-text-muted italic">Output list empty</span>
            ) : (
              accumulatedOutput.map((val, idx) => (
                <span
                  key={`acc-${idx}`}
                  className="px-2.5 py-1 rounded-md bg-accent-sorted/20 border border-accent-sorted text-accent-sorted text-xs font-mono font-bold shadow-xs"
                >
                  {val}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StrandSortVisualizer;
