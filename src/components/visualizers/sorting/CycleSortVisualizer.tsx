"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface CycleSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const CycleSortVisualizer: React.FC<CycleSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Cycle Sort',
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
  const cycleStart: number = stateExt.cycleStart ?? 0;
  const currentItem: number | null = stateExt.currentItem ?? null;
  const currentPosition: number = stateExt.currentPosition ?? 0;
  const writesCount: number = stateExt.writesCount ?? (currentStep?.metrics?.writesCount ?? 0);
  const phase: string = stateExt.phase || 'find_position';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Cycle Sort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="cycle-sort-visualizer"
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
            {/* Minimal Writes Highlight */}
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-primary/10 border border-primary/30">
              <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
              <span className="font-bold text-primary">Writes (Minimal):</span>
              <span className="font-bold text-primary text-sm">{writesCount}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-text-muted"></span>
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Item in Hand Memory Slot Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 p-3 rounded-lg bg-canvas border border-border">
        {/* Slot 1: Item in Hand */}
        <div className="flex items-center gap-3 p-2 rounded-md bg-surface border border-border">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-text-muted uppercase">Item in Hand</span>
            <span className="text-lg font-mono font-bold text-accent-swap">
              {currentItem !== null ? currentItem : '—'}
            </span>
          </div>
        </div>

        {/* Slot 2: Target Destination Position */}
        <div className="flex items-center gap-3 p-2 rounded-md bg-surface border border-border">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-text-muted uppercase">Target Position</span>
            <span className="text-lg font-mono font-bold text-primary">
              Index {currentPosition}
            </span>
          </div>
        </div>

        {/* Slot 3: Cycle Leader Anchor */}
        <div className="flex items-center gap-3 p-2 rounded-md bg-surface border border-border">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-text-muted uppercase">Cycle Start Index</span>
            <span className="text-lg font-mono font-bold text-accent-pivot">
              Index {cycleStart}
            </span>
          </div>
        </div>
      </div>

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area: Vertical Bars */}
      <div className="relative flex flex-col w-full bg-canvas rounded-lg border border-border p-4 overflow-hidden">
        <div
          className="relative flex items-end justify-center w-full min-h-[220px] h-[250px] gap-1.5 sm:gap-2 pt-6 pb-2"
          data-testid="bars-container"
        >
          {array.map((val, idx) => {
            const isCycleStart = cycleStart === idx;
            const isTargetPos = currentPosition === idx;
            const isActive = currentStep?.activeIndices?.includes(idx);
            const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

            let bg = 'bg-accent-default';
            let text = 'text-text-muted';

            if (isSorted) {
              bg = 'bg-accent-sorted';
              text = 'text-accent-sorted font-bold';
            } else if (isTargetPos) {
              bg = 'bg-accent-swap';
              text = 'text-accent-swap font-bold';
            } else if (isCycleStart) {
              bg = 'bg-accent-pivot';
              text = 'text-accent-pivot font-bold';
            } else if (isActive) {
              bg = 'bg-accent-compare';
              text = 'text-accent-compare font-bold';
            }

            const range = Math.max(1, maxVal - minVal);
            const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / range) * 88 + 12)));

            return (
              <div
                key={`cbar-${idx}`}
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

export default CycleSortVisualizer;
