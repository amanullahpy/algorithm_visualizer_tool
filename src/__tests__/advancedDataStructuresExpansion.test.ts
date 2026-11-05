import { describe, it, expect } from 'vitest';
import {
  createAVLFromValues,
  generateAVLInsertSteps,
  generateAVLDeleteSteps,
  AVLTreeState,
} from '@/engine/algorithms/dataStructures/avlTree';
import {
  createRBTreeFromValues,
  generateRBInsertSteps,
  generateRBDeleteSteps,
  verifyRBInvariants,
  computeBlackHeight,
  RBTreeState,
} from '@/engine/algorithms/dataStructures/redBlackTree';
import {
  createTrieFromWords,
  generateTrieInsertSteps,
  generateTrieSearchSteps,
  generateTriePrefixSteps,
  generateTrieDeleteSteps,
} from '@/engine/algorithms/dataStructures/trie';
import {
  createSegmentTreeFromArray,
  generateSegmentTreeBuildSteps,
  generateSegmentTreeQuerySteps,
  generateSegmentTreeUpdateSteps,
} from '@/engine/algorithms/dataStructures/segmentTree';
import {
  createFenwickFromArray,
  generateFenwickBuildSteps,
  generateFenwickPrefixSumSteps,
  generateFenwickUpdateSteps,
} from '@/engine/algorithms/dataStructures/fenwickTree';
import {
  createDsu,
  generateDsuFindSteps,
  generateDsuUnionSteps,
} from '@/engine/algorithms/dataStructures/disjointSetUnion';
import {
  createHashTableProbing,
  generateHashTableProbingInsertSteps,
  generateHashTableProbingLookupSteps,
  generateHashTableProbingDeleteSteps,
} from '@/engine/algorithms/dataStructures/hashTableProbing';

