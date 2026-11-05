"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface CountingSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const CountingSortVisualizer: React.FC<CountingSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Counting Sort',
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
  const countArray: number[] = stateExt.countArray || [];
  const prefixSums: number[] = stateExt.prefixSums || [];
  const outputArray: (number | null)[] = stateExt.outputArray || [];
  const minVal: number = stateExt.minVal ?? (array.length > 0 ? Math.min(...array) : 0);
  const maxVal: number = stateExt.maxVal ?? (array.length > 0 ? Math.max(...array) : 0);
  const phase: string = stateExt.phase || 'counting';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Counting Sort.';

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="counting-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Phase: {phase}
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
              <span>Placements:</span>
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

      {/* Main Specialized Visualization Content */}
      <div className="flex flex-col gap-4 bg-canvas p-4 rounded-lg border border-border">
        {/* Row 1: Primary Working Array */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>INPUT / WORKING ARRAY (Size: {array.length}, Range: [{minVal}..{maxVal}])</span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {array.map((val, idx) => {
              const isActive = currentStep?.activeIndices?.includes(idx);
              const isSecondary = currentStep?.secondaryIndices?.includes(idx);
              const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

              let color = 'bg-surface border-border text-text-primary';
              if (isSorted) color = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold';
              else if (isActive) color = 'bg-accent-compare/25 border-accent-compare text-accent-compare font-bold scale-105';
              else if (isSecondary) color = 'bg-primary/20 border-primary text-primary font-bold';

              return (
                <div
                  key={`in-${idx}`}
                  className={`flex flex-col items-center justify-center min-w-[36px] sm:min-w-[42px] h-12 rounded-md border text-xs sm:text-sm transition-all shadow-xs ${color}`}
                >
                  <span className="font-mono">{val}</span>
                  <span className="text-[9px] text-text-muted font-mono mt-0.5">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 2: Frequency Count Array Grid */}
        {countArray.length > 0 && (
          <div className="pt-2 border-t border-border">
            <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
              <span>FREQUENCY COUNT ARRAY (Count of each key, offset = {minVal})</span>
            </div>
            <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 max-h-32">
              {countArray.map((count, offsetIdx) => {
                const actualKey = minVal + offsetIdx;
                const isTargetHole =
                  currentStep?.pointers &&
                  Number(currentStep.pointers.countIndex) === offsetIdx;

                return (
                  <div
                    key={`count-${offsetIdx}`}
                    className={`flex flex-col items-center justify-center min-w-[40px] px-1 py-1 rounded border text-xs transition-colors ${
                      isTargetHole
                        ? 'bg-accent-compare/20 border-accent-compare font-bold text-accent-compare'
                        : count > 0
                        ? 'bg-primary/10 border-primary/30 text-text-primary'
                        : 'bg-surface border-border text-text-muted'
                    }`}
                  >
                    <span className="text-[10px] text-text-muted font-mono">{actualKey}</span>
                    <span className="font-bold font-mono text-sm">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Row 3: Cumulative Prefix Sums Table */}
        {prefixSums.length > 0 && (
          <div className="pt-2 border-t border-border">
            <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
              <span>CUMULATIVE PREFIX SUMS (Maps values to 1-based target array offsets)</span>
            </div>
            <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 max-h-32">
              {prefixSums.map((pref, offsetIdx) => {
                const actualKey = minVal + offsetIdx;
                return (
                  <div
                    key={`pref-${offsetIdx}`}
                    className="flex flex-col items-center justify-center min-w-[40px] px-1 py-1 rounded border border-border bg-surface text-xs"
                  >
                    <span className="text-[10px] text-text-muted font-mono">{actualKey}</span>
                    <span className="font-bold font-mono text-sm text-primary">{pref}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Row 4: Auxiliary Output Array Buffer */}
        {outputArray.length > 0 && (
          <div className="pt-2 border-t border-border">
            <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
              <span>AUXILIARY OUTPUT BUFFER (Stable right-to-left placement)</span>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {outputArray.map((val, idx) => {
                const isFilled = val !== null;
                const isTargetPlacement =
                  currentStep?.secondaryIndices?.includes(idx) ||
                  (currentStep?.pointers && Number(currentStep.pointers.to) === idx);

                return (
                  <div
                    key={`out-${idx}`}
                    className={`flex flex-col items-center justify-center min-w-[36px] sm:min-w-[42px] h-12 rounded-md border text-xs sm:text-sm transition-all ${
                      isTargetPlacement
                        ? 'bg-accent-swap/25 border-accent-swap text-accent-swap font-bold scale-105'
                        : isFilled
                        ? 'bg-accent-sorted/15 border-accent-sorted/40 text-text-primary font-mono'
                        : 'bg-surface/50 border-dashed border-border text-text-muted font-mono'
                    }`}
                  >
                    <span>{isFilled ? val : '-'}</span>
                    <span className="text-[9px] text-text-muted font-mono mt-0.5">[{idx}]</span>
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

export default CountingSortVisualizer;
