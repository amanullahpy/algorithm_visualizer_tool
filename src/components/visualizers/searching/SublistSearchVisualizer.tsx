"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';
import { SublistSearchState } from '../../../engine/algorithms/searching/sublistSearch';
import { CheckCircle2, XCircle, Search, Layers, ArrowRight } from 'lucide-react';

export interface SublistSearchVisualizerProps {
  currentStep?: Step<SublistSearchState> | null;
  initialArray?: number[];
  target?: number;
  className?: string;
  showMetrics?: boolean;
}

export const SublistSearchVisualizer: React.FC<SublistSearchVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
}) => {
  const state: SublistSearchState = useMemo(() => {
    if (currentStep?.state && 'mainList' in currentStep.state) {
      return currentStep.state as SublistSearchState;
    }
    const defaultPattern = initialArray.length >= 2 ? [initialArray[0], initialArray[1]] : [42];
    return {
      array: initialArray,
      mainList: initialArray,
      pattern: defaultPattern,
      matchStartIndex: null,
      matchedIndices: [],
      subIndex: 0,
      mainIndex: 0,
    };
  }, [currentStep, initialArray]);

  const mainList = state.mainList || [];
  const pattern = state.pattern || [];
  const startIndex = state.matchStartIndex ?? 0;
  const matchedIndicesSet = useMemo(() => new Set(state.matchedIndices || []), [state.matchedIndices]);

  const isFound = currentStep?.type === 'found';
  const isNotFound = currentStep?.type === 'not_found';
  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to search for sublist pattern.';

  const activeMainIndex = currentStep?.pointers?.main !== undefined ? Number(currentStep.pointers.main) : null;
  const activeSubIndex = currentStep?.pointers?.sub !== undefined ? Number(currentStep.pointers.sub) : null;

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="sublist-search-visualizer"
    >
      {/* Header Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-text-primary">Sublist Pattern Matching</div>
              <div className="text-[11px] text-text-muted">
                Pattern: <span className="font-mono font-bold text-primary">[{pattern.join(', ')}]</span> (length {pattern.length})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border">
              <span className="text-text-muted">Comparisons:</span>
              <span className="font-mono font-bold text-accent-compare">{comparisons}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border">
              <span className="text-text-muted">Operations:</span>
              <span className="font-mono font-bold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Narrative Explanation Banner */}
      <div
        className={`mb-4 px-3.5 py-2.5 rounded-lg text-xs leading-relaxed border transition-colors ${
          isFound
            ? 'bg-accent-sorted/10 border-accent-sorted/30 text-accent-sorted font-medium'
            : isNotFound
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 font-medium'
            : 'bg-card border-border text-text-secondary'
        }`}
      >
        <div className="flex items-center gap-2">
          {isFound && <CheckCircle2 className="h-4 w-4 shrink-0 text-accent-sorted" />}
          {isNotFound && <XCircle className="h-4 w-4 shrink-0 text-rose-500" />}
          {!isFound && !isNotFound && <Search className="h-4 w-4 shrink-0 text-primary" />}
          <span>{explanation}</span>
        </div>
      </div>

      {/* Dual Row Visualization */}
      <div className="w-full overflow-x-auto py-2">
        <div className="flex flex-col gap-6 min-w-max pb-2">
          {/* Main List Row */}
          <div>
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
              <span>Main List Array ({mainList.length} items)</span>
              {startIndex !== null && (
                <span className="px-2 py-0.5 rounded text-[10px] bg-primary/10 text-primary border border-primary/20">
                  Window: [{startIndex}..{startIndex + pattern.length - 1}]
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {mainList.map((val, idx) => {
                const isMatched = matchedIndicesSet.has(idx);
                const isActive = activeMainIndex === idx;
                const isInWindow = startIndex !== null && idx >= startIndex && idx < startIndex + pattern.length;

                let cellClasses = 'bg-card border-border text-text-primary';
                if (isFound && isMatched) {
                  cellClasses = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold scale-105 shadow-sm';
                } else if (isActive && isMatched) {
                  cellClasses = 'bg-accent-sorted/15 border-accent-sorted text-accent-sorted font-bold';
                } else if (isActive) {
                  cellClasses = 'bg-accent-compare/15 border-accent-compare text-accent-compare font-bold';
                } else if (isInWindow) {
                  cellClasses = 'bg-primary/5 border-primary/40 text-text-primary';
                }

                return (
                  <div key={`main-${idx}`} className="flex flex-col items-center">
                    <span className="text-[10px] text-text-muted font-mono mb-1">{idx}</span>
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-lg border text-sm font-mono transition-all duration-150 ${cellClasses}`}
                    >
                      {val}
                    </div>
                    {isActive && (
                      <span className="mt-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-primary text-white uppercase tracking-tighter">
                        main
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sublist Pattern Row (aligned beneath main array) */}
          <div className="pt-2 border-t border-border/60">
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
              <span>Pattern Sublist ({pattern.length} items)</span>
              <span className="text-[10px] text-text-muted font-normal lowercase">sliding comparison probe</span>
            </div>
            <div
              className="flex items-center gap-1.5 sm:gap-2 transition-all duration-200"
              style={{
                marginLeft: startIndex !== null ? `calc(${startIndex} * 3rem)` : '0px',
              }}
            >
              {pattern.map((val, pIdx) => {
                const isActiveSub = activeSubIndex === pIdx;
                const isPrefixMatched = pIdx < (state.matchedIndices?.length || 0);

                let patternClasses = 'bg-card border-border text-text-primary';
                if (isFound) {
                  patternClasses = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold';
                } else if (isActiveSub && isPrefixMatched) {
                  patternClasses = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold';
                } else if (isActiveSub) {
                  patternClasses = 'bg-accent-compare/20 border-accent-compare text-accent-compare font-bold';
                }

                return (
                  <div key={`pat-${pIdx}`} className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-lg border text-sm font-mono transition-all duration-150 ${patternClasses}`}
                    >
                      {val}
                    </div>
                    <span className="text-[10px] text-text-muted font-mono mt-1">sub {pIdx}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SublistSearchVisualizer;
