/**
 * Bellman-Ford Shortest Path Pure Step Generator
 *
 * Provides deterministic, immutable step snapshots for:
 * - Distance table relaxed across up to |V|-1 full passes over every edge
 * - Early termination once a pass makes no improvement
 * - Negative-weight edge support (unlike Dijkstra)
 * - A final |V|-th pass that detects a reachable negative-weight cycle
 */

import { Step, Metrics } from '../../types';
import { GraphData, cloneGraphData, getNeighbors } from './bfs';

export interface BellmanFordState {
  graph: GraphData;
  sourceNode: string;
  targetNode: string | null;
  currentNode: string | null;
  activeEdge: { source: string; target: string; weight: number } | null;
  distances: Record<string, number>;
  previous: Record<string, string | null>;
  iteration: number;
  maxIterations: number;
  relaxedEdges: Array<{ source: string; target: string }>;
  hasNegativeCycle: boolean;
  negativeCycleNodes: string[];
  shortestPath: string[];
  message: string;
}

export function cloneBellmanFordState(state: BellmanFordState): BellmanFordState {
  return {
    graph: cloneGraphData(state.graph),
    sourceNode: state.sourceNode,
    targetNode: state.targetNode,
    currentNode: state.currentNode,
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    distances: { ...state.distances },
    previous: { ...state.previous },
    iteration: state.iteration,
    maxIterations: state.maxIterations,
    relaxedEdges: state.relaxedEdges.map(e => ({ ...e })),
    hasNegativeCycle: state.hasNegativeCycle,
    negativeCycleNodes: [...state.negativeCycleNodes],
    shortestPath: [...state.shortestPath],
    message: state.message,
  };
}

