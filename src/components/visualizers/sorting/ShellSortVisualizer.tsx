"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface ShellSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const ShellSortVisualizer: React.FC<ShellSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Shell Sort',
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
  const currentGap: number = stateExt.gap ?? 1;
  const gapSequence: number[] = stateExt.gapSequence || [currentGap];
  const strideIndices: [number, number] | undefined = stateExt.strideIndices;
  const phase: string = stateExt.phase || 'comparing';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Shell Sort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="shell-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary text-white shadow-xs">
              Gap: h = {currentGap}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Stride Comparisons:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-accent-swap"></span>
              <span>Shifts:</span>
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

      {/* Gap Progression Breadcrumbs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3 text-xs">
        <span className="font-semibold text-text-muted mr-1">Gap Sequence:</span>
        {gapSequence.map((gap, gIdx) => {
          const isPassed = gap > currentGap;
          const isCurrent = gap === currentGap;

          return (
            <React.Fragment key={`gap-${gIdx}`}>
              <span
                className={`px-2 py-0.5 rounded-md font-mono text-xs transition-colors ${
                  isCurrent
                    ? 'bg-primary text-white font-bold ring-2 ring-primary/30'
                    : isPassed
                    ? 'bg-surface border border-border text-text-muted line-through'
                    : 'bg-surface border border-border text-text-primary'
                }`}
              >
                h={gap}
              </span>
              {gIdx < gapSequence.length - 1 && (
                <span className="text-text-muted font-mono">→</span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area: Vertical Bars with Stride Indicators */}
      <div className="relative flex flex-col w-full bg-canvas rounded-lg border border-border p-4 overflow-hidden">
        {/* Stride Bracket Indicator Banner */}
        {strideIndices && (
          <div className="flex items-center justify-center gap-2 mb-3 py-1 px-3 rounded-md bg-accent-compare/15 border border-accent-compare/30 text-xs font-semibold text-accent-compare">
            <span>Stride Comparison Bracket:</span>
            <span className="font-mono font-bold">
              Index {strideIndices[0]} ({array[strideIndices[0]]}) ⟷ Index {strideIndices[1]} ({array[strideIndices[1]]}) [Stride: {currentGap}]
            </span>
          </div>
        )}

        {/* Vertical Bars */}
        <div
          className="relative flex items-end justify-center w-full min-h-[220px] h-[260px] gap-1.5 sm:gap-2 pt-6 pb-2"
          data-testid="bars-container"
        >
          {array.map((val, idx) => {
            const isStrideLeft = strideIndices && strideIndices[0] === idx;
            const isStrideRight = strideIndices && strideIndices[1] === idx;
            const isActive = currentStep?.activeIndices?.includes(idx);
            const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

            let bg = 'bg-accent-default';
            let border = 'border-border';
            let text = 'text-text-muted';

            if (isSorted) {
              bg = 'bg-accent-sorted shadow-xs shadow-accent-sorted/25';
              text = 'text-accent-sorted font-bold';
            } else if (isStrideLeft || isStrideRight) {
              bg = 'bg-accent-compare shadow-sm shadow-accent-compare/30';
              text = 'text-accent-compare font-bold';
            } else if (isActive) {
              bg = 'bg-accent-active shadow-sm shadow-accent-active/25';
              text = 'text-accent-active font-bold';
            }

            const range = Math.max(1, maxVal - minVal);
            const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / range) * 88 + 12)));

            return (
              <div
                key={`bar-${idx}`}
                className="flex flex-col items-center flex-1 h-full justify-end min-w-[6px] max-w-[48px] relative group"
              >
                <div
                  style={{ height: `${heightPercent}%` }}
                  className="w-full flex flex-col items-center justify-end relative"
                >
                  <span className={`absolute -top-5 text-[10px] font-semibold truncate ${text}`}>
                    {val}
                  </span>
                  <div
                    className={`w-full h-full rounded-t-md transition-all duration-300 ${bg}`}
                  />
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

export default ShellSortVisualizer;
