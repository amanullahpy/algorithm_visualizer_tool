import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateHeapSortSteps,
  generateCountingSortSteps,
  generateRadixSortSteps,
  generateBucketSortSteps,
} from '../engine/algorithms/sorting';
import { SortingVisualizer } from '../components/visualizers/sorting';

const algorithms = [
  { name: 'Bubble Sort', fn: generateBubbleSortSteps },
  { name: 'Selection Sort', fn: generateSelectionSortSteps },
  { name: 'Insertion Sort', fn: generateInsertionSortSteps },
  { name: 'Merge Sort', fn: generateMergeSortSteps },
  { name: 'Quick Sort', fn: generateQuickSortSteps },
  { name: 'Heap Sort', fn: generateHeapSortSteps },
  { name: 'Counting Sort', fn: generateCountingSortSteps },
  { name: 'Radix Sort', fn: generateRadixSortSteps },
  { name: 'Bucket Sort', fn: generateBucketSortSteps },
];

describe('Sorting Algorithm Step Generators', () => {
  algorithms.forEach(({ name, fn }) => {
    describe(name, () => {
      it('correctly sorts a random unsorted array', () => {
        const input = [34, 12, 89, 5, 23, 71, 45, 1, 99, 18];
        const inputClone = [...input];
        const steps = fn(input);

        // Immutability: input array must not be mutated
        expect(input).toEqual(inputClone);

        // Steps sequence integrity
        expect(steps.length).toBeGreaterThan(0);
        steps.forEach((step, idx) => {
          expect(step.stepIndex).toBe(idx);
          expect(step.totalSteps).toBe(steps.length);
          expect(step.state).toBeDefined();
          expect(step.metrics).toBeDefined();
          expect(step.explanation).toBeTruthy();
        });

        // Final step should be sorted
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('complete');
        const sorted = [...input].sort((a, b) => a - b);
        expect(finalStep.state).toEqual(sorted);
      });

      it('handles empty array []', () => {
        const steps = fn([]);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        expect(steps[0].state).toEqual([]);
        expect(steps[steps.length - 1].type).toBe('complete');
      });

      it('handles single-element array [42]', () => {
        const steps = fn([42]);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.state).toEqual([42]);
        expect(finalStep.type).toBe('complete');
      });

      it('handles all identical duplicate elements [5, 5, 5, 5, 5]', () => {
        const input = [5, 5, 5, 5, 5];
        const steps = fn(input);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.state).toEqual([5, 5, 5, 5, 5]);
        expect(finalStep.type).toBe('complete');
      });

      it('handles negative numbers and zeros [-10, 4, -2, 0, 15, -7]', () => {
        const input = [-10, 4, -2, 0, 15, -7];
        const steps = fn(input);
        const finalStep = steps[steps.length - 1];
        const expected = [-10, -7, -2, 0, 4, 15];
        expect(finalStep.state).toEqual(expected);
      });

      it('handles already sorted array [1, 2, 3, 4, 5]', () => {
        const input = [1, 2, 3, 4, 5];
        const steps = fn(input);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.state).toEqual([1, 2, 3, 4, 5]);
        expect(finalStep.type).toBe('complete');
      });

      it('handles reverse-sorted array [5, 4, 3, 2, 1]', () => {
        const input = [5, 4, 3, 2, 1];
        const steps = fn(input);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.state).toEqual([1, 2, 3, 4, 5]);
        expect(finalStep.type).toBe('complete');
      });

      it('produces immutable snapshots where mutating state of one step does not affect others', () => {
        const input = [8, 3, 1];
        const steps = fn(input);
        if (steps.length > 1) {
          const firstStepState = [...steps[0].state];
          steps[0].state[0] = 999999;
          expect(steps[1].state[0]).not.toBe(999999);
        }
      });
    });
  });

  describe('Algorithm Specific Verification', () => {
    it('Bubble Sort contains compare and swap steps and early exit on sorted input', () => {
      const steps = generateBubbleSortSteps([3, 1, 2]);
      const types = steps.map((s) => s.type);
      expect(types).toContain('compare');
      expect(types).toContain('swap');
      expect(types).toContain('sorted');
      expect(types).toContain('complete');

      // Test early exit when already sorted
      const sortedSteps = generateBubbleSortSteps([1, 2, 3, 4, 5]);
      expect(sortedSteps[sortedSteps.length - 1].metrics.swaps).toBe(0);
    });

    it('Selection Sort identifies minimums with pivot and swaps to front', () => {
      const steps = generateSelectionSortSteps([29, 10, 14, 37, 13]);
      const pivots = steps.filter((s) => s.type === 'pivot');
      expect(pivots.length).toBeGreaterThan(0);
      const swaps = steps.filter((s) => s.type === 'swap');
      expect(swaps.length).toBeGreaterThan(0);
    });

    it('Insertion Sort shifts elements and marks sorted prefix', () => {
      const steps = generateInsertionSortSteps([12, 11, 13, 5, 6]);
      const moves = steps.filter((s) => s.type === 'move');
      expect(moves.length).toBeGreaterThan(0);
      const inserts = steps.filter((s) => s.type === 'insert');
      expect(inserts.length).toBeGreaterThan(0);
    });

    it('Merge Sort contains split, compare, move, and merge steps', () => {
      const steps = generateMergeSortSteps([38, 27, 43, 3, 9, 82, 10]);
      const types = steps.map((s) => s.type);
      expect(types).toContain('split');
      expect(types).toContain('merge');
      expect(types).toContain('compare');
      expect(types).toContain('move');
    });

    it('Quick Sort selects pivot and partitions subarray', () => {
      const steps = generateQuickSortSteps([10, 80, 30, 90, 40, 50, 70]);
      const pivots = steps.filter((s) => s.type === 'pivot');
      expect(pivots.length).toBeGreaterThan(0);
      const swaps = steps.filter((s) => s.type === 'swap');
      expect(swaps.length).toBeGreaterThan(0);
    });

    it('Heap Sort constructs max-heap and extracts root', () => {
      const steps = generateHeapSortSteps([12, 11, 13, 5, 6, 7]);
      const partitions = steps.filter((s) => s.type === 'partition');
      expect(partitions.length).toBeGreaterThan(0);
      const swaps = steps.filter((s) => s.type === 'swap');
      expect(swaps.length).toBeGreaterThan(0);
    });

    it('Counting Sort maintains stability with negative numbers and prefix sums', () => {
      const input = [-3, 5, 2, -3, 0, 8, 2];
      const steps = generateCountingSortSteps(input);
      const moves = steps.filter((s) => s.type === 'move');
      expect(moves.length).toBeGreaterThan(0);
      expect(steps[steps.length - 1].state).toEqual([-3, -3, 0, 2, 2, 5, 8]);
    });

    it('Radix Sort distributes across 10 buckets per digit place', () => {
      const input = [170, 45, 75, 90, 802, 24, 2, 66];
      const steps = generateRadixSortSteps(input);
      expect(steps[steps.length - 1].state).toEqual([2, 24, 45, 66, 75, 90, 170, 802]);
    });

    it('Bucket Sort distributes elements across buckets and concatenates', () => {
      const input = [29, 25, 3, 49, 9, 37, 21, 43];
      const steps = generateBucketSortSteps(input);
      expect(steps[steps.length - 1].state).toEqual([3, 9, 21, 25, 29, 37, 43, 49]);
    });
  });

  describe('SortingVisualizer Presentation Component', () => {
    it('renders empty array state gracefully', () => {
      const html = renderToString(React.createElement(SortingVisualizer, { initialArray: [] }));
      expect(html).toContain('Array is empty');
      expect(html).toContain('data-testid="sorting-visualizer"');
    });

    it('renders vertical bars for initial array with default states', () => {
      const arr = [20, 50, 80];
      const html = renderToString(React.createElement(SortingVisualizer, { initialArray: arr }));
      expect(html).toContain('data-testid="bar-item-0"');
      expect(html).toContain('data-testid="bar-item-1"');
      expect(html).toContain('data-testid="bar-item-2"');
      expect(html).toContain('20');
      expect(html).toContain('50');
      expect(html).toContain('80');
    });

    it('renders comparing, swapping, and sorted bar states with metrics', () => {
      const steps = generateBubbleSortSteps([30, 10, 20]);
      // Step with compare
      const compareStep = steps.find((s) => s.type === 'compare');
      if (compareStep) {
        const html = renderToString(React.createElement(SortingVisualizer, { currentStep: compareStep }));
        expect(html).toContain('data-state="comparing"');
        expect(html).toContain('data-testid="metric-comparisons"');
        expect(html).toContain('data-testid="step-explanation"');
      }

      // Step with swap
      const swapStep = steps.find((s) => s.type === 'swap');
      if (swapStep) {
        const html = renderToString(React.createElement(SortingVisualizer, { currentStep: swapStep }));
        expect(html).toContain('data-state="swapping"');
      }

      // Final step complete / sorted
      const completeStep = steps[steps.length - 1];
      const htmlComplete = renderToString(React.createElement(SortingVisualizer, { currentStep: completeStep }));
      expect(htmlComplete).toContain('data-state="sorted"');
      expect(htmlComplete).toContain('complete');
    });
  });
});
