'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import { PriorityQueueState, PriorityQueueItem } from '@/engine/algorithms/dataStructures/priorityQueue';

export interface PriorityQueueVisualizerProps {
  currentStep?: Step<PriorityQueueState> | null;
  initialHeap?: PriorityQueueItem[];
  className?: string;
  showMetrics?: boolean;
}

interface TreeNodePos {
  index: number;
  val: number;
  prio: number;
  x: number;
  y: number;
  parentIdx?: number;
}

export const PriorityQueueVisualizer: React.FC<PriorityQueueVisualizerProps> = ({
  currentStep,
  initialHeap = [
    { value: 85, priority: 85 },
    { value: 65, priority: 65 },
    { value: 70, priority: 70 },
    { value: 30, priority: 30 },
    { value: 45, priority: 45 },
    { value: 50, priority: 50 },
    { value: 60, priority: 60 },
  ],
  className = '',
  showMetrics = true,
}) => {
  const state: PriorityQueueState = useMemo(() => {
    if (currentStep?.state && Array.isArray(currentStep.state.heap)) {
      return currentStep.state;
    }
    return {
      heap: initialHeap,
      mode: 'max',
      phase: 'complete',
    };
  }, [currentStep, initialHeap]);

  const heap = useMemo(() => state.heap || [], [state.heap]);
  const mode = state.mode || 'max';
  const activeIndices = currentStep?.activeIndices || state.activeIndices || [];
  const comparedIndices = currentStep?.secondaryIndices || state.comparedIndices || [];
  const swappedIndices = state.swappedIndices || [];

  const metrics = currentStep?.metrics || {
    comparisons: 0,
    swaps: 0,
    operations: 0,
    heapSize: heap.length,
  };

  // Compute Tree Node coordinates for complete binary tree
  const { treeNodes, edges, viewBoxWidth, viewBoxHeight } = useMemo(() => {
    const nodes: TreeNodePos[] = [];
    const edgeList: { fromX: number; fromY: number; toX: number; toY: number }[] = [];
    if (heap.length === 0) {
      return { treeNodes: nodes, edges: edgeList, viewBoxWidth: 600, viewBoxHeight: 200 };
    }

    const maxDepth = Math.floor(Math.log2(heap.length)) + 1;
    const width = Math.max(600, Math.pow(2, maxDepth) * 45);
    const height = maxDepth * 80 + 40;

    for (let i = 0; i < heap.length; i++) {
      const depth = Math.floor(Math.log2(i + 1));
      const posOnLevel = i - (Math.pow(2, depth) - 1);
      const levelNodesCount = Math.pow(2, depth);
      const segmentWidth = width / levelNodesCount;
      const x = segmentWidth * posOnLevel + segmentWidth / 2;
      const y = depth * 80 + 45;

      const parentIdx = i > 0 ? Math.floor((i - 1) / 2) : undefined;
      nodes.push({
        index: i,
        val: heap[i].value,
        prio: heap[i].priority,
        x,
        y,
        parentIdx,
      });

      if (parentIdx !== undefined && nodes[parentIdx]) {
        edgeList.push({
          fromX: nodes[parentIdx].x,
          fromY: nodes[parentIdx].y,
          toX: x,
          toY: y,
        });
      }
    }

    return { treeNodes: nodes, edges: edgeList, viewBoxWidth: width, viewBoxHeight: height };
  }, [heap]);

  const explanation =
    currentStep?.explanation ||
    `Priority Queue (${mode.toUpperCase()}-Heap) initialized with ${heap.length} elements. Root [0] holds highest priority element.`;

  return (
    <div
      data-testid="priority-queue-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Visualizer Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">Binary Heap:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20 uppercase"
              data-testid="pq-mode-badge"
            >
              {`${mode}-Heap (${heap.length} elements)`}
            </span>

            {/* Status / Phase Badge */}
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider bg-surface border border-border text-text-muted"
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
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2 h-2 rounded-full bg-accent-compare" />
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{metrics.comparisons ?? 0}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-swaps">
              <span className="w-2 h-2 rounded-full bg-viz-moving" />
              <span>Swaps:</span>
              <span className="font-semibold text-text-primary">{metrics.swaps ?? 0}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3-Part Narrative Explanation Banner */}
      <div
        className="px-3.5 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border leading-relaxed whitespace-pre-line bg-surface border-border text-text-secondary transition-all"
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* Dual Layout: 1. Binary Tree SVG Layout */}
      <div className="w-full overflow-x-auto bg-canvas rounded-xl border border-dashed border-border p-2 sm:p-4 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-2 block mb-2">
          Hierarchical Binary Heap Tree Representation
        </span>
        <div className="flex justify-center min-w-[500px]">
          {heap.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">Heap is empty.</div>
          ) : (
            <svg
              viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
              className="w-full max-w-3xl h-auto select-none"
              style={{ minHeight: '220px', maxHeight: '340px' }}
            >
              {/* Connecting Tree Edges */}
              {edges.map((edge, idx) => (
                <line
                  key={`edge-${idx}`}
                  x1={edge.fromX}
                  y1={edge.fromY}
                  x2={edge.toX}
                  y2={edge.toY}
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-border"
                />
              ))}

              {/* Tree Circular Nodes */}
              {treeNodes.map((node) => {
                const isActive = activeIndices.includes(node.index);
                const isCompared = comparedIndices.includes(node.index);
                const isSwapped = swappedIndices.includes(node.index);

                return (
                  <g key={`tree-node-${node.index}`} className="transition-all duration-300">
                    {/* Node Circle */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="22"
                      className={`transition-colors duration-300 ${
                        isActive
                          ? 'fill-primary stroke-primary-foreground stroke-2'
                          : isCompared
                          ? 'fill-accent-compare stroke-white stroke-2'
                          : isSwapped
                          ? 'fill-viz-moving stroke-white stroke-2'
                          : 'fill-card stroke-border stroke-2 hover:stroke-primary'
                      }`}
                    />

                    {/* Node Value Text */}
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      className={`text-xs font-mono font-bold pointer-events-none ${
                        isActive || isCompared || isSwapped
                          ? 'fill-white'
                          : 'fill-text-primary'
                      }`}
                    >
                      {node.val}
                    </text>

                    {/* Index Tag Badge Above Node */}
                    <text
                      x={node.x}
                      y={node.y - 27}
                      textAnchor="middle"
                      className="text-[10px] font-mono fill-text-muted font-semibold pointer-events-none"
                    >
                      {`[${node.index}]`}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Dual Layout: 2. Compact Contiguous Array Layout */}
      <div className="w-full overflow-x-auto pb-2">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-1 block mb-2">
          Underlying Contiguous Array Buffer (Parent = ⌊(i-1)/2⌋)
        </span>
        <div
          className="flex items-center justify-start sm:justify-center min-w-max mx-auto px-3 py-3 bg-canvas/60 rounded-lg border border-border gap-2"
          data-testid="pq-array-container"
        >
          {heap.map((item, idx) => {
            const isActive = activeIndices.includes(idx);
            const isCompared = comparedIndices.includes(idx);

            return (
              <div
                key={`pq-arr-cell-${idx}`}
                className="flex flex-col items-center min-w-[44px] sm:min-w-[50px]"
              >
                <div
                  className={`flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-lg font-mono font-bold text-xs sm:text-sm border-2 transition-all ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary scale-105'
                      : isCompared
                      ? 'bg-accent-compare text-white border-accent-compare scale-105'
                      : 'bg-card text-text-primary border-border'
                  }`}
                  data-testid={`pq-cell-${idx}`}
                >
                  {item.value}
                </div>
                <span className="text-[10px] font-mono text-text-muted mt-1">{`[${idx}]`}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Guide / Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-primary" />
          <span>Active / Sifting Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-accent-compare" />
          <span>Compared Relative</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-viz-moving" />
          <span>Swapped Position</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-card border border-border" />
          <span>Balanced Subtree</span>
        </div>
      </div>
    </div>
  );
};

export default PriorityQueueVisualizer;
