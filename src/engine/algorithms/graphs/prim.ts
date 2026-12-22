/**
 * Prim's Minimum Spanning Tree (MST) Pure Step Generator
 *
 * Provides deterministic, immutable step snapshots for:
 * - Growing a single tree outward from a chosen start vertex
 * - A frontier (crossing-cut) edge set, always picking the cheapest edge leaving the tree
 * - Accepted vs rejected (stale, both-endpoints-already-in-tree) edge animation
 * - Running MST total weight tracking
 *
 * Treats every edge as undirected for spanning-tree purposes, matching the
 * textbook definition of Prim's algorithm (same convention as kruskal.ts).
 */

import { Step, Metrics } from '../../types';
import { GraphData, GraphEdge, cloneGraphData } from './bfs';

export interface PrimState {
  graph: GraphData;
  startNode: string;
  visitedNodes: string[];
  currentNode: string | null;
  activeEdge: GraphEdge | null;
  mstEdges: GraphEdge[];
  frontierEdges: GraphEdge[];
  rejectedEdges: GraphEdge[];
  totalWeight: number;
  message: string;
}

export function clonePrimState(state: PrimState): PrimState {
  return {
    graph: cloneGraphData(state.graph),
    startNode: state.startNode,
    visitedNodes: [...state.visitedNodes],
    currentNode: state.currentNode,
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    mstEdges: state.mstEdges.map(e => ({ ...e })),
    frontierEdges: state.frontierEdges.map(e => ({ ...e })),
    rejectedEdges: state.rejectedEdges.map(e => ({ ...e })),
    totalWeight: state.totalWeight,
    message: state.message,
  };
}

function incidentEdges(graph: GraphData, nodeId: string): GraphEdge[] {
  return graph.edges.filter(e => e.source === nodeId || e.target === nodeId);
}

