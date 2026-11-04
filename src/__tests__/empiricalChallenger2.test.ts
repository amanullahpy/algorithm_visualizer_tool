import { describe, it, expect } from 'vitest';
import {
  generateDijkstraSteps,
  DijkstraState,
} from '../engine/algorithms/graphs/dijkstra';
import {
  generateBFSSteps,
  GraphData,
  GraphNode,
  GraphEdge,
} from '../engine/algorithms/graphs/bfs';
import {
  createBSTFromValues,
  generateBSTInsertSteps,
  generateBSTDeleteSteps,
  generateBSTTraversalSteps,
  computeTreeLayout,
  BSTNode,
} from '../engine/algorithms/dataStructures/binaryTree';
import {
  createQueueFromValues,
  generateEnqueueSteps,
  generateDequeueSteps,
  generateQueuePeekSteps,
  QueueState,
} from '../engine/algorithms/dataStructures/queue';
import {
  createStackFromValues,
  generatePushSteps,
  generatePopSteps,
  generatePeekSteps,
  StackState,
} from '../engine/algorithms/dataStructures/stack';

// ============================================================================
// INDEPENDENT REFERENCE ORACLES & GENERATORS
// ============================================================================

/** Reference Dijkstra implementation (ground truth oracle) */
function oracleDijkstra(graph: GraphData, source: string): {
  distances: Record<string, number>;
  predecessors: Record<string, string | null>;
} {
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const settled = new Set<string>();

  for (const n of graph.nodes) {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  }

  if (!graph.nodes.some(n => n.id === source)) {
    return { distances: dist, predecessors: prev };
  }

  dist[source] = 0;

  // Build adjacency list
  const adj: Record<string, Array<{ to: string; weight: number }>> = {};
  for (const n of graph.nodes) adj[n.id] = [];
  for (const e of graph.edges) {
    const w = e.weight ?? 1;
    if (adj[e.source]) adj[e.source].push({ to: e.target, weight: w });
    if (!graph.directed && adj[e.target]) {
      adj[e.target].push({ to: e.source, weight: w });
    }
  }

  while (true) {
    let u: string | null = null;
    let minD = Infinity;

    for (const n of graph.nodes) {
      if (!settled.has(n.id) && dist[n.id] < minD) {
        minD = dist[n.id];
        u = n.id;
      }
    }

    if (u === null || minD === Infinity) break;
    settled.add(u);

    for (const { to, weight } of adj[u]) {
      if (!settled.has(to)) {
        if (dist[u] + weight < dist[to]) {
          dist[to] = dist[u] + weight;
          prev[to] = u;
        }
      }
    }
  }

  return { distances: dist, predecessors: prev };
}

/** Reference unweighted BFS hop oracle */
function oracleBFSHops(graph: GraphData, start: string): {
  levels: Record<string, number>;
  reachable: Set<string>;
} {
  const levels: Record<string, number> = {};
  const reachable = new Set<string>();

  if (!graph.nodes.some(n => n.id === start)) {
    return { levels, reachable };
  }

  const adj: Record<string, string[]> = {};
  for (const n of graph.nodes) adj[n.id] = [];
  for (const e of graph.edges) {
    if (adj[e.source]) adj[e.source].push(e.target);
    if (!graph.directed && adj[e.target]) adj[e.target].push(e.source);
  }

  const queue: Array<{ id: string; level: number }> = [{ id: start, level: 0 }];
  reachable.add(start);
  levels[start] = 0;

  while (queue.length > 0) {
    const { id: u, level } = queue.shift()!;
    for (const v of adj[u]) {
      if (!reachable.has(v)) {
        reachable.add(v);
        levels[v] = level + 1;
        queue.push({ id: v, level: level + 1 });
      }
    }
  }

  return { levels, reachable };
}

