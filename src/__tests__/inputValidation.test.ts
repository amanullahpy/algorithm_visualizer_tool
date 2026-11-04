import { describe, it, expect } from 'vitest';
import {
  parseNumberArray,
  validateSearchTarget,
  validateGraphInput,
  validateTreeInput,
  formatNumberArray,
  generateRandomArray,
  generateAlmostSortedArray,
  generateReverseSortedArray,
  generateDuplicateArray,
  generateSearchTarget,
  generateRandomGraph,
  generateRandomTree,
} from '../engine/utils';

describe('Custom Input Validation Utilities', () => {
  describe('parseNumberArray', () => {
    it('parses valid comma-separated integer strings', () => {
      const res = parseNumberArray('10, 20, 30, 40');
      expect(res.isValid).toBe(true);
      expect(res.data).toEqual([10, 20, 30, 40]);
      expect(res.error).toBeUndefined();
    });

    it('parses valid space-separated and semicolon-separated strings', () => {
      const spaceRes = parseNumberArray('5 12 99 3');
      expect(spaceRes.isValid).toBe(true);
      expect(spaceRes.data).toEqual([5, 12, 99, 3]);

      const semiRes = parseNumberArray('1; 2; 3; 4');
      expect(semiRes.isValid).toBe(true);
      expect(semiRes.data).toEqual([1, 2, 3, 4]);
    });

    it('handles mixed delimiters, extra whitespace, and leading/trailing separators', () => {
      const res = parseNumberArray(' , 10 ;  20 ,  30   40; ');
      expect(res.isValid).toBe(true);
      expect(res.data).toEqual([10, 20, 30, 40]);
    });

    it('handles negative numbers correctly when allowed', () => {
      const res = parseNumberArray('-10, 0, 25, -3');
      expect(res.isValid).toBe(true);
      expect(res.data).toEqual([-10, 0, 25, -3]);
    });

    it('rejects negative numbers when allowNegative is false', () => {
      const res = parseNumberArray('10, -5, 20', { allowNegative: false });
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('Negative number -5');
    });

    it('rejects float numbers when integerOnly is true', () => {
      const res = parseNumberArray('10, 20.5, 30', { integerOnly: true });
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('Float value "20.5"');
      expect(res.error).toContain('is not allowed');
    });

    it('allows float numbers when integerOnly is false', () => {
      const res = parseNumberArray('10.25, 20.75, 30', { integerOnly: false });
      expect(res.isValid).toBe(true);
      expect(res.data).toEqual([10.25, 20.75, 30]);
    });

    it('rejects non-numeric characters and strings', () => {
      const res1 = parseNumberArray('10, abc, 30');
      expect(res1.isValid).toBe(false);
      expect(res1.error).toContain('Invalid number "abc"');

      const res2 = parseNumberArray('10, NaN, 30');
      expect(res2.isValid).toBe(false);

      const res3 = parseNumberArray('10, Infinity, 30');
      expect(res3.isValid).toBe(false);

      const res4 = parseNumberArray('10, 12a, 30');
      expect(res4.isValid).toBe(false);
    });

    it('rejects empty input, whitespace-only, and null/undefined', () => {
      expect(parseNumberArray('').isValid).toBe(false);
      expect(parseNumberArray('   ').isValid).toBe(false);
      expect(parseNumberArray(null as any).isValid).toBe(false);
      expect(parseNumberArray(undefined as any).isValid).toBe(false);
    });

    it('enforces minSize and maxSize constraints', () => {
      const minRes = parseNumberArray('10, 20', { minSize: 3 });
      expect(minRes.isValid).toBe(false);
      expect(minRes.error).toContain('Array must contain at least 3 elements');

      const maxRes = parseNumberArray('1, 2, 3, 4', { maxSize: 3 });
      expect(maxRes.isValid).toBe(false);
      expect(maxRes.error).toContain('exceeds maximum limit of 3');
    });

    it('enforces minVal and maxVal constraints', () => {
      const minValRes = parseNumberArray('10, 2, 30', { minVal: 5 });
      expect(minValRes.isValid).toBe(false);
      expect(minValRes.error).toContain('below minimum allowed value of 5');

      const maxValRes = parseNumberArray('10, 150, 30', { maxVal: 100 });
      expect(maxValRes.isValid).toBe(false);
      expect(maxValRes.error).toContain('exceeds maximum allowed value of 100');
    });

    it('enforces allowDuplicates constraint', () => {
      const allowedRes = parseNumberArray('10, 20, 10, 30', { allowDuplicates: true });
      expect(allowedRes.isValid).toBe(true);
      expect(allowedRes.data).toEqual([10, 20, 10, 30]);

      const rejectedRes = parseNumberArray('10, 20, 10, 30', { allowDuplicates: false });
      expect(rejectedRes.isValid).toBe(false);
      expect(rejectedRes.error).toContain('Duplicate value 10 found');
    });
  });

  describe('validateSearchTarget', () => {
    it('accepts valid numeric search targets as string or number', () => {
      expect(validateSearchTarget(42).isValid).toBe(true);
      expect(validateSearchTarget(42).data).toBe(42);

      expect(validateSearchTarget('42').isValid).toBe(true);
      expect(validateSearchTarget('42').data).toBe(42);

      expect(validateSearchTarget('-15').isValid).toBe(true);
      expect(validateSearchTarget('-15').data).toBe(-15);
    });

    it('rejects empty or whitespace search targets', () => {
      expect(validateSearchTarget('').isValid).toBe(false);
      expect(validateSearchTarget('  ').isValid).toBe(false);
      expect(validateSearchTarget(null as any).isValid).toBe(false);
    });

    it('rejects non-numeric targets', () => {
      expect(validateSearchTarget('foo').isValid).toBe(false);
      expect(validateSearchTarget('42a').isValid).toBe(false);
    });

    it('enforces integerOnly and bounds', () => {
      const floatRes = validateSearchTarget('3.14', { integerOnly: true });
      expect(floatRes.isValid).toBe(false);

      const minRes = validateSearchTarget(2, { minVal: 5 });
      expect(minRes.isValid).toBe(false);

      const maxRes = validateSearchTarget(150, { maxVal: 100 });
      expect(maxRes.isValid).toBe(false);
    });

    it('validates mustExistInArray condition', () => {
      const array = [10, 20, 30, 40];
      expect(validateSearchTarget(30, { mustExistInArray: array }).isValid).toBe(true);
      expect(validateSearchTarget(99, { mustExistInArray: array }).isValid).toBe(false);
    });
  });

  describe('validateGraphInput', () => {
    it('parses valid edge-list strings (undirected and directed)', () => {
      const undirected = validateGraphInput('A-B, B-C, C-D');
      expect(undirected.isValid).toBe(true);
      expect(undirected.data?.nodes).toContain('A');
      expect(undirected.data?.nodes).toContain('B');
      expect(undirected.data?.edges.length).toBe(3);

      const directed = validateGraphInput('A->B:5, B->C:10');
      expect(directed.isValid).toBe(true);
      expect(directed.data?.edges[0].weight).toBe(5);
      expect(directed.data?.edges[0].directed).toBe(true);
    });

    it('parses valid structured graph object', () => {
      const obj = {
        nodes: [{ id: 'A' }, { id: 'B' }],
        edges: [{ from: 'A', to: 'B', weight: 7 }],
      };
      const res = validateGraphInput(obj);
      expect(res.isValid).toBe(true);
      expect(res.data?.nodes).toEqual(['A', 'B']);
      expect(res.data?.edges[0].weight).toBe(7);
    });

    it('rejects self-loops when allowSelfLoops is false', () => {
      const res = validateGraphInput('A-A', { allowSelfLoops: false });
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('Self-loop');
    });

    it('rejects negative weights when allowNegativeWeights is false', () => {
      const res = validateGraphInput('A-B:-5', { allowNegativeWeights: false });
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('Negative weight');
    });

    it('rejects invalid edge syntax', () => {
      const res = validateGraphInput('A--B');
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('Invalid edge format');
    });
  });

  describe('validateTreeInput', () => {
    it('parses valid unique positive numbers for BST insertion', () => {
      const res = validateTreeInput('15, 10, 20, 8, 12');
      expect(res.isValid).toBe(true);
      expect(res.data).toEqual([15, 10, 20, 8, 12]);
    });

    it('rejects duplicates by default for BST keys', () => {
      const res = validateTreeInput('15, 10, 15, 20');
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('Duplicate value 15');
    });
  });

  describe('formatNumberArray', () => {
    it('formats arrays into delimited string', () => {
      expect(formatNumberArray([10, 20, 30])).toBe('10, 20, 30');
      expect(formatNumberArray([1, 2], ' - ')).toBe('1 - 2');
      expect(formatNumberArray([] as any)).toBe('');
    });
  });

  describe('Random Generators', () => {
    it('generateRandomArray generates array with correct size and bounds', () => {
      const arr = generateRandomArray({ size: 10, min: 20, max: 50 });
      expect(arr.length).toBe(10);
      for (const val of arr) {
        expect(val).toBeGreaterThanOrEqual(20);
        expect(val).toBeLessThanOrEqual(50);
      }
    });

    it('generateRandomArray enforces uniqueness when requested', () => {
      const arr = generateRandomArray({ size: 15, min: 1, max: 20, unique: true });
      expect(arr.length).toBe(15);
      const uniqueSet = new Set(arr);
      expect(uniqueSet.size).toBe(15);
    });

    it('generateReverseSortedArray generates strictly descending array', () => {
      const arr = generateReverseSortedArray(10, 1, 100);
      expect(arr.length).toBe(10);
      for (let i = 0; i < arr.length - 1; i++) {
        expect(arr[i]).toBeGreaterThanOrEqual(arr[i + 1]);
      }
    });

    it('generateAlmostSortedArray generates mostly sorted array with small inversions', () => {
      const arr = generateAlmostSortedArray(20, 1, 100, 1);
      expect(arr.length).toBe(20);
    });

    it('generateDuplicateArray generates array with limited unique elements', () => {
      const arr = generateDuplicateArray(20, 1, 100, 3);
      expect(arr.length).toBe(20);
      const uniqueCount = new Set(arr).size;
      expect(uniqueCount).toBeLessThanOrEqual(3);
    });

    it('generateSearchTarget generates existing or non-existing target', () => {
      const arr = [10, 20, 30, 40];
      const existing = generateSearchTarget(arr, true);
      expect(arr).toContain(existing);

      const nonExisting = generateSearchTarget(arr, false);
      expect(arr).not.toContain(nonExisting);
    });

    it('generateRandomGraph generates connected graph with valid nodes and edges', () => {
      const graph = generateRandomGraph({ nodeCount: 5, weighted: true, connected: true });
      expect(graph.nodes.length).toBe(5);
      expect(graph.edges.length).toBeGreaterThanOrEqual(4); // Spanning tree requires at least N-1 edges
      for (const edge of graph.edges) {
        expect(graph.nodes).toContain(edge.from);
        expect(graph.nodes).toContain(edge.to);
        expect(edge.weight).toBeDefined();
      }
    });

    it('generateRandomTree generates unique integers for BST', () => {
      const tree = generateRandomTree(7, 10, 99);
      expect(tree.length).toBe(7);
      expect(new Set(tree).size).toBe(7);
    });
  });
});
