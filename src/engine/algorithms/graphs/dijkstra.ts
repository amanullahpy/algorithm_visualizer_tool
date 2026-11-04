/**
 * Dijkstra's Shortest Path Algorithm Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for:
 * - Table of shortest distances from source (dist[u])
 * - Predecessor tracking (prev[u])
 * - Priority Queue / Min-Heap inspection
 * - Edge relaxation animations (type: 'relax')
 * - Final shortest path reconstruction and highlighting
 */

import { Step, Metrics } from '../../types';
import { GraphData, cloneGraphData, getNeighbors } from './bfs';

export interface DijkstraQueueItem {
  nodeId: string;
  distance: number;
}

export interface DijkstraState {
  graph: GraphData;
  sourceNode: string;
  targetNode: string | null;
  currentNode: string | null;
  visitedNodes: string[];
  unvisitedNodes: string[];
  distances: Record<string, number>;
  previous: Record<string, string | null>;
  activeEdge: { source: string; target: string; weight: number } | null;
  minQueue: DijkstraQueueItem[];
  relaxedEdges: Array<{ source: string; target: string }>;
  shortestPath: string[];
  message: string;
}

export function cloneDijkstraState(state: DijkstraState): DijkstraState {
  return {
    graph: cloneGraphData(state.graph),
    sourceNode: state.sourceNode,
    targetNode: state.targetNode,
    currentNode: state.currentNode,
    visitedNodes: [...state.visitedNodes],
    unvisitedNodes: [...state.unvisitedNodes],
    distances: { ...state.distances },
    previous: { ...state.previous },
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    minQueue: state.minQueue.map(q => ({ ...q })),
    relaxedEdges: state.relaxedEdges.map(e => ({ ...e })),
    shortestPath: [...state.shortestPath],
    message: state.message,
  };
}

