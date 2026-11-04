'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import { ArrayState } from '@/engine/algorithms/dataStructures/array';

export interface ArrayVisualizerProps {
  currentStep?: Step<ArrayState> | null;
  initialArray?: (number | string)[];
  className?: string;
  showMetrics?: boolean;
}

export const ArrayVisualizer: React.FC<ArrayVisualizerProps> = ({
  currentStep,
  initialArray = [12, 24, 36, 48, 60, 72, 84],
  className = '',
  showMetrics = true,
}) => {
  const state: ArrayState = useMemo(() => {
    if (currentStep?.state && Array.isArray(currentStep.state.array)) {
      return currentStep.state;
    }
    return {
      array: initialArray,
      phase: 'complete',
    };
  }, [currentStep, initialArray]);

  const array = state.array || [];
  const highlightIndices = currentStep?.activeIndices || state.highlightIndices || [];
  const secondaryIndices = currentStep?.secondaryIndices || state.shiftedIndices || [];
  const targetIndex = state.targetIndex;
  const isFound = currentStep?.type === 'found';
  const isNotFound = currentStep?.type === 'not_found';

  const metrics = currentStep?.metrics || {
    comparisons: 0,
    operations: 0,
    elementCount: array.length,
    shifts: 0,
  };

  const explanation =
    currentStep?.explanation ||
    'Array is initialized and ready. Select an operation (Insert, Delete, Update, Search, Traverse) to visualize.';

  return (
    <div
      data-testid="array-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Visualizer Header Bar */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">Array Size:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="array-size-badge"
            >
              {array.filter((x) => x !== '').length}
            </span>

            {/* Status / Phase Badge */}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider ${
                isFound
                  ? 'bg-accent-sorted/15 text-accent-sorted border border-accent-sorted/30'
                  : isNotFound
                  ? 'bg-accent-swap/15 text-accent-swap border border-accent-swap/30'
                  : currentStep?.type === 'move'
                  ? 'bg-viz-moving/15 text-viz-moving border border-viz-moving/30'
                  : currentStep?.type === 'insert'
                  ? 'bg-primary/15 text-primary border border-primary/30'
                  : 'bg-surface border border-border text-text-muted'
              }`}
              data-testid="status-badge"
            >
              {state.operationName || (currentStep ? currentStep.type : 'idle')}
            </span>
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-operations">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{metrics.operations ?? 0}</span>
            </div>
            {metrics.shifts !== undefined && metrics.shifts > 0 && (
              <div className="flex items-center gap-1.5" data-testid="metric-shifts">
                <span className="w-2 h-2 rounded-full bg-viz-moving" />
                <span>Shifts:</span>
                <span className="font-semibold text-text-primary">{metrics.shifts}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2 h-2 rounded-full bg-accent-compare" />
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{metrics.comparisons ?? 0}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3-Part Narrative Explanation Banner */}
      <div
        className={`px-3.5 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border leading-relaxed whitespace-pre-line transition-all ${
          isFound
            ? 'bg-accent-sorted/10 border-accent-sorted/30 text-accent-sorted'
            : isNotFound
            ? 'bg-accent-swap/10 border-accent-swap/30 text-accent-swap'
            : currentStep?.type === 'move'
            ? 'bg-viz-moving/10 border-viz-moving/30 text-text-primary'
            : 'bg-surface border-border text-text-secondary'
        }`}
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* Main Canvas Area: Array Cells with Index Badges */}
      <div className="w-full overflow-x-auto pb-4 pt-2">
        <div
          className="flex items-center justify-center min-w-max mx-auto px-4 py-8 bg-canvas rounded-lg border border-dashed border-border gap-2 sm:gap-3"
          data-testid="array-cells-container"
        >
          {array.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">
              Array is empty (0 elements). Use the Insert or Randomize control to populate it.
            </div>
          ) : (
            array.map((val, idx) => {
              const isVacant = val === '';
              const isActive = highlightIndices.includes(idx);
              const isShifted = secondaryIndices.includes(idx);
              const isTargetSlot = targetIndex === idx;

              return (
                <div
                  key={`cell-slot-${idx}`}
                  className="flex flex-col items-center min-w-[48px] sm:min-w-[60px]"
                  data-testid={`array-cell-slot-${idx}`}
                >
                  {/* Top Pointer / Status Tag */}
                  <div className="h-6 mb-1 flex items-center justify-center">
                    {isActive ? (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-primary text-primary-foreground shadow-xs animate-bounce">
                        ACTIVE ↓
                      </span>
                    ) : isShifted ? (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-viz-moving text-white shadow-xs">
                        SHIFT →
                      </span>
                    ) : isTargetSlot ? (
                      <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-accent-pivot/20 text-accent-pivot">
                        SLOT
                      </span>
                    ) : null}
                  </div>

                  {/* Array Cell Box */}
                  <div
                    className={`flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 rounded-xl font-mono font-bold text-sm sm:text-base border-2 transition-all duration-300 shadow-xs ${
                      isVacant
                        ? 'border-dashed border-primary/50 bg-primary/5 text-primary scale-95 animate-pulse'
                        : isFound
                        ? 'bg-accent-sorted text-white border-accent-sorted scale-110 shadow-md shadow-accent-sorted/30'
                        : isActive
                        ? 'bg-primary text-primary-foreground border-primary scale-105 shadow-md shadow-primary/30 ring-2 ring-primary/40'
                        : isShifted
                        ? 'bg-viz-moving text-white border-viz-moving scale-105 shadow-sm'
                        : 'bg-card text-text-primary border-border hover:border-primary/50'
                    }`}
                    data-testid={`array-cell-${idx}`}
                    data-vacant={isVacant}
                    data-active={isActive}
                  >
                    {isVacant ? 'VACANT' : val}
                  </div>

                  {/* 0-Based Memory Offset / Index Label */}
                  <div className="flex flex-col items-center mt-2">
                    <span
                      className={`text-[11px] font-mono transition-colors ${
                        isActive
                          ? 'font-bold text-primary'
                          : 'text-text-muted font-medium'
                      }`}
                    >
                      {`[${idx}]`}
                    </span>
                    <span className="text-[9px] font-mono text-text-muted/60">
                      {`+${idx * 4}B`}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Visual Guide / Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-primary" />
          <span>Active / Target</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-viz-moving" />
          <span>Shifting Element</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border-2 border-dashed border-primary/60 bg-primary/10" />
          <span>Vacant Slot</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-accent-sorted" />
          <span>Matched / Settled</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-card border border-border" />
          <span>Standard Inactive</span>
        </div>
      </div>
    </div>
  );
};

export default ArrayVisualizer;
