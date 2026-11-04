/**
 * Depth-First Search (DFS) Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for DFS traversal:
 * - Call stack tracking (push on entry, pop on return)
 * - Explicit backtracking step snapshots
 * - Tree edges vs back/cross edges
 * - Traversal order sequence
 */

import { Step, Metrics } from '../../types';
import { GraphData, cloneGraphData, getNeighbors } from './bfs';

export interface DFSState {
  graph: GraphData;
  startNode: string;
  currentNode: string | null;
  visitedNodes: string[];
  callStack: string[];
  activeEdge: { source: string; target: string } | null;
  treeEdges: Array<{ source: string; target: string }>;
  backtrackingNode: string | null;
  traversalPath: string[];
  message: string;
}

export function cloneDFSState(state: DFSState): DFSState {
  return {
    graph: cloneGraphData(state.graph),
    startNode: state.startNode,
    currentNode: state.currentNode,
    visitedNodes: [...state.visitedNodes],
    callStack: [...state.callStack],
    activeEdge: state.activeEdge ? { ...state.activeEdge } : null,
    treeEdges: state.treeEdges.map(e => ({ ...e })),
    backtrackingNode: state.backtrackingNode,
    traversalPath: [...state.traversalPath],
    message: state.message,
  };
}

export function generateDFSSteps(
  graph: GraphData,
  startNodeId: string
): Step<DFSState>[] {
  const steps: Step<DFSState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  let currentState: DFSState = {
    graph: cloneGraphData(graph),
    startNode: startNodeId,
    currentNode: null,
    visitedNodes: [],
    callStack: [],
    activeEdge: null,
    treeEdges: [],
    backtrackingNode: null,
    traversalPath: [],
    message: `Initializing DFS from start node "${startNodeId}".`,
  };

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneDFSState(currentState),
    pointers: { start: startNodeId },
    codeLine: 1,
    explanation: `Beginning Depth-First Search (DFS) starting from node "${startNodeId}".`,
    metrics: { ...metrics },
  });

  const nodeExists = graph.nodes.some(n => n.id === startNodeId);
  if (!nodeExists) {
    currentState.message = `Start node "${startNodeId}" does not exist in graph.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneDFSState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: `Start node "${startNodeId}" was not found in graph. DFS aborted.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  const visited = new Set<string>();

  function dfsRecursive(u: string, parentNode: string | null) {
    // 1. Visit u and push to call stack
    visited.add(u);
    currentState.visitedNodes.push(u);
    currentState.traversalPath.push(u);
    currentState.callStack.push(u);
    currentState.currentNode = u;
    currentState.backtrackingNode = null;
    currentState.message = `Entered node "${u}". Pushed to Call Stack: [${currentState.callStack.join(' -> ')}].`;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneDFSState(currentState),
      pointers: { current: u, parent: parentNode ?? 'root' },
      codeLine: 3,
      explanation: `Visited node "${u}". Call stack depth: ${currentState.callStack.length}.`,
      metrics: { ...metrics },
    });

    const neighbors = getNeighbors(currentState.graph, u);

    for (const { neighborId } of neighbors) {
      if (neighborId === parentNode && !currentState.graph.directed) {
        // Skip immediate parent in undirected graph
        continue;
      }

      metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
      currentState.activeEdge = { source: u, target: neighborId };

      if (!visited.has(neighborId)) {
        currentState.treeEdges.push({ source: u, target: neighborId });
        currentState.message = `Traversing tree edge (${u} -> ${neighborId}). Deepening search...`;
        metrics = { ...metrics, operations: metrics.operations + 1 };

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'move',
          state: cloneDFSState(currentState),
          pointers: { current: u, target: neighborId },
          codeLine: 4,
          explanation: `Neighbor "${neighborId}" unvisited. Recursing into DFS("${neighborId}").`,
          metrics: { ...metrics },
        });

        dfsRecursive(neighborId, u);

        // Returning from recursive call -> Backtracking!
        currentState.currentNode = u;
        currentState.backtrackingNode = neighborId;
        currentState.activeEdge = { source: neighborId, target: u };
        currentState.message = `Backtracked from "${neighborId}" to "${u}". Resuming search from "${u}".`;
        metrics = { ...metrics, operations: metrics.operations + 1 };

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'move',
          state: cloneDFSState(currentState),
          pointers: { current: u, backtrackedFrom: neighborId },
          codeLine: 5,
          explanation: `Backtracked from child node "${neighborId}" to parent "${u}". Call stack: [${currentState.callStack.join(' -> ')}].`,
          metrics: { ...metrics },
        });
      } else {
        // Back edge or cross edge to already visited node
        currentState.message = `Edge (${u} -> ${neighborId}) leads to already visited node. Skipping...`;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'compare',
          state: cloneDFSState(currentState),
          pointers: { current: u, target: neighborId },
          codeLine: 6,
          explanation: `Node "${neighborId}" is already visited. Edge (${u} -> ${neighborId}) is a back/cross edge.`,
          metrics: { ...metrics },
        });
      }
    }

    // Done with node u: pop from call stack
    currentState.callStack.pop();
    currentState.activeEdge = null;
    currentState.backtrackingNode = u;
    currentState.message = `Finished exploring all outgoing paths for "${u}". Popped "${u}" from call stack.`;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneDFSState(currentState),
      pointers: { popped: u },
      codeLine: 7,
      explanation: `Exited DFS("${u}"). Call stack depth now ${currentState.callStack.length}.`,
      metrics: { ...metrics },
    });
  }

  dfsRecursive(startNodeId, null);

  currentState.currentNode = null;
  currentState.backtrackingNode = null;
  currentState.activeEdge = null;
  currentState.message = `DFS completed! Traversal order: [${currentState.traversalPath.join(' -> ')}].`;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneDFSState(currentState),
    pointers: {},
    codeLine: 8,
    explanation: `Depth-First Search finished. Visited ${currentState.visitedNodes.length} nodes.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