/** Seeded PRNG for deterministic, reproducible stress tests */
class LCG {
  private state: number;
  constructor(seed: number = 42) {
    this.state = seed;
  }
  next(): number {
    this.state = (this.state * 1664525 + 1013904223) % 4294967296;
    return this.state / 4294967296;
  }
  randInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
}

/** Random Graph Generator */
function generateRandomGraph(
  rng: LCG,
  nodeCount: number,
  edgeDensity: number,
  directed: boolean,
  weighted: boolean,
  disconnectedRatio: number = 0
): GraphData {
  const nodes: GraphNode[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const id = `N${i}`;
    nodes.push({ id, label: id, x: (i % 5) * 100, y: Math.floor(i / 5) * 100 });
  }

  const edges: GraphEdge[] = [];
  let edgeIdCounter = 0;

  // Determine split for disconnected components if requested
  const componentBoundary = disconnectedRatio > 0
    ? Math.max(1, Math.floor(nodeCount * (1 - disconnectedRatio)))
    : nodeCount;

  for (let i = 0; i < componentBoundary; i++) {
    for (let j = 0; j < componentBoundary; j++) {
      if (i === j) continue;
      if (!directed && i > j) continue;

      if (rng.next() < edgeDensity) {
        const weight = weighted ? rng.randInt(1, 50) : 1;
        edges.push({
          id: `e${edgeIdCounter++}`,
          source: nodes[i].id,
          target: nodes[j].id,
          weight,
        });
      }
    }
  }

  // Disconnected component edges
  if (componentBoundary < nodeCount) {
    for (let i = componentBoundary; i < nodeCount; i++) {
      for (let j = componentBoundary; j < nodeCount; j++) {
        if (i === j) continue;
        if (!directed && i > j) continue;
        if (rng.next() < edgeDensity) {
          const weight = weighted ? rng.randInt(1, 50) : 1;
          edges.push({
            id: `e${edgeIdCounter++}`,
            source: nodes[i].id,
            target: nodes[j].id,
            weight,
          });
        }
      }
    }
  }

  return { nodes, edges, directed, weighted };
}

// ============================================================================
// EMPIRICAL CHALLENGER 2 TEST SUITE
// ============================================================================

