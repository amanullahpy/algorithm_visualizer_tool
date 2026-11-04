"use client";

import React, { useState, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Network,
  Share2,
  Move,
  CheckCircle,
  Table,
} from 'lucide-react';
import {
  GraphData,
  GraphNode,
  GraphEdge,
  generateBFSSteps,
  BFSState,
} from '@/engine/algorithms/graphs/bfs';
import { generateDFSSteps, DFSState } from '@/engine/algorithms/graphs/dfs';
import {
  generateDijkstraSteps,
  DijkstraState,
} from '@/engine/algorithms/graphs/dijkstra';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export const SAMPLE_GRAPH: GraphData = {
  directed: true,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 120, y: 100 },
    { id: 'B', label: 'B', x: 300, y: 70 },
    { id: 'C', label: 'C', x: 220, y: 240 },
    { id: 'D', label: 'D', x: 420, y: 190 },
    { id: 'E', label: 'E', x: 550, y: 100 },
    { id: 'F', label: 'F', x: 560, y: 280 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 4 },
    { id: 'e2', source: 'A', target: 'C', weight: 2 },
    { id: 'e3', source: 'B', target: 'C', weight: 1 },
    { id: 'e4', source: 'B', target: 'D', weight: 5 },
    { id: 'e5', source: 'C', target: 'D', weight: 8 },
    { id: 'e6', source: 'C', target: 'E', weight: 10 },
    { id: 'e7', source: 'D', target: 'E', weight: 2 },
    { id: 'e8', source: 'D', target: 'F', weight: 6 },
    { id: 'e9', source: 'E', target: 'F', weight: 3 },
  ],
};

export const DISCONNECTED_GRAPH: GraphData = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 140, y: 120 },
    { id: 'B', label: 'B', x: 280, y: 120 },
    { id: 'C', label: 'C', x: 210, y: 260 },
    { id: 'D', label: 'D', x: 450, y: 120 },
    { id: 'E', label: 'E', x: 580, y: 120 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 3 },
    { id: 'e2', source: 'B', target: 'C', weight: 4 },
    { id: 'e3', source: 'A', target: 'C', weight: 2 },
    { id: 'e4', source: 'D', target: 'E', weight: 5 },
  ],
};

export interface GraphVisualizerProps {
  initialGraph?: GraphData;
  initialAlgorithm?: 'bfs' | 'dfs' | 'dijkstra';
}

