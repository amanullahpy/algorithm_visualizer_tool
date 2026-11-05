'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import {
  SegmentTreeState,
  SegmentTreeNodeData,
  layoutSegmentTree,
} from '@/engine/algorithms/dataStructures/segmentTree';

export interface SegmentTreeVisualizerProps {
  currentStep?: Step<SegmentTreeState> | null;
  initialState?: SegmentTreeState;
  className?: string;
  showMetrics?: boolean;
}

export const SegmentTreeVisualizer: React.FC<SegmentTreeVisualizerProps> = ({
  currentStep,
  initialState,
  className = '',
  showMetrics = true,
}) => {
  const state: SegmentTreeState = useMemo(() => {
    if (currentStep?.state && currentStep.state.nodes) {
      return currentStep.state;
    }
    return (
      initialState || {
        array: [],
        treeArray: [],
        nodes: {},
        rootId: null,
        phase: 'complete',
      }
    );
  }, [currentStep, initialState]);

  const {
    array = [],
    treeArray = [],
    nodes = {},
    rootId,
    highlightNodeIds = [],
    activeIndices = [],
    queryRange,
    queryAccumulator,
    operationName,
  } = state;

  const { nodeList, edgeList, viewBoxWidth, viewBoxHeight } = useMemo(() => {
    const list = Object.values(nodes);
    if (list.length === 0 || !rootId) {
      return { nodeList: [], edgeList: [], viewBoxWidth: 760, viewBoxHeight: 280 };
    }

    layoutSegmentTree(nodes, rootId, 760);

    const edges: { fromX: number; fromY: number; toX: number; toY: number; isActive: boolean }[] = [];
    let maxY = 280;

    for (const node of list) {
      if (node.y && node.y + 60 > maxY) maxY = node.y + 60;

      if (node.leftId && nodes[node.leftId]) {
        const leftNode = nodes[node.leftId];
        const isActive = highlightNodeIds.includes(node.id) && highlightNodeIds.includes(leftNode.id);
        edges.push({
          fromX: node.x || 380,
          fromY: node.y || 45,
          toX: leftNode.x || 200,
          toY: leftNode.y || 120,
          isActive,
        });
      }
      if (node.rightId && nodes[node.rightId]) {
        const rightNode = nodes[node.rightId];
        const isActive = highlightNodeIds.includes(node.id) && highlightNodeIds.includes(rightNode.id);
        edges.push({
          fromX: node.x || 380,
          fromY: node.y || 45,
          toX: rightNode.x || 560,
          toY: rightNode.y || 120,
          isActive,
        });
      }
    }

    return { nodeList: list, edgeList: edges, viewBoxWidth: 760, viewBoxHeight: Math.max(280, maxY) };
  }, [nodes, rootId, highlightNodeIds]);

  const metrics = currentStep?.metrics || { comparisons: 0, operations: 0 };
  const explanation =
    currentStep?.explanation ||
    `Segment Tree initialized. Dual view renders hierarchical interval tree above and underlying linear array beneath.`;

  return (
    <div
      data-testid="segment-tree-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">Segment Tree:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="seg-status-badge"
            >
              {`Array Size: ${array.length} | Nodes: ${nodeList.length}`}
            </span>

            {queryRange && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-accent-compare/15 text-accent-compare border border-accent-compare/30">
                {`Query [${queryRange[0]}..${queryRange[1]}]`}
              </span>
            )}

            {queryAccumulator !== undefined && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-accent-sorted/20 text-accent-sorted border border-accent-sorted/40">
                {`Accumulated Sum: ${queryAccumulator}`}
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

      {/* Narrative Explanation */}
      <div
        className="px-3.5 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border leading-relaxed whitespace-pre-line bg-surface border-border text-text-secondary transition-all"
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* TOP VIEW: Hierarchical Tree SVG */}
      <div className="w-full overflow-x-auto bg-canvas rounded-xl border border-dashed border-border p-2 sm:p-4 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-2 block mb-2">
          Hierarchical Interval Tree ([L..R] Interval & Sum Value)
        </span>

        <div className="flex justify-center min-w-[560px]">
          {nodeList.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">Tree is empty.</div>
          ) : (
            <svg
              viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
              className="w-full max-w-4xl h-auto select-none"
              style={{ minHeight: '280px', maxHeight: '440px' }}
            >
              {/* Edges */}
              {edgeList.map((edge, idx) => (
                <line
                  key={`seg-edge-${idx}`}
                  x1={edge.fromX}
                  y1={edge.fromY}
                  x2={edge.toX}
                  y2={edge.toY}
                  stroke="currentColor"
                  strokeWidth={edge.isActive ? '2.5' : '1.5'}
                  className={`transition-colors duration-200 ${
                    edge.isActive ? 'text-primary' : 'text-border'
                  }`}
                />
              ))}

              {/* Segment Tree Nodes */}
              {nodeList.map((node) => {
                const isActive = highlightNodeIds.includes(node.id);
                const x = node.x || 380;
                const y = node.y || 45;

                return (
                  <g key={`seg-node-${node.id}`} className="transition-all duration-300">
                    {/* Node Box */}
                    <rect
                      x={x - 28}
                      y={y - 20}
                      width="56"
                      height="40"
                      rx="6"
                      className={`transition-colors duration-200 ${
                        isActive
                          ? 'fill-primary stroke-primary-foreground stroke-2 shadow-lg'
                          : 'fill-card stroke-border stroke-2 hover:stroke-primary'
                      }`}
                    />

                    {/* Node Value (Large bold text) */}
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      className={`text-sm font-mono font-bold pointer-events-none select-none ${
                        isActive ? 'fill-primary-foreground' : 'fill-text-primary'
                      }`}
                    >
                      {node.value}
                    </text>

                    {/* Interval Badge [L..R] */}
                    <text
                      x={x}
                      y={y + 14}
                      textAnchor="middle"
                      className={`text-[9px] font-mono font-semibold pointer-events-none select-none ${
                        isActive ? 'fill-primary-foreground/80' : 'fill-text-muted'
                      }`}
                    >
                      {`[${node.leftBound}..${node.rightBound}]`}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* BOTTOM VIEW: Flat Array Representation */}
      <div className="w-full bg-surface border border-border rounded-xl p-3 sm:p-4 mb-3">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider block mb-2">
          Underlying Linear Array View (with Active Query Bracket)
        </span>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {array.map((val, idx) => {
            const isTargeted = activeIndices.includes(idx);
            const inQueryRange =
              queryRange && idx >= queryRange[0] && idx <= queryRange[1];

            return (
              <div
                key={`arr-cell-${idx}`}
                className={`flex flex-col items-center justify-center w-11 h-13 rounded-lg border text-center transition-all ${
                  isTargeted
                    ? 'bg-primary text-primary-foreground border-primary font-bold shadow-md scale-105'
                    : inQueryRange
                    ? 'bg-accent-compare/15 border-accent-compare text-accent-compare font-bold'
                    : 'bg-card border-border text-text-primary'
                }`}
              >
                <span className="text-xs font-mono font-bold">{val}</span>
                <span className="text-[9px] font-mono text-text-muted">idx {idx}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-primary" />
          <span>Active / Updated Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-card border border-border" />
          <span>Interval [L..R]</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-accent-compare/20 border border-accent-compare" />
          <span>Query Bracket Range</span>
        </div>
      </div>
    </div>
  );
};

export default SegmentTreeVisualizer;
