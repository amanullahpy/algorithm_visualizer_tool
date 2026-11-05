import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  generateSublistSearchSteps,
  generateBinarySearchOnAnswerSteps,
  generateTwoPointersSearchSteps,
  generateSlidingWindowSearchSteps,
  generateHashBasedSearchSteps,
} from '../engine/algorithms/searching';
import {
  SublistSearchVisualizer,
  AnswerSearchVisualizer,
  TwoPointersVisualizer,
  SlidingWindowVisualizer,
  HashSearchVisualizer,
} from '../components/visualizers/searching';

describe('Priority 2 Searching Algorithms Expansion', () => {
  /* ========================================================================= */
  /* 1. Sublist Search (Pattern Matching)                                      */
  /* ========================================================================= */
  describe('Sublist Search (Pattern Matching)', () => {
    const mainList = [10, 20, 30, 40, 50, 60, 70, 80];

    it('target found: locates sublist pattern in middle of array', () => {
      const pattern = [30, 40, 50];
      const steps = generateSublistSearchSteps(mainList, pattern);

      expect(steps.length).toBeGreaterThan(0);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.start).toBe(2);
      expect(finalStep.activeIndices).toEqual([2, 3, 4]);
    });

    it('target found: locates pattern at boundary start (index 0)', () => {
      const pattern = [10, 20];
      const steps = generateSublistSearchSteps(mainList, pattern);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.start).toBe(0);
    });

    it('target found: locates pattern at boundary end', () => {
      const pattern = [70, 80];
      const steps = generateSublistSearchSteps(mainList, pattern);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.start).toBe(6);
    });

    it('target missing: pattern not in array yields not_found', () => {
      const pattern = [30, 45, 50];
      const steps = generateSublistSearchSteps(mainList, pattern);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('not_found');
    });

    it('handles empty main array', () => {
      const steps = generateSublistSearchSteps([], [10, 20]);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('not_found');
    });

    it('handles empty pattern (trivially found at index 0)', () => {
      const steps = generateSublistSearchSteps(mainList, []);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('found');
      expect(steps[0].pointers?.start).toBe(0);
    });

    it('handles single element array and pattern', () => {
      const stepsFound = generateSublistSearchSteps([42], [42]);
      expect(stepsFound[stepsFound.length - 1].type).toBe('found');

      const stepsMissing = generateSublistSearchSteps([42], [99]);
      expect(stepsMissing[stepsMissing.length - 1].type).toBe('not_found');
    });

    it('handles negative numbers correctly', () => {
      const negArr = [-50, -30, -20, -10, 0, 10];
      const pattern = [-20, -10];
      const steps = generateSublistSearchSteps(negArr, pattern);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.start).toBe(2);
    });

    it('handles duplicate values and backtracking on partial matches', () => {
      const dupArr = [1, 2, 1, 2, 3];
      const pattern = [1, 2, 3];
      const steps = generateSublistSearchSteps(dupArr, pattern);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.start).toBe(2);
    });

    it('supports deterministic backward stepping without state mutation', () => {
      const pattern = [40, 50];
      const steps = generateSublistSearchSteps(mainList, pattern);

      for (let i = steps.length - 1; i >= 0; i--) {
        const step = steps[i];
        expect(step.stepIndex).toBe(i);
        expect(step.totalSteps).toBe(steps.length);
        expect(step.explanation).toBeTruthy();
        expect(step.metrics.operations).toBeGreaterThanOrEqual(0);
      }
    });
  });

  /* ========================================================================= */
  /* 2. Binary Search on Answer                                                */
  /* ========================================================================= */
  describe('Binary Search on Answer (Monotonic Predicate)', () => {
    const workloads = [12, 19, 24, 33, 42, 49, 55];

    it('identifies optimal capacity for K partitions', () => {
      // With K = 3 partitions, optimal capacity partition
      const steps = generateBinarySearchOnAnswerSteps(workloads, 3);
      expect(steps.length).toBeGreaterThan(0);

      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const optimal = Number(finalStep.pointers?.optimal);
      expect(optimal).toBeGreaterThanOrEqual(Math.max(...workloads));
      expect(optimal).toBeLessThanOrEqual(workloads.reduce((a, b) => a + b, 0));
    });

    it('handles empty workload array', () => {
      const steps = generateBinarySearchOnAnswerSteps([], 3);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('not_found');
    });

    it('handles single element array', () => {
      const steps = generateBinarySearchOnAnswerSteps([50], 1);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(Number(finalStep.pointers?.optimal)).toBe(50);
    });

    it('handles duplicate values uniformly', () => {
      const dupWorkloads = [20, 20, 20, 20];
      const steps = generateBinarySearchOnAnswerSteps(dupWorkloads, 2);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(Number(finalStep.pointers?.optimal)).toBe(40);
    });

    it('handles boundary condition: K >= n yields maximum single element', () => {
      const smallWorkloads = [10, 20, 30];
      const steps = generateBinarySearchOnAnswerSteps(smallWorkloads, 3);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(Number(finalStep.pointers?.optimal)).toBe(30);
    });

    it('supports deterministic backward stepping', () => {
      const steps = generateBinarySearchOnAnswerSteps(workloads, 3);
      const finalOptimal = steps[steps.length - 1].pointers?.optimal;

      for (let i = steps.length - 1; i >= 0; i--) {
        expect(steps[i].stepIndex).toBe(i);
        expect(steps[i].totalSteps).toBe(steps.length);
      }
      expect(steps[steps.length - 1].pointers?.optimal).toBe(finalOptimal);
    });
  });

  /* ========================================================================= */
  /* 3. Two Pointers Search (Target Sum)                                       */
  /* ========================================================================= */
  describe('Two Pointers Search', () => {
    const sorted = [10, 15, 23, 34, 45, 56, 67, 78, 89];

    it('target found: finds pair summing to target', () => {
      // 23 + 56 = 79 (indices 2 and 5)
      const target = 79;
      const steps = generateTwoPointersSearchSteps(sorted, target);
      expect(steps.length).toBeGreaterThan(0);

      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const left = Number(finalStep.pointers?.left);
      const right = Number(finalStep.pointers?.right);
      expect(sorted[left] + sorted[right]).toBe(target);
    });

    it('target found: finds pair at extreme boundaries (first + last)', () => {
      const target = sorted[0] + sorted[sorted.length - 1]; // 10 + 89 = 99
      const steps = generateTwoPointersSearchSteps(sorted, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(Number(finalStep.pointers?.left)).toBe(0);
      expect(Number(finalStep.pointers?.right)).toBe(sorted.length - 1);
    });

    it('target missing: yields not_found when no pair sums to target', () => {
      const target = 999;
      const steps = generateTwoPointersSearchSteps(sorted, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('not_found');
    });

    it('handles empty array', () => {
      const steps = generateTwoPointersSearchSteps([], 50);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('not_found');
    });

    it('handles single element array (cannot form pair)', () => {
      const steps = generateTwoPointersSearchSteps([42], 42);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('not_found');
    });

    it('handles negative numbers correctly', () => {
      const negSorted = [-30, -20, -5, 10, 25, 40];
      // -20 + 25 = 5
      const steps = generateTwoPointersSearchSteps(negSorted, 5);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const l = Number(finalStep.pointers?.left);
      const r = Number(finalStep.pointers?.right);
      expect(negSorted[l] + negSorted[r]).toBe(5);
    });

    it('handles duplicate values', () => {
      const dupSorted = [5, 5, 10, 15];
      const steps = generateTwoPointersSearchSteps(dupSorted, 10);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const l = Number(finalStep.pointers?.left);
      const r = Number(finalStep.pointers?.right);
      expect(dupSorted[l] + dupSorted[r]).toBe(10);
    });

    it('supports deterministic backward stepping', () => {
      const steps = generateTwoPointersSearchSteps(sorted, 79);
      for (let i = steps.length - 1; i >= 0; i--) {
        expect(steps[i].stepIndex).toBe(i);
        expect(steps[i].totalSteps).toBe(steps.length);
      }
    });
  });

  /* ========================================================================= */
  /* 4. Sliding Window Search                                                  */
  /* ========================================================================= */
  describe('Sliding Window Search', () => {
    const arr = [12, 19, 24, 33, 42, 49, 55];

    it('target found: finds contiguous window matching target sum', () => {
      // 24 + 33 = 57 (indices 2 to 3)
      const target = 57;
      const steps = generateSlidingWindowSearchSteps(arr, target);
      expect(steps.length).toBeGreaterThan(0);

      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const l = Number(finalStep.pointers?.left);
      const r = Number(finalStep.pointers?.right);
      const windowSum = arr.slice(l, r + 1).reduce((a, b) => a + b, 0);
      expect(windowSum).toBe(target);
    });

    it('target found: single element window', () => {
      const target = 33;
      const steps = generateSlidingWindowSearchSteps(arr, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(Number(finalStep.pointers?.left)).toBe(3);
      expect(Number(finalStep.pointers?.right)).toBe(3);
    });

    it('target missing: yields not_found when no window matches sum', () => {
      const target = 999;
      const steps = generateSlidingWindowSearchSteps(arr, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('not_found');
    });

    it('handles empty array', () => {
      const steps = generateSlidingWindowSearchSteps([], 50);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('not_found');
    });

    it('handles duplicate values correctly', () => {
      const dupArr = [10, 10, 10, 20];
      const steps = generateSlidingWindowSearchSteps(dupArr, 30);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const l = Number(finalStep.pointers?.left);
      const r = Number(finalStep.pointers?.right);
      expect(dupArr.slice(l, r + 1).reduce((a, b) => a + b, 0)).toBe(30);
    });

    it('supports deterministic backward stepping', () => {
      const steps = generateSlidingWindowSearchSteps(arr, 57);
      for (let i = steps.length - 1; i >= 0; i--) {
        expect(steps[i].stepIndex).toBe(i);
        expect(steps[i].totalSteps).toBe(steps.length);
      }
    });
  });

  /* ========================================================================= */
  /* 5. Hash-Based Search                                                      */
  /* ========================================================================= */
  describe('Hash-Based Search', () => {
    const arr = [12, 19, 24, 33, 42, 49, 55, 63, 71, 78];

    it('target found: directly jumps to correct bucket and finds target', () => {
      const target = 42;
      const steps = generateHashBasedSearchSteps(arr, target);
      expect(steps.length).toBeGreaterThan(0);

      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      const hashIndex = Number(finalStep.pointers?.hashIndex);
      expect(hashIndex).toBe(((42 % 7) + 7) % 7);
      expect(finalStep.pointers?.found).toBe(arr.indexOf(42));
    });

    it('target missing in empty bucket: early constant-time termination', () => {
      // Find a target that hashes to an empty bucket or doesn't exist
      const target = 999;
      const steps = generateHashBasedSearchSteps(arr, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('not_found');
    });

    it('handles empty array', () => {
      const steps = generateHashBasedSearchSteps([], 42);
      expect(steps.length).toBe(1);
      expect(steps[0].type).toBe('not_found');
    });

    it('handles single element array', () => {
      const stepsFound = generateHashBasedSearchSteps([42], 42);
      expect(stepsFound[stepsFound.length - 1].type).toBe('found');

      const stepsMissing = generateHashBasedSearchSteps([42], 99);
      expect(stepsMissing[stepsMissing.length - 1].type).toBe('not_found');
    });

    it('handles negative numbers with correct modulo wrap', () => {
      const negArr = [-15, -7, 0, 7, 14];
      const target = -15;
      const steps = generateHashBasedSearchSteps(negArr, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.found).toBe(0);
    });

    it('handles collision chains with multiple elements in same bucket', () => {
      // 7, 14, 21, 28 all hash to 0 mod 7
      const collisionArr = [7, 14, 21, 28];
      const target = 21;
      const steps = generateHashBasedSearchSteps(collisionArr, target);
      const finalStep = steps[steps.length - 1];
      expect(finalStep.type).toBe('found');
      expect(finalStep.pointers?.found).toBe(2);
    });

    it('supports deterministic backward stepping', () => {
      const steps = generateHashBasedSearchSteps(arr, 42);
      for (let i = steps.length - 1; i >= 0; i--) {
        expect(steps[i].stepIndex).toBe(i);
        expect(steps[i].totalSteps).toBe(steps.length);
      }
    });
  });

  /* ========================================================================= */
  /* 6. Specialized Visualizer Components Rendering                            */
  /* ========================================================================= */
  describe('Specialized Visualizer Components SSR / DOM Rendering', () => {
    const testArr = [10, 20, 30, 40, 50];

    it('renders SublistSearchVisualizer without error', () => {
      const steps = generateSublistSearchSteps(testArr, [20, 30]);
      const html = renderToString(
        React.createElement(SublistSearchVisualizer, {
          currentStep: steps[steps.length - 1],
          initialArray: testArr,
          target: 20,
        })
      );
      expect(html).toContain('sublist-search-visualizer');
      expect(html).toContain('Sublist Pattern Matching');
    });

    it('renders AnswerSearchVisualizer without error', () => {
      const steps = generateBinarySearchOnAnswerSteps(testArr, 2);
      const html = renderToString(
        React.createElement(AnswerSearchVisualizer, {
          currentStep: steps[steps.length - 1],
          initialArray: testArr,
          target: 2,
        })
      );
      expect(html).toContain('answer-search-visualizer');
      expect(html).toContain('Binary Search on Answer');
    });

    it('renders TwoPointersVisualizer without error', () => {
      const steps = generateTwoPointersSearchSteps(testArr, 50);
      const html = renderToString(
        React.createElement(TwoPointersVisualizer, {
          currentStep: steps[steps.length - 1],
          initialArray: testArr,
          target: 50,
        })
      );
      expect(html).toContain('two-pointers-visualizer');
      expect(html).toContain('Two Pointers Technique');
    });

    it('renders SlidingWindowVisualizer without error', () => {
      const steps = generateSlidingWindowSearchSteps(testArr, 50);
      const html = renderToString(
        React.createElement(SlidingWindowVisualizer, {
          currentStep: steps[steps.length - 1],
          initialArray: testArr,
          target: 50,
        })
      );
      expect(html).toContain('sliding-window-visualizer');
      expect(html).toContain('Sliding Window Search');
    });

    it('renders HashSearchVisualizer without error', () => {
      const steps = generateHashBasedSearchSteps(testArr, 30);
      const html = renderToString(
        React.createElement(HashSearchVisualizer, {
          currentStep: steps[steps.length - 1],
          initialArray: testArr,
          target: 30,
        })
      );
      expect(html).toContain('hash-search-visualizer');
      expect(html).toContain('Hash-Based / Direct Search');
    });
  });
});