export function generateDijkstraSteps(
  graph: GraphData,
  sourceNodeId: string,
  targetNodeId: string | null = null
): Step<DijkstraState>[] {
  const steps: Step<DijkstraState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0, relaxations: 0 };

  const allNodeIds = graph.nodes.map(n => n.id);
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};

  for (const id of allNodeIds) {
    distances[id] = Infinity;
    previous[id] = null;
  }
  distances[sourceNodeId] = 0;

  let currentState: DijkstraState = {
    graph: cloneGraphData(graph),
    sourceNode: sourceNodeId,
    targetNode: targetNodeId,
    currentNode: null,
    visitedNodes: [],
    unvisitedNodes: [...allNodeIds],
    distances,
    previous,
    activeEdge: null,
    minQueue: [{ nodeId: sourceNodeId, distance: 0 }],
    relaxedEdges: [],
    shortestPath: [],
    message: `Initializing Dijkstra from source "${sourceNodeId}".`,
  };

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneDijkstraState(currentState),
    pointers: { source: sourceNodeId },
    codeLine: 1,
    explanation: `Beginning Dijkstra's algorithm from source "${sourceNodeId}". Initial distance to source = 0, all others = ∞.`,
    metrics: { ...metrics },
  });

  const sourceExists = graph.nodes.some(n => n.id === sourceNodeId);
  if (!sourceExists) {
    currentState.message = `Source node "${sourceNodeId}" does not exist in graph.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneDijkstraState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: `Source node "${sourceNodeId}" was not found in graph. Aborting.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  const settled = new Set<string>();

  while (currentState.minQueue.length > 0) {
    // Sort minQueue by distance
    currentState.minQueue.sort((a, b) => a.distance - b.distance);
    const { nodeId: u, distance: d } = currentState.minQueue.shift()!;

    if (settled.has(u)) {
      continue;
    }

    if (d === Infinity) {
      // All remaining unvisited nodes are unreachable
      break;
    }

    settled.add(u);
    currentState.visitedNodes.push(u);
    currentState.unvisitedNodes = currentState.unvisitedNodes.filter(id => id !== u);
    currentState.currentNode = u;
    currentState.activeEdge = null;
    currentState.message = `Extracted node "${u}" with minimum tentative distance ${d}. Settle node "${u}".`;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneDijkstraState(currentState),
      pointers: { current: u, distance: d },
      codeLine: 3,
      explanation: `Selected settled node "${u}" (shortest distance = ${d}). Examining outgoing edges...`,
      metrics: { ...metrics },
    });

    // If destination target reached, we can stop early
    if (targetNodeId && u === targetNodeId) {
      currentState.message = `Target node "${targetNodeId}" reached with optimal distance ${d}!`;
      break;
    }

    const neighbors = getNeighbors(currentState.graph, u);

    for (const { neighborId: v, weight } of neighbors) {
      if (settled.has(v)) {
        continue;
      }

      metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
      currentState.activeEdge = { source: u, target: v, weight };

      const altDistance = currentState.distances[u] + weight;
      const currentDist = currentState.distances[v];

      if (altDistance < currentDist) {
        // Edge Relaxation!
        currentState.distances[v] = altDistance;
        currentState.previous[v] = u;
        currentState.minQueue.push({ nodeId: v, distance: altDistance });
        currentState.relaxedEdges.push({ source: u, target: v });
        currentState.message = `RELAX EDGE (${u} -> ${v}, w=${weight}): Improved dist["${v}"] from ${currentDist === Infinity ? '∞' : currentDist} to ${altDistance}.`;
        metrics = {
          ...metrics,
          operations: metrics.operations + 1,
          relaxations: (metrics.relaxations ?? 0) + 1,
        };

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'relax',
          state: cloneDijkstraState(currentState),
          pointers: { current: u, neighbor: v, oldDist: currentDist === Infinity ? '∞' : currentDist, newDist: altDistance },
          codeLine: 4,
          explanation: `Relaxed edge (${u} -> ${v}, weight ${weight}): Distance updated to ${altDistance}. Predecessor of "${v}" is now "${u}".`,
          metrics: { ...metrics },
        });
      } else {
        currentState.message = `Edge (${u} -> ${v}, w=${weight}): Path distance (${altDistance}) >= current distance (${currentDist}). No relaxation.`;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'compare',
          state: cloneDijkstraState(currentState),
          pointers: { current: u, neighbor: v, existingDist: currentDist, altDist: altDistance },
          codeLine: 5,
          explanation: `Checked edge (${u} -> ${v}): Proposed dist ${altDistance} is not shorter than existing dist ${currentDist}. Edge skipped.`,
          metrics: { ...metrics },
        });
      }
    }
  }

  // Reconstruct shortest path
  currentState.currentNode = null;
  currentState.activeEdge = null;

  if (targetNodeId) {
    if (currentState.distances[targetNodeId] !== Infinity) {
      const path: string[] = [];
      let curr: string | null = targetNodeId;
      while (curr) {
        path.unshift(curr);
        curr = currentState.previous[curr];
      }
      currentState.shortestPath = path;
      currentState.message = `Shortest path to "${targetNodeId}" found: [${path.join(' -> ')}] with total cost ${currentState.distances[targetNodeId]}.`;
    } else {
      currentState.shortestPath = [];
      currentState.message = `Target node "${targetNodeId}" is unreachable from source "${sourceNodeId}".`;
    }
  } else {
    // If no target given, construct shortest paths tree from source
    currentState.shortestPath = [sourceNodeId];
    currentState.message = `Dijkstra complete. All shortest distances computed from "${sourceNodeId}".`;
  }

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneDijkstraState(currentState),
    pointers: {},
    codeLine: 6,
    explanation: targetNodeId
      ? (currentState.shortestPath.length > 0
          ? `Optimal shortest path found: ${currentState.shortestPath.join(' -> ')} (Cost: ${currentState.distances[targetNodeId]}).`
          : `Target "${targetNodeId}" is disconnected/unreachable from "${sourceNodeId}".`)
      : `Shortest distances from "${sourceNodeId}": ${Object.entries(currentState.distances).map(([n, d]) => `${n}:${d === Infinity ? '∞' : d}`).join(', ')}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