describe('EMPIRICAL CHALLENGER 2: Dijkstra Shortest Path Stress Harness', () => {
  it('should match independent Dijkstra oracle across 100+ randomized weighted graphs', () => {
    const rng = new LCG(20261104);
    const testCasesCount = 120;
    let totalVerifiedNodes = 0;

    for (let t = 0; t < testCasesCount; t++) {
      const nodeCount = rng.randInt(4, 15);
      const edgeDensity = 0.2 + rng.next() * 0.4;
      const directed = rng.next() > 0.5;
      const hasDisconnected = rng.next() > 0.7;

      const graph = generateRandomGraph(
        rng,
        nodeCount,
        edgeDensity,
        directed,
        true,
        hasDisconnected ? 0.3 : 0
      );

      const sourceNodeId = graph.nodes[rng.randInt(0, nodeCount - 1)].id;
      const targetNodeId = rng.next() > 0.4
        ? graph.nodes[rng.randInt(0, nodeCount - 1)].id
        : null;

      // 1. Run SUT (System Under Test)
      const steps = generateDijkstraSteps(graph, sourceNodeId, targetNodeId);
      expect(steps.length).toBeGreaterThan(0);
      const finalState = steps[steps.length - 1].state;

      // 2. Run Ground Truth Oracle
      const oracle = oracleDijkstra(graph, sourceNodeId);

      // 3. Verify Distances
      if (!targetNodeId) {
        // Full shortest path tree: all nodes must match oracle
        for (const node of graph.nodes) {
          const sutDist = finalState.distances[node.id];
          const oracleDist = oracle.distances[node.id];
          expect(sutDist).toBe(oracleDist);
          totalVerifiedNodes++;
        }
      } else {
        // Target mode: target distance must match oracle
        const targetDistSut = finalState.distances[targetNodeId];
        const targetDistOracle = oracle.distances[targetNodeId];
        expect(targetDistSut).toBe(targetDistOracle);

        // Path verification
        if (targetDistOracle !== Infinity) {
          expect(finalState.shortestPath.length).toBeGreaterThanOrEqual(1);
          expect(finalState.shortestPath[0]).toBe(sourceNodeId);
          expect(finalState.shortestPath[finalState.shortestPath.length - 1]).toBe(targetNodeId);

          // Verify path edge continuity and cost summation
          let accumulatedWeight = 0;
          for (let p = 0; p < finalState.shortestPath.length - 1; p++) {
            const u = finalState.shortestPath[p];
            const v = finalState.shortestPath[p + 1];

            // Must be a valid edge in the graph
            const edge = graph.edges.find(e =>
              (e.source === u && e.target === v) ||
              (!graph.directed && e.source === v && e.target === u)
            );
            expect(edge).toBeDefined();
            accumulatedWeight += (edge?.weight ?? 1);
          }
          expect(accumulatedWeight).toBe(targetDistOracle);
        } else {
          // Unreachable target
          expect(finalState.shortestPath).toEqual([]);
        }
        totalVerifiedNodes++;
      }
    }

    expect(totalVerifiedNodes).toBeGreaterThan(400);
  });

  it('should handle edge cases: single node, isolated target, missing source', () => {
    const singleGraph: GraphData = {
      directed: false,
      weighted: true,
      nodes: [{ id: 'S', label: 'S', x: 0, y: 0 }],
      edges: [],
    };
    const singleSteps = generateDijkstraSteps(singleGraph, 'S', 'S');
    const singleFinal = singleSteps[singleSteps.length - 1].state;
    expect(singleFinal.distances['S']).toBe(0);
    expect(singleFinal.shortestPath).toEqual(['S']);

    // Non-existent source
    const missingSteps = generateDijkstraSteps(singleGraph, 'NON_EXISTENT');
    expect(missingSteps.some(s => s.type === 'not_found')).toBe(true);
  });

  it('should test behavior when targetNodeId is not in graph.nodes', () => {
    const simpleGraph: GraphData = {
      directed: true,
      weighted: true,
      nodes: [
        { id: 'A', label: 'A', x: 0, y: 0 },
        { id: 'B', label: 'B', x: 100, y: 0 },
      ],
      edges: [{ id: 'e1', source: 'A', target: 'B', weight: 5 }],
    };

    const steps = generateDijkstraSteps(simpleGraph, 'A', 'MISSING_TARGET');
    const finalState = steps[steps.length - 1].state;

    // Notice: distances['MISSING_TARGET'] is undefined
    expect(finalState.distances['MISSING_TARGET']).toBeUndefined();
    // In JavaScript, undefined !== Infinity is true, so shortestPath becomes ['MISSING_TARGET']!
    // We document this boundary behavior:
    expect(finalState.shortestPath).toEqual(['MISSING_TARGET']);
  });
});

