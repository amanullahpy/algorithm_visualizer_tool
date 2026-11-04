import { describe, it, expect } from 'vitest';
import {
  generateBFSSteps,
  GraphData,
  getNeighbors,
} from '../engine/algorithms/graphs/bfs';
import { generateDFSSteps } from '../engine/algorithms/graphs/dfs';
import { generateDijkstraSteps } from '../engine/algorithms/graphs/dijkstra';

const TEST_WEIGHTED_GRAPH: GraphData = {
  directed: true,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 50, y: 50 },
    { id: 'B', label: 'B', x: 150, y: 50 },
    { id: 'C', label: 'C', x: 50, y: 150 },
    { id: 'D', label: 'D', x: 150, y: 150 },
  ],
  edges: [
    { id: 'e1', source: 'A', target: 'B', weight: 1 },
    { id: 'e2', source: 'A', target: 'C', weight: 4 },
    { id: 'e3', source: 'B', target: 'C', weight: 2 },
    { id: 'e4', source: 'B', target: 'D', weight: 6 },
    { id: 'e5', source: 'C', target: 'D', weight: 1 },
  ],
};

const TEST_UNDIRECTED_GRAPH: GraphData = {
  directed: false,
  weighted: false,
  nodes: [
    { id: '1', label: '1', x: 0, y: 0 },
    { id: '2', label: '2', x: 1, y: 0 },
    { id: '3', label: '3', x: 0, y: 1 },
    { id: '4', label: '4', x: 1, y: 1 },
  ],
  edges: [
    { id: 'e1', source: '1', target: '2' },
    { id: 'e2', source: '1', target: '3' },
    { id: 'e3', source: '2', target: '4' },
    { id: 'e4', source: '3', target: '4' },
  ],
};

const DISCONNECTED_GRAPH: GraphData = {
  directed: false,
  weighted: true,
  nodes: [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 }, // Disconnected component
  ],
  edges: [{ id: 'e1', source: 'A', target: 'B', weight: 5 }],
};

describe('Breadth-First Search (BFS) Step Generator', () => {
  it('should traverse in level-order and track distances from source', () => {
    const steps = generateBFSSteps(TEST_UNDIRECTED_GRAPH, '1');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.traversalPath[0]).toBe('1');
    expect(finalState.levels['1']).toBe(0);
    expect(finalState.levels['2']).toBe(1);
    expect(finalState.levels['3']).toBe(1);
    expect(finalState.levels['4']).toBe(2);
  });

  it('CRITICAL BUG FIX: should not enqueue duplicate nodes when discovered from multiple neighbors', () => {
    // In TEST_UNDIRECTED_GRAPH, node '4' is adjacent to both '2' and '3'.
    // Ensure node '4' is enqueued once and visited once.
    const steps = generateBFSSteps(TEST_UNDIRECTED_GRAPH, '1');
    const finalState = steps[steps.length - 1].state;

    const visitsOf4 = finalState.traversalPath.filter(id => id === '4');
    expect(visitsOf4.length).toBe(1);
  });

  it('should handle disconnected graph components', () => {
    const steps = generateBFSSteps(DISCONNECTED_GRAPH, 'A');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.visitedNodes).toContain('A');
    expect(finalState.visitedNodes).toContain('B');
    expect(finalState.visitedNodes).not.toContain('C');
    expect(finalState.levels['C']).toBeUndefined();
  });

  it('should abort gracefully if start node does not exist', () => {
    const steps = generateBFSSteps(TEST_UNDIRECTED_GRAPH, 'NON_EXISTENT');
    expect(steps.some(s => s.type === 'not_found')).toBe(true);
  });

  it('should correctly handle a single-node graph', () => {
    const singleNodeGraph: GraphData = {
      directed: false,
      weighted: false,
      nodes: [{ id: 'SOLO', label: 'SOLO', x: 0, y: 0 }],
      edges: [],
    };
    const steps = generateBFSSteps(singleNodeGraph, 'SOLO');
    const finalState = steps[steps.length - 1].state;
    expect(finalState.traversalPath).toEqual(['SOLO']);
    expect(finalState.levels['SOLO']).toBe(0);
  });
});

