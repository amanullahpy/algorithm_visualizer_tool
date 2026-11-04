'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import {
  AVLTreeState,
  AVLNodeData,
  layoutAVLTree,
} from '@/engine/algorithms/dataStructures/avlTree';

export interface AvlTreeVisualizerProps {
  currentStep?: Step<AVLTreeState> | null;
  initialState?: AVLTreeState;
  className?: string;
  showMetrics?: boolean;
}

export const AvlTreeVisualizer: React.FC<AvlTreeVisualizerProps> = ({
  currentStep,
  initialState,
  className = '',
  showMetrics = true,
}) => {
  const state: AVLTreeState = useMemo(() => {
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

  const { nodes = {}, rootId, highlightNodeIds = [], imbalancedNodeId, rotationType } = state;

  // Compute node list and layout coordinates
  const { nodeList, edgeList, viewBoxWidth, viewBoxHeight } = useMemo(() => {
    const list = Object.values(nodes);
    if (list.length === 0 || !rootId) {
      return { nodeList: [], edgeList: [], viewBoxWidth: 700, viewBoxHeight: 250 };
    }

    // Ensure layout positions are computed
    layoutAVLTree(nodes, rootId, 700);

    const edges: { fromX: number; fromY: number; toX: number; toY: number }[] = [];
    let maxY = 250;

    for (const node of list) {
      if (node.y && node.y + 60 > maxY) maxY = node.y + 60;
      if (node.leftId && nodes[node.leftId]) {
        const leftNode = nodes[node.leftId];
        edges.push({
          fromX: node.x || 350,
          fromY: node.y || 40,
          toX: leftNode.x || 200,
          toY: leftNode.y || 110,
        });
      }
      if (node.rightId && nodes[node.rightId]) {
        const rightNode = nodes[node.rightId];
        edges.push({
          fromX: node.x || 350,
          fromY: node.y || 40,
          toX: rightNode.x || 500,
          toY: rightNode.y || 110,
        });
      }
    }

    return { nodeList: list, edgeList: edges, viewBoxWidth: 700, viewBoxHeight: maxY };
  }, [nodes, rootId]);

  const rootNode = rootId ? nodes[rootId] : null;
  const treeHeight = rootNode ? rootNode.height : 0;
  const metrics = currentStep?.metrics || { comparisons: 0, operations: 0 };

  const explanation =
    currentStep?.explanation ||
    `AVL Tree (Self-Balancing BST) initialized. Strict invariant: for every node, |height(left) - height(right)| ≤ 1.`;

  return (
    <div
      data-testid="avl-tree-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Visualizer Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">AVL Invariant:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="avl-status-badge"
            >
              {`Height: ${treeHeight} | Nodes: ${nodeList.length}`}
            </span>

            {/* Rotation Banner */}
            {rotationType && (
              <span
                className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-accent-pivot/15 text-accent-pivot border border-accent-pivot/30 animate-pulse"
                data-testid="rotation-badge"
              >
                {`${rotationType} Rotation`}
              </span>
            )}
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-height">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Tree Height:</span>
              <span className="font-semibold text-text-primary">{treeHeight}</span>
            </div>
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
        className="px-3.5 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border leading-relaxed whitespace-pre-line bg-surface border-border text-text-secondary transition-all"
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* Main Canvas Area: Hierarchical SVG AVL Tree */}
      <div className="w-full overflow-x-auto bg-canvas rounded-xl border border-dashed border-border p-2 sm:p-4 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-2 block mb-2">
          AVL Self-Balancing Tree Canvas (Balance Factor: BF = left_h - right_h)
        </span>

        <div className="flex justify-center min-w-[500px]">
          {nodeList.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">Tree is empty.</div>
          ) : (
            <svg
              viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
              className="w-full max-w-3xl h-auto select-none"
              style={{ minHeight: '260px', maxHeight: '420px' }}
            >
              {/* Connecting Tree Edges */}
              {edgeList.map((edge, idx) => (
                <line
                  key={`avl-edge-${idx}`}
                  x1={edge.fromX}
                  y1={edge.fromY}
                  x2={edge.toX}
                  y2={edge.toY}
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-border"
                />
              ))}

              {/* AVL Circular Nodes */}
              {nodeList.map((node) => {
                const isActive = highlightNodeIds.includes(node.id);
                const isImbalanced = imbalancedNodeId === node.id;
                const bf = node.balanceFactor;
                const isBfViolated = Math.abs(bf) > 1;

                const x = node.x || 350;
                const y = node.y || 40;

                return (
                  <g key={`avl-node-${node.id}`} className="transition-all duration-300">
                    {/* Node Circle */}
                    <circle
                      cx={x}
                      cy={y}
                      r="22"
                      className={`transition-colors duration-300 ${
                        isImbalanced
                          ? 'fill-accent-swap stroke-white stroke-2 shadow-lg animate-pulse'
                          : isActive
                          ? 'fill-primary stroke-primary-foreground stroke-2 shadow-md'
                          : 'fill-card stroke-border stroke-2 hover:stroke-primary'
                      }`}
                    />

                    {/* Node Key Text */}
                    <text
                      x={x}
                      y={y + 5}
                      textAnchor="middle"
                      className={`text-xs font-mono font-bold pointer-events-none ${
                        isActive || isImbalanced ? 'fill-white' : 'fill-text-primary'
                      }`}
                    >
                      {node.key}
                    </text>

                    {/* Balance Factor Badge (Pill at top right of node) */}
                    <rect
                      x={x + 10}
                      y={y - 28}
                      width="28"
                      height="16"
                      rx="4"
                      className={`transition-colors ${
                        isBfViolated
                          ? 'fill-accent-swap text-white'
                          : 'fill-primary/20 stroke-primary/40 stroke-1'
                      }`}
                    />
                    <text
                      x={x + 24}
                      y={y - 16}
                      textAnchor="middle"
                      className={`text-[9px] font-mono font-bold pointer-events-none ${
                        isBfViolated ? 'fill-white' : 'fill-primary'
                      }`}
                    >
                      {`BF:${bf >= 0 ? `+${bf}` : bf}`}
                    </text>

                    {/* Height tag below node */}
                    <text
                      x={x}
                      y={y + 36}
                      textAnchor="middle"
                      className="text-[9px] font-mono fill-text-muted font-semibold pointer-events-none"
                    >
                      {`h=${node.height}`}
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
          <span className="w-3 h-3 rounded-full bg-primary" />
          <span>Active / Traversed Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-accent-swap" />
          <span>Imbalanced Pivot (|BF| &gt; 1)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-1 py-0.2 rounded text-[10px] font-mono bg-primary/20 text-primary border border-primary/30">
            BF:0
          </span>
          <span>Balance Factor Tag</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-card border border-border" />
          <span>Balanced Subtree</span>
        </div>
      </div>
    </div>
  );
};

export default AvlTreeVisualizer;