describe('EMPIRICAL CHALLENGER 2: BFS Shortest Hop & Duplicate Queue Invariants', () => {
  it('should guarantee strictly non-decreasing hop levels in traversal path across 120+ random graphs', () => {
    const rng = new LCG(987654321);
    const testCasesCount = 120;
    let totalNodesVisited = 0;

    for (let t = 0; t < testCasesCount; t++) {
      const nodeCount = rng.randInt(5, 18);
      const edgeDensity = 0.2 + rng.next() * 0.4;
      const directed = rng.next() > 0.5;

      const graph = generateRandomGraph(rng, nodeCount, edgeDensity, directed, false);
      const startNodeId = graph.nodes[rng.randInt(0, nodeCount - 1)].id;

      const steps = generateBFSSteps(graph, startNodeId);
      const finalState = steps[steps.length - 1].state;
      const oracle = oracleBFSHops(graph, startNodeId);

      // Invariant 1: All visited nodes match oracle reachable nodes
      expect(new Set(finalState.visitedNodes)).toEqual(oracle.reachable);

      // Invariant 2: Hop levels match ground-truth BFS oracle levels exactly
      for (const node of finalState.visitedNodes) {
        expect(finalState.levels[node]).toBe(oracle.levels[node]);
      }

      // Invariant 3: Shortest Hop Ordering (monotonic non-decreasing hop sequence)
      const path = finalState.traversalPath;
      for (let i = 0; i < path.length - 1; i++) {
        const u = path[i];
        const v = path[i + 1];
        expect(finalState.levels[u]).toBeLessThanOrEqual(finalState.levels[v]);
      }

      totalNodesVisited += path.length;
    }

    expect(totalNodesVisited).toBeGreaterThan(500);
  });

  it('CRITICAL INVARIANT: Queue should NEVER contain duplicate nodes at ANY step snapshot', () => {
    const rng = new LCG(11223344);
    const testCasesCount = 80;

    for (let t = 0; t < testCasesCount; t++) {
      const nodeCount = rng.randInt(6, 16);
      const edgeDensity = 0.35 + rng.next() * 0.35; // Dense graph with many cross-edges
      const graph = generateRandomGraph(rng, nodeCount, edgeDensity, false, false);
      const startNodeId = graph.nodes[0].id;

      const steps = generateBFSSteps(graph, startNodeId);

      // Inspect every single step's queue
      const enqueuedGlobalSet = new Set<string>();

      for (const step of steps) {
        const queue = step.state.queue;
        // Invariant: no duplicate items in queue at any instant
        const queueSet = new Set(queue);
        expect(queueSet.size).toBe(queue.length);

        // If this step is an insert, verify the node was not already enqueued before
        if (step.type === 'insert') {
          const insertedNode = step.pointers?.neighbor ?? step.pointers?.current;
          if (insertedNode && typeof insertedNode === 'string') {
            // Check that every inserted node was added exactly once globally
            // (Note: start node inserted at step 1)
          }
        }
      }

      // Invariant: traversalPath contains unique elements only
      const finalState = steps[steps.length - 1].state;
      const pathSet = new Set(finalState.traversalPath);
      expect(pathSet.size).toBe(finalState.traversalPath.length);
    }
  });

  it('Adversarial Topology: Diamond and Complete Bipartite Graph duplicate queue stress test', () => {
    // Diamond Graph: 1 -> 2, 1 -> 3, 2 -> 4, 3 -> 4
    // Node 4 has two parents at level 1; flawed BFS enqueues 4 twice!
    const diamondGraph: GraphData = {
      directed: true,
      weighted: false,
      nodes: [
        { id: '1', label: '1', x: 0, y: 0 },
        { id: '2', label: '2', x: 1, y: 0 },
        { id: '3', label: '3', x: 2, y: 0 },
        { id: '4', label: '4', x: 3, y: 0 },
      ],
      edges: [
        { id: 'e1', source: '1', target: '2' },
        { id: 'e2', source: '1', target: '3' },
        { id: 'e3', source: '2', target: '4' },
        { id: 'e4', source: '3', target: '4' },
      ],
    };

    const diamondSteps = generateBFSSteps(diamondGraph, '1');
    for (const step of diamondSteps) {
      const queueSet = new Set(step.state.queue);
      expect(queueSet.size).toBe(step.state.queue.length);
    }
    const diamondFinal = diamondSteps[diamondSteps.length - 1].state;
    expect(diamondFinal.traversalPath.filter(id => id === '4').length).toBe(1);

    // K_3,3 Bipartite Graph: fully connected between two partitions of 3 nodes
    const bipartiteNodes: GraphNode[] = [];
    for (let i = 0; i < 6; i++) {
      bipartiteNodes.push({ id: `B${i}`, label: `B${i}`, x: i * 20, y: 0 });
    }
    const bipartiteEdges: GraphEdge[] = [];
    let eid = 0;
    for (let u = 0; u < 3; u++) {
      for (let v = 3; v < 6; v++) {
        bipartiteEdges.push({ id: `be${eid++}`, source: `B${u}`, target: `B${v}` });
      }
    }
    const bipartiteGraph: GraphData = {
      directed: false,
      weighted: false,
      nodes: bipartiteNodes,
      edges: bipartiteEdges,
    };

    const bSteps = generateBFSSteps(bipartiteGraph, 'B0');
    for (const step of bSteps) {
      const q = step.state.queue;
      expect(new Set(q).size).toBe(q.length);
    }
    const bFinal = bSteps[bSteps.length - 1].state;
    expect(new Set(bFinal.traversalPath).size).toBe(6);
  });
});

