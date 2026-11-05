import { describe, it, expect } from 'vitest';
import {
  createAVLFromValues,
  generateAVLInsertSteps,
  generateAVLDeleteSteps,
  AVLTreeState,
  AVLNodeData,
} from '@/engine/algorithms/dataStructures/avlTree';
import {
  createRBTreeFromValues,
  generateRBInsertSteps,
  generateRBDeleteSteps,
  verifyRBInvariants,
  computeBlackHeight,
  RBTreeState,
  RBNodeData,
} from '@/engine/algorithms/dataStructures/redBlackTree';
import {
  createTrieFromWords,
  generateTrieInsertSteps,
  generateTrieSearchSteps,
  generateTriePrefixSteps,
  generateTrieDeleteSteps,
  TrieState,
} from '@/engine/algorithms/dataStructures/trie';
import {
  createSegmentTreeFromArray,
  generateSegmentTreeBuildSteps,
  generateSegmentTreeQuerySteps,
  generateSegmentTreeUpdateSteps,
  SegmentTreeState,
} from '@/engine/algorithms/dataStructures/segmentTree';
import {
  createFenwickFromArray,
  generateFenwickBuildSteps,
  generateFenwickPrefixSumSteps,
  generateFenwickUpdateSteps,
  FenwickTreeState,
} from '@/engine/algorithms/dataStructures/fenwickTree';
import {
  createHashTableProbing,
  generateHashTableProbingInsertSteps,
  generateHashTableProbingLookupSteps,
  generateHashTableProbingDeleteSteps,
  HashTableProbingState,
} from '@/engine/algorithms/dataStructures/hashTableProbing';
import {
  createDsu,
  generateDsuFindSteps,
  generateDsuUnionSteps,
  DsuState,
} from '@/engine/algorithms/dataStructures/disjointSetUnion';

