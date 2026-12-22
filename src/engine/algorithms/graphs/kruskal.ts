/**
 * Kruskal's Minimum Spanning Tree (MST) Pure Step Generator
 *
 * Provides deterministic, immutable step snapshots for:
 * - Global edge sort by ascending weight
 * - Union-Find (Disjoint Set) cycle detection with path compression
 * - Accepted vs rejected edge animation
 * - Running MST total weight tracking
 *
 * Treats every edge as undirected for spanning-tree purposes, matching the
 * textbook definition of Kruskal's algorithm.
 */

import { Step, Metrics } from '../../types';
import { GraphData, GraphEdge, cloneGraphData } from './bfs';

export interface KruskalState {
  graph: GraphData;
  sortedEdges: GraphEdge[];
  currentEdgeIndex: number;
  activeEdge: GraphEdge | null;
  mstEdges: GraphEdge[];
  rejectedEdges: GraphEdge[];
  totalWeight: number;
  componentsRemaining: number;
  message: string;
}

export function cloneKruskalState(state: KruskalState): KruskalState {
  return {
    graph: cloneGraphData(state.graph),
    sortedEdges: state.sortedEdges.map(e => ({ ...e })),
    currentEdgeIndex: state.currentEdgeIndex,
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    mstEdges: state.mstEdges.map(e => ({ ...e })),
    rejectedEdges: state.rejectedEdges.map(e => ({ ...e })),
    totalWeight: state.totalWeight,
    componentsRemaining: state.componentsRemaining,
    message: state.message,
  };
}

function find(parent: Record<string, string>, id: string): string {
  if (parent[id] !== id) {
    parent[id] = find(parent, parent[id]);
  }
  return parent[id];
}

function union(parent: Record<string, string>, rank: Record<string, number>, a: string, b: string): void {
  const rootA = find(parent, a);
  const rootB = find(parent, b);
  if (rootA === rootB) return;
  if (rank[rootA] < rank[rootB]) {
    parent[rootA] = rootB;
  } else if (rank[rootA] > rank[rootB]) {
    parent[rootB] = rootA;
  } else {
    parent[rootB] = rootA;
    rank[rootA] += 1;
  }
}

export function generateKruskalSteps(graph: GraphData): Step<KruskalState>[] {
  const steps: Step<KruskalState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const sortedEdges = [...graph.edges].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));

  let currentState: KruskalState = {
    graph: cloneGraphData(graph),
    sortedEdges: sortedEdges.map(e => ({ ...e })),
    currentEdgeIndex: -1,
    activeEdge: null,
    mstEdges: [],
    rejectedEdges: [],
    totalWeight: 0,
    componentsRemaining: graph.nodes.length,
    message: `Sorted all ${sortedEdges.length} edges by ascending weight.`,
  };

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneKruskalState(currentState),
    pointers: {},
    codeLine: 1,
    explanation: `[1/3 What] Sorted ${sortedEdges.length} edges by ascending weight: [${sortedEdges.map(e => `${e.source}-${e.target}:${e.weight ?? 1}`).join(', ')}].\n[2/3 Why] A greedy choice of the globally cheapest remaining edge, taken at every step, builds a minimum-weight spanning tree.\n[3/3 Next] Walk the sorted edge list, accepting each edge that connects two different components.`,
    metrics: { ...metrics },
  });

  if (graph.nodes.length === 0) {
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  const parent: Record<string, string> = {};
  const rank: Record<string, number> = {};
  for (const node of graph.nodes) {
    parent[node.id] = node.id;
    rank[node.id] = 0;
  }

  let componentsRemaining = graph.nodes.length;
  const mstEdges: GraphEdge[] = [];
  const rejectedEdges: GraphEdge[] = [];
  let totalWeight = 0;

  for (let i = 0; i < sortedEdges.length && componentsRemaining > 1; i++) {
    const edge = sortedEdges[i];
    currentState.currentEdgeIndex = i;
    currentState.activeEdge = edge;
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };

    const rootSource = find(parent, edge.source);
    const rootTarget = find(parent, edge.target);
    const createsCycle = rootSource === rootTarget;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneKruskalState(currentState),
      pointers: { source: edge.source, target: edge.target, weight: edge.weight ?? 1 },
      codeLine: 2,
      explanation: `[1/3 What] Inspecting edge (${edge.source} - ${edge.target}, weight ${edge.weight ?? 1}).\n[2/3 Why] find("${edge.source}") = ${rootSource}, find("${edge.target}") = ${rootTarget}; ${createsCycle ? 'identical roots mean the two endpoints are already connected.' : 'different roots mean the endpoints belong to separate components.'}\n[3/3 Next] ${createsCycle ? 'Reject this edge to avoid forming a cycle.' : 'Accept this edge and union the two components.'}`,
      metrics: { ...metrics },
    });

    if (createsCycle) {
      rejectedEdges.push(edge);
      currentState.rejectedEdges = [...rejectedEdges];
      currentState.message = `Rejected edge (${edge.source} - ${edge.target}): both endpoints already connected — would form a cycle.`;

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneKruskalState(currentState),
        pointers: { source: edge.source, target: edge.target },
        codeLine: 3,
        explanation: `[1/3 What] Rejected edge (${edge.source} - ${edge.target}).\n[2/3 Why] Adding it would close a cycle, which a tree can never contain.\n[3/3 Next] Advance to the next cheapest edge in sorted order.`,
        metrics: { ...metrics },
      });
      continue;
    }

    union(parent, rank, rootSource, rootTarget);
    mstEdges.push(edge);
    totalWeight += edge.weight ?? 1;
    componentsRemaining -= 1;
    currentState.mstEdges = [...mstEdges];
    currentState.totalWeight = totalWeight;
    currentState.componentsRemaining = componentsRemaining;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    currentState.message = `Accepted edge (${edge.source} - ${edge.target}, weight ${edge.weight ?? 1}). Running MST weight = ${totalWeight}.`;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'insert',
      state: cloneKruskalState(currentState),
      pointers: { source: edge.source, target: edge.target },
      codeLine: 4,
      explanation: `[1/3 What] Accepted edge (${edge.source} - ${edge.target}) into the MST and merged their components.\n[2/3 Why] This is the cheapest edge connecting two previously separate components — always safe for a minimum spanning tree.\n[3/3 Next] ${componentsRemaining > 1 ? `${componentsRemaining} components remain; continue scanning edges.` : 'All vertices are now connected — the spanning tree is complete.'}`,
      metrics: { ...metrics },
    });
  }

  currentState.activeEdge = null;
  currentState.currentEdgeIndex = sortedEdges.length;

  const isSpanning = componentsRemaining === 1;
  currentState.message = isSpanning
    ? `Kruskal's MST complete! Total weight = ${totalWeight} across ${mstEdges.length} edges.`
    : `Graph is disconnected: built a minimum spanning forest of ${graph.nodes.length - componentsRemaining + 1} components (weight ${totalWeight}).`;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneKruskalState(currentState),
    pointers: {},
    codeLine: 5,
    explanation: isSpanning
      ? `[1/3 What] Minimum Spanning Tree complete: ${mstEdges.length} edges, total weight ${totalWeight}.\n[2/3 Why] Exactly V-1 edges were accepted, connecting all vertices with the lowest possible total weight.\n[3/3 Next] Use this MST for network design, clustering, or approximate TSP tours.`
      : `[1/3 What] Stopped with ${componentsRemaining} disconnected components remaining.\n[2/3 Why] The graph itself is disconnected, so no single spanning tree covers every vertex.\n[3/3 Next] Add a connecting edge between components to make a full spanning tree possible.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