export const GraphVisualizer: React.FC<GraphVisualizerProps> = ({
  initialGraph = SAMPLE_GRAPH,
  initialAlgorithm = 'dijkstra',
}) => {
  const [graph, setGraph] = useState<GraphData>(initialGraph);
  const [algorithm, setAlgorithm] = useState<'bfs' | 'dfs' | 'dijkstra'>(initialAlgorithm);
  const [startNode, setStartNode] = useState<string>('A');
  const [targetNode, setTargetNode] = useState<string>('F');
  const [edgeWeight, setEdgeWeight] = useState<string>('3');

  // Interactive interaction modes: 'select' | 'addNode' | 'addEdge'
  const [interactionMode, setInteractionMode] = useState<'select' | 'addNode' | 'addEdge'>('select');
  const [edgeSource, setEdgeSource] = useState<string | null>(null);

  // Dragging state
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Steps & Playback
  const [steps, setSteps] = useState<Step<any>[]>(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 650,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const bfsState = algorithm === 'bfs' ? (activeStep?.state as BFSState) : null;
  const dfsState = algorithm === 'dfs' ? (activeStep?.state as DFSState) : null;
  const dijkstraState = algorithm === 'dijkstra' ? (activeStep?.state as DijkstraState) : null;

  // Run selected algorithm
  const handleRunAlgorithm = () => {
    if (algorithm === 'bfs') {
      const generated = generateBFSSteps(graph, startNode);
      setSteps(generated);
    } else if (algorithm === 'dfs') {
      const generated = generateDFSSteps(graph, startNode);
      setSteps(generated);
    } else if (algorithm === 'dijkstra') {
      const generated = generateDijkstraSteps(graph, startNode, targetNode);
      setSteps(generated);
    }
  };

  // Node Dragging Handlers
  const handleMouseDownNode = (e: React.MouseEvent, nodeId: string) => {
    if (interactionMode === 'addEdge') {
      e.stopPropagation();
      if (!edgeSource) {
        setEdgeSource(nodeId);
      } else if (edgeSource !== nodeId) {
        // Create edge
        const parsedWeight = parseInt(edgeWeight, 10) || 1;
        const newEdge: GraphEdge = {
          id: `e-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          source: edgeSource,
          target: nodeId,
          weight: parsedWeight,
        };
        setGraph(prev => ({
          ...prev,
          edges: [...prev.edges, newEdge],
        }));
        setEdgeSource(null);
      }
      return;
    }

    if (interactionMode === 'select') {
      e.stopPropagation();
      setDraggingNodeId(nodeId);
    }
  };

  const handleMouseMoveSvg = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!draggingNodeId || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = 700 / rect.width;
      const scaleY = 450 / rect.height;
      const newX = Math.round((e.clientX - rect.left) * scaleX);
      const newY = Math.round((e.clientY - rect.top) * scaleY);

      setGraph(prev => ({
        ...prev,
        nodes: prev.nodes.map(n =>
          n.id === draggingNodeId ? { ...n, x: Math.max(30, Math.min(670, newX)), y: Math.max(30, Math.min(420, newY)) } : n
        ),
      }));
    },
    [draggingNodeId]
  );

  const handleMouseUpSvg = () => {
    setDraggingNodeId(null);
  };

  // Canvas Click: Add Node
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (interactionMode !== 'addNode' || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 700 / rect.width;
    const scaleY = 450 / rect.height;
    const x = Math.round((e.clientX - rect.left) * scaleX);
    const y = Math.round((e.clientY - rect.top) * scaleY);

    const nextChar = String.fromCharCode(65 + graph.nodes.length);
    const newNode: GraphNode = {
      id: nextChar,
      label: nextChar,
      x,
      y,
    };

    setGraph(prev => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
  };

  const handleReset = () => {
    playback.reset();
    setGraph(initialGraph);
    setSteps(generateDijkstraSteps(initialGraph, startNode, targetNode));
  };

  const handleLoadPreset = (preset: 'sample' | 'disconnected') => {
    const chosen = preset === 'sample' ? SAMPLE_GRAPH : DISCONNECTED_GRAPH;
    setGraph(chosen);
    setStartNode('A');
    setTargetNode(chosen.nodes[chosen.nodes.length - 1].id);
    if (algorithm === 'dijkstra') {
      setSteps(generateDijkstraSteps(chosen, 'A', chosen.nodes[chosen.nodes.length - 1].id));
    } else if (algorithm === 'bfs') {
      setSteps(generateBFSSteps(chosen, 'A'));
    } else {
      setSteps(generateDFSSteps(chosen, 'A'));
    }
  };

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Interactive Graph Visualizer</h2>
            <p className="text-xs text-text-secondary">
              Directed/undirected weighted graphs with interactive node placement, dragging & live path finding
            </p>
          </div>
        </div>

        {/* Algorithm Tabs */}
        <div className="flex items-center bg-surface border border-border rounded-lg p-1 text-xs">
          <button
            type="button"
            onClick={() => setAlgorithm('bfs')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              algorithm === 'bfs'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            BFS
          </button>
          <button
            type="button"
            onClick={() => setAlgorithm('dfs')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              algorithm === 'dfs'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            DFS
          </button>
          <button
            type="button"
            onClick={() => setAlgorithm('dijkstra')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              algorithm === 'dijkstra'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Dijkstra
          </button>
        </div>
      </div>

      {/* Configuration & Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 my-4 p-3 bg-surface rounded-lg border border-border text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Start Node Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-text-secondary font-medium">Start:</span>
            <select
              value={startNode}
              onChange={e => setStartNode(e.target.value)}
              className="px-2.5 py-1.5 rounded bg-background border border-border font-medium text-text-primary"
            >
              {graph.nodes.map(n => (
                <option key={n.id} value={n.id}>
                  Node {n.label}
                </option>
              ))}
            </select>
          </div>

          {/* Target Node Selector for Dijkstra */}
          {algorithm === 'dijkstra' && (
            <div className="flex items-center gap-1.5">
              <span className="text-text-secondary font-medium">Target:</span>
              <select
                value={targetNode}
                onChange={e => setTargetNode(e.target.value)}
                className="px-2.5 py-1.5 rounded bg-background border border-border font-medium text-text-primary"
              >
                {graph.nodes.map(n => (
                  <option key={n.id} value={n.id}>
                    Node {n.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunAlgorithm}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition shadow-sm"
          >
            <Play className="w-3.5 h-3.5" />
            Compute {algorithm.toUpperCase()}
          </button>
        </div>

        {/* Interactive Mode & Graph Properties Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode Toggles */}
          <button
            type="button"
            onClick={() => {
              setInteractionMode('select');
              setEdgeSource(null);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded border transition ${
              interactionMode === 'select'
                ? 'bg-primary/20 border-primary text-primary font-bold'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
            Drag Node
          </button>
          <button
            type="button"
            onClick={() => {
              setInteractionMode('addNode');
              setEdgeSource(null);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded border transition ${
              interactionMode === 'addNode'
                ? 'bg-primary/20 border-primary text-primary font-bold'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Node
          </button>
          <button
            type="button"
            onClick={() => {
              setInteractionMode('addEdge');
              setEdgeSource(null);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded border transition ${
              interactionMode === 'addEdge'
                ? 'bg-primary/20 border-primary text-primary font-bold'
                : 'bg-background border-border text-text-secondary hover:text-text-primary'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            {edgeSource ? `Target for ${edgeSource}` : 'Add Edge'}
          </button>

          {interactionMode === 'addEdge' && (
            <input
              type="number"
              value={edgeWeight}
              onChange={e => setEdgeWeight(e.target.value)}
              placeholder="Weight"
              className="w-16 px-2 py-1.5 rounded bg-background border border-border text-text-primary font-mono text-xs"
            />
          )}

          {/* Presets */}
          <div className="h-4 w-px bg-border mx-1" />
          <button
            type="button"
            onClick={() => handleLoadPreset('sample')}
            className="px-2.5 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover text-text-secondary font-medium transition"
          >
            Preset: Sample
          </button>
          <button
            type="button"
            onClick={() => handleLoadPreset('disconnected')}
            className="px-2.5 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover text-text-secondary font-medium transition"
          >
            Preset: Disconnected
          </button>
        </div>
      </div>

      {/* Visualizer Main Grid: Canvas + Real-time State Card */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 my-2 min-h-[380px]">
        {/* SVG Interactive Canvas */}
        <div className="lg:col-span-3 flex items-center justify-center p-2 bg-surface/30 rounded-lg border border-border/70 overflow-hidden relative">
          <svg
            ref={svgRef}
            viewBox="0 0 700 450"
            className="w-full h-full max-h-[460px] cursor-crosshair select-none"
            onClick={handleSvgClick}
            onMouseMove={handleMouseMoveSvg}
            onMouseUp={handleMouseUpSvg}
          >
            {/* Defs for Arrow Markers */}
            <defs>
              <marker
                id="arrowhead-normal"
                viewBox="0 0 10 10"
                refX="22"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--border)" />
              </marker>
              <marker
                id="arrowhead-active"
                viewBox="0 0 10 10"
                refX="22"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--primary)" />
              </marker>
              <marker
                id="arrowhead-shortest"
                viewBox="0 0 10 10"
                refX="22"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent-sorted)" />
              </marker>
            </defs>

            {/* Render Edges */}
            {graph.edges.map(edge => {
              const srcNode = graph.nodes.find(n => n.id === edge.source);
              const tgtNode = graph.nodes.find(n => n.id === edge.target);
              if (!srcNode || !tgtNode) return null;

              // Check if edge is active or in shortest path
              const isActiveEdge =
                (activeStep?.state as any)?.activeEdge &&
                ((activeStep?.state as any).activeEdge.source === edge.source &&
                  (activeStep?.state as any).activeEdge.target === edge.target);

              // Check if in Dijkstra shortest path
              let isInShortestPath = false;
              if (dijkstraState && dijkstraState.shortestPath.length > 1) {
                for (let i = 0; i < dijkstraState.shortestPath.length - 1; i++) {
                  if (
                    (dijkstraState.shortestPath[i] === edge.source &&
                      dijkstraState.shortestPath[i + 1] === edge.target) ||
                    (!graph.directed &&
                      dijkstraState.shortestPath[i] === edge.target &&
                      dijkstraState.shortestPath[i + 1] === edge.source)
                  ) {
                    isInShortestPath = true;
                    break;
                  }
                }
              }

              let strokeColor = 'var(--border)';
              let strokeWidth = 2;
              let markerEnd = graph.directed ? 'url(#arrowhead-normal)' : undefined;

              if (isInShortestPath) {
                strokeColor = 'var(--accent-sorted)';
                strokeWidth = 4;
                markerEnd = graph.directed ? 'url(#arrowhead-shortest)' : undefined;
              } else if (isActiveEdge) {
                strokeColor = 'var(--primary)';
                strokeWidth = 3.5;
                markerEnd = graph.directed ? 'url(#arrowhead-active)' : undefined;
              }

              const midX = (srcNode.x + tgtNode.x) / 2;
              const midY = (srcNode.y + tgtNode.y) / 2;

              return (
                <g key={edge.id}>
                  <line
                    x1={srcNode.x}
                    y1={srcNode.y}
                    x2={tgtNode.x}
                    y2={tgtNode.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    markerEnd={markerEnd}
                    className="transition-colors duration-200"
                  />
                  {/* Weight Pill */}
                  {graph.weighted && edge.weight !== undefined && (
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x="-10"
                        y="-8"
                        width="20"
                        height="16"
                        rx="4"
                        fill="var(--background)"
                        stroke="var(--border)"
                        strokeWidth="1"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="bold"
                        fill="var(--text-secondary)"
                      >
                        {edge.weight}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Render Nodes */}
            {graph.nodes.map(node => {
              const isSource = node.id === startNode;
              const isTarget = node.id === targetNode;

              const activeNodeId = (activeStep?.state as any)?.currentNode;
              const isActive = activeNodeId === node.id;

              const visitedNodes: string[] = (activeStep?.state as any)?.visitedNodes ?? [];
              const isVisited = visitedNodes.includes(node.id);

              let fillColor = 'var(--surface)';
              let strokeColor = 'var(--border)';
              let textColor = 'var(--text-primary)';

              if (isActive) {
                fillColor = 'var(--primary)';
                strokeColor = 'var(--primary)';
                textColor = 'var(--primary-foreground)';
              } else if (isVisited) {
                fillColor = 'var(--surface-hover)';
                strokeColor = 'var(--accent-sorted)';
                textColor = 'var(--text-primary)';
              }

              return (
                <g
                  key={node.id}
                  onMouseDown={e => handleMouseDownNode(e, node.id)}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={20}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isActive || isSource || isTarget ? 3 : 2}
                    className="shadow-md transition-colors duration-200"
                  />
                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="bold"
                    fill={textColor}
                    pointerEvents="none"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Real-time State Card (Dijkstra Distance Table / BFS Queue / DFS Call Stack) */}
        <div className="flex flex-col gap-3 p-3 bg-surface rounded-lg border border-border text-xs overflow-y-auto max-h-[460px]">
          <div className="flex items-center gap-1.5 font-bold text-text-primary pb-2 border-b border-border">
            <Table className="w-4 h-4 text-primary" />
            <span>
              {algorithm === 'dijkstra'
                ? 'Distance Table'
                : algorithm === 'bfs'
                ? 'BFS Queue & Levels'
                : 'DFS Call Stack'}
            </span>
          </div>

          {algorithm === 'dijkstra' && dijkstraState?.minQueue && (
            <div className="flex flex-col gap-2">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-border text-text-secondary">
                    <th className="py-1">Node</th>
                    <th className="py-1">Dist</th>
                    <th className="py-1">Prev</th>
                    <th className="py-1">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {graph.nodes.map(n => {
                    const dist = dijkstraState.distances ? dijkstraState.distances[n.id] : Infinity;
                    const prev = dijkstraState.previous ? dijkstraState.previous[n.id] : null;
                    const isSettled = dijkstraState.visitedNodes?.includes(n.id) ?? false;
                    const isCur = dijkstraState.currentNode === n.id;

                    return (
                      <tr
                        key={n.id}
                        className={`border-b border-border/40 ${
                          isCur ? 'bg-primary/20 font-bold' : isSettled ? 'text-accent-sorted' : ''
                        }`}
                      >
                        <td className="py-1">{n.label}</td>
                        <td className="py-1">{dist === Infinity ? '∞' : dist}</td>
                        <td className="py-1">{prev ?? '-'}</td>
                        <td className="py-1">{isSettled ? 'Settled' : 'Unvisited'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Priority Queue Inspection */}
              <div className="mt-2 pt-2 border-t border-border">
                <span className="font-semibold text-text-secondary">Min-Queue:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(dijkstraState.minQueue?.length ?? 0) === 0 ? (
                    <span className="text-text-secondary italic">Empty</span>
                  ) : (
                    dijkstraState.minQueue.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.5 rounded bg-background border border-border font-mono text-[10px]"
                      >
                        ({item.nodeId}, {item.distance === Infinity ? '∞' : item.distance})
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Shortest Path Found */}
              {(dijkstraState.shortestPath?.length ?? 0) > 0 && (
                <div className="mt-2 p-2 rounded bg-accent-sorted/15 border border-accent-sorted text-accent-sorted text-[11px] font-semibold">
                  Path: {dijkstraState.shortestPath.join(' ➔ ')} (Cost:{' '}
                  {dijkstraState.distances ? dijkstraState.distances[targetNode] : 0})
                </div>
              )}
            </div>
          )}

          {algorithm === 'bfs' && bfsState?.queue && (
            <div className="flex flex-col gap-2">
              <div>
                <span className="font-semibold text-text-secondary">Active Queue:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(bfsState.queue?.length ?? 0) === 0 ? (
                    <span className="text-text-secondary italic">Queue is empty</span>
                  ) : (
                    bfsState.queue.map((nodeId, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded bg-primary text-primary-foreground font-bold font-mono text-xs"
                      >
                        {nodeId}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-border">
                <span className="font-semibold text-text-secondary">Levels:</span>
                <div className="grid grid-cols-2 gap-1 mt-1 font-mono text-[11px]">
                  {Object.entries(bfsState.levels || {}).map(([n, lvl]) => (
                    <span key={n} className="px-1.5 py-0.5 rounded bg-background border border-border">
                      {n}: Level {lvl}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-border">
                <span className="font-semibold text-text-secondary">Traversal Order:</span>
                <p className="mt-1 font-mono text-primary font-bold text-xs">
                  {(bfsState.traversalPath || []).join(' ➔ ')}
                </p>
              </div>
            </div>
          )}

          {algorithm === 'dfs' && dfsState?.callStack && (
            <div className="flex flex-col gap-2">
              <div>
                <span className="font-semibold text-text-secondary">Call Stack (Depth: {dfsState.callStack?.length ?? 0}):</span>
                <div className="flex flex-col gap-1 mt-1">
                  {(dfsState.callStack?.length ?? 0) === 0 ? (
                    <span className="text-text-secondary italic">Stack is empty</span>
                  ) : (
                    dfsState.callStack.map((nodeId, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded bg-primary/20 border border-primary text-primary font-mono text-xs font-bold"
                      >
                        DFS(&quot;{nodeId}&quot;)
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-border">
                <span className="font-semibold text-text-secondary">Traversal Order:</span>
                <p className="mt-1 font-mono text-primary font-bold text-xs">
                  {(dfsState.traversalPath || []).join(' ➔ ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Narrative Explanation Banner */}
      <div className="my-2 p-3 bg-surface rounded-lg border border-border">
        <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-1">
          <span>Step {playback.currentStepIndex + 1} of {playback.totalSteps || 1}</span>
          <span>Action: {activeStep?.type ?? 'idle'}</span>
        </div>
        <p className="text-xs sm:text-sm text-text-primary font-medium">
          {activeStep?.explanation ?? 'Ready. Click compute to inspect algorithm.'}
        </p>
      </div>

      {/* Playback Controls Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playback.stepBackward}
            disabled={playback.currentStepIndex <= 0}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Previous Step"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {playback.isPlaying ? (
            <button
              type="button"
              onClick={playback.pause}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={playback.play}
              disabled={playback.totalSteps <= 1}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition disabled:opacity-40"
            >
              <Play className="w-4 h-4" />
              Play
            </button>
          )}

          <button
            type="button"
            onClick={playback.stepForward}
            disabled={playback.currentStepIndex >= playback.totalSteps - 1}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Next Step"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover transition"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-text-secondary font-medium">Speed: {playback.speed}x</span>
          <input
            type="range"
            min="0.25"
            max="3"
            step="0.25"
            value={playback.speed}
            onChange={e => playback.setSpeed(parseFloat(e.target.value))}
            className="w-24 sm:w-32 accent-primary cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

export default GraphVisualizer;