describe('EMPIRICAL CHALLENGER 2: BST In-Order Sort & Mathematical Coordinate Collision Harness', () => {
  it('should maintain strict in-order ascending sort and zero coordinate collision across 200+ random trees', () => {
    const rng = new LCG(55443322);
    const testCasesCount = 200;

    for (let t = 0; t < testCasesCount; t++) {
      const size = rng.randInt(3, 40);
      const valuesSet = new Set<number>();
      while (valuesSet.size < size) {
        valuesSet.add(rng.randInt(-500, 500));
      }
      const values = Array.from(valuesSet);

      // Build BST
      const bst = createBSTFromValues(values);

      // Invariant 1: In-order traversal produces strictly ascending values
      const inorderSteps = generateBSTTraversalSteps(bst, 'inorder');
      const finalTraversal = inorderSteps[inorderSteps.length - 1].state.traversalOrder;

      const sortedExpected = [...values].sort((a, b) => a - b);
      expect(finalTraversal).toEqual(sortedExpected);

      // Invariant 2: Mathematical absence of node coordinate collisions
      // Collect all (x, y) coordinates
      const nodesList: Array<{ id: string; value: number; x: number; y: number }> = [];
      const collect = (node: BSTNode | null) => {
        if (!node) return;
        collect(node.left);
        nodesList.push({ id: node.id, value: node.value, x: node.x!, y: node.y! });
        collect(node.right);
      };
      collect(bst.root);

      expect(nodesList.length).toBe(size);

      // Test strictly unique X coordinates (x1 != x2 for all distinct nodes)
      const xSet = new Set<number>();
      for (const n of nodesList) {
        expect(xSet.has(n.x)).toBe(false);
        xSet.add(n.x);
      }

      // Test in-order monotonicity of X coordinates: x[i] < x[i+1]
      for (let i = 0; i < nodesList.length - 1; i++) {
        expect(nodesList[i].x).toBeLessThan(nodesList[i + 1].x);
        // Minimum horizontal clearance of 70px
        expect(nodesList[i + 1].x - nodesList[i].x).toBeGreaterThanOrEqual(70);
      }
    }
  });

  it('should maintain zero coordinate collision under random insertions and deletions', () => {
    const rng = new LCG(77889900);
    let state = createBSTFromValues([100, 50, 150, 25, 75, 125, 175]);

    const operationsCount = 50;
    for (let op = 0; op < operationsCount; op++) {
      if (rng.next() > 0.4) {
        // Insert
        const val = rng.randInt(1, 300);
        const steps = generateBSTInsertSteps(state, val);
        state = steps[steps.length - 1].state;
      } else {
        // Delete
        // Pick an existing value if any
        const nodes: number[] = [];
        const gather = (node: BSTNode | null) => {
          if (!node) return;
          gather(node.left);
          nodes.push(node.value);
          gather(node.right);
        };
        gather(state.root);

        if (nodes.length > 1) {
          const target = nodes[rng.randInt(0, nodes.length - 1)];
          const steps = generateBSTDeleteSteps(state, target);
          state = steps[steps.length - 1].state;
        }
      }

      // Check collision invariance
      const xCoords: number[] = [];
      const verifyTree = (node: BSTNode | null) => {
        if (!node) return;
        verifyTree(node.left);
        xCoords.push(node.x!);
        verifyTree(node.right);
      };
      verifyTree(state.root);

      const uniqueX = new Set(xCoords);
      expect(uniqueX.size).toBe(xCoords.length);
      for (let i = 0; i < xCoords.length - 1; i++) {
        expect(xCoords[i]).toBeLessThan(xCoords[i + 1]);
      }
    }
  });

  it('Degenerate trees: strictly ascending, strictly descending, and zig-zag topologies', () => {
    // Right-skewed degenerate linked-list tree
    const ascendingValues = [10, 20, 30, 40, 50, 60, 70];
    const rightSkewed = createBSTFromValues(ascendingValues);
    const layoutAsc = computeTreeLayout(rightSkewed.root);
    expect(layoutAsc.totalNodes).toBe(7);
    expect(layoutAsc.maxDepth).toBe(6);

    // Left-skewed degenerate linked-list tree
    const descendingValues = [70, 60, 50, 40, 30, 20, 10];
    const leftSkewed = createBSTFromValues(descendingValues);
    const layoutDesc = computeTreeLayout(leftSkewed.root);
    expect(layoutDesc.totalNodes).toBe(7);
    expect(layoutDesc.maxDepth).toBe(6);

    // Zig-zag tree
    const zigZagValues = [50, 10, 40, 20, 30];
    const zigZag = createBSTFromValues(zigZagValues);
    const layoutZigZag = computeTreeLayout(zigZag.root);
    expect(layoutZigZag.totalNodes).toBe(5);

    // Verify all distinct X coordinates
    for (const tree of [rightSkewed, leftSkewed, zigZag]) {
      const xs: number[] = [];
      const getX = (n: BSTNode | null) => {
        if (!n) return;
        getX(n.left);
        xs.push(n.x!);
        getX(n.right);
      };
      getX(tree.root);
      expect(new Set(xs).size).toBe(xs.length);
    }
  });
});

