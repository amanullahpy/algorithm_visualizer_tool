import { describe, it, expect } from 'vitest';
import { GraphData } from '../engine/algorithms/graphs/bfs';
import { generateTopologicalSortSteps } from '../engine/algorithms/graphs/topologicalSort';
import { generateKruskalSteps } from '../engine/algorithms/graphs/kruskal';
import { generatePrimSteps } from '../engine/algorithms/graphs/prim';
import { generateBellmanFordSteps } from '../engine/algorithms/graphs/bellmanFord';

const DAG: GraphData = {
  directed: true,
  weighted: false,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
    { id: 'D', label: 'D', x: 3, y: 0 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B' },
    { id: 'e2', source: 'A', target: 'C' },
    { id: 'e3', source: 'B', target: 'D' },
    { id: 'e4', source: 'C', target: 'D' },
  ],
};

const CYCLIC_GRAPH: GraphData = {
  directed: true,
  weighted: false,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B' },
    { id: 'e2', source: 'B', target: 'C' },
    { id: 'e3', source: 'C', target: 'A' },
  ],
};

const UNDIRECTED_GRAPH: GraphData = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
  ],
  edges: [{ id: 'e1', source: 'A', target: 'B', weight: 1 }],
};

const WEIGHTED_GRAPH: GraphData = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
    { id: 'D', label: 'D', x: 3, y: 0 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 1 },
    { id: 'e2', source: 'A', target: 'C', weight: 4 },
    { id: 'e3', source: 'B', target: 'C', weight: 2 },
    { id: 'e4', source: 'B', target: 'D', weight: 6 },
    { id: 'e5', source: 'C', target: 'D', weight: 3 },
  ],
};

// Designed so a cycle-forming edge (B-C) is cheaper than the edge that finally
// completes the spanning tree (C-D), forcing a genuine rejection mid-run.
const CYCLE_FORCING_GRAPH: GraphData = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
    { id: 'D', label: 'D', x: 3, y: 0 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 1 },
    { id: 'e2', source: 'A', target: 'C', weight: 2 },
    { id: 'e3', source: 'B', target: 'C', weight: 3 },
    { id: 'e4', source: 'C', target: 'D', weight: 4 },
  ],
};

const DISCONNECTED_WEIGHTED: GraphData = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
  ],
  edges: [{ id: 'e1', source: 'A', target: 'B', weight: 2 }],
};

// A -> B directly (weight 5) is more expensive than routing through C with a
// negative edge (A -> C: 2, C -> B: -4 => total -2), so a correct shortest
// path requires tolerating the negative weight, which Dijkstra cannot do.
const NEGATIVE_EDGE_GRAPH: GraphData = {
  directed: true,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 5 },
    { id: 'e2', source: 'A', target: 'C', weight: 2 },
    { id: 'e3', source: 'C', target: 'B', weight: -4 },
  ],
};

// A -> B -> C -> A forms a directed cycle whose total weight is 1 - 1 - 1 = -1,
// a negative-weight cycle reachable from the source.
const NEGATIVE_CYCLE_GRAPH: GraphData = {
  directed: true,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 1 },
    { id: 'e2', source: 'B', target: 'C', weight: -1 },
    { id: 'e3', source: 'C', target: 'A', weight: -1 },
  ],
};

describe('Topological Sort (Kahn\'s Algorithm) Step Generator', () => {
  it('produces a valid topological order on a DAG', () => {
    const steps = generateTopologicalSortSteps(DAG);
    const final = steps[steps.length - 1].state;
    expect(final.hasCycle).toBe(false);
    expect(final.order).toHaveLength(4);

    const pos = (id: string) => final.order.indexOf(id);
    expect(pos('A')).toBeLessThan(pos('B'));
    expect(pos('A')).toBeLessThan(pos('C'));
    expect(pos('B')).toBeLessThan(pos('D'));
    expect(pos('C')).toBeLessThan(pos('D'));
  });

  it('detects a cycle and reports it instead of a full order', () => {
    const steps = generateTopologicalSortSteps(CYCLIC_GRAPH);
    const final = steps[steps.length - 1].state;
    expect(final.hasCycle).toBe(true);
    expect(final.order.length).toBeLessThan(CYCLIC_GRAPH.nodes.length);
  });

  it('rejects undirected graphs with a clear message', () => {
    const steps = generateTopologicalSortSteps(UNDIRECTED_GRAPH);
    const final = steps[steps.length - 1].state;
    expect(final.hasCycle).toBe(true);
    expect(final.order).toHaveLength(0);
    expect(final.message.toLowerCase()).toContain('directed');
  });

  it('every step carries a monotonically increasing stepIndex and shared totalSteps', () => {
    const steps = generateTopologicalSortSteps(DAG);
    steps.forEach((s, i) => {
      expect(s.stepIndex).toBe(i);
      expect(s.totalSteps).toBe(steps.length);
    });
  });
});

