"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface RadixSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const RadixSortVisualizer: React.FC<RadixSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Radix Sort (LSD)',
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
  const buckets: { originalIndex: number; value: number }[][] = stateExt.buckets || Array.from({ length: 10 }, () => []);
  const exp: number = stateExt.exp || 1;
  const digitName: string = stateExt.digitName || 'ones';
  const phase: string = stateExt.phase || 'distribute';
  const pass: number = stateExt.pass || 1;

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Radix Sort.';

  const activeBucket =
    currentStep?.pointers && currentStep.pointers.bucket !== undefined
      ? Number(currentStep.pointers.bucket)
      : null;

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="radix-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Pass {pass}: {digitName}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Bucket Distributions:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-swap"></span>
              <span>Collections:</span>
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
      <div className="flex flex-col gap-5 bg-canvas p-4 rounded-lg border border-border">
        {/* Upper Panel: Working Array with active digit highlighting */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>WORKING ARRAY (Active Place: {digitName}, Exp = {exp})</span>
            <span className="text-[11px] text-text-muted">Phase: {phase.toUpperCase()}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {array.map((val, idx) => {
              const isActive = currentStep?.activeIndices?.includes(idx);
              const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

              // Extract active digit for display highlight
              const absVal = Math.abs(val);
              const currentDigit = Math.floor(absVal / exp) % 10;

              let cardBg = 'bg-surface border-border text-text-primary';
              if (isSorted) {
                cardBg = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold';
              } else if (isActive) {
                cardBg = 'bg-accent-compare/25 border-accent-compare text-accent-compare font-bold scale-105';
              }

              return (
                <div
                  key={`val-${idx}`}
                  className={`flex flex-col items-center justify-center min-w-[48px] px-2 py-1.5 rounded-lg border text-sm transition-all shadow-xs ${cardBg}`}
                >
                  <div className="font-mono flex items-center">
                    {val < 0 && <span>-</span>}
                    <span>{val}</span>
                  </div>
                  <div className="text-[10px] text-text-muted mt-0.5 flex items-center gap-1 font-mono">
                    <span>idx:{idx}</span>
                    <span className="px-1 py-0.2 rounded bg-primary/20 text-primary font-bold">
                      d:{currentDigit}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lower Panel: 10 Bucket Bins (0 to 9) */}
        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-3">
            <span>10 RADIX DIGIT BUCKETS (0 - 9 FIFO QUEUES)</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
            {Array.from({ length: 10 }, (_, binIdx) => {
              const items = buckets[binIdx] || [];
              const isCurrentBucket = activeBucket === binIdx;

              return (
                <div
                  key={`bucket-${binIdx}`}
                  className={`flex flex-col rounded-lg border p-2 transition-all min-h-[100px] ${
                    isCurrentBucket
                      ? 'bg-accent-compare/15 border-accent-compare shadow-sm shadow-accent-compare/20'
                      : items.length > 0
                      ? 'bg-surface border-primary/40'
                      : 'bg-surface/50 border-border'
                  }`}
                >
                  {/* Bucket Header */}
                  <div className="flex items-center justify-between pb-1 mb-1.5 border-b border-border text-xs">
                    <span className="font-bold font-mono text-primary">Bin {binIdx}</span>
                    <span className="text-[10px] text-text-muted font-mono">
                      ({items.length})
                    </span>
                  </div>

                  {/* Elements inside this bucket */}
                  <div className="flex flex-col gap-1 overflow-y-auto max-h-24 pr-0.5">
                    {items.length === 0 ? (
                      <span className="text-[10px] text-text-muted italic text-center py-2">
                        empty
                      </span>
                    ) : (
                      items.map((it, itemIdx) => (
                        <div
                          key={`bin-${binIdx}-${itemIdx}`}
                          className="flex items-center justify-between px-1.5 py-0.5 rounded bg-surface border border-border text-xs font-mono font-medium shadow-2xs"
                        >
                          <span className="text-text-primary">{it.value}</span>
                          <span className="text-[9px] text-text-muted">#{it.originalIndex}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RadixSortVisualizer;
