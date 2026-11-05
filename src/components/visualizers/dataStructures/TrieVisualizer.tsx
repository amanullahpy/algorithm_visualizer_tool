'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import {
  TrieState,
  TrieNodeData,
  layoutTrie,
} from '@/engine/algorithms/dataStructures/trie';

export interface TrieVisualizerProps {
  currentStep?: Step<TrieState> | null;
  initialState?: TrieState;
  className?: string;
  showMetrics?: boolean;
}

export const TrieVisualizer: React.FC<TrieVisualizerProps> = ({
  currentStep,
  initialState,
  className = '',
  showMetrics = true,
}) => {
  const state: TrieState = useMemo(() => {
    if (currentStep?.state && currentStep.state.nodes) {
      return currentStep.state;
    }
    return (
      initialState || {
        nodes: {},
        rootId: 'trie-root',
        words: [],
        phase: 'complete',
      }
    );
  }, [currentStep, initialState]);

  const {
    nodes = {},
    rootId,
    words = [],
    highlightNodeIds = [],
    activeWord,
    foundWords,
    operationName,
  } = state;

  // Compute node list and layout coordinates
  const { nodeList, edgeList, viewBoxWidth, viewBoxHeight } = useMemo(() => {
    const list = Object.values(nodes);
    if (list.length === 0 || !rootId) {
      return { nodeList: [], edgeList: [], viewBoxWidth: 760, viewBoxHeight: 280 };
    }

    layoutTrie(nodes, rootId, 760);

    const edges: { fromX: number; fromY: number; toX: number; toY: number; char: string; isActive: boolean }[] = [];
    let maxY = 280;

    for (const node of list) {
      if (node.y && node.y + 60 > maxY) maxY = node.y + 60;

      for (const [ch, cId] of Object.entries(node.children)) {
        const childNode = nodes[cId];
        if (!childNode) continue;

        const isChildActive = highlightNodeIds.includes(cId);
        const isParentActive = highlightNodeIds.includes(node.id);

        edges.push({
          fromX: node.x || 380,
          fromY: node.y || 45,
          toX: childNode.x || 380,
          toY: childNode.y || 120,
          char: ch,
          isActive: isParentActive && isChildActive,
        });
      }
    }

    return { nodeList: list, edgeList: edges, viewBoxWidth: 760, viewBoxHeight: Math.max(280, maxY) };
  }, [nodes, rootId, highlightNodeIds]);

  const metrics = currentStep?.metrics || { comparisons: 0, operations: 0 };
  const explanation =
    currentStep?.explanation ||
    `Trie (Prefix Tree) initialized. Each path from ROOT represents prefixes of registered words.`;

  return (
    <div
      data-testid="trie-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Header Info */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">Dictionary:</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/20"
              data-testid="trie-words-count"
            >
              {`${words.length} Words | ${nodeList.length} Nodes`}
            </span>

            {operationName && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-surface-hover text-text-secondary border border-border">
                {operationName}
              </span>
            )}
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-comparisons">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-compare" />
              <span>Char Comparisons:</span>
              <span className="font-semibold text-text-primary">{metrics.comparisons ?? 0}</span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-operations">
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

      {/* Completions discovery pill bar (if prefix search matched) */}
      {foundWords && foundWords.length > 0 && (
        <div className="mb-3 p-2 rounded-lg bg-primary/10 border border-primary/30 flex items-center gap-2 flex-wrap text-xs">
          <span className="font-semibold text-primary">Completions for &quot;{activeWord}&quot;:</span>
          {foundWords.map((w) => (
            <span
              key={w}
              className="px-2 py-0.5 rounded font-mono font-bold bg-primary text-primary-foreground text-xs"
            >
              {w}
            </span>
          ))}
        </div>
      )}

      {/* SVG Canvas */}
      <div className="w-full overflow-x-auto bg-canvas rounded-xl border border-dashed border-border p-2 sm:p-4 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-2 block mb-2">
          Prefix Tree Canvas (Green Ring = Word Terminal End)
        </span>

        <div className="flex justify-center min-w-[560px]">
          {nodeList.length === 0 ? (
            <div className="py-12 text-text-muted text-sm font-medium">Trie is empty.</div>
          ) : (
            <svg
              viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
              className="w-full max-w-4xl h-auto select-none"
              style={{ minHeight: '280px', maxHeight: '460px' }}
            >
              {/* Edges */}
              {edgeList.map((edge, idx) => (
                <g key={`trie-edge-${idx}`}>
                  <line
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
                  {/* Edge Char Tag */}
                  <circle
                    cx={(edge.fromX + edge.toX) / 2}
                    cy={(edge.fromY + edge.toY) / 2}
                    r="8"
                    className="fill-background stroke-border stroke-1"
                  />
                  <text
                    x={(edge.fromX + edge.toX) / 2}
                    y={(edge.fromY + edge.toY) / 2 + 3}
                    textAnchor="middle"
                    className="text-[9px] font-mono font-bold fill-text-secondary select-none"
                  >
                    {edge.char}
                  </text>
                </g>
              ))}

              {/* Nodes */}
              {nodeList.map((node) => {
                const isRoot = node.id === rootId;
                const isActive = highlightNodeIds.includes(node.id);
                const isEnd = node.isEndOfWord;

                const x = node.x || 380;
                const y = node.y || 45;

                return (
                  <g key={`trie-node-${node.id}`} className="transition-all duration-300">
                    {/* Node circle */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isRoot ? '24' : '20'}
                      className={`transition-colors duration-200 ${
                        isRoot
                          ? 'fill-surface-hover stroke-border stroke-2'
                          : isActive
                          ? 'fill-primary stroke-primary-foreground stroke-2 shadow-md'
                          : 'fill-card stroke-border stroke-2'
                      } ${
                        isEnd ? 'stroke-primary stroke-[3px]' : ''
                      }`}
                    />

                    {/* End-of-word glowing outer ring */}
                    {isEnd && (
                      <circle
                        cx={x}
                        cy={y}
                        r="25"
                        fill="none"
                        className="stroke-primary/50 stroke-1 stroke-dashed"
                      />
                    )}

                    {/* Character text */}
                    <text
                      x={x}
                      y={y + (isRoot ? 4 : 5)}
                      textAnchor="middle"
                      className={`font-mono font-bold pointer-events-none select-none ${
                        isRoot ? 'text-[10px] fill-text-primary' : 'text-xs fill-text-primary'
                      } ${isActive ? 'fill-primary-foreground' : ''}`}
                    >
                      {node.char}
                    </text>

                    {/* Word Tag beneath terminal node */}
                    {isEnd && node.word && (
                      <g>
                        <rect
                          x={x - 22}
                          y={y + 26}
                          width="44"
                          height="14"
                          rx="3"
                          className="fill-primary/20 stroke-primary/50 stroke-1"
                        />
                        <text
                          x={x}
                          y={y + 36}
                          textAnchor="middle"
                          className="text-[8px] font-mono font-bold fill-primary pointer-events-none"
                        >
                          {node.word}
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

      {/* Dictionary Pill Tag List */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3">
        <span className="text-xs font-semibold text-text-muted mr-1">Stored Words:</span>
        {words.length === 0 ? (
          <span className="text-xs text-text-muted italic">Empty dictionary</span>
        ) : (
          words.map((w) => (
            <span
              key={w}
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono border ${
                activeWord === w
                  ? 'bg-primary text-primary-foreground font-bold border-primary'
                  : 'bg-surface border-border text-text-secondary'
              }`}
            >
              {w}
            </span>
          ))
        )}
      </div>

      {/* Visual Guide / Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-card border border-border" />
          <span>Internal Character Node</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-card border-2 border-primary" />
          <span>End of Word (Terminal)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded-full bg-primary" />
          <span>Active Search/Insert Path</span>
        </div>
      </div>
    </div>
  );
};

export default TrieVisualizer;
