'use client';

import React, { useState, useMemo } from 'react';
import { GraphData, GraphNode, GraphEdge } from '@/engine/algorithms/graphs/bfs';
import { Table, List, Grid, Info } from 'lucide-react';

export interface GraphAdjacencyVisualizerProps {
  graph: GraphData;
  activeEdge?: { source: string; target: string } | null;
  activeNode?: string | null;
  className?: string;
}

export const GraphAdjacencyVisualizer: React.FC<GraphAdjacencyVisualizerProps> = ({
  graph,
  activeEdge,
  activeNode,
  className = '',
}) => {
  const [viewMode, setViewMode] = useState<'both' | 'matrix' | 'list'>('both');

  const { nodes, edges, directed } = graph;

  // Build Adjacency Matrix: V x V grid
  const matrix = useMemo(() => {
    const nodeIds = nodes.map((n) => n.id);
    const grid: Record<string, Record<string, number | null>> = {};

    for (const u of nodeIds) {
      grid[u] = {};
      for (const v of nodeIds) {
        grid[u][v] = null;
      }
    }

    for (const e of edges) {
      if (grid[e.source] && grid[e.source][e.target] !== undefined) {
        grid[e.source][e.target] = e.weight ?? 1;
      }
      if (!directed && grid[e.target] && grid[e.target][e.source] !== undefined) {
        grid[e.target][e.source] = e.weight ?? 1;
      }
    }

    return grid;
  }, [nodes, edges, directed]);

  // Build Adjacency List: Map from u -> Array<{ target: string; weight: number }>
  const adjList = useMemo(() => {
    const list: Record<string, { target: string; weight: number }[]> = {};
    for (const n of nodes) {
      list[n.id] = [];
    }

    for (const e of edges) {
      if (list[e.source]) {
        list[e.source].push({ target: e.target, weight: e.weight ?? 1 });
      }
      if (!directed && list[e.target]) {
        list[e.target].push({ target: e.source, weight: e.weight ?? 1 });
      }
    }

    return list;
  }, [nodes, edges, directed]);

  // Density calculation
  const V = nodes.length;
  const E = edges.length;
  const maxEdges = directed ? V * (V - 1) : (V * (V - 1)) / 2;
  const density = maxEdges > 0 ? (E / maxEdges).toFixed(2) : '0.00';
  const isSparse = Number(density) < 0.35;

  return (
    <div
      data-testid="graph-adjacency-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-4 shadow-sm ${className}`}
    >
      {/* Header & View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Table className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold text-text-primary">
            Graph Representations (Live Adjacency Matrix &amp; List)
          </h3>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-primary/10 text-primary border border-primary/20">
            {`|V|=${V}, |E|=${E}`}
          </span>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-surface-hover text-text-secondary border border-border">
            {`Density: ${density} (${isSparse ? 'Sparse' : 'Dense'})`}
          </span>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-canvas border border-border text-xs">
          <button
            type="button"
            onClick={() => setViewMode('both')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              viewMode === 'both'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Both Views
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              viewMode === 'matrix'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Adjacency Matrix
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              viewMode === 'list'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Adjacency List
          </button>
        </div>
      </div>

      {/* Main Panels Grid */}
      <div
        className={`grid gap-4 ${
          viewMode === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* PANEL 1: ADJACENCY MATRIX */}
        {(viewMode === 'both' || viewMode === 'matrix') && (
          <div className="flex flex-col bg-canvas rounded-lg border border-border p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <Grid className="w-3.5 h-3.5 text-primary" />
                Adjacency Matrix (|V| x |V| Table, Space O(V²))
              </span>
              <span className="text-[10px] text-text-muted font-mono">
                {directed ? 'Directed (Row -> Col)' : 'Undirected (Symmetric)'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs font-mono">
                <thead>
                  <tr>
                    <th className="p-1.5 border border-border bg-surface text-text-muted font-bold text-[11px]">
                      u \ v
                    </th>
                    {nodes.map((n) => (
                      <th
                        key={`th-${n.id}`}
                        className={`p-1.5 border border-border font-bold ${
                          activeNode === n.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-surface text-primary'
                        }`}
                      >
                        {n.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nodes.map((u) => {
                    const isRowActive = activeNode === u.id;

                    return (
                      <tr key={`tr-${u.id}`}>
                        <td
                          className={`p-1.5 border border-border font-bold ${
                            isRowActive
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-surface text-primary'
                          }`}
                        >
                          {u.label}
                        </td>
                        {nodes.map((v) => {
                          const weight = matrix[u.id]?.[v.id];
                          const hasEdge = weight !== null && weight !== undefined;
                          const isEdgeActive =
                            activeEdge &&
                            ((activeEdge.source === u.id && activeEdge.target === v.id) ||
                              (!directed &&
                                activeEdge.source === v.id &&
                                activeEdge.target === u.id));

                          return (
                            <td
                              key={`cell-${u.id}-${v.id}`}
                              className={`p-1.5 border border-border transition-colors ${
                                isEdgeActive
                                  ? 'bg-accent-sorted text-white font-bold ring-2 ring-accent-sorted'
                                  : hasEdge
                                  ? 'bg-primary/10 text-primary font-bold'
                                  : 'text-text-muted/40 hover:bg-surface/50'
                              }`}
                            >
                              {hasEdge ? weight : 0}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PANEL 2: ADJACENCY LIST */}
        {(viewMode === 'both' || viewMode === 'list') && (
          <div className="flex flex-col bg-canvas rounded-lg border border-border p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <List className="w-3.5 h-3.5 text-accent-pivot" />
                Adjacency List (Linked Chains, Space O(V + E))
              </span>
              <span className="text-[10px] text-text-muted font-mono">
                Optimal for Sparse Graphs
              </span>
            </div>

            <div className="flex flex-col gap-2 overflow-y-auto max-h-[300px]">
              {nodes.map((n) => {
                const neighbors = adjList[n.id] || [];
                const isNodeActive = activeNode === n.id;

                return (
                  <div
                    key={`adj-list-${n.id}`}
                    className={`flex items-center gap-2 p-2 rounded-lg border transition ${
                      isNodeActive
                        ? 'bg-primary/10 border-primary'
                        : 'bg-surface border-border/70'
                    }`}
                  >
                    {/* Node Header Box */}
                    <div className="flex items-center justify-center w-10 h-7 rounded bg-background border border-border shrink-0 font-mono text-xs font-bold text-primary">
                      {n.label}
                    </div>

                    <span className="text-text-muted font-mono text-xs">&rarr;</span>

                    {/* Neighbor Linked Badges */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {neighbors.length === 0 ? (
                        <span className="text-[11px] font-mono text-text-muted italic">
                          [no outgoing edges]
                        </span>
                      ) : (
                        neighbors.map((nbr, idx) => {
                          const isEdgeActive =
                            activeEdge &&
                            ((activeEdge.source === n.id && activeEdge.target === nbr.target) ||
                              (!directed &&
                                activeEdge.source === nbr.target &&
                                activeEdge.target === n.id));

                          return (
                            <div
                              key={`${n.id}-${nbr.target}-${idx}`}
                              className={`flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-xs transition ${
                                isEdgeActive
                                  ? 'bg-accent-sorted text-white border-accent-sorted font-bold shadow-xs'
                                  : 'bg-background border-border text-text-primary'
                              }`}
                            >
                              <span className="font-bold">{nbr.target}</span>
                              <span className="text-[10px] text-primary font-semibold">
                                (w:{nbr.weight})
                              </span>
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
        )}
      </div>
    </div>
  );
};

export default GraphAdjacencyVisualizer;
