/**
 * Breadth-First Search (BFS) Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for BFS traversal:
 * - Level tracking (distance from start node)
 * - Queue display and inspection
 * - Visited set tracking
 * - Tree edges vs cross edges highlighting
 * - Fixes duplicate queue bug by tracking discovered nodes upon enqueue
 */

import { Step, Metrics } from '../../types';

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight?: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  directed: boolean;
  weighted: boolean;
}

export interface BFSState {
  graph: GraphData;
  startNode: string;
  currentNode: string | null;
  visitedNodes: string[];
  queue: string[];
  levels: Record<string, number>;
  activeEdge: { source: string; target: string } | null;
  treeEdges: Array<{ source: string; target: string }>;
  traversalPath: string[];
  message: string;
}

export function cloneGraphData(graph: GraphData): GraphData {
  return {
    nodes: graph.nodes.map(n => ({ ...n })),
    edges: graph.edges.map(e => ({ ...e })),
    directed: graph.directed,
    weighted: graph.weighted,
  };
}

export function cloneBFSState(state: BFSState): BFSState {
  return {
    graph: cloneGraphData(state.graph),
    startNode: state.startNode,
    currentNode: state.currentNode,
    visitedNodes: [...state.visitedNodes],
    queue: [...state.queue],
    levels: { ...state.levels },
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    treeEdges: state.treeEdges.map(e => ({ ...e })),
    traversalPath: [...state.traversalPath],
    message: state.message,
  };
}

/** Get adjacent neighbors for a node respecting graph direction */
export function getNeighbors(graph: GraphData, nodeId: string): Array<{ neighborId: string; edgeId: string; weight: number }> {
  const result: Array<{ neighborId: string; edgeId: string; weight: number }> = [];

  for (const edge of graph.edges) {
    const weight = edge.weight ?? 1;
    if (edge.source === nodeId) {
      result.push({ neighborId: edge.target, edgeId: edge.id, weight });
    } else if (!graph.directed && edge.target === nodeId) {
      result.push({ neighborId: edge.source, edgeId: edge.id, weight });
    }
  }

  // Sort neighbors by label/id for deterministic reproducible traversal
  return result.sort((a, b) => a.neighborId.localeCompare(b.neighborId));
}

export function generateBFSSteps(
  graph: GraphData,
  startNodeId: string
): Step<BFSState>[] {
  const steps: Step<BFSState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  let currentState: BFSState = {
    graph: cloneGraphData(graph),
    startNode: startNodeId,
    currentNode: null,
    visitedNodes: [],
    queue: [],
    levels: {},
    activeEdge: null,
    treeEdges: [],
    traversalPath: [],
    message: `Initializing BFS from start node ${startNodeId}.`,
  };

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBFSState(currentState),
    pointers: { start: startNodeId },
    codeLine: 1,
    explanation: `Beginning Breadth-First Search (BFS) starting from node "${startNodeId}".`,
    metrics: { ...metrics },
  });

  const nodeExists = graph.nodes.some(n => n.id === startNodeId);
  if (!nodeExists) {
    currentState.message = `Start node "${startNodeId}" does not exist in graph.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneBFSState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: `Start node "${startNodeId}" was not found in the graph. BFS aborted.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Discovered set ensures no duplicate enqueueing (fixing duplicate queue bug)
  const discovered = new Set<string>();
  const queue: string[] = [startNodeId];
  discovered.add(startNodeId);
  currentState.levels[startNodeId] = 0;
  currentState.queue = [...queue];
  currentState.message = `Enqueued start node "${startNodeId}" at Level 0.`;
  metrics = { ...metrics, operations: metrics.operations + 1 };

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneBFSState(currentState),
    pointers: { current: startNodeId, level: 0 },
    codeLine: 3,
    explanation: `Marked "${startNodeId}" as discovered at Level 0 and pushed to queue. Queue: [${queue.join(', ')}].`,
    metrics: { ...metrics },
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    currentState.queue = [...queue];
    currentState.currentNode = u;
    currentState.visitedNodes.push(u);
    currentState.traversalPath.push(u);
    currentState.activeEdge = null;
    currentState.message = `Dequeued node "${u}" (Level ${currentState.levels[u]}).`;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneBFSState(currentState),
      pointers: { current: u, level: currentState.levels[u] },
      codeLine: 4,
      explanation: `Dequeued and visiting node "${u}". Current queue: [${queue.join(', ')}].`,
      metrics: { ...metrics },
    });

    const neighbors = getNeighbors(currentState.graph, u);

    for (const { neighborId } of neighbors) {
      metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
      currentState.activeEdge = { source: u, target: neighborId };

      if (!discovered.has(neighborId)) {
        discovered.add(neighborId);
        queue.push(neighborId);
        currentState.queue = [...queue];
        currentState.levels[neighborId] = currentState.levels[u] + 1;
        currentState.treeEdges.push({ source: u, target: neighborId });
        currentState.message = `Discovered neighbor "${neighborId}" via edge (${u} -> ${neighborId}) at Level ${currentState.levels[neighborId]}.`;
        metrics = { ...metrics, operations: metrics.operations + 1 };

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'insert',
          state: cloneBFSState(currentState),
          pointers: { current: u, neighbor: neighborId, level: currentState.levels[neighborId] },
          codeLine: 5,
          explanation: `Discovered unvisited neighbor "${neighborId}". Set level = ${currentState.levels[neighborId]} and enqueued. Queue: [${queue.join(', ')}].`,
          metrics: { ...metrics },
        });
      } else {
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'compare',
          state: cloneBFSState(currentState),
          pointers: { current: u, neighbor: neighborId },
          codeLine: 6,
          explanation: `Neighbor "${neighborId}" has already been discovered/visited. Skipping edge (${u} -> ${neighborId}).`,
          metrics: { ...metrics },
        });
      }
    }
  }

  currentState.currentNode = null;
  currentState.activeEdge = null;
  currentState.message = `BFS complete! Traversal order: [${currentState.traversalPath.join(' -> ')}].`;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneBFSState(currentState),
    pointers: {},
    codeLine: 7,
    explanation: `BFS traversal finished. Visited ${currentState.visitedNodes.length} nodes across levels: ${JSON.stringify(currentState.levels)}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
