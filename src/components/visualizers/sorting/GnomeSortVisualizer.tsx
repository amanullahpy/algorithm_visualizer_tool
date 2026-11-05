"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface GnomeSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

export const GnomeSortVisualizer: React.FC<GnomeSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Gnome Sort',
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
  const gnomePos: number = stateExt.gnomePosition ?? 0;
  const gnomeAction: 'forward' | 'backward_swap' = stateExt.gnomeAction || 'forward';
  const phase: string = stateExt.phase || 'step_forward';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Gnome Sort.';

  const { minVal, maxVal } = useMemo(() => {
    if (n === 0) return { minVal: 0, maxVal: 100 };
    return { minVal: Math.min(...array), maxVal: Math.max(...array) };
  }, [array, n]);

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="gnome-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                gnomeAction === 'forward'
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'bg-accent-swap/20 text-accent-swap border border-accent-swap/30'
              }`}
            >
              <span>{gnomeAction === 'forward' ? '🌱 Stepping Forward ➔' : '🔁 Swapping Backward ⬅'}</span>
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

      {/* Gnome Status Pill */}
      <div className="flex items-center justify-between p-3 mb-4 rounded-lg bg-canvas border border-border text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-primary">Gnome Location:</span>
          <span className="px-2 py-0.5 rounded bg-surface border border-border font-mono font-bold text-text-primary">
            Pot Index {gnomePos}
          </span>
        </div>
        <div className="text-text-muted">
          <span>Rule: If in order, step forward; else swap backward.</span>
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
            const isGnomeHere = idx === gnomePos;
            const isActive = currentStep?.activeIndices?.includes(idx);
            const isSorted = currentStep?.type === 'sorted' || currentStep?.type === 'complete';

            let bg = 'bg-accent-default';
            let text = 'text-text-muted';

            if (isSorted) {
              bg = 'bg-accent-sorted';
              text = 'text-accent-sorted font-bold';
            } else if (isGnomeHere) {
              bg = gnomeAction === 'forward' ? 'bg-primary' : 'bg-accent-swap';
              text = gnomeAction === 'forward' ? 'text-primary font-bold' : 'text-accent-swap font-bold';
            } else if (isActive) {
              bg = 'bg-accent-compare';
              text = 'text-accent-compare font-bold';
            }

            const range = Math.max(1, maxVal - minVal);
            const heightPercent = Math.max(10, Math.min(100, Math.round(((val - minVal) / range) * 88 + 12)));

            return (
              <div
                key={`gnome-bar-${idx}`}
                className="flex flex-col items-center flex-1 h-full justify-end min-w-[6px] max-w-[48px] relative group"
              >
                {/* Gnome Icon / Pointer above bar */}
                {isGnomeHere && (
                  <div className="absolute -top-6 text-[10px] font-bold text-primary animate-bounce">
                    🧙‍♂️
                  </div>
                )}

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

export default GnomeSortVisualizer;
