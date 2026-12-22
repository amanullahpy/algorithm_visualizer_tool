/**
 * Topological Sort (Kahn's Algorithm) Pure Step Generator
 *
 * Provides deterministic, immutable step snapshots for:
 * - In-degree computation for every vertex
 * - Zero-in-degree queue seeding and draining
 * - Edge removal / in-degree decrement animation
 * - Cycle detection (a true topological order only exists on a DAG)
 */

import { Step, Metrics } from '../../types';
import { GraphData, cloneGraphData, getNeighbors } from './bfs';

export interface TopoSortState {
  graph: GraphData;
  inDegree: Record<string, number>;
  queue: string[];
  order: string[];
  currentNode: string | null;
  activeEdge: { source: string; target: string } | null;
  resolvedEdges: Array<{ source: string; target: string }>;
  hasCycle: boolean;
  message: string;
}

export function cloneTopoSortState(state: TopoSortState): TopoSortState {
  return {
    graph: cloneGraphData(state.graph),
    inDegree: { ...state.inDegree },
    queue: [...state.queue],
    order: [...state.order],
    currentNode: state.currentNode,
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    resolvedEdges: state.resolvedEdges.map(e => ({ ...e })),
    hasCycle: state.hasCycle,
    message: state.message,
  };
}

export function generateTopologicalSortSteps(graph: GraphData): Step<TopoSortState>[] {
  const steps: Step<TopoSortState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const inDegree: Record<string, number> = {};
  for (const node of graph.nodes) inDegree[node.id] = 0;
  for (const edge of graph.edges) {
    if (graph.directed) {
      inDegree[edge.target] = (inDegree[edge.target] ?? 0) + 1;
    }
  }

  let currentState: TopoSortState = {
    graph: cloneGraphData(graph),
    inDegree,
    queue: [],
    order: [],
    currentNode: null,
    activeEdge: null,
    resolvedEdges: [],
    hasCycle: false,
    message: 'Computing in-degree for every vertex.',
  };

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneTopoSortState(currentState),
    pointers: {},
    codeLine: 1,
    explanation: `[1/3 What] Computed in-degree for all ${graph.nodes.length} vertices.\n[2/3 Why] A vertex with in-degree 0 has no unresolved prerequisites and can be ordered immediately.\n[3/3 Next] Seed the processing queue with every zero in-degree vertex.`,
    metrics: { ...metrics },
  });

  if (!graph.directed) {
    currentState.message = 'Topological sort requires a directed acyclic graph (DAG). This graph is undirected.';
    currentState.hasCycle = true;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneTopoSortState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: `[1/3 What] Aborted: the current graph is undirected.\n[2/3 Why] Topological ordering is only defined for directed graphs (edges encode a "must come before" relationship).\n[3/3 Next] Switch the graph to directed mode and try again.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  const queue: string[] = graph.nodes
    .map(n => n.id)
    .filter(id => inDegree[id] === 0)
    .sort((a, b) => a.localeCompare(b));
  currentState.queue = [...queue];
  currentState.message = `Seeded queue with zero in-degree vertices: [${queue.join(', ') || 'none'}].`;
  metrics = { ...metrics, operations: metrics.operations + 1 };

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneTopoSortState(currentState),
    pointers: {},
    codeLine: 3,
    explanation: `[1/3 What] Initial queue seeded: [${queue.join(', ') || 'none'}].\n[2/3 Why] These vertices depend on nothing else and are safe to order first.\n[3/3 Next] Repeatedly dequeue a vertex, append it to the order, and decrement its neighbors' in-degree.`,
    metrics: { ...metrics },
  });

  const workingInDegree = { ...inDegree };
  const order: string[] = [];

  while (queue.length > 0) {
    const u = queue.shift()!;
    currentState.queue = [...queue];
    currentState.currentNode = u;
    order.push(u);
    currentState.order = [...order];
    currentState.activeEdge = null;
    currentState.message = `Dequeued "${u}" (in-degree 0). Appended to topological order.`;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneTopoSortState(currentState),
      pointers: { current: u },
      codeLine: 4,
      explanation: `[1/3 What] Visited "${u}" and placed it at position ${order.length} of the order.\n[2/3 Why] All of "${u}"'s prerequisites have already been ordered (in-degree reached 0).\n[3/3 Next] Remove "${u}"'s outgoing edges, decrementing in-degree for each neighbor.`,
      metrics: { ...metrics },
    });

    const neighbors = getNeighbors(currentState.graph, u);
    for (const { neighborId } of neighbors) {
      metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
      currentState.activeEdge = { source: u, target: neighborId };
      currentState.resolvedEdges.push({ source: u, target: neighborId });
      workingInDegree[neighborId] -= 1;
      currentState.inDegree = { ...workingInDegree };

      const becameZero = workingInDegree[neighborId] === 0;
      if (becameZero) {
        queue.push(neighborId);
        currentState.queue = [...queue];
      }

      currentState.message = becameZero
        ? `Removed edge (${u} -> ${neighborId}). In-degree("${neighborId}") reached 0; enqueued.`
        : `Removed edge (${u} -> ${neighborId}). In-degree("${neighborId}") now ${workingInDegree[neighborId]}.`;
      metrics = { ...metrics, operations: metrics.operations + 1 };

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: becameZero ? 'insert' : 'compare',
        state: cloneTopoSortState(currentState),
        pointers: { current: u, neighbor: neighborId, inDegree: workingInDegree[neighborId] },
        codeLine: becameZero ? 5 : 6,
        explanation: becameZero
          ? `[1/3 What] Decremented in-degree of "${neighborId}" to 0.\n[2/3 Why] All of "${neighborId}"'s prerequisites are now ordered.\n[3/3 Next] Enqueue "${neighborId}" for processing.`
          : `[1/3 What] Decremented in-degree of "${neighborId}" to ${workingInDegree[neighborId]}.\n[2/3 Why] "${neighborId}" still has unresolved prerequisite edges.\n[3/3 Next] Continue processing the remaining queue.`,
        metrics: { ...metrics },
      });
    }
  }

  currentState.currentNode = null;
  currentState.activeEdge = null;
  const hasCycle = order.length !== graph.nodes.length;
  currentState.hasCycle = hasCycle;

  currentState.message = hasCycle
    ? `Cycle detected! Only ${order.length} of ${graph.nodes.length} vertices could be ordered — the remaining vertices form a cycle.`
    : `Topological order complete: [${order.join(' -> ')}].`;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: hasCycle ? 'not_found' : 'complete',
    state: cloneTopoSortState(currentState),
    pointers: {},
    codeLine: 7,
    explanation: hasCycle
      ? `[1/3 What] Processing stopped with vertices remaining: [${graph.nodes.map(n => n.id).filter(id => !order.includes(id)).join(', ')}].\n[2/3 Why] Those vertices never reached in-degree 0, which only happens inside a cycle.\n[3/3 Next] Break the cycle (remove or redirect an edge) to make the graph a valid DAG.`
      : `[1/3 What] Final topological order: ${order.join(' -> ')}.\n[2/3 Why] Every directed edge (u -> v) places u strictly before v in this order.\n[3/3 Next] Order can drive task scheduling, build systems, or course prerequisite planning.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