export function generatePrimSteps(graph: GraphData, startNodeId: string): Step<PrimState>[] {
  const steps: Step<PrimState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  let currentState: PrimState = {
    graph: cloneGraphData(graph),
    startNode: startNodeId,
    visitedNodes: [],
    currentNode: null,
    activeEdge: null,
    mstEdges: [],
    frontierEdges: [],
    rejectedEdges: [],
    totalWeight: 0,
    message: `Starting Prim's algorithm from "${startNodeId}".`,
  };

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: clonePrimState(currentState),
    pointers: { start: startNodeId },
    codeLine: 1,
    explanation: `[1/3 What] Starting Prim's MST from vertex "${startNodeId}".\n[2/3 Why] Prim grows a single tree outward, always one edge at a time.\n[3/3 Next] Add "${startNodeId}" to the tree and load its incident edges into the frontier.`,
    metrics: { ...metrics },
  });

  const startExists = graph.nodes.some(n => n.id === startNodeId);
  if (!startExists) {
    currentState.message = `Start node "${startNodeId}" does not exist in graph.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: clonePrimState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: `Start node "${startNodeId}" was not found in graph. Aborting.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  const visited = new Set<string>([startNodeId]);
  currentState.visitedNodes = [startNodeId];
  currentState.currentNode = startNodeId;

  let frontier: GraphEdge[] = incidentEdges(currentState.graph, startNodeId);
  currentState.frontierEdges = [...frontier];
  currentState.message = `Added "${startNodeId}" to the tree. Loaded ${frontier.length} incident edge(s) into the frontier.`;
  metrics = { ...metrics, operations: metrics.operations + 1 };

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: clonePrimState(currentState),
    pointers: { current: startNodeId },
    codeLine: 3,
    explanation: `[1/3 What] Vertex "${startNodeId}" joins the tree; its ${frontier.length} incident edge(s) enter the frontier.\n[2/3 Why] The frontier holds every edge crossing the cut between tree and non-tree vertices.\n[3/3 Next] Repeatedly pick the cheapest frontier edge; accept it if it reaches a new vertex.`,
    metrics: { ...metrics },
  });

  const mstEdges: GraphEdge[] = [];
  const rejectedEdges: GraphEdge[] = [];
  let totalWeight = 0;

  while (frontier.length > 0 && visited.size < graph.nodes.length) {
    frontier = [...frontier].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));
    const edge = frontier.shift()!;
    currentState.frontierEdges = [...frontier];
    currentState.activeEdge = edge;
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };

    const sourceInTree = visited.has(edge.source);
    const targetInTree = visited.has(edge.target);
    const bothInTree = sourceInTree && targetInTree;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: clonePrimState(currentState),
      pointers: { source: edge.source, target: edge.target, weight: edge.weight ?? 1 },
      codeLine: 4,
      explanation: `[1/3 What] Inspecting cheapest frontier edge (${edge.source} - ${edge.target}, weight ${edge.weight ?? 1}).\n[2/3 Why] ${bothInTree ? 'Both endpoints are already inside the tree.' : 'One endpoint is outside the tree.'}\n[3/3 Next] ${bothInTree ? 'Discard this stale edge — accepting it would form a cycle.' : 'Accept this edge and absorb the new vertex into the tree.'}`,
      metrics: { ...metrics },
    });

    if (bothInTree) {
      rejectedEdges.push(edge);
      currentState.rejectedEdges = [...rejectedEdges];
      currentState.message = `Discarded stale edge (${edge.source} - ${edge.target}): both endpoints already in the tree.`;

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: clonePrimState(currentState),
        pointers: { source: edge.source, target: edge.target },
        codeLine: 5,
        explanation: `[1/3 What] Rejected edge (${edge.source} - ${edge.target}).\n[2/3 Why] Adding it would close a cycle, which a tree can never contain.\n[3/3 Next] Pop the next cheapest frontier edge.`,
        metrics: { ...metrics },
      });
      continue;
    }

    const newNode = sourceInTree ? edge.target : edge.source;
    visited.add(newNode);
    currentState.visitedNodes = Array.from(visited);
    currentState.currentNode = newNode;
    mstEdges.push(edge);
    totalWeight += edge.weight ?? 1;
    currentState.mstEdges = [...mstEdges];
    currentState.totalWeight = totalWeight;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    // Lazy Prim: push every not-yet-queued incident edge of the newly added
    // vertex onto the frontier. An edge can touch two already-visited
    // vertices (both incident-edge scans having previously queued it) — skip
    // those so the same edge is never rejected twice as a duplicate.
    const queuedIds = new Set(frontier.map(e => e.id));
    const newIncident = incidentEdges(currentState.graph, newNode).filter(
      e => e.id !== edge.id && !queuedIds.has(e.id)
    );
    frontier = [...frontier, ...newIncident];
    currentState.frontierEdges = [...frontier];

    currentState.message = `Accepted edge (${edge.source} - ${edge.target}, weight ${edge.weight ?? 1}). Vertex "${newNode}" joins the tree. Running MST weight = ${totalWeight}.`;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'insert',
      state: clonePrimState(currentState),
      pointers: { source: edge.source, target: edge.target, newNode },
      codeLine: 6,
      explanation: `[1/3 What] Accepted edge (${edge.source} - ${edge.target}); vertex "${newNode}" joins the tree.\n[2/3 Why] This is the cheapest edge crossing the current cut — always safe for a minimum spanning tree.\n[3/3 Next] ${visited.size < graph.nodes.length ? `${graph.nodes.length - visited.size} vertex(es) remain outside the tree; continue scanning the frontier.` : 'Every vertex is now in the tree — the spanning tree is complete.'}`,
      metrics: { ...metrics },
    });
  }

  currentState.activeEdge = null;
  currentState.currentNode = null;

  const isSpanning = visited.size === graph.nodes.length;
  currentState.message = isSpanning
    ? `Prim's MST complete! Total weight = ${totalWeight} across ${mstEdges.length} edges.`
    : `Graph is disconnected: grew a tree covering ${visited.size} of ${graph.nodes.length} vertices (weight ${totalWeight}). Unreachable: [${graph.nodes.map(n => n.id).filter(id => !visited.has(id)).join(', ')}].`;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: isSpanning ? 'complete' : 'not_found',
    state: clonePrimState(currentState),
    pointers: {},
    codeLine: 7,
    explanation: isSpanning
      ? `[1/3 What] Minimum Spanning Tree complete: ${mstEdges.length} edges, total weight ${totalWeight}.\n[2/3 Why] Every vertex was absorbed one edge at a time, always choosing the cheapest crossing edge.\n[3/3 Next] Use this MST for network design, clustering, or approximate TSP tours.`
      : `[1/3 What] Frontier emptied with ${graph.nodes.length - visited.size} vertex(es) still unreached.\n[2/3 Why] The graph itself is disconnected, so a single tree from "${startNodeId}" cannot cover every vertex.\n[3/3 Next] Add a connecting edge between components, or restart Prim from one of the unreached vertices.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
