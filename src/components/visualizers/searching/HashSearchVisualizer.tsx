"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';
import { HashSearchState, HashSearchBucketItem } from '../../../engine/algorithms/searching/hashBasedSearch';
import { CheckCircle2, XCircle, Search, Database, Hash, ArrowDown, ArrowRight } from 'lucide-react';

export interface HashSearchVisualizerProps {
  currentStep?: Step<HashSearchState> | null;
  initialArray?: number[];
  target?: number;
  className?: string;
  showMetrics?: boolean;
}

export const HashSearchVisualizer: React.FC<HashSearchVisualizerProps> = ({
  currentStep,
  initialArray = [12, 19, 24, 33, 42, 49, 55, 63, 71, 78],
  target = 55,
  className = '',
  showMetrics = true,
}) => {
  const m = 7;
  const state: HashSearchState = useMemo(() => {
    if (currentStep?.state && 'buckets' in currentStep.state) {
      return currentStep.state as HashSearchState;
    }
    const buckets: HashSearchBucketItem[][] = Array.from({ length: m }, () => []);
    initialArray.forEach((val, idx) => {
      const h = ((val % m) + m) % m;
      buckets[h].push({ value: val, originalIndex: idx });
    });
    return {
      array: initialArray,
      tableSize: m,
      buckets,
      hashIndex: ((target % m) + m) % m,
      target,
      chainIndex: null,
      found: false,
    };
  }, [currentStep, initialArray, target, m]);

  const { buckets, hashIndex, chainIndex, found, target: searchTarget, tableSize } = state;
  const isFound = currentStep?.type === 'found' || found;
  const isNotFound = currentStep?.type === 'not_found';
  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? `Ready to hash and search for target ${searchTarget}.`;

  const calculatedHash = hashIndex !== null ? hashIndex : ((searchTarget % tableSize) + tableSize) % tableSize;

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="hash-search-visualizer"
    >
      {/* Header Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">
              <Database className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-semibold text-text-primary">Hash-Based / Direct Search</div>
              <div className="text-[11px] text-text-muted">
                Hash Function: <span className="font-mono font-bold text-primary">hash(x) = (x % {tableSize} + {tableSize}) % {tableSize}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-card border border-border font-mono">
              <span className="text-text-muted">Target:</span>
              <span className="font-bold text-primary">{searchTarget}</span>
            </div>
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

      {/* Formula & Calculation Callout */}
      <div className="mb-4 p-3 rounded-lg bg-card border border-border flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Hash className="h-4 w-4 text-primary shrink-0" />
          <span className="text-text-muted font-medium">Hash Calculation:</span>
          <span className="font-mono px-2 py-0.5 rounded bg-surface border border-border font-bold text-text-primary">
            hash({searchTarget}) = ({searchTarget} % {tableSize}) = {calculatedHash}
          </span>
        </div>
        <span className="text-[11px] text-text-muted">
          Direct O(1) jump to bucket slot <span className="font-mono font-bold text-primary">[{calculatedHash}]</span>
        </span>
      </div>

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

      {/* Hash Bucket Slots Table & Collision Chains */}
      <div className="w-full overflow-x-auto py-2">
        <div className="grid grid-cols-7 gap-2 min-w-[580px] pb-2">
          {buckets.map((chain, slotIdx) => {
            const isTargetSlot = hashIndex === slotIdx;

            return (
              <div
                key={`slot-${slotIdx}`}
                className={`flex flex-col rounded-xl border p-2.5 transition-all duration-150 ${
                  isTargetSlot
                    ? 'bg-primary/5 border-primary shadow-sm ring-1 ring-primary/40'
                    : 'bg-card border-border/70 opacity-90'
                }`}
              >
                {/* Slot Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-border/50 text-[11px] font-mono">
                  <span className={`font-bold ${isTargetSlot ? 'text-primary' : 'text-text-muted'}`}>
                    Slot [{slotIdx}]
                  </span>
                  {isTargetSlot && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-primary text-white">
                      TARGET
                    </span>
                  )}
                </div>

                {/* Collision Chain Nodes */}
                <div className="flex flex-col gap-1.5 min-h-[90px]">
                  {chain.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[10px] text-text-muted italic py-4">
                      empty
                    </div>
                  ) : (
                    chain.map((item, itemIdx) => {
                      const isInspectingChain = isTargetSlot && chainIndex === itemIdx;
                      const isMatch = isTargetSlot && isFound && item.value === searchTarget;

                      let nodeClasses = 'bg-surface border-border text-text-primary';
                      if (isMatch) {
                        nodeClasses = 'bg-accent-sorted/25 border-accent-sorted text-accent-sorted font-bold scale-105 shadow-xs ring-1 ring-accent-sorted/50';
                      } else if (isInspectingChain) {
                        nodeClasses = 'bg-accent-compare/20 border-accent-compare text-accent-compare font-bold';
                      }

                      return (
                        <div key={`chain-${slotIdx}-${itemIdx}`} className="flex flex-col items-center">
                          <div
                            className={`w-full py-1 px-2 rounded-lg border text-center font-mono text-xs transition-all duration-150 ${nodeClasses}`}
                          >
                            <div className="font-bold">{item.value}</div>
                            <div className="text-[9px] text-text-muted opacity-80">idx: {item.originalIndex}</div>
                          </div>
                          {itemIdx < chain.length - 1 && (
                            <ArrowDown className="h-3 w-3 text-text-muted/60 my-0.5 shrink-0" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HashSearchVisualizer;
