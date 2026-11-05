"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface PigeonholeSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const PigeonholeSortVisualizer: React.FC<PigeonholeSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Pigeonhole Sort',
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
  const holes: number[][] = stateExt.holes || [];
  const minVal: number = stateExt.minVal ?? (array.length > 0 ? Math.min(...array) : 0);
  const maxVal: number = stateExt.maxVal ?? (array.length > 0 ? Math.max(...array) : 0);
  const phase: string = stateExt.phase || 'distribute';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Pigeonhole Sort.';

  const activeHole =
    currentStep?.pointers && currentStep.pointers.hole !== undefined
      ? Number(currentStep.pointers.hole)
      : null;

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="pigeonhole-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Phase: {phase.toUpperCase()}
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
              <span>Moves/Writes:</span>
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
        {/* Working Array */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>WORKING ARRAY (Size: {array.length}, Range: [{minVal}..{maxVal}])</span>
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
                  key={`pigeon-arr-${idx}`}
                  className={`flex flex-col items-center justify-center min-w-[38px] px-2 py-1.5 rounded-md border text-xs sm:text-sm transition-all shadow-xs ${color}`}
                >
                  <span className="font-mono font-semibold">{val}</span>
                  <span className="text-[9px] text-text-muted font-mono mt-0.5">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pigeonhole Slots */}
        {holes.length > 0 && (
          <div className="pt-3 border-t border-border">
            <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
              <span>PIGEONHOLE RANGE SLOTS ({holes.length} SLOTS, OFFSET = {minVal})</span>
            </div>

            <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 max-h-40">
              {holes.map((hItems, hIdx) => {
                const actualKey = minVal + hIdx;
                const isActive = activeHole === hIdx;

                return (
                  <div
                    key={`hole-${hIdx}`}
                    className={`flex flex-col items-center min-w-[46px] p-1.5 rounded-lg border text-xs transition-all ${
                      isActive
                        ? 'bg-accent-compare/20 border-accent-compare ring-2 ring-accent-compare/30'
                        : hItems.length > 0
                        ? 'bg-surface border-primary/40'
                        : 'bg-surface/50 border-border text-text-muted'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted font-mono mb-1">
                      k:{actualKey}
                    </span>
                    <div className="flex flex-col gap-0.5 w-full">
                      {hItems.length === 0 ? (
                        <span className="text-[9px] text-text-muted italic text-center">—</span>
                      ) : (
                        hItems.map((val, itIdx) => (
                          <span
                            key={`hitem-${hIdx}-${itIdx}`}
                            className="text-center font-mono font-bold py-0.5 px-1 rounded bg-canvas border border-border text-primary text-[11px]"
                          >
                            {val}
                          </span>
                        ))
                      )}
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

export default PigeonholeSortVisualizer;
