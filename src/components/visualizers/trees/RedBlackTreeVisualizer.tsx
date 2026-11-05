'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import {
  RBTreeState,
  RBNodeData,
  layoutRBTree,
  computeBlackHeight,
} from '@/engine/algorithms/dataStructures/redBlackTree';

export interface RedBlackTreeVisualizerProps {
  currentStep?: Step<RBTreeState> | null;
  initialState?: RBTreeState;
  className?: string;
  showMetrics?: boolean;
}

export const RedBlackTreeVisualizer: React.FC<RedBlackTreeVisualizerProps> = ({
  currentStep,
  initialState,
  className = '',
  showMetrics = true,
}) => {
  const state: RBTreeState = useMemo(() => {
    if (currentStep?.state && currentStep.state.nodes) {
      return currentStep.state;
    }
    return (
      initialState || {
        nodes: {},
        rootId: null,
        phase: 'complete',
      }
    );
  }, [currentStep, initialState]);

  const {
    nodes = {},
    rootId,
    highlightNodeIds = [],
    activeColoringNodeIds = [],
    rotationNodeId,
    operationName,
  } = state;

  // Compute node list and layout coordinates
  const { nodeList, edgeList, viewBoxWidth, viewBoxHeight } = useMemo(() => {
    const list = Object.values(nodes);
    if (list.length === 0 || !rootId) {
      return { nodeList: [], edgeList: [], viewBoxWidth: 760, viewBoxHeight: 280 };
    }

    layoutRBTree(nodes, rootId, 760);

    const edges: { fromX: number; fromY: number; toX: number; toY: number; isNil: boolean }[] = [];
    let maxY = 280;

    for (const node of list) {
      if (node.isNil) continue; // edges emanate from real nodes
      if (node.y && node.y + 60 > maxY) maxY = node.y + 60;

      if (node.leftId && nodes[node.leftId]) {
        const leftNode = nodes[node.leftId];
        edges.push({
          fromX: node.x || 380,
          fromY: node.y || 45,
          toX: leftNode.x || 200,
          toY: leftNode.y || 120,
          isNil: !!leftNode.isNil,
        });
      }
      if (node.rightId && nodes[node.rightId]) {
        const rightNode = nodes[node.rightId];
        edges.push({
          fromX: node.x || 380,
          fromY: node.y || 45,
          toX: rightNode.x || 560,
          toY: rightNode.y || 120,
          isNil: !!rightNode.isNil,
        });
      }
    }

    return { nodeList: list, edgeList: edges, viewBoxWidth: 760, viewBoxHeight: Math.max(280, maxY) };
  }, [nodes, rootId]);

  const blackHeight = computeBlackHeight(nodes, rootId);
  const realNodes = nodeList.filter((n) => !n.isNil);
  const metrics = currentStep?.metrics || { comparisons: 0, operations: 0 };

  const explanation =
    currentStep?.explanation ||
    `Red-Black Tree (Self-Balancing Binary Search Tree CLRS).\nInvariants: Root is black, leaves are NIL black, no consecutive red nodes, equal black-height on all root-to-leaf paths.`;

  return (
    <div
      data-testid="red-black-tree-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Visualizer Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">RB Invariants:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="rb-status-badge"
            >
              {`Black-Height: ${blackHeight} | Keys: ${realNodes.length}`}
            </span>

            {/* Operation Banner */}
            {operationName && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-surface-hover text-text-secondary border border-border">
                {operationName}
              </span>
            )}
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-bh">
              <span className="w-2.5 h-2.5 rounded-full bg-black border border-white" />
              <span>Black Height:</span>
              <span className="font-semibold text-text-primary">{blackHeight}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-compare" />
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{metrics.comparisons ?? 0}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-rotations">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-pivot" />
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{metrics.operations ?? 0}</span>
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

      {/* Main Canvas Area: SVG Red-Black Tree */}
      <div className="w-full overflow-x-auto bg-canvas rounded-xl border border-dashed border-border p-2 sm:p-4 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-2 block mb-2">
          CLRS Red-Black Balanced Tree Canvas
        </span>

        <div className="flex justify-center min-w-[560px]">
          {realNodes.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">Tree is empty.</div>
          ) : (
            <svg
              viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
              className="w-full max-w-4xl h-auto select-none"
              style={{ minHeight: '280px', maxHeight: '460px' }}
            >
              {/* Connecting Tree Edges */}
              {edgeList.map((edge, idx) => (
                <line
                  key={`rb-edge-${idx}`}
                  x1={edge.fromX}
                  y1={edge.fromY}
                  x2={edge.toX}
                  y2={edge.toY}
                  stroke="currentColor"
                  strokeWidth={edge.isNil ? '1.2' : '2'}
                  strokeDasharray={edge.isNil ? '3 3' : undefined}
                  className={edge.isNil ? 'text-border/60' : 'text-border'}
                />
              ))}

              {/* Red-Black Nodes */}
              {nodeList.map((node) => {
                const isActive = highlightNodeIds.includes(node.id);
                const isColoring = activeColoringNodeIds.includes(node.id);
                const isRotated = rotationNodeId === node.id;
                const isRed = node.color === 'red';

                const x = node.x || 380;
                const y = node.y || 45;

                // Sentinel NIL leaf node
                if (node.isNil) {
                  return (
                    <g key={`rb-nil-${node.id}`} className="transition-all duration-200">
                      <rect
                        x={x - 14}
                        y={y - 10}
                        width="28"
                        height="20"
                        rx="4"
                        className="fill-black stroke-border stroke-1"
                      />
                      <text
                        x={x}
                        y={y + 4}
                        textAnchor="middle"
                        className="text-[9px] font-mono font-bold fill-neutral-400 pointer-events-none"
                      >
                        NIL
                      </text>
                    </g>
                  );
                }

                // Regular key node
                return (
                  <g key={`rb-node-${node.id}`} className="transition-all duration-300">
                    {/* Pulsing ring for active recoloring or rotation */}
                    {(isColoring || isRotated) && (
                      <circle
                        cx={x}
                        cy={y}
                        r="27"
                        className={`fill-none stroke-2 animate-ping ${
                          isRotated ? 'stroke-accent-pivot' : isRed ? 'stroke-red-500' : 'stroke-neutral-300'
                        }`}
                      />
                    )}

                    {/* Node Circle */}
                    <circle
                      cx={x}
                      cy={y}
                      r="22"
                      className={`transition-colors duration-300 ${
                        isRed
                          ? 'fill-red-600 stroke-red-400 stroke-2 shadow-md'
                          : 'fill-neutral-900 stroke-neutral-700 stroke-2 shadow-md'
                      } ${
                        isActive
                          ? 'ring-2 ring-primary ring-offset-2'
                          : isRotated
                          ? 'ring-2 ring-accent-pivot ring-offset-2'
                          : ''
                      }`}
                    />

                    {/* Node Key */}
                    <text
                      x={x}
                      y={y + 5}
                      textAnchor="middle"
                      className="text-xs font-mono font-bold fill-white pointer-events-none select-none"
                    >
                      {node.key}
                    </text>

                    {/* Color badge pill above node */}
                    <rect
                      x={x - 14}
                      y={y - 32}
                      width="28"
                      height="12"
                      rx="3"
                      className={`transition-colors ${
                        isRed
                          ? 'fill-red-950/80 stroke-red-500/60 stroke-1'
                          : 'fill-neutral-950/80 stroke-neutral-600/60 stroke-1'
                      }`}
                    />
                    <text
                      x={x}
                      y={y - 23}
                      textAnchor="middle"
                      className={`text-[8px] font-mono font-bold pointer-events-none ${
                        isRed ? 'fill-red-400' : 'fill-neutral-300'
                      }`}
                    >
                      {isRed ? 'RED' : 'BLK'}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Visual Guide / Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-neutral-900 border border-neutral-700" />
          <span>Black Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-red-400" />
          <span>Red Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-3 rounded bg-black border border-border flex items-center justify-center text-[7px] text-neutral-400 font-mono font-bold">
            NIL
          </span>
          <span>NIL Sentinel Leaf</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-red-600 ring-2 ring-primary" />
          <span>Traversed / Active</span>
        </div>
      </div>
    </div>
  );
};

export default RedBlackTreeVisualizer;