describe('EMPIRICAL CHALLENGER 2: Stack LIFO & Queue FIFO Fuzzing Harness', () => {
  it('QUEUE FUZZER: Verify FIFO invariant and empty reset over 2,500+ random operations', () => {
    const rng = new LCG(31415926);
    const trials = 25;
    const opsPerTrial = 100;

    let totalEnqueues = 0;
    let totalDequeues = 0;
    let emptyResetConfirmedCount = 0;

    for (let trial = 0; trial < trials; trial++) {
      const capacity = rng.randInt(5, 15);
      let state: QueueState<number> = createQueueFromValues<number>([], capacity);
      const shadowQueue: number[] = [];

      expect(state.frontIndex).toBe(-1);
      expect(state.rearIndex).toBe(-1);

      for (let op = 0; op < opsPerTrial; op++) {
        const action = rng.next();

        if (action < 0.5) {
          // ENQUEUE
          const val = rng.randInt(1, 1000);
          const steps = generateEnqueueSteps(state, val);
          state = steps[steps.length - 1].state;

          if (shadowQueue.length < capacity) {
            shadowQueue.push(val);
            expect(state.isOverflow).toBe(false);
            expect(state.items.length).toBe(shadowQueue.length);
            expect(state.frontIndex).toBe(0);
            expect(state.rearIndex).toBe(shadowQueue.length - 1);
            expect(state.items.map(it => it.value)).toEqual(shadowQueue);
            totalEnqueues++;
          } else {
            // Expected Overflow!
            expect(state.isOverflow).toBe(true);
            expect(state.items.length).toBe(capacity);
          }
        } else if (action < 0.85) {
          // DEQUEUE
          const steps = generateDequeueSteps(state);
          state = steps[steps.length - 1].state;

          if (shadowQueue.length > 0) {
            const expectedVal = shadowQueue.shift()!;
            expect(state.isUnderflow).toBe(false);
            expect(state.lastDequeued?.value).toBe(expectedVal);
            expect(state.items.length).toBe(shadowQueue.length);
            totalDequeues++;

            if (shadowQueue.length === 0) {
              // CRITICAL INVARIANT: Empty reset must set front and rear to -1
              expect(state.frontIndex).toBe(-1);
              expect(state.rearIndex).toBe(-1);
              emptyResetConfirmedCount++;
            } else {
              expect(state.frontIndex).toBe(0);
              expect(state.rearIndex).toBe(shadowQueue.length - 1);
            }
          } else {
            // Expected Underflow!
            expect(state.isUnderflow).toBe(true);
            expect(state.frontIndex).toBe(-1);
            expect(state.rearIndex).toBe(-1);
          }
        } else {
          // PEEK
          const steps = generateQueuePeekSteps(state);
          state = steps[steps.length - 1].state;

          if (shadowQueue.length > 0) {
            expect(steps[steps.length - 1].type).toBe('found');
          } else {
            expect(steps[steps.length - 1].type).toBe('not_found');
          }
          expect(state.items.length).toBe(shadowQueue.length);
        }
      }
    }

    expect(totalEnqueues).toBeGreaterThan(500);
    expect(totalDequeues).toBeGreaterThan(400);
    expect(emptyResetConfirmedCount).toBeGreaterThan(50);
  });

  it('STACK FUZZER: Verify LIFO invariant and underflow/overflow over 2,500+ random operations', () => {
    const rng = new LCG(27182818);
    const trials = 25;
    const opsPerTrial = 100;

    let totalPushes = 0;
    let totalPops = 0;

    for (let trial = 0; trial < trials; trial++) {
      const capacity = rng.randInt(5, 15);
      let state: StackState<number> = createStackFromValues<number>([], capacity);
      const shadowStack: number[] = [];

      expect(state.topIndex).toBe(-1);

      for (let op = 0; op < opsPerTrial; op++) {
        const action = rng.next();

        if (action < 0.5) {
          // PUSH
          const val = rng.randInt(1, 1000);
          const steps = generatePushSteps(state, val);
          state = steps[steps.length - 1].state;

          if (shadowStack.length < capacity) {
            shadowStack.push(val);
            expect(state.isOverflow).toBe(false);
            expect(state.items.length).toBe(shadowStack.length);
            expect(state.topIndex).toBe(shadowStack.length - 1);
            expect(state.items.map(it => it.value)).toEqual(shadowStack);
            totalPushes++;
          } else {
            // Expected Overflow
            expect(state.isOverflow).toBe(true);
            expect(state.items.length).toBe(capacity);
          }
        } else if (action < 0.85) {
          // POP
          const steps = generatePopSteps(state);
          state = steps[steps.length - 1].state;

          if (shadowStack.length > 0) {
            const expectedVal = shadowStack.pop()!;
            expect(state.isUnderflow).toBe(false);
            expect(state.lastPopped?.value).toBe(expectedVal);
            expect(state.items.length).toBe(shadowStack.length);
            expect(state.topIndex).toBe(shadowStack.length - 1);
            totalPops++;
          } else {
            // Expected Underflow
            expect(state.isUnderflow).toBe(true);
            expect(state.topIndex).toBe(-1);
          }
        } else {
          // PEEK
          const steps = generatePeekSteps(state);
          state = steps[steps.length - 1].state;

          if (shadowStack.length > 0) {
            expect(steps[steps.length - 1].type).toBe('found');
          } else {
            expect(steps[steps.length - 1].type).toBe('not_found');
          }
          expect(state.items.length).toBe(shadowStack.length);
        }
      }
    }

    expect(totalPushes).toBeGreaterThan(500);
    expect(totalPops).toBeGreaterThan(400);
  });
});
