"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface StoogeSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const StoogeSortVisualizer: React.FC<StoogeSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Stooge Sort',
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
  const range: [number, number] = stateExt.range || [0, Math.max(0, n - 1)];
  const stoogePhase: 1 | 2 | 3 = stateExt.stoogePhase || 1;
  const depth: number = stateExt.depth || 0;
  const thirdLength: number = stateExt.thirdLength || 0;
  const phase: string = stateExt.phase || 'compare_ends';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Stooge Sort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="stooge-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Depth: {depth} | Phase {stoogePhase}/3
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
              <span>Swaps:</span>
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

      {/* Stooge Overlapping Bracket Banner */}
      <div className="flex items-center justify-between p-3 mb-4 rounded-lg bg-canvas border border-border text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-primary">Active Partition Bracket:</span>
          <span className="px-2 py-0.5 rounded bg-surface border border-border font-mono font-bold text-text-primary">
            [{range[0]}..{range[1]}] (size {range[1] - range[0] + 1})
          </span>
        </div>
        <div className="flex items-center gap-2 text-text-muted">
          <span>Recursive 2/3 Step:</span>
          <span className="font-mono font-semibold text-primary">
            {stoogePhase === 1 ? 'First 2/3' : stoogePhase === 2 ? 'Last 2/3' : 'First 2/3 Again'}
          </span>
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
            const inActiveRange = idx >= range[0] && idx <= range[1];
            const isEndpoint = idx === range[0] || idx === range[1];
            const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

            let bg = 'bg-accent-default/60';
            let text = 'text-text-muted';

            if (isSorted) {
              bg = 'bg-accent-sorted';
              text = 'text-accent-sorted font-bold';
            } else if (isEndpoint) {
              bg = 'bg-accent-compare';
              text = 'text-accent-compare font-bold';
            } else if (inActiveRange) {
              bg = 'bg-primary/80';
              text = 'text-primary font-bold';
            }

            const rangeVal = Math.max(1, maxVal - minVal);
            const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / rangeVal) * 88 + 12)));

            return (
              <div
                key={`stooge-bar-${idx}`}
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

export default StoogeSortVisualizer;
