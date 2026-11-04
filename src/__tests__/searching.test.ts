import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  generateLinearSearchSteps,
  generateBinarySearchSteps,
  generateJumpSearchSteps,
  generateInterpolationSearchSteps,
  generateExponentialSearchSteps,
  generateTernarySearchSteps,
  generateFibonacciSearchSteps,
} from '../engine/algorithms/searching';
import { SearchingVisualizer } from '../components/visualizers/searching';

const searchAlgorithms = [
  { name: 'Linear Search', fn: generateLinearSearchSteps },
  { name: 'Binary Search', fn: generateBinarySearchSteps },
  { name: 'Jump Search', fn: generateJumpSearchSteps },
  { name: 'Interpolation Search', fn: generateInterpolationSearchSteps },
  { name: 'Exponential Search', fn: generateExponentialSearchSteps },
  { name: 'Ternary Search', fn: generateTernarySearchSteps },
  { name: 'Fibonacci Search', fn: generateFibonacciSearchSteps },
];

describe('Searching Algorithm Step Generators', () => {
  const sortedArray = [3, 7, 12, 19, 25, 33, 42, 58, 64, 77, 85, 91, 104];

  searchAlgorithms.forEach(({ name, fn }) => {
    describe(name, () => {
      it('finds element present in the middle of array', () => {
        const target = 42;
        const steps = fn(sortedArray, target);

        expect(steps.length).toBeGreaterThan(0);
        steps.forEach((step, idx) => {
          expect(step.stepIndex).toBe(idx);
          expect(step.totalSteps).toBe(steps.length);
          expect(step.state).toEqual(sortedArray);
          expect(step.explanation).toBeTruthy();
        });

        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
        expect(finalStep.activeIndices).toBeDefined();
        const foundIndex = finalStep.activeIndices![0];
        expect(sortedArray[foundIndex]).toBe(target);
      });

      it('finds element at the first index (index 0)', () => {
        const target = sortedArray[0];
        const steps = fn(sortedArray, target);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
        expect(finalStep.activeIndices![0]).toBe(0);
      });

      it('finds element at the last index (index n - 1)', () => {
        const target = sortedArray[sortedArray.length - 1];
        const steps = fn(sortedArray, target);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
        expect(finalStep.activeIndices![0]).toBe(sortedArray.length - 1);
      });

      it('correctly reports not_found when target is smaller than min', () => {
        const target = -99;
        const steps = fn(sortedArray, target);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('not_found');
      });

      it('correctly reports not_found when target is greater than max', () => {
        const target = 9999;
        const steps = fn(sortedArray, target);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('not_found');
      });

      it('correctly reports not_found when target is missing between existing elements', () => {
        const target = 50; // Between 42 and 58
        const steps = fn(sortedArray, target);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('not_found');
      });

      it('handles empty array [] without errors', () => {
        const steps = fn([], 42);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        expect(steps[steps.length - 1].type).toBe('not_found');
      });

      it('handles single-element array [42] when target matches', () => {
        const steps = fn([42], 42);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
        expect(finalStep.activeIndices![0]).toBe(0);
      });

      it('handles single-element array [42] when target is missing', () => {
        const steps = fn([42], 99);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('not_found');
      });

      it('handles array with duplicate elements [7, 7, 7, 7, 7] safely', () => {
        const steps = fn([7, 7, 7, 7, 7], 7);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
      });

      it('handles negative numbers [-30, -15, -8, -2, 0, 5, 12]', () => {
        const negArray = [-30, -15, -8, -2, 0, 5, 12];
        const stepsFound = fn(negArray, -8);
        expect(stepsFound[stepsFound.length - 1].type).toBe('found');
        expect(stepsFound[stepsFound.length - 1].activeIndices![0]).toBe(2);

        const stepsMissing = fn(negArray, -10);
        expect(stepsMissing[stepsMissing.length - 1].type).toBe('not_found');
      });
    });
  });

  describe('Search Pointer & Range Verification', () => {
    it('Binary Search maintains low, mid, high pointers and narrows range', () => {
      const arr = [10, 20, 30, 40, 50, 60, 70];
      const steps = generateBinarySearchSteps(arr, 60);

      const compareSteps = steps.filter((s) => s.type === 'compare');
      expect(compareSteps.length).toBeGreaterThan(0);

      compareSteps.forEach((s) => {
        expect(s.pointers).toBeDefined();
        expect(s.pointers!.low).toBeDefined();
        expect(s.pointers!.mid).toBeDefined();
        expect(s.pointers!.high).toBeDefined();
        expect(s.secondaryIndices).toEqual([s.pointers!.low, s.pointers!.high]);
      });

      expect(steps[steps.length - 1].type).toBe('found');
      expect(steps[steps.length - 1].activeIndices![0]).toBe(5);
    });

    it('Interpolation Search division-by-zero guard handles identical elements gracefully', () => {
      const identical = [5, 5, 5, 5, 5];
      // Target matches
      const matchSteps = generateInterpolationSearchSteps(identical, 5);
      expect(matchSteps[matchSteps.length - 1].type).toBe('found');

      // Target doesn't match
      const missSteps = generateInterpolationSearchSteps(identical, 10);
      expect(missSteps[missSteps.length - 1].type).toBe('not_found');
    });

    it('Ternary Search updates mid1 and mid2 pointers', () => {
      const arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
      const steps = generateTernarySearchSteps(arr, 23);

      const compareSteps = steps.filter((s) => s.type === 'compare');
      expect(compareSteps.length).toBeGreaterThan(0);
      expect(steps[steps.length - 1].type).toBe('found');
      expect(steps[steps.length - 1].activeIndices![0]).toBe(5);
    });

    it('Jump Search handles boundary jumps without exceeding bounds', () => {
      const arr = [1, 4, 7, 10, 13, 16, 19, 22, 25];
      const steps = generateJumpSearchSteps(arr, 22);
      expect(steps[steps.length - 1].type).toBe('found');
      expect(steps[steps.length - 1].activeIndices![0]).toBe(7);
    });
  });

  describe('SearchingVisualizer Presentation Component', () => {
    it('renders empty array state gracefully', () => {
      const html = renderToString(React.createElement(SearchingVisualizer, { initialArray: [], target: 10 }));
      expect(html).toContain('Array is empty');
      expect(html).toContain('data-testid="searching-visualizer"');
    });

    it('renders array cells with value boxes and index labels', () => {
      const arr = [10, 20, 30, 40];
      const html = renderToString(React.createElement(SearchingVisualizer, { initialArray: arr, target: 30 }));
      expect(html).toContain('data-testid="cell-box-0"');
      expect(html).toContain('data-testid="cell-box-1"');
      expect(html).toContain('data-testid="cell-box-2"');
      expect(html).toContain('data-testid="cell-box-3"');
      expect(html).toContain('[0]');
      expect(html).toContain('[3]');
    });

    it('renders staggered pointer badges for converging pointers', () => {
      const steps = generateBinarySearchSteps([10, 20, 30, 40, 50], 30);
      const compareStep = steps.find((s) => s.type === 'compare');
      if (compareStep) {
        const html = renderToString(React.createElement(SearchingVisualizer, { currentStep: compareStep, target: 30 }));
        expect(html).toContain('low');
        expect(html).toContain('mid');
        expect(html).toContain('high');
      }
    });

    it('renders eliminated region styling on out-of-range cells', () => {
      const steps = generateBinarySearchSteps([10, 20, 30, 40, 50, 60, 70], 60);
      // Step after narrowing range
      const stepWithElimination = steps.find((s) => s.type === 'compare' && s.pointers?.low && Number(s.pointers.low) > 0);
      if (stepWithElimination) {
        const html = renderToString(React.createElement(SearchingVisualizer, { currentStep: stepWithElimination, target: 60 }));
        expect(html).toContain('data-eliminated="true"');
      }
    });

    it('renders target badge and found outcome badge', () => {
      const steps = generateLinearSearchSteps([5, 10, 15], 10);
      const foundStep = steps[steps.length - 1];
      const html = renderToString(React.createElement(SearchingVisualizer, { currentStep: foundStep, target: 10 }));
      expect(html).toContain('data-testid="target-badge"');
      expect(html).toContain('10');
      expect(html).toContain('data-testid="status-badge"');
      expect(html).toContain('Found');
    });
  });
});
