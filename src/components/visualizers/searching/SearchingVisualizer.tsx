"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface SearchingVisualizerProps {
  /** Active step snapshot from playback engine */
  currentStep?: Step<number[]> | null;
  /** Fallback array if step is not initialized */
  initialArray?: number[];
  /** Search target number */
  target?: number;
  /** Custom CSS classes */
  className?: string;
  /** Whether to show header metrics (default: true) */
  showMetrics?: boolean;
}

export const SearchingVisualizer: React.FC<SearchingVisualizerProps> = ({
  currentStep,
  initialArray = [],
  target: propTarget,
  className = '',
  showMetrics = true,
}) => {
  // Extract array snapshot
  const array: number[] = useMemo(() => {
    if (!currentStep) return initialArray;
    if (Array.isArray(currentStep.state)) return currentStep.state;
    if (currentStep.state && Array.isArray((currentStep.state as any).array)) {
      return (currentStep.state as any).array;
    }
    return initialArray;
  }, [currentStep, initialArray]);

  const n = array.length;

  // Extract target (prefer pointer/step target, then prop)
  const target: number | undefined = useMemo(() => {
    if (currentStep?.pointers?.target !== undefined) {
      return Number(currentStep.pointers.target);
    }
    return propTarget;
  }, [currentStep, propTarget]);

  // Active search range (for region elimination)
  const activeRange: [number, number] | null = useMemo(() => {
    if (!currentStep?.secondaryIndices || currentStep.secondaryIndices.length < 2) {
      // Check if low and high exist in pointers
      if (
        currentStep?.pointers?.low !== undefined &&
        currentStep?.pointers?.high !== undefined
      ) {
        return [
          Number(currentStep.pointers.low),
          Number(currentStep.pointers.high),
        ];
      }
      return null;
    }
    return [currentStep.secondaryIndices[0], currentStep.secondaryIndices[1]];
  }, [currentStep]);

  // Determine pointers for each cell to avoid collisions via vertical staggering
  const cellPointers = useMemo(() => {
    const map = new Map<number, { name: string; color: string }[]>();
    if (!currentStep?.pointers) return map;

    const pointers = currentStep.pointers;
    const knownPointers: { key: string; label: string; color: string }[] = [
      { key: 'found', label: 'found', color: 'bg-emerald-600 text-white border-emerald-400' },
      { key: 'mid', label: 'mid', color: 'bg-violet-600 text-white border-violet-400' },
      { key: 'mid1', label: 'mid1', color: 'bg-purple-600 text-white border-purple-400' },
      { key: 'mid2', label: 'mid2', color: 'bg-fuchsia-600 text-white border-fuchsia-400' },
      { key: 'probe', label: 'probe', color: 'bg-teal-600 text-white border-teal-400' },
      { key: 'low', label: 'low', color: 'bg-teal-700 text-white border-teal-500' },
      { key: 'high', label: 'high', color: 'bg-amber-600 text-white border-amber-400' },
      { key: 'i', label: 'i', color: 'bg-indigo-600 text-white border-indigo-400' },
      { key: 'curr', label: 'curr', color: 'bg-indigo-600 text-white border-indigo-400' },
      { key: 'prev', label: 'prev', color: 'bg-cyan-600 text-white border-cyan-400' },
      { key: 'step', label: 'step', color: 'bg-sky-600 text-white border-sky-400' },
      { key: 'bound', label: 'bound', color: 'bg-rose-600 text-white border-rose-400' },
    ];

    for (const p of knownPointers) {
      if (pointers[p.key] !== undefined) {
        const idx = Number(pointers[p.key]);
        if (!isNaN(idx) && idx >= 0 && idx < n) {
          if (!map.has(idx)) {
            map.set(idx, []);
          }
          map.get(idx)!.push({ name: p.label, color: p.color });
        }
      }
    }

    return map;
  }, [currentStep, n]);

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const isFound = currentStep?.type === 'found';
  const isNotFound = currentStep?.type === 'not_found';
  const explanation =
    currentStep?.explanation ??
    (n === 0
      ? 'Array is empty.'
      : target !== undefined
      ? `Ready to search for target ${target}.`
      : 'Ready to search.');

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="searching-visualizer"
    >
      {/* Visualizer Header & Target Status Indicator */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-muted">Target:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="target-badge"
            >
              {target !== undefined ? target : 'None'}
            </span>

            {/* Outcome Badge */}
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider ${
                isFound
                  ? 'bg-accent-sorted/15 text-accent-sorted border border-accent-sorted/30'
                  : isNotFound
                  ? 'bg-accent-swap/15 text-accent-swap border border-accent-swap/30'
                  : 'bg-surface border border-border text-text-muted'
              }`}
              data-testid="status-badge"
            >
              {isFound ? 'Found' : isNotFound ? 'Not Found' : currentStep ? currentStep.type : 'idle'}
            </span>
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2 h-2 rounded-full bg-accent-compare"></span>
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-operations">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Outcome / Narrative Banner */}
      <div
        className={`px-3 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border transition-all ${
          isFound
            ? 'bg-accent-sorted/10 border-accent-sorted/30 text-accent-sorted'
            : isNotFound
            ? 'bg-accent-swap/10 border-accent-swap/30 text-accent-swap'
            : 'bg-surface border-border text-text-secondary'
        }`}
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* Main Canvas Area: Array Cells with Staggered Pointers */}
      <div className="w-full overflow-x-auto pb-4 pt-2">
        <div
          className="flex items-start justify-center min-w-max mx-auto px-4 py-8 bg-canvas rounded-lg border border-dashed border-border gap-2 sm:gap-3"
          data-testid="cells-container"
        >
          {n === 0 ? (
            <div className="py-12 text-text-muted text-sm">
              Array is empty. No elements to search.
            </div>
          ) : (
            array.map((val, idx) => {
              const isActive = currentStep?.activeIndices?.includes(idx);
              const isFoundCell = isFound && isActive;
              const pointersAtCell = cellPointers.get(idx) || [];

              // Region elimination logic
              const isEliminated =
                activeRange !== null &&
                (idx < activeRange[0] || idx > activeRange[1]) &&
                !isFoundCell;

              return (
                <div
                  key={`cell-${idx}`}
                  className="flex flex-col items-center min-w-[44px] sm:min-w-[54px]"
                  data-testid={`cell-wrapper-${idx}`}
                >
                  {/* Staggered Pointers Area (Stacked vertically above cell to prevent collision) */}
                  <div className="flex flex-col items-center justify-end h-16 mb-2 gap-1 pointer-events-none">
                    {pointersAtCell.map((p, pIdx) => (
                      <span
                        key={`pointer-${idx}-${pIdx}`}
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded shadow-sm border animate-bounce ${p.color}`}
                        style={{
                          animationDuration: '1.2s',
                          animationDelay: `${pIdx * 150}ms`,
                        }}
                      >
                        {p.name} ↓
                      </span>
                    ))}
                  </div>

                  {/* Array Value Box */}
                  <div
                    className={`flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-lg font-mono font-semibold text-sm sm:text-base border-2 transition-all duration-200 shadow-sm ${
                      isFoundCell
                        ? 'bg-accent-sorted text-white border-accent-sorted scale-110 shadow-lg shadow-accent-sorted/30'
                        : isActive
                        ? 'bg-accent-compare text-white border-accent-compare scale-105 shadow-md shadow-accent-compare/20'
                        : isEliminated
                        ? 'bg-surface/50 text-text-muted border-border opacity-40 line-through'
                        : 'bg-card text-text-primary border-border hover:border-primary/50'
                    }`}
                    data-testid={`cell-box-${idx}`}
                    data-eliminated={isEliminated}
                    data-active={isActive}
                    data-found={isFoundCell}
                  >
                    {val}
                  </div>

                  {/* Index Label */}
                  <span
                    className={`text-[11px] font-mono mt-1.5 transition-colors ${
                      isActive
                        ? 'font-bold text-accent-compare'
                        : isEliminated
                        ? 'text-text-muted/50'
                        : 'text-text-muted'
                    }`}
                  >
                    {`[${idx}]`}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Visual Guide / Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 pt-3 border-t border-border text-xs text-text-secondary">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-accent-compare"></span>
          <span>Inspecting</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-accent-sorted"></span>
          <span>Target Found</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-surface border border-border line-through opacity-60"></span>
          <span>Eliminated Region</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-primary text-primary-foreground font-mono">
            low / mid / high
          </span>
          <span>Pointers (Collision-Free)</span>
        </div>
      </div>
    </div>
  );
};

export default SearchingVisualizer;
