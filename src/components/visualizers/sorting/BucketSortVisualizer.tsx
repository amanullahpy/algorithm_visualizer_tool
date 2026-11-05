"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface BucketSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const BucketSortVisualizer: React.FC<BucketSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Bucket Sort',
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
  const buckets: number[][] = stateExt.buckets || [];
  const bucketRanges: [number, number][] = stateExt.bucketRanges || [];
  const activeBucketIndex: number | undefined = stateExt.activeBucketIndex;
  const phase: string = stateExt.phase || 'scatter';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Bucket Sort.';

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="bucket-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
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
              <span>Swaps / Moves:</span>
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

      {/* Narrative Explanation */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="flex flex-col gap-5 bg-canvas p-4 rounded-lg border border-border">
        {/* Working Array */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>WORKING ARRAY</span>
            <span className="text-[11px] text-text-muted">Total Elements: {array.length}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {array.map((val, idx) => {
              const isActive = currentStep?.activeIndices?.includes(idx);
              const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

              let color = 'bg-surface border-border text-text-primary';
              if (isSorted) color = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold';
              else if (isActive) color = 'bg-accent-compare/25 border-accent-compare text-accent-compare font-bold scale-105';

              return (
                <div
                  key={`arr-${idx}`}
                  className={`flex flex-col items-center justify-center min-w-[40px] px-2 py-1.5 rounded-lg border text-xs sm:text-sm transition-all shadow-xs ${color}`}
                >
                  <span className="font-mono font-semibold">{val}</span>
                  <span className="text-[9px] text-text-muted font-mono mt-0.5">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bucket Card Partitions */}
        {buckets.length > 0 && (
          <div className="pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-3">
              <span>BUCKET PARTITIONS ({buckets.length} BUCKETS WITH INTRA-BUCKET SORT)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {buckets.map((bItems, bIdx) => {
                const range = bucketRanges[bIdx] || [0, 0];
                const isActive = activeBucketIndex === bIdx;

                return (
                  <div
                    key={`bcard-${bIdx}`}
                    className={`flex flex-col rounded-xl border p-3 transition-all min-h-[120px] shadow-xs ${
                      isActive
                        ? 'bg-accent-compare/15 border-accent-compare ring-2 ring-accent-compare/30 shadow-md'
                        : bItems.length > 0
                        ? 'bg-surface border-primary/40'
                        : 'bg-surface/50 border-border'
                    }`}
                  >
                    {/* Bucket Card Header */}
                    <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-border text-xs">
                      <span className="font-bold text-text-primary">Bucket #{bIdx}</span>
                      <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono text-[10px]">
                        [{range[0]}..{range[1]}]
                      </span>
                    </div>

                    {/* Inside Bucket Elements */}
                    <div className="flex flex-wrap gap-1.5 flex-1 items-start content-start">
                      {bItems.length === 0 ? (
                        <div className="w-full text-center text-text-muted text-[11px] italic py-4">
                          empty bucket
                        </div>
                      ) : (
                        bItems.map((val, itemIdx) => (
                          <span
                            key={`bitem-${bIdx}-${itemIdx}`}
                            className="px-2 py-1 rounded-md bg-canvas border border-border text-xs font-mono font-medium text-text-primary shadow-2xs"
                          >
                            {val}
                          </span>
                        ))
                      )}
                    </div>

                    {/* Footer count */}
                    <div className="text-[10px] text-text-muted pt-2 mt-auto border-t border-border flex justify-between">
                      <span>Elements:</span>
                      <span className="font-mono font-semibold">{bItems.length}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BucketSortVisualizer;