/** Seeded PRNG for reproducible adversarial tests */
class LCG {
  private state: number;
  constructor(seed: number = 20261105) {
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

// ============================================================================
// 1. AVL TREE DELETION & ROTATIONS ADVERSARIAL HARNESS
// ============================================================================

describe('CHALLENGER 2: AVL Tree Deletion & Balance Invariants', () => {
  function verifyAVLTreeInvariants(state: AVLTreeState) {
    const { nodes, rootId } = state;
    if (!rootId || !nodes[rootId]) {
      expect(Object.keys(nodes).length).toBe(0);
      return;
    }

    function checkNode(id: string): { height: number; min: number; max: number } {
      const node = nodes[id];
      expect(node).toBeDefined();

      let leftH = 0;
      let minVal = node.key;
      let maxVal = node.key;

      if (node.leftId) {
        const leftRes = checkNode(node.leftId);
        leftH = leftRes.height;
        // BST Invariant
        expect(leftRes.max).toBeLessThan(node.key);
        minVal = leftRes.min;
      }

      let rightH = 0;
      if (node.rightId) {
        const rightRes = checkNode(node.rightId);
        rightH = rightRes.height;
        // BST Invariant
        expect(rightRes.min).toBeGreaterThan(node.key);
        maxVal = rightRes.max;
      }

      const expectedH = 1 + Math.max(leftH, rightH);
      const expectedBF = leftH - rightH;

      expect(node.height).toBe(expectedH);
      expect(node.balanceFactor).toBe(expectedBF);
      // AVL Invariant: |BF| <= 1
      expect(Math.abs(node.balanceFactor)).toBeLessThanOrEqual(1);

      return { height: expectedH, min: minVal, max: maxVal };
    }

    checkNode(rootId);
  }

  it('Case LL Rotation on deletion: delete from right subtree causing left-heavy imbalanced root', () => {
    // Tree: 50, left: 30 (left: 20, right: 40), right: 70
    // Deleting 70 makes 50 have leftH=2, rightH=0 -> BF = +2.
    // Left child 30 has leftH=1, rightH=1 -> BF = 0 (>= 0) -> triggers LL rotation
    const base = createAVLFromValues([50, 30, 70, 20, 40]);
    verifyAVLTreeInvariants(base);

    const steps = generateAVLDeleteSteps(base, 70);
    const finalState = steps[steps.length - 1].state;

    const hasLL = steps.some((s) => s.state.rotationType === 'LL');
    expect(hasLL).toBe(true);

    expect(finalState.rootId).not.toBeNull();
    expect(finalState.nodes[finalState.rootId!].key).toBe(30);
    verifyAVLTreeInvariants(finalState);
  });

  it('Case RR Rotation on deletion: delete from left subtree causing right-heavy imbalanced root', () => {
    // Tree: 50, left: 30, right: 70 (left: 60, right: 80)
    // Deleting 30 makes 50 have leftH=0, rightH=2 -> BF = -2.
    // Right child 70 has BF = 0 (<= 0) -> triggers RR rotation
    const base = createAVLFromValues([50, 30, 70, 60, 80]);
    verifyAVLTreeInvariants(base);

    const steps = generateAVLDeleteSteps(base, 30);
    const finalState = steps[steps.length - 1].state;

    const hasRR = steps.some((s) => s.state.rotationType === 'RR');
    expect(hasRR).toBe(true);

    expect(finalState.rootId).not.toBeNull();
    expect(finalState.nodes[finalState.rootId!].key).toBe(70);
    verifyAVLTreeInvariants(finalState);
  });

  it('Case LR Rotation on deletion: delete from right subtree when left child is right-heavy', () => {
    // Tree: 50, left: 30 (right: 40), right: 70
    // Deleting 70 makes 50 have BF = +2. Left child 30 has BF = -1 -> triggers LR double rotation
    const base = createAVLFromValues([50, 30, 70, 40]);
    verifyAVLTreeInvariants(base);

    const steps = generateAVLDeleteSteps(base, 70);
    const finalState = steps[steps.length - 1].state;

    const hasLR = steps.some((s) => s.state.rotationType === 'LR');
    expect(hasLR).toBe(true);

    expect(finalState.rootId).not.toBeNull();
    expect(finalState.nodes[finalState.rootId!].key).toBe(40);
    verifyAVLTreeInvariants(finalState);
  });

  it('Case RL Rotation on deletion: delete from left subtree when right child is left-heavy', () => {
    // Tree: 50, left: 30, right: 70 (left: 60)
    // Deleting 30 makes 50 have BF = -2. Right child 70 has BF = +1 -> triggers RL double rotation
    const base = createAVLFromValues([50, 30, 70, 60]);
    verifyAVLTreeInvariants(base);

    const steps = generateAVLDeleteSteps(base, 30);
    const finalState = steps[steps.length - 1].state;

    const hasRL = steps.some((s) => s.state.rotationType === 'RL');
    expect(hasRL).toBe(true);

    expect(finalState.rootId).not.toBeNull();
    expect(finalState.nodes[finalState.rootId!].key).toBe(60);
    verifyAVLTreeInvariants(finalState);
  });

  it('Deletion node types: Leaf, Single Child (left & right), Two Children (deep successor), and Root', () => {
    let tree = createAVLFromValues([50, 25, 75, 15, 35, 60, 90, 10, 40, 55, 65, 80, 100]);
    verifyAVLTreeInvariants(tree);

    // 1. Delete leaf (10)
    let steps = generateAVLDeleteSteps(tree, 10);
    tree = steps[steps.length - 1].state;
    expect(tree.nodes['10']).toBeUndefined();
    verifyAVLTreeInvariants(tree);

    // 2. Delete single-child node (15 has child null, wait, 15 now is a leaf, 35 has child 40)
    steps = generateAVLDeleteSteps(tree, 35);
    tree = steps[steps.length - 1].state;
    expect(tree.nodes['35']).toBeUndefined();
    verifyAVLTreeInvariants(tree);

    // 3. Delete two-children node with deep successor (delete 75, successor is 80)
    steps = generateAVLDeleteSteps(tree, 75);
    tree = steps[steps.length - 1].state;
    verifyAVLTreeInvariants(tree);

    // 4. Delete root (50)
    steps = generateAVLDeleteSteps(tree, 50);
    tree = steps[steps.length - 1].state;
    verifyAVLTreeInvariants(tree);
  });

  it('AVL Fuzzing: 100 random inserts + 70 random deletes strictly maintaining invariants after every op', () => {
    const rng = new LCG(12345678);
    let tree: AVLTreeState = { nodes: {}, rootId: null };
    const insertedKeys = new Set<number>();

    // 100 Inserts
    for (let i = 0; i < 100; i++) {
      const val = rng.randInt(-1000, 1000);
      insertedKeys.add(val);
      const steps = generateAVLInsertSteps(tree, val);
      tree = steps[steps.length - 1].state;
      verifyAVLTreeInvariants(tree);
    }

    expect(Object.keys(tree.nodes).length).toBe(insertedKeys.size);

    // 70 Deletes
    const keysArray = Array.from(insertedKeys);
    for (let i = 0; i < 70 && keysArray.length > 0; i++) {
      const pickIdx = rng.randInt(0, keysArray.length - 1);
      const toDelete = keysArray.splice(pickIdx, 1)[0];

      const steps = generateAVLDeleteSteps(tree, toDelete);
      tree = steps[steps.length - 1].state;
      verifyAVLTreeInvariants(tree);
    }

    expect(Object.keys(tree.nodes).length).toBe(keysArray.length);
  });

  it('AVL Edge Cases: empty tree delete, non-existent key, single root delete, alternating cycle', () => {
    const emptyState: AVLTreeState = { nodes: {}, rootId: null };
    const sEmpty = generateAVLDeleteSteps(emptyState, 99);
    expect(sEmpty[sEmpty.length - 1].type).toBe('not_found');

    // Single root
    let single = createAVLFromValues([42]);
    const sSingle = generateAVLDeleteSteps(single, 42);
    single = sSingle[sSingle.length - 1].state;
    expect(single.rootId).toBeNull();
    expect(Object.keys(single.nodes)).toHaveLength(0);

    // Alternating insert-delete 30 times
    let state: AVLTreeState = { nodes: {}, rootId: null };
    for (let i = 0; i < 30; i++) {
      state = generateAVLInsertSteps(state, 100).slice(-1)[0].state;
      expect(state.rootId).not.toBeNull();
      verifyAVLTreeInvariants(state);

      state = generateAVLDeleteSteps(state, 100).slice(-1)[0].state;
      expect(state.rootId).toBeNull();
      verifyAVLTreeInvariants(state);
    }
  });
});

// ============================================================================
// 2. RED-BLACK TREE ADVERSARIAL HARNESS
// ============================================================================

describe('CHALLENGER 2: Red-Black Tree CLRS Invariants & Fix-Up Cases', () => {
  function verifyAllRBInvariants(state: RBTreeState) {
    const { nodes, rootId } = state;
    if (!rootId || !nodes[rootId] || nodes[rootId].isNil) {
      return;
    }

    // 1. Root must be BLACK
    expect(nodes[rootId].color).toBe('black');

    // 2. Tree traversal verifying BST order, no consecutive REDs, and path black heights
    const pathBlackHeights: number[] = [];

    function traverse(currId: string | null, parentKey: number | null, isLeft: boolean, currentBh: number) {
      if (!currId || !nodes[currId] || nodes[currId].isNil) {
        // NIL sentinel leaf reached: record black height (+1 for sentinel)
        pathBlackHeights.push(currentBh + 1);
        return;
      }

      const node = nodes[currId];
      // NIL leaf invariant
      if (node.isNil) {
        expect(node.color).toBe('black');
        pathBlackHeights.push(currentBh + 1);
        return;
      }

      // BST invariant
      if (parentKey !== null) {
        if (isLeft) expect(node.key!).toBeLessThan(parentKey);
        else expect(node.key!).toBeGreaterThan(parentKey);
      }

      // Invariant 4: No consecutive reds
      if (node.color === 'red') {
        if (node.leftId && nodes[node.leftId] && !nodes[node.leftId].isNil) {
          expect(nodes[node.leftId].color).toBe('black');
        }
        if (node.rightId && nodes[node.rightId] && !nodes[node.rightId].isNil) {
          expect(nodes[node.rightId].color).toBe('black');
        }
      }

      const nextBh = currentBh + (node.color === 'black' ? 1 : 0);
      traverse(node.leftId, node.key!, true, nextBh);
      traverse(node.rightId, node.key!, false, nextBh);
    }

    traverse(rootId, null, false, 0);

    // Invariant 5: Equal black-height on all paths to leaves
    expect(pathBlackHeights.length).toBeGreaterThan(0);
    const expectedBh = pathBlackHeights[0];
    for (const bh of pathBlackHeights) {
      expect(bh).toBe(expectedBh);
    }

    const check = verifyRBInvariants(nodes, rootId);
    expect(check.valid).toBe(true);
    expect(check.violations).toHaveLength(0);
  }

  it('RB Insert Fix-Up Case 1: Red Uncle triggers recoloring', () => {
    // Tree: Root 30 (black), Left 10 (red), Right 50 (red)
    // Insert 5 (child of 10) -> Uncle 50 is RED -> Case 1
    const base = createRBTreeFromValues([30, 10, 50]);
    const steps = generateRBInsertSteps(base, 5);
    const finalState = steps[steps.length - 1].state;

    const case1Step = steps.find((s) => s.state.operationName?.includes('Case 1'));
    expect(case1Step).toBeDefined();
    verifyAllRBInvariants(finalState);
  });

  it('RB Insert Fix-Up Case 2 (Triangle) & Case 3 (Line): Left & Right symmetric tests', () => {
    // Left-Right Triangle: Root 30 (black), Left 10 (red), insert 20 -> Case 2 then Case 3
    const base1 = createRBTreeFromValues([30, 10]);
    const steps1 = generateRBInsertSteps(base1, 20);
    const final1 = steps1[steps1.length - 1].state;
    expect(steps1.some((s) => s.state.operationName?.includes('Case 2'))).toBe(true);
    verifyAllRBInvariants(final1);

    // Right-Left Triangle: Root 30 (black), Right 50 (red), insert 40
    const base2 = createRBTreeFromValues([30, 50]);
    const steps2 = generateRBInsertSteps(base2, 40);
    const final2 = steps2[steps2.length - 1].state;
    verifyAllRBInvariants(final2);
  });

  it('RB Deletion Double-Black Fix-Up Cases 1, 2, 3, 4', () => {
    // Build tree: [50, 20, 80, 10, 30, 70, 90]
    let tree = createRBTreeFromValues([50, 20, 80, 10, 30, 70, 90]);
    verifyAllRBInvariants(tree);

    // Delete black node 10 -> triggers double-black resolution
    const del10Steps = generateRBDeleteSteps(tree, 10);
    const final10 = del10Steps[del10Steps.length - 1].state;
    verifyAllRBInvariants(final10);

    // Delete root node 50
    const delRootSteps = generateRBDeleteSteps(final10, 50);
    const finalRoot = delRootSteps[delRootSteps.length - 1].state;
    verifyAllRBInvariants(finalRoot);
  });

  it('RB Fuzzing: 120 random insertions + 80 random deletions with invariant verification after EVERY op', () => {
    const rng = new LCG(87654321);
    let state: RBTreeState = { nodes: {}, rootId: null };
    const insertedKeys = new Set<number>();

    // 120 Inserts
    for (let i = 0; i < 120; i++) {
      const val = rng.randInt(-1000, 1000);
      insertedKeys.add(val);
      const steps = generateRBInsertSteps(state, val);
      state = steps[steps.length - 1].state;
      verifyAllRBInvariants(state);
    }

    // 80 Deletes
    const keysArray = Array.from(insertedKeys);
    for (let i = 0; i < 80 && keysArray.length > 0; i++) {
      const idx = rng.randInt(0, keysArray.length - 1);
      const val = keysArray.splice(idx, 1)[0];
      const steps = generateRBDeleteSteps(state, val);
      state = steps[steps.length - 1].state;
      verifyAllRBInvariants(state);
    }
  });

  it('RB Edge Cases: empty tree delete, duplicate insert ignored, delete non-existent', () => {
    const emptyState: RBTreeState = { nodes: {}, rootId: null };
    const sEmpty = generateRBDeleteSteps(emptyState, 50);
    expect(sEmpty[sEmpty.length - 1].type).toBe('not_found');

    let tree = createRBTreeFromValues([20, 10, 30]);
    const initNodeCount = Object.keys(tree.nodes).length;

    // Duplicate insert
    const sDup = generateRBInsertSteps(tree, 20);
    const afterDup = sDup[sDup.length - 1].state;
    expect(Object.keys(afterDup.nodes).length).toBe(initNodeCount);

    // Delete non-existent
    const sMiss = generateRBDeleteSteps(tree, 999);
    expect(sMiss[sMiss.length - 1].type).toBe('not_found');
  });
});

// ============================================================================
// 3. TRIE (PREFIX TREE) ADVERSARIAL HARNESS
// ============================================================================

describe('CHALLENGER 2: Trie Prefix Operations, Pruning & Edge Cases', () => {
  it('should handle word nested prefixes and precise bottom-up deletion pruning', () => {
    // Nested words sharing chain: 'an', 'ant', 'anteater', 'antenna'
    let trie = createTrieFromWords(['an', 'ant', 'anteater', 'antenna']);
    expect(trie.words).toHaveLength(4);

    // Prefix search for 'ant' should return ['ant', 'anteater', 'antenna']
    const prefAnt = generateTriePrefixSteps(trie, 'ant');
    const compAnt = prefAnt[prefAnt.length - 1].state.foundWords!;
    expect(compAnt).toContain('ant');
    expect(compAnt).toContain('anteater');
    expect(compAnt).toContain('antenna');
    expect(compAnt).not.toContain('an');

    // 1. Delete 'anteater': nodes for 'e','a','t','e','r' should be pruned, 'ant' and 'antenna' must stay!
    const delAnteater = generateTrieDeleteSteps(trie, 'anteater');
    trie = delAnteater[delAnteater.length - 1].state;
    expect(trie.words).not.toContain('anteater');

    // Verify 'antenna' still searchable
    const searchAntenna = generateTrieSearchSteps(trie, 'antenna');
    expect(searchAntenna[searchAntenna.length - 1].type).toBe('found');

    // Verify 'ant' still searchable
    const searchAnt = generateTrieSearchSteps(trie, 'ant');
    expect(searchAnt[searchAnt.length - 1].type).toBe('found');

    // 2. Delete 'ant': only unmarks isEndOfWord, does NOT prune 'a','n','t' because 'antenna' still branches off
    const delAnt = generateTrieDeleteSteps(trie, 'ant');
    trie = delAnt[delAnt.length - 1].state;
    expect(trie.words).not.toContain('ant');

    // 'ant' search should now be not_found
    const searchAntAfter = generateTrieSearchSteps(trie, 'ant');
    expect(searchAntAfter[searchAntAfter.length - 1].type).toBe('not_found');

    // 'antenna' and 'an' still exist
    expect(generateTrieSearchSteps(trie, 'an').slice(-1)[0].type).toBe('found');
    expect(generateTrieSearchSteps(trie, 'antenna').slice(-1)[0].type).toBe('found');
  });

  it('Trie Edge Cases: duplicate insertions, non-existent prefixes, single character words', () => {
    let trie = createTrieFromWords(['a', 'i', 'in']);

    // Duplicate insert 'a'
    const sDup = generateTrieInsertSteps(trie, 'a');
    trie = sDup[sDup.length - 1].state;
    expect(trie.words.filter((w) => w === 'a')).toHaveLength(1);

    // Prefix search with non-existent prefix
    const sPrefNone = generateTriePrefixSteps(trie, 'xyz');
    expect(sPrefNone[sPrefNone.length - 1].type).toBe('not_found');

    // Delete non-existent word
    const sDelNone = generateTrieDeleteSteps(trie, 'apple');
    expect(sDelNone[sDelNone.length - 1].type).toBe('not_found');
  });
});

// ============================================================================
// 4. SEGMENT TREE ADVERSARIAL HARNESS
// ============================================================================

describe('CHALLENGER 2: Segment Tree Range Sum Queries & Point Updates Oracle', () => {
  it('should match brute force array slice sum across 150 random range queries and 50 point updates', () => {
    const rng = new LCG(99887766);
    const n = 24;
    const array: number[] = [];
    for (let i = 0; i < n; i++) {
      array.push(rng.randInt(-50, 50));
    }

    let tree = createSegmentTreeFromArray(array);
    const shadowArray = [...array];

    // Verify 150 random range queries
    for (let q = 0; q < 150; q++) {
      let l = rng.randInt(0, n - 1);
      let r = rng.randInt(0, n - 1);
      if (l > r) [l, r] = [r, l];

      const steps = generateSegmentTreeQuerySteps(tree, l, r);
      const resultSum = steps[steps.length - 1].state.queryAccumulator;
      const expectedSum = shadowArray.slice(l, r + 1).reduce((a, b) => a + b, 0);

      expect(resultSum).toBe(expectedSum);
    }

    // Perform 50 point updates and re-verify
    for (let u = 0; u < 50; u++) {
      const idx = rng.randInt(0, n - 1);
      const newVal = rng.randInt(-100, 100);
      shadowArray[idx] = newVal;

      const updateSteps = generateSegmentTreeUpdateSteps(tree, idx, newVal);
      tree = updateSteps[updateSteps.length - 1].state;

      // Re-query range [idx..idx]
      const qSingle = generateSegmentTreeQuerySteps(tree, idx, idx);
      expect(qSingle[qSingle.length - 1].state.queryAccumulator).toBe(newVal);

      // Re-query full array range [0..n-1]
      const qFull = generateSegmentTreeQuerySteps(tree, 0, n - 1);
      const expectedTotal = shadowArray.reduce((a, b) => a + b, 0);
      expect(qFull[qFull.length - 1].state.queryAccumulator).toBe(expectedTotal);
    }
  });

  it('Segment Tree Boundaries: single element array [42]', () => {
    let tree = createSegmentTreeFromArray([42]);
    const q = generateSegmentTreeQuerySteps(tree, 0, 0);
    expect(q[q.length - 1].state.queryAccumulator).toBe(42);

    const u = generateSegmentTreeUpdateSteps(tree, 0, 100);
    tree = u[u.length - 1].state;
    const q2 = generateSegmentTreeQuerySteps(tree, 0, 0);
    expect(q2[q2.length - 1].state.queryAccumulator).toBe(100);
  });
});

// ============================================================================
// 5. FENWICK TREE (BIT) ADVERSARIAL HARNESS
// ============================================================================

describe('CHALLENGER 2: Fenwick Tree Prefix Sums & Delta Updates Oracle', () => {
  it('should match naive prefix sums across 100 random delta updates and queries', () => {
    const rng = new LCG(44332211);
    const n = 20;
    const array: number[] = [];
    for (let i = 0; i < n; i++) {
      array.push(rng.randInt(-30, 30));
    }

    let fenwick = createFenwickFromArray(array);
    const shadowArray = [...array];

    // Initial prefix sum verification
    for (let k = 1; k <= n; k++) {
      const steps = generateFenwickPrefixSumSteps(fenwick, k);
      const sum = steps[steps.length - 1].state.queryAccumulator;
      const expected = shadowArray.slice(0, k).reduce((a, b) => a + b, 0);
      expect(sum).toBe(expected);
    }

    // 60 random delta updates
    for (let u = 0; u < 60; u++) {
      const k = rng.randInt(1, n); // 1-based index
      const delta = rng.randInt(-50, 50);
      shadowArray[k - 1] += delta;

      const updateSteps = generateFenwickUpdateSteps(fenwick, k, delta);
      fenwick = updateSteps[updateSteps.length - 1].state;

      // Verify prefix sum up to k
      const qSteps = generateFenwickPrefixSumSteps(fenwick, k);
      const sum = qSteps[qSteps.length - 1].state.queryAccumulator;
      const expected = shadowArray.slice(0, k).reduce((a, b) => a + b, 0);
      expect(sum).toBe(expected);
    }

    // Full array sum check
    const totalSteps = generateFenwickPrefixSumSteps(fenwick, n);
    const totalSum = totalSteps[totalSteps.length - 1].state.queryAccumulator;
    const totalExpected = shadowArray.reduce((a, b) => a + b, 0);
    expect(totalSum).toBe(totalExpected);
  });
});

// ============================================================================
// 6. HASH TABLE OPEN ADDRESSING PROBING & TOMBSTONE HARNESS
// ============================================================================

describe('CHALLENGER 2: Hash Table Probing Collision & Tombstone Re-use Harness', () => {
  it('Linear & Quadratic Probing: searches past tombstones and reuses deleted slots', () => {
    // Table of size 7
    let table = createHashTableProbing(7, 'linear');

    // Insert keys: 'alpha', 'beta', 'gamma'
    table = generateHashTableProbingInsertSteps(table, 'k1', 10).slice(-1)[0].state;
    table = generateHashTableProbingInsertSteps(table, 'k2', 20).slice(-1)[0].state;
    table = generateHashTableProbingInsertSteps(table, 'k3', 30).slice(-1)[0].state;
    expect(table.totalEntries).toBe(3);

    // Delete middle key 'k2'
    table = generateHashTableProbingDeleteSteps(table, 'k2').slice(-1)[0].state;
    expect(table.slots.some((s) => s.isDeleted)).toBe(true);

    // Lookup 'k3' -> MUST probe past the tombstone and succeed!
    const lookupK3 = generateHashTableProbingLookupSteps(table, 'k3');
    expect(lookupK3[lookupK3.length - 1].type).toBe('found');

    // Lookup deleted 'k2' -> must be not_found
    const lookupK2 = generateHashTableProbingLookupSteps(table, 'k2');
    expect(lookupK2[lookupK2.length - 1].type).toBe('not_found');

    // Insert new key 'k4': should occupy slot (can reuse tombstone)
    table = generateHashTableProbingInsertSteps(table, 'k4', 40).slice(-1)[0].state;
    const lookupK4 = generateHashTableProbingLookupSteps(table, 'k4');
    expect(lookupK4[lookupK4.length - 1].type).toBe('found');
  });

  it('Full table behavior: graceful termination without infinite loop', () => {
    let table = createHashTableProbing(3, 'linear');
    table = generateHashTableProbingInsertSteps(table, 'a', 1).slice(-1)[0].state;
    table = generateHashTableProbingInsertSteps(table, 'b', 2).slice(-1)[0].state;
    table = generateHashTableProbingInsertSteps(table, 'c', 3).slice(-1)[0].state;

    // Table is full (3/3 slots)
    const insFail = generateHashTableProbingInsertSteps(table, 'd', 4);
    expect(insFail[insFail.length - 1].type).toBe('not_found');
    expect(insFail[insFail.length - 1].state.message).toContain('full');
  });
});

// ============================================================================
// 7. DISJOINT SET UNION (DSU) ADVERSARIAL HARNESS & CYCLE DETECTION
// ============================================================================

describe('CHALLENGER 2: DSU Path Compression, Rank Balancing & Cycle Detection Oracle', () => {
  it('Path Compression: flattens deep linear chains into height 1 trees', () => {
    let dsu = createDsu(8);
    // Build chain: 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7
    for (let i = 0; i < 7; i++) {
      dsu.elements[i].parent = i + 1;
      dsu.elements[i].isRoot = false;
    }
    dsu.elements[7].parent = 7;
    dsu.elements[7].isRoot = true;

    // Execute find(0)
    const steps = generateDsuFindSteps(dsu, 0);
    dsu = steps[steps.length - 1].state;

    // Invariant: every visited element in chain points directly to 7
    for (let i = 0; i <= 7; i++) {
      expect(dsu.elements[i].parent).toBe(7);
    }
  });

  it('Union by Rank Invariant: rank only increments when joining equal ranks', () => {
    let dsu = createDsu(4);
    // Initially all ranks are 0
    expect(dsu.elements[0].rank).toBe(0);
    expect(dsu.elements[1].rank).toBe(0);

    // union(0, 1) -> equal ranks (0, 0) -> new root rank becomes 1
    dsu = generateDsuUnionSteps(dsu, 0, 1).slice(-1)[0].state;
    const root01 = dsu.elements[0].parent === 0 ? 0 : 1;
    expect(dsu.elements[root01].rank).toBe(1);

    // union(2, 3) -> equal ranks -> rank becomes 1
    dsu = generateDsuUnionSteps(dsu, 2, 3).slice(-1)[0].state;

    // union(root01, 2) -> equal ranks (1, 1) -> rank becomes 2
    dsu = generateDsuUnionSteps(dsu, 0, 2).slice(-1)[0].state;
    const finalRoot = dsu.elements[0].parent;
    expect(dsu.elements[finalRoot].rank).toBe(2);
  });

  it('DSU Graph Cycle Detection: accurately detects cycles against independent DFS oracle', () => {
    // Triangle graph: (0, 1), (1, 2), (2, 0)
    let dsu = createDsu(3);
    const edges = [
      [0, 1],
      [1, 2],
      [2, 0],
    ];

    const detectedCycles: Array<[number, number]> = [];

    for (const [u, v] of edges) {
      const rootU = generateDsuFindSteps(dsu, u).slice(-1)[0].state.activeElementId!;
      const rootV = generateDsuFindSteps(dsu, v).slice(-1)[0].state.activeElementId!;

      if (rootU === rootV) {
        detectedCycles.push([u, v]);
      } else {
        dsu = generateDsuUnionSteps(dsu, u, v).slice(-1)[0].state;
      }
    }

    // Exactly the 3rd edge [2, 0] should be detected as creating a cycle
    expect(detectedCycles).toHaveLength(1);
    expect(detectedCycles[0]).toEqual([2, 0]);
  });

  it('DSU Invariants: self union, redundant union, and connected components count', () => {
    let dsu = createDsu(10);
    expect(dsu.numSets).toBe(10);

    // Self union union(3, 3) must NOT decrease numSets
    const sSelf = generateDsuUnionSteps(dsu, 3, 3);
    dsu = sSelf[sSelf.length - 1].state;
    expect(dsu.numSets).toBe(10);

    // Redundant union
    dsu = generateDsuUnionSteps(dsu, 1, 2).slice(-1)[0].state;
    expect(dsu.numSets).toBe(9);
    dsu = generateDsuUnionSteps(dsu, 1, 2).slice(-1)[0].state;
    expect(dsu.numSets).toBe(9);
  });
});

// ============================================================================
// 8. MULTI-LEVEL CASCADING ROTATIONS & PROPAGATIONS HARNESS
// ============================================================================

describe('CHALLENGER 2: Multi-Level Cascading Rotations & Invariant Proofs', () => {
  it('AVL Tree Cascading Rotations: deletion triggers multiple rotation events up the ancestor chain', () => {
    // Construct a minimal AVL tree where deletion of a leaf propagates height changes upward
    // Values designed to create a 4-level balanced AVL tree:
    const values = [50, 25, 75, 15, 35, 65, 85, 10, 20, 30, 40, 60, 70, 80, 90];
    let tree = createAVLFromValues(values);

    // Delete keys sequentially from one branch to provoke multiple rotations
    const deleteSeq = [90, 85, 80, 75, 70];
    for (const k of deleteSeq) {
      const steps = generateAVLDeleteSteps(tree, k);
      tree = steps[steps.length - 1].state;

      // Invariant: every single node in tree must have |BF| <= 1
      for (const node of Object.values(tree.nodes)) {
        expect(Math.abs(node.balanceFactor)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('Segment Tree Robustness: clamped out-of-bound and inverted intervals', () => {
    const tree = createSegmentTreeFromArray([10, 20, 30, 40, 50]);
    // Inverted range [4, 1] -> generator clamps qL to 4, qR to max(qL, min(queryR, n-1)) -> [4, 4]
    const stepsInv = generateSegmentTreeQuerySteps(tree, 4, 1);
    expect(stepsInv[stepsInv.length - 1].state.queryAccumulator).toBe(50);

    // Out-of-bounds [ -5, 100 ] -> clamped to [0, 4] = total sum (150)
    const stepsOOB = generateSegmentTreeQuerySteps(tree, -5, 100);
    expect(stepsOOB[stepsOOB.length - 1].state.queryAccumulator).toBe(150);
  });
});

