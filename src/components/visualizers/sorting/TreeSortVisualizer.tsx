"use client";

import React, { useMemo } from 'react';
import { Step } from '../../../engine/types';

export interface TreeSortVisualizerProps {
  currentStep?: Step<any> | null;
  initialArray?: number[];
  className?: string;
  showMetrics?: boolean;
  showExplanation?: boolean;
  title?: string;
}

interface VisualTreeNode {
  id: number;
  value: number;
  left?: number;
  right?: number;
  isVisited?: boolean;
  x?: number;
  y?: number;
}

export const TreeSortVisualizer: React.FC<TreeSortVisualizerProps> = ({
  currentStep,
  initialArray = [],
  className = '',
  showMetrics = true,
  showExplanation = true,
  title = 'Tree Sort',
}) => {
  const array: number[] = useMemo(() => {
    if (!currentStep) return initialArray;
    if (Array.isArray(currentStep.state)) return currentStep.state;
    if (currentStep.state && Array.isArray((currentStep.state as any).array)) {
      return (currentStep.state as any).array;
    }
    return initialArray;
  }, [currentStep, initialArray]);

  const stateExt = (currentStep?.state as any) || {};
  const treeNodes: VisualTreeNode[] = useMemo(() => {
    return ((currentStep?.state as any)?.treeNodes as VisualTreeNode[]) || [];
  }, [currentStep]);
  const rootId: number | null = stateExt.treeRootId ?? (treeNodes.length > 0 ? 0 : null);
  const inOrderSequence: number[] = stateExt.inOrderSequence || [];
  const activeNodeId: number | undefined = stateExt.activeNodeId;
  const phase: string = stateExt.phase || 'building_bst';

  const comparisons = currentStep?.metrics?.comparisons ?? 0;
  const swaps = currentStep?.metrics?.swaps ?? 0;
  const operations = currentStep?.metrics?.operations ?? 0;
  const explanation = currentStep?.explanation ?? 'Ready to visualize Tree Sort.';

  // Compute 2D coordinates for rendering BST in SVG
  const positionedNodes = useMemo(() => {
    if (treeNodes.length === 0 || rootId === null) return [];

    const nodesMap = new Map<number, VisualTreeNode>();
    treeNodes.forEach((n) => nodesMap.set(n.id, { ...n }));

    // Recursive layout
    function layoutSubtree(nodeId: number | undefined, depth: number, leftBound: number, rightBound: number) {
      if (nodeId === undefined || !nodesMap.has(nodeId)) return;
      const node = nodesMap.get(nodeId)!;
      const midX = (leftBound + rightBound) / 2;
      const midY = 35 + depth * 55;
      node.x = midX;
      node.y = midY;

      if (node.left !== undefined) {
        layoutSubtree(node.left, depth + 1, leftBound, midX);
      }
      if (node.right !== undefined) {
        layoutSubtree(node.right, depth + 1, midX, rightBound);
      }
    }

    layoutSubtree(rootId, 0, 20, 580);
    return Array.from(nodesMap.values());
  }, [treeNodes, rootId]);

  return (
    <div
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
      data-testid="tree-sort-visualizer"
    >
      {/* Header & Metrics */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-text-primary">{title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary/15 text-primary border border-primary/20">
              Phase: {phase.replace('_', ' ')}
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
              <span>In-Order Emitted:</span>
              <span className="font-semibold text-text-primary">{inOrderSequence.length}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              <span>Operations:</span>
              <span className="font-semibold text-text-primary">{operations}</span>
            </div>
          </div>
        </div>
      )}

      {/* Explanation Banner */}
      {showExplanation && (
        <div className="px-3 py-2 mb-4 text-xs sm:text-sm font-medium rounded-lg bg-surface border border-border text-text-secondary">
          {explanation}
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="flex flex-col gap-4 bg-canvas p-4 rounded-lg border border-border">
        {/* Working Array */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>WORKING ARRAY & IN-ORDER EMITTED SEQUENCE</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {array.map((val, idx) => {
              const isActive = currentStep?.activeIndices?.includes(idx);
              const isEmitted = inOrderSequence.length > idx && inOrderSequence[idx] === val;

              let color = 'bg-surface border-border text-text-primary';
              if (isEmitted) color = 'bg-accent-sorted/20 border-accent-sorted text-accent-sorted font-bold';
              else if (isActive) color = 'bg-accent-compare/25 border-accent-compare text-accent-compare font-bold scale-105';

              return (
                <div
                  key={`tree-arr-${idx}`}
                  className={`flex flex-col items-center justify-center min-w-[38px] px-2 py-1.5 rounded-md border text-xs sm:text-sm transition-all shadow-xs ${color}`}
                >
                  <span className="font-mono font-semibold">{val}</span>
                  <span className="text-[9px] text-text-muted font-mono mt-0.5">[{idx}]</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Binary Search Tree SVG Canvas */}
        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs font-semibold text-text-muted mb-2">
            <span>BINARY SEARCH TREE STRUCTURE (In-Order Traversal: Left ➔ Root ➔ Right)</span>
          </div>

          <div className="w-full flex justify-center overflow-x-auto bg-surface rounded-lg border border-border p-2">
            <svg viewBox="0 0 600 240" className="w-full max-w-2xl h-[230px]">
              {/* Edges */}
              {positionedNodes.map((node) => {
                const edges: React.ReactNode[] = [];
                if (node.x !== undefined && node.y !== undefined) {
                  if (node.left !== undefined) {
                    const leftNode = positionedNodes.find((n) => n.id === node.left);
                    if (leftNode?.x !== undefined && leftNode?.y !== undefined) {
                      edges.push(
                        <line
                          key={`edge-${node.id}-${leftNode.id}`}
                          x1={node.x}
                          y1={node.y}
                          x2={leftNode.x}
                          y2={leftNode.y}
                          stroke="currentColor"
                          className="text-border"
                          strokeWidth="2"
                        />
                      );
                    }
                  }
                  if (node.right !== undefined) {
                    const rightNode = positionedNodes.find((n) => n.id === node.right);
                    if (rightNode?.x !== undefined && rightNode?.y !== undefined) {
                      edges.push(
                        <line
                          key={`edge-${node.id}-${rightNode.id}`}
                          x1={node.x}
                          y1={node.y}
                          x2={rightNode.x}
                          y2={rightNode.y}
                          stroke="currentColor"
                          className="text-border"
                          strokeWidth="2"
                        />
                      );
                    }
                  }
                }
                return edges;
              })}

              {/* Nodes */}
              {positionedNodes.map((node) => {
                if (node.x === undefined || node.y === undefined) return null;
                const isActive = activeNodeId === node.id;
                const isVisited = node.isVisited;

                let fill = '#10b981'; // primary emerald
                let stroke = '#059669';
                if (isActive) {
                  fill = '#d97706'; // amber active
                  stroke = '#b45309';
                } else if (isVisited) {
                  fill = '#059669';
                  stroke = '#047857';
                }

                return (
                  <g key={`node-${node.id}`} className="transition-all duration-300">
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="16"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="2.5"
                      className="shadow-sm"
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {node.value}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TreeSortVisualizer;
