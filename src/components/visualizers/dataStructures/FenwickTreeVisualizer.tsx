'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import {
  FenwickTreeState,
  FenwickNodeData,
} from '@/engine/algorithms/dataStructures/fenwickTree';

export interface FenwickTreeVisualizerProps {
  currentStep?: Step<FenwickTreeState> | null;
  initialState?: FenwickTreeState;
  className?: string;
  showMetrics?: boolean;
}

export const FenwickTreeVisualizer: React.FC<FenwickTreeVisualizerProps> = ({
  currentStep,
  initialState,
  className = '',
  showMetrics = true,
}) => {
  const state: FenwickTreeState = useMemo(() => {
    if (currentStep?.state && currentStep.state.nodes) {
      return currentStep.state;
    }
    return (
      initialState || {
        array: [],
        tree: [],
        nodes: [],
        phase: 'complete',
      }
    );
  }, [currentStep, initialState]);

  const {
    array = [],
    tree = [],
    nodes = [],
    activeIndex,
    visitedIndices = [],
    queryTarget,
    queryAccumulator,
    operationName,
    bitExplanation,
  } = state;

  const metrics = currentStep?.metrics || { comparisons: 0, operations: 0 };
  const explanation =
    currentStep?.explanation ||
    `Fenwick Tree (Binary Indexed Tree) initialized. Each index i stores sum of range [i - (i & -i) + 1 .. i].`;

  return (
    <div
      data-testid="fenwick-tree-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">BIT (Fenwick):</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="fenwick-size-badge"
            >
              {`Size: ${array.length} | Nodes: ${nodes.length}`}
            </span>

            {queryTarget !== undefined && queryTarget !== null && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-accent-compare/15 text-accent-compare border border-accent-compare/30">
                {`Target [1..${queryTarget}]`}
              </span>
            )}

            {queryAccumulator !== undefined && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-accent-sorted/20 text-accent-sorted border border-accent-sorted/40">
                {`Prefix Sum: ${queryAccumulator}`}
              </span>
            )}

            {operationName && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-surface-hover text-text-secondary border border-border">
                {operationName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-ops">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{metrics.operations ?? 0}</span>
            </div>
          </div>
        </div>
      )}

      {/* Bitwise Formula Bar */}
      {bitExplanation && (
        <div
          className="px-3 py-2 mb-3 text-xs font-mono rounded-lg bg-surface border border-primary/30 text-primary font-semibold flex items-center gap-2"
          data-testid="bit-formula-bar"
        >
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span>{bitExplanation}</span>
        </div>
      )}

      {/* Narrative Explanation */}
      <div
        className="px-3.5 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border leading-relaxed whitespace-pre-line bg-surface border-border text-text-secondary transition-all"
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* FENWICK TREE RANGE COVERAGE BARS */}
      <div className="w-full bg-canvas rounded-xl border border-dashed border-border p-3 sm:p-5 mb-4 overflow-x-auto">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider block mb-3">
          Binary Indexed Range Responsibility Bars (Height = LSB Span $2^k$)
        </span>

        <div className="flex items-end justify-start gap-2 sm:gap-3 min-w-[560px] pb-2">
          {nodes.map((node) => {
            const isActive = activeIndex === node.index;
            const isVisited = visitedIndices.includes(node.index);
            const span = node.lsb; // 1, 2, 4, 8...
            const barHeightPx = Math.min(180, Math.max(45, Math.log2(span) * 35 + 45));

            return (
              <div
                key={`bit-col-${node.index}`}
                className="flex flex-col items-center gap-1.5 flex-1 min-w-[52px] max-w-[80px]"
              >
                {/* Coverage interval badge */}
                <span className="text-[9px] font-mono text-text-muted">
                  {`[${node.rangeCovered[0]}..${node.rangeCovered[1]}]`}
                </span>

                {/* Tree Column Bar */}
                <div
                  style={{ height: `${barHeightPx}px` }}
                  className={`w-full rounded-lg border flex flex-col justify-between items-center p-1.5 transition-all duration-300 ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary shadow-lg ring-2 ring-primary ring-offset-2 scale-105'
                      : isVisited
                      ? 'bg-accent-sorted/20 border-accent-sorted text-text-primary'
                      : 'bg-card border-border text-text-primary hover:border-primary/50'
                  }`}
                >
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider opacity-80">
                    {`span ${span}`}
                  </span>
                  <span className="text-sm font-mono font-bold">{node.treeValue}</span>
                  <span className="text-[9px] font-mono font-semibold opacity-70">
                    tree[{node.index}]
                  </span>
                </div>

                {/* Binary Index & LSB */}
                <div className="flex flex-col items-center gap-0.5 mt-1">
                  <span className="text-xs font-mono font-bold text-text-primary">
                    idx {node.index}
                  </span>
                  <div className="px-1.5 py-0.5 rounded bg-surface border border-border font-mono text-[10px]">
                    <span className="text-text-muted">{node.binaryStr.slice(0, -node.lsbBinaryStr.indexOf('1') - 1)}</span>
                    <span className="text-primary font-bold">{node.lsbBinaryStr.slice(-node.lsbBinaryStr.indexOf('1') - 1)}</span>
                  </div>
                  <span className="text-[9px] font-mono text-text-muted">
                    LSB={node.lsb}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ORIGINAL ARRAY ROW */}
      <div className="w-full bg-surface border border-border rounded-xl p-3 sm:p-4 mb-3">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider block mb-2">
          Underlying Original Array Elements (0-Based Array vs 1-Based BIT)
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {array.map((val, idx) => {
            const bitIndex = idx + 1;
            const isActive = activeIndex === bitIndex;
            const inQuery = queryTarget !== undefined && queryTarget !== null && bitIndex <= queryTarget;

            return (
              <div
                key={`bit-orig-${idx}`}
                className={`flex flex-col items-center justify-center w-12 h-14 rounded-lg border text-center transition-all ${
                  isActive
                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-md'
                    : inQuery
                    ? 'bg-accent-compare/15 border-accent-compare text-accent-compare font-bold'
                    : 'bg-card border-border text-text-primary'
                }`}
              >
                <span className="text-xs font-mono font-bold">{val}</span>
                <span className="text-[9px] font-mono text-text-muted">arr[{idx}]</span>
                <span className="text-[8px] font-mono text-primary font-semibold">
                  (1b:{bitIndex})
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-primary" />
          <span>Active Bit Inspection / Step</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-accent-sorted/30 border border-accent-sorted" />
          <span>Visited Cumulative Range</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-accent-compare/20 border border-accent-compare" />
          <span>Query Scope [1..Target]</span>
        </div>
      </div>
    </div>
  );
};

export default FenwickTreeVisualizer;