export function generateBellmanFordSteps(
  graph: GraphData,
  sourceNodeId: string,
  targetNodeId: string | null = null
): Step<BellmanFordState>[] {
  const steps: Step<BellmanFordState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0, relaxations: 0 };

  const allNodeIds = graph.nodes.map(n => n.id).sort((a, b) => a.localeCompare(b));
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  for (const id of allNodeIds) {
    distances[id] = Infinity;
    previous[id] = null;
  }

  const maxIterations = Math.max(0, graph.nodes.length - 1);

  let currentState: BellmanFordState = {
    graph: cloneGraphData(graph),
    sourceNode: sourceNodeId,
    targetNode: targetNodeId,
    currentNode: null,
    activeEdge: null,
    distances,
    previous,
    iteration: 0,
    maxIterations,
    relaxedEdges: [],
    hasNegativeCycle: false,
    negativeCycleNodes: [],
    shortestPath: [],
    message: `Initializing Bellman-Ford from source "${sourceNodeId}".`,
  };

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBellmanFordState(currentState),
    pointers: { source: sourceNodeId },
    codeLine: 1,
    explanation: `[1/3 What] Initialized dist["${sourceNodeId}"] = 0 and every other vertex to ∞.\n[2/3 Why] Unlike Dijkstra, Bellman-Ford tolerates negative edge weights by relaxing every edge repeatedly instead of greedily settling nodes.\n[3/3 Next] Run up to ${maxIterations} full passes over every edge, relaxing wherever a shorter path is found.`,
    metrics: { ...metrics },
  });

  const sourceExists = graph.nodes.some(n => n.id === sourceNodeId);
  if (!sourceExists) {
    currentState.message = `Source node "${sourceNodeId}" does not exist in graph.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneBellmanFordState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: `Source node "${sourceNodeId}" was not found in graph. Aborting.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  currentState.distances[sourceNodeId] = 0;
  currentState.message = `dist["${sourceNodeId}"] = 0 (source). All other distances start at ∞.`;

  let pass = 1;
  let anyRelaxedThisPass = true;

  while (pass <= maxIterations && anyRelaxedThisPass) {
    anyRelaxedThisPass = false;
    currentState.iteration = pass;
    currentState.activeEdge = null;
    currentState.currentNode = null;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneBellmanFordState(currentState),
      pointers: { pass },
      codeLine: 3,
      explanation: `[1/3 What] Beginning relaxation pass ${pass} of up to ${maxIterations}.\n[2/3 Why] Each pass may propagate a shorter distance one more edge further from the source.\n[3/3 Next] Examine every edge in the graph once, relaxing where possible.`,
      metrics: { ...metrics },
    });

    for (const u of allNodeIds) {
      if (currentState.distances[u] === Infinity) continue;
      currentState.currentNode = u;

      const neighbors = getNeighbors(currentState.graph, u);
      for (const { neighborId: v, weight } of neighbors) {
        metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
        currentState.activeEdge = { source: u, target: v, weight };

        const altDistance = currentState.distances[u] + weight;
        const currentDist = currentState.distances[v];

        if (altDistance < currentDist) {
          currentState.distances[v] = altDistance;
          currentState.previous[v] = u;
          currentState.relaxedEdges = [...currentState.relaxedEdges, { source: u, target: v }];
          anyRelaxedThisPass = true;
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
            state: cloneBellmanFordState(currentState),
            pointers: { current: u, neighbor: v, oldDist: currentDist === Infinity ? '∞' : currentDist, newDist: altDistance, pass },
            codeLine: 4,
            explanation: `[1/3 What] Relaxed edge (${u} -> ${v}, weight ${weight}): dist["${v}"] updated to ${altDistance}.\n[2/3 Why] Reaching "${v}" via "${u}" (dist ${currentState.distances[u]} + weight ${weight}) is cheaper than the previous ${currentDist === Infinity ? '∞' : currentDist}.\n[3/3 Next] Predecessor of "${v}" is now "${u}"; continue scanning remaining edges this pass.`,
            metrics: { ...metrics },
          });
        } else {
          currentState.message = `Edge (${u} -> ${v}, w=${weight}): Path distance (${altDistance}) >= current distance (${currentDist === Infinity ? '∞' : currentDist}). No relaxation.`;
          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'compare',
            state: cloneBellmanFordState(currentState),
            pointers: { current: u, neighbor: v, existingDist: currentDist, altDist: altDistance },
            codeLine: 5,
            explanation: `[1/3 What] Checked edge (${u} -> ${v}).\n[2/3 Why] Proposed distance ${altDistance} is not shorter than the existing ${currentDist === Infinity ? '∞' : currentDist}.\n[3/3 Next] No update needed; continue scanning remaining edges this pass.`,
            metrics: { ...metrics },
          });
        }
      }
    }

    if (!anyRelaxedThisPass) {
      currentState.message = `Pass ${pass} made no improvements — distances have converged early.`;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBellmanFordState(currentState),
        pointers: { pass },
        codeLine: 6,
        explanation: `[1/3 What] Pass ${pass} relaxed no edge.\n[2/3 Why] Once a full pass changes nothing, every reachable shortest distance is already final.\n[3/3 Next] Stop early instead of running the remaining ${maxIterations - pass} pass(es).`,
        metrics: { ...metrics },
      });
    }

    pass += 1;
  }

  // Extra pass: detect a reachable negative-weight cycle.
  currentState.currentNode = null;
  currentState.activeEdge = null;
  const negativeCycleNodes = new Set<string>();

  for (const u of allNodeIds) {
    if (currentState.distances[u] === Infinity) continue;
    const neighbors = getNeighbors(currentState.graph, u);
    for (const { neighborId: v, weight } of neighbors) {
      metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
      if (currentState.distances[u] + weight < currentState.distances[v]) {
        negativeCycleNodes.add(v);
      }
    }
  }

  const hasNegativeCycle = negativeCycleNodes.size > 0;
  currentState.hasNegativeCycle = hasNegativeCycle;
  currentState.negativeCycleNodes = Array.from(negativeCycleNodes).sort((a, b) => a.localeCompare(b));

  if (hasNegativeCycle) {
    currentState.message = `Negative-weight cycle detected! Vertices still improving after ${maxIterations} passes: [${currentState.negativeCycleNodes.join(', ')}].`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneBellmanFordState(currentState),
      pointers: {},
      codeLine: 7,
      explanation: `[1/3 What] A ${maxIterations + 1}-th pass still found improvements at: [${currentState.negativeCycleNodes.join(', ')}].\n[2/3 Why] Distances can only keep shrinking forever if a reachable cycle has negative total weight.\n[3/3 Next] No well-defined shortest path exists while this negative cycle is reachable from the source.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Reconstruct shortest path, same convention as Dijkstra.
  if (targetNodeId) {
    if (currentState.distances[targetNodeId] !== Infinity) {
      const path: string[] = [];
      let curr: string | null = targetNodeId;
      const guard = new Set<string>();
      while (curr && !guard.has(curr)) {
        guard.add(curr);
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
    currentState.shortestPath = [sourceNodeId];
    currentState.message = `Bellman-Ford complete. All shortest distances computed from "${sourceNodeId}".`;
  }

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneBellmanFordState(currentState),
    pointers: {},
    codeLine: 8,
    explanation: targetNodeId
      ? (currentState.shortestPath.length > 0
          ? `[1/3 What] Optimal shortest path found: ${currentState.shortestPath.join(' -> ')} (Cost: ${currentState.distances[targetNodeId]}).\n[2/3 Why] No negative cycle is reachable, so after at most ${maxIterations} passes every distance is provably optimal.\n[3/3 Next] Use this path, or re-run with a different source/target.`
          : `[1/3 What] Target "${targetNodeId}" is disconnected/unreachable from "${sourceNodeId}".\n[2/3 Why] No sequence of edges connects the source to the target.\n[3/3 Next] Add a connecting edge, or pick a reachable target.`)
      : `[1/3 What] Shortest distances from "${sourceNodeId}": ${allNodeIds.map(n => `${n}:${currentState.distances[n] === Infinity ? '∞' : currentState.distances[n]}`).join(', ')}.\n[2/3 Why] No negative cycle is reachable, so these distances are final.\n[3/3 Next] Pick a target node to reconstruct a specific shortest path.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