describe('Depth-First Search (DFS) Step Generator', () => {
  it('should traverse deeply and track call stack depth', () => {
    const steps = generateDFSSteps(TEST_WEIGHTED_GRAPH, 'A');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.traversalPath.length).toBe(4);
    expect(finalState.visitedNodes).toContain('A');
    expect(finalState.visitedNodes).toContain('B');
    expect(finalState.visitedNodes).toContain('C');
    expect(finalState.visitedNodes).toContain('D');

    // Call stack depth should have reached at least 3 during recursion
    const maxDepth = Math.max(...steps.map(s => s.state.callStack.length));
    expect(maxDepth).toBeGreaterThanOrEqual(3);
  });

  it('should emit explicit backtracking steps when returning from dead-ends', () => {
    const steps = generateDFSSteps(TEST_WEIGHTED_GRAPH, 'A');
    const backtrackSteps = steps.filter(
      s => s.explanation.includes('Backtracked') || s.state.backtrackingNode !== null
    );
    expect(backtrackSteps.length).toBeGreaterThan(0);
  });

  it('should handle cyclic graphs without infinite recursion', () => {
    const cyclicGraph: GraphData = {
      directed: true,
      weighted: false,
      nodes: [
        { id: 'A', label: 'A', x: 0, y: 0 },
        { id: 'B', label: 'B', x: 1, y: 0 },
        { id: 'C', label: 'C', x: 1, y: 1 },
      ],
      edges: [
        { id: 'e1', source: 'A', target: 'B' },
        { id: 'e2', source: 'B', target: 'C' },
        { id: 'e3', source: 'C', target: 'A' }, // Back to A
      ],
    };

    const steps = generateDFSSteps(cyclicGraph, 'A');
    const finalState = steps[steps.length - 1].state;
    expect(finalState.traversalPath).toEqual(['A', 'B', 'C']);
  });

  it('should handle disconnected graph components in DFS', () => {
    const steps = generateDFSSteps(DISCONNECTED_GRAPH, 'A');
    const finalState = steps[steps.length - 1].state;
    expect(finalState.visitedNodes).toEqual(['A', 'B']);
    expect(finalState.visitedNodes).not.toContain('C');
  });
});

describe("Dijkstra's Shortest Path Algorithm Step Generator", () => {
  it('should compute exact shortest distances on weighted graph', () => {
    // In TEST_WEIGHTED_GRAPH:
    // A -> B = 1
    // A -> C = 4, but A -> B -> C = 1 + 2 = 3 (optimal!)
    // A -> D via B = 1 + 6 = 7, but A -> B -> C -> D = 1 + 2 + 1 = 4 (optimal!)
    const steps = generateDijkstraSteps(TEST_WEIGHTED_GRAPH, 'A', 'D');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.distances['A']).toBe(0);
    expect(finalState.distances['B']).toBe(1);
    expect(finalState.distances['C']).toBe(3);
    expect(finalState.distances['D']).toBe(4);

    expect(finalState.shortestPath).toEqual(['A', 'B', 'C', 'D']);
  });

  it('should record edge relaxation steps with type="relax"', () => {
    const steps = generateDijkstraSteps(TEST_WEIGHTED_GRAPH, 'A', 'D');
    const relaxSteps = steps.filter(s => s.type === 'relax');

    expect(relaxSteps.length).toBeGreaterThan(0);
    // Initial relaxation of C via (A -> C) sets dist to 4
    const firstRelaxC = relaxSteps.find(
      s => s.pointers?.current === 'A' && s.pointers?.neighbor === 'C'
    );
    expect(firstRelaxC).toBeDefined();
    expect(firstRelaxC?.pointers?.newDist).toBe(4);

    // Subsequent relaxation of C via (B -> C) improves dist from 4 to 3
    const improvedRelaxC = relaxSteps.find(
      s => s.pointers?.current === 'B' && s.pointers?.neighbor === 'C'
    );
    expect(improvedRelaxC).toBeDefined();
    expect(improvedRelaxC?.pointers?.newDist).toBe(3);
  });

  it('should accurately maintain predecessor map (previous)', () => {
    const steps = generateDijkstraSteps(TEST_WEIGHTED_GRAPH, 'A', 'D');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.previous['A']).toBeNull();
    expect(finalState.previous['B']).toBe('A');
    expect(finalState.previous['C']).toBe('B');
    expect(finalState.previous['D']).toBe('C');
  });

  it('should handle unreachable / disconnected target nodes', () => {
    const steps = generateDijkstraSteps(DISCONNECTED_GRAPH, 'A', 'C');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.distances['C']).toBe(Infinity);
    expect(finalState.shortestPath).toEqual([]);
    expect(finalState.message).toContain('unreachable');
  });

  it('should operate correctly on undirected weighted graphs', () => {
    const undirectedWeighted: GraphData = {
      directed: false,
      weighted: true,
      nodes: [
        { id: 'X', label: 'X', x: 0, y: 0 },
        { id: 'Y', label: 'Y', x: 1, y: 0 },
        { id: 'Z', label: 'Z', x: 2, y: 0 },
      ],
      edges: [
        { id: 'e1', source: 'X', target: 'Y', weight: 10 },
        { id: 'e2', source: 'Y', target: 'Z', weight: 5 },
      ],
    };

    const steps = generateDijkstraSteps(undirectedWeighted, 'Z', 'X');
    const finalState = steps[steps.length - 1].state;

    expect(finalState.distances['X']).toBe(15);
    expect(finalState.shortestPath).toEqual(['Z', 'Y', 'X']);
  });

  it('should return 0 distance for single-node graph', () => {
    const singleNodeGraph: GraphData = {
      directed: true,
      weighted: true,
      nodes: [{ id: 'SOLO', label: 'SOLO', x: 0, y: 0 }],
      edges: [],
    };

    const steps = generateDijkstraSteps(singleNodeGraph, 'SOLO');
    const finalState = steps[steps.length - 1].state;
    expect(finalState.distances['SOLO']).toBe(0);
  });
});