describe('Advanced Data Structures Expansion Suite', () => {
  // ==========================================
  // 1. AVL Tree Deletion & Rebalancing Invariants
  // ==========================================
  describe('AVL Tree Deletion & Balance Invariants', () => {
    function verifyAllAVLBalanceFactors(state: AVLTreeState) {
      for (const [id, node] of Object.entries(state.nodes)) {
        expect(Math.abs(node.balanceFactor)).toBeLessThanOrEqual(1);
      }
    }

    it('should delete leaf node and preserve |BF| <= 1', () => {
      let state = createAVLFromValues([50, 25, 75, 10, 30]);
      verifyAllAVLBalanceFactors(state);

      const delSteps = generateAVLDeleteSteps(state, 10);
      expect(delSteps.length).toBeGreaterThan(0);
      const finalState = delSteps[delSteps.length - 1].state;
      expect(finalState.nodes[10]).toBeUndefined();
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should delete single-child node and preserve balance', () => {
      let state = createAVLFromValues([50, 25, 75, 10]);
      const delSteps = generateAVLDeleteSteps(state, 25);
      const finalState = delSteps[delSteps.length - 1].state;
      expect(finalState.nodes['25']).toBeUndefined();
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should delete two-child node using in-order successor', () => {
      let state = createAVLFromValues([50, 25, 75, 15, 35, 60, 85]);
      verifyAllAVLBalanceFactors(state);

      // Delete root 50 (two children)
      const delSteps = generateAVLDeleteSteps(state, 50);
      const finalState = delSteps[delSteps.length - 1].state;
      // Root key should have changed to successor (60)
      expect(finalState.rootId).not.toBeNull();
      const rootNode = finalState.nodes[finalState.rootId!];
      expect(rootNode.key).toBe(60);
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should trigger Left-Left (LL) Right Rotation upon deletion', () => {
      // Build tree [50, 25, 75, 15, 35], delete 75 -> Left-heavy on 50 -> LL rotation
      const state = createAVLFromValues([50, 25, 75, 15, 35]);
      const delSteps = generateAVLDeleteSteps(state, 75);
      const finalState = delSteps[delSteps.length - 1].state;

      const hasLL = delSteps.some((s) => s.state.rotationType === 'LL');
      expect(hasLL).toBe(true);
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should trigger Right-Right (RR) Left Rotation upon deletion', () => {
      // Build tree [50, 25, 75, 60, 85], delete 25 -> Right-heavy on 50 -> RR rotation
      const state = createAVLFromValues([50, 25, 75, 60, 85]);
      const delSteps = generateAVLDeleteSteps(state, 25);
      const finalState = delSteps[delSteps.length - 1].state;

      const hasRR = delSteps.some((s) => s.state.rotationType === 'RR');
      expect(hasRR).toBe(true);
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should trigger Left-Right (LR) Double Rotation upon deletion', () => {
      // Build tree [50, 25, 75, 35], delete 75 -> LR rotation
      const state = createAVLFromValues([50, 25, 75, 35]);
      const delSteps = generateAVLDeleteSteps(state, 75);
      const finalState = delSteps[delSteps.length - 1].state;

      const hasLR = delSteps.some((s) => s.state.rotationType === 'LR');
      expect(hasLR).toBe(true);
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should trigger Right-Left (RL) Double Rotation upon deletion', () => {
      // Build tree [50, 25, 75, 60], delete 25 -> RL rotation
      const state = createAVLFromValues([50, 25, 75, 60]);
      const delSteps = generateAVLDeleteSteps(state, 25);
      const finalState = delSteps[delSteps.length - 1].state;

      const hasRL = delSteps.some((s) => s.state.rotationType === 'RL');
      expect(hasRL).toBe(true);
      verifyAllAVLBalanceFactors(finalState);
    });

    it('should gracefully handle deletion on empty tree and non-existent key', () => {
      const emptyState = { nodes: {}, rootId: null };
      const steps1 = generateAVLDeleteSteps(emptyState, 42);
      expect(steps1[0].type).toBe('not_found');

      const filled = createAVLFromValues([10, 20, 30]);
      const steps2 = generateAVLDeleteSteps(filled, 999);
      expect(steps2[steps2.length - 1].type).toBe('not_found');
    });
  });

  // ==========================================
  // 2. Red-Black Tree Invariants & Fixups
  // ==========================================
  describe('Red-Black Tree Insertion, Deletion & CLRS Invariants', () => {
    it('should maintain all 5 CLRS Red-Black invariants across sequential insertions', () => {
      const keys = [10, 20, 30, 15, 25, 5, 1, 50, 45, 60];
      let state: RBTreeState = { nodes: {}, rootId: null };

      for (const k of keys) {
        const steps = generateRBInsertSteps(state, k);
        state = steps[steps.length - 1].state;

        const check = verifyRBInvariants(state.nodes, state.rootId);
        expect(check.valid).toBe(true);
        expect(check.violations).toHaveLength(0);
        expect(computeBlackHeight(state.nodes, state.rootId)).toBeGreaterThan(0);
      }
    });

    it('should correctly handle Case 1 Red-Uncle recoloring', () => {
      // Tree [20, 10, 30]: 20 is black root, 10 & 30 are red children. Insert 5 under 10 -> parent (10) & uncle (30) both RED -> Case 1
      const base = createRBTreeFromValues([20, 10, 30]);
      const steps = generateRBInsertSteps(base, 5);
      const finalState = steps[steps.length - 1].state;

      const hasCase1 = steps.some((s) => s.state.operationName?.includes('Case 1'));
      expect(hasCase1).toBe(true);
      expect(verifyRBInvariants(finalState.nodes, finalState.rootId).valid).toBe(true);
    });

    it('should correctly handle Case 2 & Case 3 rotations (triangle and line)', () => {
      // Triangle: [30, 10], insert 20 -> left rotate on 10, right rotate on 30
      const base = createRBTreeFromValues([30, 10]);
      const steps = generateRBInsertSteps(base, 20);
      const finalState = steps[steps.length - 1].state;

      const hasCase2 = steps.some((s) => s.state.operationName?.includes('Case 2'));
      const hasCase3 = steps.some((s) => s.state.operationName?.includes('Case 3'));
      expect(hasCase2 || hasCase3).toBe(true);
      expect(verifyRBInvariants(finalState.nodes, finalState.rootId).valid).toBe(true);
    });

    it('should maintain invariants across deletion with double-black fixup', () => {
      let state = createRBTreeFromValues([50, 25, 75, 10, 35, 65, 90]);
      expect(verifyRBInvariants(state.nodes, state.rootId).valid).toBe(true);

      // Delete node 10 (triggers double-black handling if black)
      const delSteps = generateRBDeleteSteps(state, 10);
      const finalState = delSteps[delSteps.length - 1].state;

      expect(verifyRBInvariants(finalState.nodes, finalState.rootId).valid).toBe(true);
    });

    it('should handle deletion of root node and consecutive deletions', () => {
      let state = createRBTreeFromValues([40, 20, 60]);
      const delRootSteps = generateRBDeleteSteps(state, 40);
      state = delRootSteps[delRootSteps.length - 1].state;

      expect(verifyRBInvariants(state.nodes, state.rootId).valid).toBe(true);
      expect(state.nodes[state.rootId!].color).toBe('black');
    });
  });

  // ==========================================
  // 3. Trie (Prefix Tree)
  // ==========================================
  describe('Trie (Prefix Tree) Operations', () => {
    it('should insert words, search exact words, and check prefixes', () => {
      const trie = createTrieFromWords(['apple', 'app', 'application', 'ball', 'bat']);
      expect(trie.words).toContain('apple');
      expect(trie.words).toContain('app');

      // Exact search for existing word
      const searchApp = generateTrieSearchSteps(trie, 'app');
      expect(searchApp[searchApp.length - 1].type).toBe('found');

      // Exact search for non-existing word with common prefix
      const searchAppl = generateTrieSearchSteps(trie, 'appl');
      expect(searchAppl[searchAppl.length - 1].type).toBe('not_found');

      // Prefix search
      const prefixApp = generateTriePrefixSteps(trie, 'app');
      expect(prefixApp[prefixApp.length - 1].type).toBe('found');
      const foundCompletions = prefixApp[prefixApp.length - 1].state.foundWords;
      expect(foundCompletions).toContain('app');
      expect(foundCompletions).toContain('apple');
      expect(foundCompletions).toContain('application');
    });

    it('should delete words and prune unused branches bottom-up', () => {
      let trie = createTrieFromWords(['cart', 'car']);
      const initNodeCount = Object.keys(trie.nodes).length;

      // Delete "cart" -> 't' node should be pruned, 'car' remains
      const delSteps = generateTrieDeleteSteps(trie, 'cart');
      trie = delSteps[delSteps.length - 1].state;
      expect(trie.words).not.toContain('cart');
      expect(trie.words).toContain('car');

      // Verify "car" is still found
      const searchCar = generateTrieSearchSteps(trie, 'car');
      expect(searchCar[searchCar.length - 1].type).toBe('found');

      // Node count should be reduced due to pruning 't'
      expect(Object.keys(trie.nodes).length).toBeLessThan(initNodeCount);
    });

    it('should return not_found when deleting non-existent word', () => {
      const trie = createTrieFromWords(['hello']);
      const delSteps = generateTrieDeleteSteps(trie, 'world');
      expect(delSteps[delSteps.length - 1].type).toBe('not_found');
    });
  });

  // ==========================================
  // 4. Segment Tree
  // ==========================================
  describe('Segment Tree Range Queries & Point Updates', () => {
    it('should build tree correctly and match brute-force range sums', () => {
      const arr = [2, 1, 5, 3, 4, 7, 2, 6];
      const treeState = createSegmentTreeFromArray(arr);

      // Root value should equal sum of all elements
      const totalExpected = arr.reduce((a, b) => a + b, 0);
      expect(treeState.nodes[treeState.rootId!].value).toBe(totalExpected);

      // Test multiple range queries
      const testRanges = [
        [0, 2], // 2 + 1 + 5 = 8
        [1, 5], // 1 + 5 + 3 + 4 + 7 = 20
        [3, 7], // 3 + 4 + 7 + 2 + 6 = 22
        [4, 4], // 4
      ];

      for (const [l, r] of testRanges) {
        const querySteps = generateSegmentTreeQuerySteps(treeState, l, r);
        const finalStep = querySteps[querySteps.length - 1];
        const bruteExpected = arr.slice(l, r + 1).reduce((a, b) => a + b, 0);
        expect(finalStep.state.queryAccumulator).toBe(bruteExpected);
      }
    });

    it('should correctly propagate point update from leaf up to root', () => {
      const arr = [1, 3, 5, 7, 9, 11];
      let treeState = createSegmentTreeFromArray(arr);
      const initialRootSum = arr.reduce((a, b) => a + b, 0); // 36
      expect(treeState.nodes[treeState.rootId!].value).toBe(initialRootSum);

      // Update arr[2] from 5 to 15 (delta +10)
      const updateSteps = generateSegmentTreeUpdateSteps(treeState, 2, 15);
      treeState = updateSteps[updateSteps.length - 1].state;

      expect(treeState.array[2]).toBe(15);
      expect(treeState.nodes[treeState.rootId!].value).toBe(initialRootSum + 10);

      // Verify query on updated range [1..3] -> 3 + 15 + 7 = 25
      const querySteps = generateSegmentTreeQuerySteps(treeState, 1, 3);
      expect(querySteps[querySteps.length - 1].state.queryAccumulator).toBe(25);
    });
  });

  // ==========================================
  // 5. Fenwick Tree (Binary Indexed Tree / BIT)
  // ==========================================
  describe('Fenwick Tree Prefix Sums & Point Updates', () => {
    it('should build Fenwick tree and calculate exact prefix sums via LSB hops', () => {
      const arr = [3, 2, -1, 6, 5, 4, -3, 3];
      const fenwick = createFenwickFromArray(arr);

      // Test prefix sums up to index k (1-based)
      for (let k = 1; k <= arr.length; k++) {
        const querySteps = generateFenwickPrefixSumSteps(fenwick, k);
        const finalStep = querySteps[querySteps.length - 1];
        const expectedPrefix = arr.slice(0, k).reduce((a, b) => a + b, 0);
        expect(finalStep.state.queryAccumulator).toBe(expectedPrefix);
      }
    });

    it('should update element with delta and update all covering intervals', () => {
      const arr = [1, 2, 3, 4, 5];
      let fenwick = createFenwickFromArray(arr);

      // Add +10 to 1-based index 3 (originally 3, now 13)
      const updateSteps = generateFenwickUpdateSteps(fenwick, 3, 10);
      fenwick = updateSteps[updateSteps.length - 1].state;
      expect(fenwick.array[2]).toBe(13);

      // Query prefix sum [1..3] -> 1 + 2 + 13 = 16
      const q3 = generateFenwickPrefixSumSteps(fenwick, 3);
      expect(q3[q3.length - 1].state.queryAccumulator).toBe(16);

      // Query prefix sum [1..5] -> 1 + 2 + 13 + 4 + 5 = 25
      const q5 = generateFenwickPrefixSumSteps(fenwick, 5);
      expect(q5[q5.length - 1].state.queryAccumulator).toBe(25);
    });
  });

  // ==========================================
  // 6. Disjoint Set Union (DSU)
  // ==========================================
  describe('Disjoint Set Union (DSU) Operations', () => {
    it('should initialize n disjoint sets and merge components by rank', () => {
      let dsu = createDsu(6);
      expect(dsu.numSets).toBe(6);

      // union(0, 1) -> 5 sets
      const u1 = generateDsuUnionSteps(dsu, 0, 1);
      dsu = u1[u1.length - 1].state;
      expect(dsu.numSets).toBe(5);

      // union(2, 3) -> 4 sets
      const u2 = generateDsuUnionSteps(dsu, 2, 3);
      dsu = u2[u2.length - 1].state;
      expect(dsu.numSets).toBe(4);

      // union(0, 2) -> merges {0, 1} and {2, 3} -> 3 sets
      const u3 = generateDsuUnionSteps(dsu, 0, 2);
      dsu = u3[u3.length - 1].state;
      expect(dsu.numSets).toBe(3);

      // Elements 1 and 3 should now share identical root
      const find1 = generateDsuFindSteps(dsu, 1);
      const find3 = generateDsuFindSteps(dsu, 3);
      const root1 = find1[find1.length - 1].state.activeElementId;
      const root3 = find3[find3.length - 1].state.activeElementId;
      expect(root1).toBe(root3);
    });

    it('should flatten deep chains via Path Compression', () => {
      let dsu = createDsu(5);
      // Manually chain: 0 -> 1 -> 2 -> 3
      dsu.elements[0].parent = 1;
      dsu.elements[1].parent = 2;
      dsu.elements[2].parent = 3;
      dsu.elements[3].parent = 3;

      // Executing find(0) should compress path so parent[0] == 3 and parent[1] == 3
      const findSteps = generateDsuFindSteps(dsu, 0);
      dsu = findSteps[findSteps.length - 1].state;

      expect(dsu.elements[0].parent).toBe(3);
      expect(dsu.elements[1].parent).toBe(3);
      expect(dsu.elements[2].parent).toBe(3);
    });
  });

  // ==========================================
  // 7. Hash Table Open Addressing (Probing)
  // ==========================================
  describe('Hash Table Open Addressing (Linear & Quadratic Probing)', () => {
    it('should insert and resolve collisions with linear probing', () => {
      let table = createHashTableProbing(5, 'linear');
      const ins1 = generateHashTableProbingInsertSteps(table, 'cat', 10);
      table = ins1[ins1.length - 1].state;
      const ins2 = generateHashTableProbingInsertSteps(table, 'dog', 20);
      table = ins2[ins2.length - 1].state;

      expect(table.totalEntries).toBe(2);

      const findSteps = generateHashTableProbingLookupSteps(table, 'cat');
      expect(findSteps[findSteps.length - 1].type).toBe('found');
    });

    it('should delete with tombstone markers and allow probing past tombstones', () => {
      let table = createHashTableProbing(5, 'linear');
      const ins1 = generateHashTableProbingInsertSteps(table, 'a', 1);
      table = ins1[ins1.length - 1].state;
      const ins2 = generateHashTableProbingInsertSteps(table, 'b', 2);
      table = ins2[ins2.length - 1].state;

      // Delete 'a' -> marked as tombstone [DELETED]
      const delSteps = generateHashTableProbingDeleteSteps(table, 'a');
      table = delSteps[delSteps.length - 1].state;
      expect(table.slots.some((s) => s.isDeleted)).toBe(true);

      // Lookup 'b' still finds 'b' even though 'a' was deleted
      const lookupB = generateHashTableProbingLookupSteps(table, 'b');
      expect(lookupB[lookupB.length - 1].type).toBe('found');
    });
  });
});
