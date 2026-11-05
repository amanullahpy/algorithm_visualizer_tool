"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface IntroSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const IntroSortVisualizer: React.FC<IntroSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Introsort (Intro Sort)',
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
  const currentAlgorithm: 'quick' | 'heap' | 'insertion' = stateExt.currentAlgorithm || 'quick';
  const recursionDepth: number = stateExt.recursionDepth ?? 0;
  const maxDepthLimit: number = stateExt.maxDepthLimit ?? (n > 1 ? 2 * Math.floor(Math.log2(n)) : 1);
  const partitionRange: [number, number] = stateExt.partitionRange || [0, Math.max(0, n - 1)];
  const phase: string = stateExt.phase || 'quick_partition';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Introsort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  const getAlgoBadgeColor = () => {
    switch (currentAlgorithm) {
      case 'quick':
        return 'bg-primary/20 text-primary border-primary/30';
      case 'heap':
        return 'bg-accent-pivot/20 text-accent-pivot border-accent-pivot/30';
      case 'insertion':
        return 'bg-accent-swap/20 text-accent-swap border-accent-swap/30';
    }
  };

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="intro-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${getAlgoBadgeColor()}`}
            >
              <span>
                Engine: {currentAlgorithm.toUpperCase()} SORT
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            {/* Depth Gauge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-canvas border border-border">
              <span className="text-text-muted">Recursion Depth:</span>
              <span className="font-mono font-bold text-text-primary">
                {recursionDepth} / {maxDepthLimit}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-swap"></span>
              <span>Swaps/Moves:</span>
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

      {/* Engine Fallback Strategy Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4 text-xs">
        <div
          className={`p-2 rounded-lg border flex items-center justify-between transition-colors ${
            currentAlgorithm === 'quick'
              ? 'bg-primary/10 border-primary font-bold text-primary shadow-xs'
              : 'bg-canvas border-border text-text-muted opacity-60'
          }`}
        >
          <span>1. Quick Sort</span>
          <span className="text-[10px] font-mono">&gt; 5 items</span>
        </div>

        <div
          className={`p-2 rounded-lg border flex items-center justify-between transition-colors ${
            currentAlgorithm === 'heap'
              ? 'bg-accent-pivot/10 border-accent-pivot font-bold text-accent-pivot shadow-xs'
              : 'bg-canvas border-border text-text-muted opacity-60'
          }`}
        >
          <span>2. Heap Sort Fallback</span>
          <span className="text-[10px] font-mono">depth &gt; {maxDepthLimit}</span>
        </div>

        <div
          className={`p-2 rounded-lg border flex items-center justify-between transition-colors ${
            currentAlgorithm === 'insertion'
              ? 'bg-accent-swap/10 border-accent-swap font-bold text-accent-swap shadow-xs'
              : 'bg-canvas border-border text-text-muted opacity-60'
          }`}
        >
          <span>3. Insertion Sort Fallback</span>
          <span className="text-[10px] font-mono">&le; 5 items</span>
        </div>
      </div>

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="relative flex flex-col w-full bg-canvas rounded-lg border border-border p-4 overflow-hidden">
        <div
          className="relative flex items-end justify-center w-full min-h-[220px] h-[250px] gap-1.5 sm:gap-2 pt-6 pb-2"
          data-testid="bars-container"
        >
          {array.map((val, idx) => {
            const inPartition = idx >= partitionRange[0] && idx <= partitionRange[1];
            const isActive = currentStep?.activeIndices?.includes(idx);
            const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

            let bg = 'bg-accent-default/60';
            let text = 'text-text-muted';

            if (isSorted) {
              bg = 'bg-accent-sorted';
              text = 'text-accent-sorted font-bold';
            } else if (isActive) {
              bg =
                currentAlgorithm === 'heap'
                  ? 'bg-accent-pivot'
                  : currentAlgorithm === 'insertion'
                  ? 'bg-accent-swap'
                  : 'bg-accent-compare';
              text = 'text-white font-bold';
            } else if (inPartition) {
              bg = 'bg-primary/75';
              text = 'text-primary font-bold';
            }

            const rangeVal = Math.max(1, maxVal - minVal);
            const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / rangeVal) * 88 + 12)));

            return (
              <div
                key={`intro-bar-${idx}`}
                className="flex flex-col items-center flex-1 h-full justify-end min-w-[6px] max-w-[48px] relative group"
              >
                <div
                  style={{ height: `${heightPercent}%` }}
                  className="w-full flex flex-col items-center justify-end relative"
                >
                  <span className={`absolute -top-5 text-[10px] font-semibold truncate ${text}`}>
                    {val}
                  </span>
                  <div className={`w-full h-full rounded-t-md transition-all duration-300 ${bg}`} />
                </div>
                <span className="text-[9px] font-mono mt-1 text-text-muted">
                  {idx}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default IntroSortVisualizer;