describe('Kruskal\'s Minimum Spanning Tree Step Generator', () => {
  it('builds a correct minimum spanning tree with V-1 edges', () => {
    const steps = generateKruskalSteps(WEIGHTED_GRAPH);
    const final = steps[steps.length - 1].state;

    expect(final.mstEdges).toHaveLength(WEIGHTED_GRAPH.nodes.length - 1);
    expect(final.componentsRemaining).toBe(1);
    // Known-optimal MST weight for this graph: A-B(1) + B-C(2) + C-D(3) = 6
    expect(final.totalWeight).toBe(6);
  });

  it('rejects edges that would form a cycle', () => {
    const steps = generateKruskalSteps(CYCLE_FORCING_GRAPH);
    const final = steps[steps.length - 1].state;
    expect(final.rejectedEdges).toHaveLength(1);
    expect(final.rejectedEdges[0]).toMatchObject({ source: 'B', target: 'C' });
    expect(final.mstEdges).toHaveLength(3);
    expect(final.totalWeight).toBe(1 + 2 + 4);
  });

  it('stops early once V-1 edges are accepted, skipping remaining edges', () => {
    const steps = generateKruskalSteps(WEIGHTED_GRAPH);
    const final = steps[steps.length - 1].state;
    // The 2 cheapest-then-next edges (A-B, B-C, C-D) already span all 4 nodes,
    // so the algorithm must stop before ever inspecting A-C or B-D.
    expect(final.rejectedEdges).toHaveLength(0);
  });

  it('builds a minimum spanning forest on a disconnected graph', () => {
    const steps = generateKruskalSteps(DISCONNECTED_WEIGHTED);
    const final = steps[steps.length - 1].state;
    expect(final.componentsRemaining).toBe(2);
    expect(final.mstEdges).toHaveLength(1);
  });

  it('every step carries a monotonically increasing stepIndex and shared totalSteps', () => {
    const steps = generateKruskalSteps(WEIGHTED_GRAPH);
    steps.forEach((s, i) => {
      expect(s.stepIndex).toBe(i);
      expect(s.totalSteps).toBe(steps.length);
    });
  });
});

describe('Prim\'s Minimum Spanning Tree Step Generator', () => {
  it('builds the same-weight minimum spanning tree as Kruskal', () => {
    const steps = generatePrimSteps(WEIGHTED_GRAPH, 'A');
    const final = steps[steps.length - 1].state;

    expect(final.mstEdges).toHaveLength(WEIGHTED_GRAPH.nodes.length - 1);
    expect(final.visitedNodes).toHaveLength(WEIGHTED_GRAPH.nodes.length);
    // Known-optimal MST weight for this graph: A-B(1) + B-C(2) + C-D(3) = 6
    expect(final.totalWeight).toBe(6);
  });

  it('rejects stale frontier edges without double-counting a duplicate', () => {
    const steps = generatePrimSteps(CYCLE_FORCING_GRAPH, 'A');
    const final = steps[steps.length - 1].state;
    expect(final.mstEdges).toHaveLength(3);
    expect(final.totalWeight).toBe(1 + 2 + 4);
    expect(final.rejectedEdges).toHaveLength(1);
    expect(final.rejectedEdges[0]).toMatchObject({ source: 'B', target: 'C' });
  });

  it('grows a tree covering only the reachable component on a disconnected graph', () => {
    const steps = generatePrimSteps(DISCONNECTED_WEIGHTED, 'A');
    const final = steps[steps.length - 1].state;
    expect(final.visitedNodes.sort()).toEqual(['A', 'B']);
    expect(final.visitedNodes).not.toContain('C');
    expect(final.mstEdges).toHaveLength(1);
    expect(final.totalWeight).toBe(2);
    expect(steps[steps.length - 1].type).toBe('not_found');
  });

  it('reports not_found when the start node does not exist', () => {
    const steps = generatePrimSteps(WEIGHTED_GRAPH, 'Z');
    const final = steps[steps.length - 1];
    expect(final.type).toBe('not_found');
  });

  it('every step carries a monotonically increasing stepIndex and shared totalSteps', () => {
    const steps = generatePrimSteps(WEIGHTED_GRAPH, 'A');
    steps.forEach((s, i) => {
      expect(s.stepIndex).toBe(i);
      expect(s.totalSteps).toBe(steps.length);
    });
  });
});

describe('Bellman-Ford Shortest Path Step Generator', () => {
  it('matches Dijkstra-style distances on a non-negative undirected graph', () => {
    const steps = generateBellmanFordSteps(WEIGHTED_GRAPH, 'A', 'D');
    const final = steps[steps.length - 1].state;
    expect(final.hasNegativeCycle).toBe(false);
    expect(final.distances).toMatchObject({ A: 0, B: 1, C: 3, D: 6 });
    expect(final.shortestPath).toEqual(['A', 'B', 'C', 'D']);
  });

  it('finds a shorter path through a negative-weight edge', () => {
    const steps = generateBellmanFordSteps(NEGATIVE_EDGE_GRAPH, 'A', 'B');
    const final = steps[steps.length - 1].state;
    expect(final.hasNegativeCycle).toBe(false);
    expect(final.distances.B).toBe(-2);
    expect(final.shortestPath).toEqual(['A', 'C', 'B']);
  });

  it('detects a reachable negative-weight cycle instead of returning a distance', () => {
    const steps = generateBellmanFordSteps(NEGATIVE_CYCLE_GRAPH, 'A');
    const final = steps[steps.length - 1];
    expect(final.type).toBe('not_found');
    expect(final.state.hasNegativeCycle).toBe(true);
    expect(final.state.negativeCycleNodes.length).toBeGreaterThan(0);
  });

  it('reports not_found when the source node does not exist', () => {
    const steps = generateBellmanFordSteps(WEIGHTED_GRAPH, 'Z');
    const final = steps[steps.length - 1];
    expect(final.type).toBe('not_found');
  });

  it('reports an unreachable target distinctly from a negative cycle', () => {
    const steps = generateBellmanFordSteps(DISCONNECTED_WEIGHTED, 'A', 'C');
    const final = steps[steps.length - 1].state;
    expect(final.hasNegativeCycle).toBe(false);
    expect(final.shortestPath).toHaveLength(0);
  });

  it('every step carries a monotonically increasing stepIndex and shared totalSteps', () => {
    const steps = generateBellmanFordSteps(WEIGHTED_GRAPH, 'A', 'D');
    steps.forEach((s, i) => {
      expect(s.stepIndex).toBe(i);
      expect(s.totalSteps).toBe(steps.length);
    });
  });
});
