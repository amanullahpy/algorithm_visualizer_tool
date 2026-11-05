'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import {
  DsuState,
  DsuElement,
  layoutDsuForest,
} from '@/engine/algorithms/dataStructures/disjointSetUnion';

export interface DsuVisualizerProps {
  currentStep?: Step<DsuState> | null;
  initialState?: DsuState;
  className?: string;
  showMetrics?: boolean;
}

export const DsuVisualizer: React.FC<DsuVisualizerProps> = ({
  currentStep,
  initialState,
  className = '',
  showMetrics = true,
}) => {
  const state: DsuState = useMemo(() => {
    if (currentStep?.state && currentStep.state.elements) {
      return currentStep.state;
    }
    return (
      initialState || {
        size: 0,
        elements: {},
        sets: [],
        numSets: 0,
        phase: 'complete',
      }
    );
  }, [currentStep, initialState]);

  const {
    size = 0,
    elements = {},
    sets = [],
    activeElementId,
    pathCompressedIds = [],
    unionRoots,
    numSets = 0,
    operationName,
  } = state;

  const { elementList, edgeList, viewBoxWidth, viewBoxHeight } = useMemo(() => {
    const list = Object.values(elements);
    if (list.length === 0) {
      return { elementList: [], edgeList: [], viewBoxWidth: 760, viewBoxHeight: 280 };
    }

    layoutDsuForest(elements, size, 760);

    const edges: { fromX: number; fromY: number; toX: number; toY: number; fromId: number; toId: number; isCompressed: boolean }[] = [];
    let maxY = 280;

    for (const el of list) {
      if (el.y && el.y + 60 > maxY) maxY = el.y + 60;

      // Draw arrow from el to el.parent (if not root)
      if (el.parent !== el.id && elements[el.parent]) {
        const parentEl = elements[el.parent];
        const isComp = pathCompressedIds.includes(el.id);
        edges.push({
          fromX: el.x || 380,
          fromY: el.y || 120,
          toX: parentEl.x || 380,
          toY: parentEl.y || 55,
          fromId: el.id,
          toId: parentEl.id,
          isCompressed: isComp,
        });
      }
    }

    return { elementList: list, edgeList: edges, viewBoxWidth: 760, viewBoxHeight: Math.max(280, maxY) };
  }, [elements, size, pathCompressedIds]);

  const metrics = currentStep?.metrics || { comparisons: 0, operations: 0 };
  const explanation =
    currentStep?.explanation ||
    `Disjoint Set Union (Union-Find) initialized. Near-constant O(alpha(n)) time via Path Compression and Union by Rank.`;

  return (
    <div
      data-testid="dsu-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">Disjoint Sets:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="dsu-sets-badge"
            >
              {`${numSets} Connected Sets | ${size} Elements`}
            </span>

            {unionRoots && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-accent-pivot/15 text-accent-pivot border border-accent-pivot/30">
                {`Roots: [${unionRoots[0]}, ${unionRoots[1]}]`}
              </span>
            )}

            {operationName && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-surface-hover text-text-secondary border border-border">
                {operationName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-compare" />
              <span>Comparisons:</span>
              <span className="font-semibold text-text-primary">{metrics.comparisons ?? 0}</span>
            </div>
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

      {/* SVG Canvas for DSU Forest */}
      <div className="w-full overflow-x-auto bg-canvas rounded-xl border border-dashed border-border p-2 sm:p-4 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-2 block mb-2">
          Disjoint Set Forest (Arrows Point to Parent Representative)
        </span>

        <div className="flex justify-center min-w-[560px]">
          {elementList.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">DSU is empty.</div>
          ) : (
            <svg
              viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
              className="w-full max-w-4xl h-auto select-none"
              style={{ minHeight: '260px', maxHeight: '420px' }}
            >
              <defs>
                <marker
                  id="dsu-arrow"
                  viewBox="0 0 10 10"
                  refX="26"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-border" />
                </marker>
                <marker
                  id="dsu-arrow-active"
                  viewBox="0 0 10 10"
                  refX="26"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)" />
                </marker>
              </defs>

              {/* Connecting Parent Pointers */}
              {edgeList.map((edge, idx) => (
                <line
                  key={`dsu-edge-${idx}`}
                  x1={edge.fromX}
                  y1={edge.fromY}
                  x2={edge.toX}
                  y2={edge.toY}
                  stroke="currentColor"
                  strokeWidth={edge.isCompressed ? '2.5' : '1.8'}
                  markerEnd={edge.isCompressed ? 'url(#dsu-arrow-active)' : 'url(#dsu-arrow)'}
                  className={`transition-colors duration-300 ${
                    edge.isCompressed ? 'text-primary stroke-dasharray-2' : 'text-border'
                  }`}
                />
              ))}

              {/* Elements Nodes */}
              {elementList.map((el) => {
                const isRoot = el.parent === el.id;
                const isActive = activeElementId === el.id;
                const isCompressed = pathCompressedIds.includes(el.id);
                const isUnionTarget = unionRoots && unionRoots.includes(el.id);

                const x = el.x || 380;
                const y = el.y || 55;

                return (
                  <g key={`dsu-node-${el.id}`} className="transition-all duration-300">
                    {/* Node circle */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isRoot ? '22' : '18'}
                      className={`transition-colors duration-200 ${
                        isRoot
                          ? 'fill-primary/20 stroke-primary stroke-2 shadow-md'
                          : isActive
                          ? 'fill-primary stroke-primary-foreground stroke-2 shadow-md'
                          : isCompressed
                          ? 'fill-accent-pivot/20 stroke-accent-pivot stroke-2'
                          : 'fill-card stroke-border stroke-2 hover:stroke-primary'
                      } ${
                        isUnionTarget ? 'ring-2 ring-accent-pivot ring-offset-2' : ''
                      }`}
                    />

                    {/* Element Id */}
                    <text
                      x={x}
                      y={y + 5}
                      textAnchor="middle"
                      className={`font-mono font-bold pointer-events-none select-none ${
                        isRoot ? 'text-xs fill-primary' : isActive ? 'text-xs fill-primary-foreground' : 'text-xs fill-text-primary'
                      }`}
                    >
                      {el.label}
                    </text>

                    {/* Root Badge (shows Rank & Size) */}
                    {isRoot && (
                      <g>
                        <rect
                          x={x - 22}
                          y={y - 28}
                          width="44"
                          height="14"
                          rx="3"
                          className="fill-primary text-primary-foreground"
                        />
                        <text
                          x={x}
                          y={y - 18}
                          textAnchor="middle"
                          className="text-[8px] font-mono font-bold fill-white pointer-events-none"
                        >
                          {`rank ${el.rank}`}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Connected Set Clusters Summary */}
      <div className="flex flex-col gap-2 mb-3">
        <span className="text-xs font-semibold text-text-muted">
          Active Disjoint Set Partitions ({sets.length} Components):
        </span>
        <div className="flex flex-wrap gap-2">
          {sets.map((set) => (
            <div
              key={set.rootId}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs"
            >
              <span className="font-mono font-bold text-primary">Root [{set.rootId}]:</span>
              <span className="font-mono text-text-secondary">
                {'{' + set.members.join(', ') + '}'}
              </span>
              <span className="text-[10px] text-text-muted ml-1">
                (sz:{set.size}, rk:{set.rank})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-primary/20 border-2 border-primary" />
          <span>Root Representative</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-card border border-border" />
          <span>Member Element</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-primary" />
          <span>Active / Path Compressed</span>
        </div>
      </div>
    </div>
  );
};

export default DsuVisualizer;
