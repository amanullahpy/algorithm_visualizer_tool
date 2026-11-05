import { describe, it, expect } from 'vitest';
import {
  // Baseline algorithms
  generateBubbleSortSteps,
  generateSelectionSortSteps,
  generateInsertionSortSteps,
  generateMergeSortSteps,
  generateQuickSortSteps,
  generateHeapSortSteps,
  generateCountingSortSteps,
  generateRadixSortSteps,
  generateBucketSortSteps,
  // Expansion sorting algorithms
  generateShellSortSteps,
  generateTimSortSteps,
  generateCombSortSteps,
  generateCocktailShakerSortSteps,
  generateGnomeSortSteps,
  generateCycleSortSteps,
  generatePigeonholeSortSteps,
  generateTreeSortSteps,
  generateStrandSortSteps,
  generatePancakeSortSteps,
  generateStoogeSortSteps,
  generateIntroSortSteps,
} from '../engine/algorithms/sorting';
import {
  // Baseline searching algorithms
  generateLinearSearchSteps,
  generateBinarySearchSteps,
  generateJumpSearchSteps,
  generateInterpolationSearchSteps,
  generateExponentialSearchSteps,
  generateTernarySearchSteps,
  generateFibonacciSearchSteps,
  // Expansion searching techniques
  generateSublistSearchSteps,
  generateBinarySearchOnAnswerSteps,
  generateTwoPointersSearchSteps,
  generateSlidingWindowSearchSteps,
  generateHashBasedSearchSteps,
} from '../engine/algorithms/searching';
import { PlaybackController } from '../engine/playback';
import { Step } from '../engine/types';

// Deterministic Pseudo-Random Number Generator (LCG) for reproducible fuzzing
function createPrng(seed = 123456789) {
  let s = seed >>> 0;
  return function next() {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Generate randomized arrays of variable sizes (0 to 30) and value ranges (-100 to 100)
function generateFuzzArrays(count = 60, maxSize = 30): number[][] {
  const prng = createPrng(987654321);
  const arrays: number[][] = [];

  // Special handcrafted edge cases
  arrays.push([]); // Empty
  arrays.push([0]); // Single zero
  arrays.push([-42]); // Single negative
  arrays.push([100]); // Single positive
  arrays.push([1, 2]); // Two sorted
  arrays.push([2, 1]); // Two reverse
  arrays.push([5, 5]); // Two identical
  arrays.push([-10, 10]); // Two mixed sign
  arrays.push([10, -10]);
  arrays.push([0, 0, 0, 0, 0]); // All zeros
  arrays.push([-7, -7, -7, -7, -7]); // All negative identical
  arrays.push([9, 9, 9, 9, 9, 9, 9]); // All positive identical
  arrays.push([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); // Already sorted
  arrays.push([10, 9, 8, 7, 6, 5, 4, 3, 2, 1]); // Reverse sorted
  arrays.push([-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50]); // Sorted with negatives
  arrays.push([50, 40, 30, 20, 10, 0, -10, -20, -30, -40, -50]); // Reverse with negatives
  arrays.push([-1, 1, -1, 1, -1, 1, -1, 1]); // Alternating signs
  arrays.push([0, 1, 0, 1, 0, 1, 0, 1]); // Heavy binary duplicates
  arrays.push([2, 1, 2, 1, 2, 1]); // Prompt specified alternating
  arrays.push([5, 5, 5, 5, 5]); // Prompt specified all 5s

  // Fuzzed randomized arrays
  while (arrays.length < count) {
    const size = Math.floor(prng() * maxSize); // 0 to maxSize - 1
    const arr: number[] = [];
    const mode = Math.floor(prng() * 5);

    for (let j = 0; j < size; j++) {
      if (mode === 0) {
        arr.push(Math.floor(prng() * 5) - 2); // Heavy duplicates in -2..2
      } else if (mode === 1) {
        arr.push(Math.floor(prng() * 101) - 50); // Broad range with negatives
      } else if (mode === 2) {
        arr.push(Math.floor(prng() * 50) + 1); // Positive numbers
      } else if (mode === 3) {
        arr.push(-(Math.floor(prng() * 50) + 1)); // Negative numbers
      } else {
        arr.push(Math.floor(prng() * 20) - 10); // Small integers
      }
    }

    arrays.push(arr);
  }

  return arrays;
}

// All 15 required expansion sorting algorithms + 6 baseline algorithms
const allSortingAlgorithms = [
  { name: 'Shell Sort', fn: generateShellSortSteps },
  { name: 'TimSort', fn: generateTimSortSteps },
  { name: 'Comb Sort', fn: generateCombSortSteps },
  { name: 'Cocktail Shaker Sort', fn: generateCocktailShakerSortSteps },
  { name: 'Gnome Sort', fn: generateGnomeSortSteps },
  { name: 'Cycle Sort', fn: generateCycleSortSteps },
  { name: 'Pigeonhole Sort', fn: generatePigeonholeSortSteps },
  { name: 'Tree Sort', fn: generateTreeSortSteps },
  { name: 'Strand Sort', fn: generateStrandSortSteps },
  { name: 'Pancake Sort', fn: generatePancakeSortSteps },
  { name: 'Stooge Sort', fn: generateStoogeSortSteps, isStooge: true },
  { name: 'Intro Sort', fn: generateIntroSortSteps },
  { name: 'Counting Sort', fn: generateCountingSortSteps },
  { name: 'Radix Sort', fn: generateRadixSortSteps },
  { name: 'Bucket Sort', fn: generateBucketSortSteps },
  { name: 'Bubble Sort', fn: generateBubbleSortSteps },
  { name: 'Selection Sort', fn: generateSelectionSortSteps },
  { name: 'Insertion Sort', fn: generateInsertionSortSteps },
  { name: 'Merge Sort', fn: generateMergeSortSteps },
  { name: 'Quick Sort', fn: generateQuickSortSteps },
  { name: 'Heap Sort', fn: generateHeapSortSteps },
];

const priority2SearchingTechniques = [
  { name: 'Sublist Search', kind: 'sublist' as const },
  { name: 'Binary Search on Answer', kind: 'answer' as const },
  { name: 'Two Pointers Search', kind: 'two_pointers' as const },
  { name: 'Sliding Window Search', kind: 'sliding_window' as const },
  { name: 'Hash-Based Search', kind: 'hash' as const },
];

const baselineSearchingAlgorithms = [
  { name: 'Linear Search', fn: generateLinearSearchSteps },
  { name: 'Binary Search', fn: generateBinarySearchSteps },
  { name: 'Jump Search', fn: generateJumpSearchSteps },
  { name: 'Interpolation Search', fn: generateInterpolationSearchSteps },
  { name: 'Exponential Search', fn: generateExponentialSearchSteps },
  { name: 'Ternary Search', fn: generateTernarySearchSteps },
  { name: 'Fibonacci Search', fn: generateFibonacciSearchSteps },
];

describe('Empirical Adversarial Stress Testing — Challenger 1 (Sorting & Searching)', () => {
  const fuzzArrays = generateFuzzArrays(50, 25);
  // Stooge Sort has O(n^2.71) time; generate smaller fuzz arrays (size <= 8)
  const stoogeFuzzArrays = generateFuzzArrays(30, 8);

  /* ========================================================================= */
  /* 1. Sorting Algorithms: Handcrafted Edge Cases Matrix                      */
  /* ========================================================================= */
  describe('Sorting Algorithms: Handcrafted Edge Cases Matrix', () => {
    const edgeCases: { label: string; input: number[] }[] = [
      { label: 'Empty input []', input: [] },
      { label: 'Single-element input [42]', input: [42] },
      { label: 'Single negative input [-99]', input: [-99] },
      { label: 'Two-element sorted [1, 2]', input: [1, 2] },
      { label: 'Two-element unsorted [2, 1]', input: [2, 1] },
      { label: 'Two-element identical [5, 5]', input: [5, 5] },
      { label: 'Two-element negative unsorted [-5, -10]', input: [-5, -10] },
      { label: 'Two-element mixed signs [10, -10]', input: [10, -10] },
      { label: 'Heavy duplicate values (all 5s)', input: [5, 5, 5, 5, 5, 5] },
      { label: 'Alternating duplicates [2, 1, 2, 1, 2, 1]', input: [2, 1, 2, 1, 2, 1] },
      { label: 'All zeros [0, 0, 0, 0, 0]', input: [0, 0, 0, 0, 0] },
      { label: 'Negative values and alternating signs [-15, 8, -3, 0, 42, -99]', input: [-15, 8, -3, 0, 42, -99] },
      { label: 'Alternating signs [-1, 1, -1, 1, -1, 1]', input: [-1, 1, -1, 1, -1, 1] },
      { label: 'Already sorted array [1, 2, 3, 4, 5, 6, 7]', input: [1, 2, 3, 4, 5, 6, 7] },
      { label: 'Reverse-sorted array [9, 8, 7, 6, 5, 4, 3, 2, 1]', input: [9, 8, 7, 6, 5, 4, 3, 2, 1] },
      { label: 'Reverse-sorted with negatives [30, 10, 0, -10, -30, -50]', input: [30, 10, 0, -10, -30, -50] },
    ];

    allSortingAlgorithms.forEach(({ name, fn }) => {
      describe(name, () => {
        edgeCases.forEach(({ label, input }) => {
          it(`correctly handles ${label}`, () => {
            const inputClone = [...input];
            const steps = fn(input);

            // Invariant 1: Caller array must not be mutated
            expect(input).toEqual(inputClone);

            // Invariant 2: At least 1 step
            expect(steps.length).toBeGreaterThanOrEqual(1);

            // Invariant 3: Step chain integrity
            const finalStep = steps[steps.length - 1];
            expect(finalStep.type).toBe('complete');
            expect(finalStep.stepIndex).toBe(steps.length - 1);
            expect(finalStep.totalSteps).toBe(steps.length);

            // Invariant 4: Ascending sorted output
            const expected = [...inputClone].sort((a, b) => a - b);
            expect(finalStep.state).toEqual(expected);

            // Invariant 5: Multi-set conservation
            const expectedSorted = [...inputClone].sort((a, b) => a - b);
            const actualSorted = [...finalStep.state].sort((a, b) => a - b);
            expect(actualSorted).toEqual(expectedSorted);
          });
        });
      });
    });
  });

  /* ========================================================================= */
  /* 2. Sorting Algorithms: Randomized Fuzz Testing & Deep Snapshot Isolation */
  /* ========================================================================= */
  describe('Sorting Algorithms: Randomized Fuzz Invariants', () => {
    allSortingAlgorithms.forEach(({ name, fn, isStooge }) => {
      describe(name, () => {
        const testVectors = isStooge ? stoogeFuzzArrays : fuzzArrays;

        it(`preserves invariants across ${testVectors.length} fuzzed arrays`, () => {
          testVectors.forEach((input) => {
            const copy = [...input];
            const steps = fn(input);

            // Caller array immutable
            expect(input).toEqual(copy);

            const last = steps[steps.length - 1];
            expect(last.type).toBe('complete');
            const sortedExpected = [...copy].sort((a, b) => a - b);
            expect(last.state).toEqual(sortedExpected);

            // Monotonic step indices
            steps.forEach((step, idx) => {
              expect(step.stepIndex).toBe(idx);
              expect(step.totalSteps).toBe(steps.length);
              expect(step.explanation).toBeTruthy();
              expect(step.metrics.operations).toBeGreaterThanOrEqual(0);
            });
          });
        }, 30000);

        it('guarantees deep snapshot immutability between steps', () => {
          const testArray = [25, -10, 8, 0, 42, -5, 17, 3];
          const steps = fn(testArray);

          if (steps.length > 2) {
            const s0 = 0;
            const sMid = Math.floor(steps.length / 2);
            const sLast = steps.length - 1;

            const snapMidBefore = [...steps[sMid].state];
            const snapLastBefore = [...steps[sLast].state];

            // Deliberately mutate state in step 0
            steps[s0].state[0] = 999999;
            steps[s0].state.push(888888);

            // Ensure intermediate and final step snapshots were NOT mutated
            expect(steps[sMid].state).toEqual(snapMidBefore);
            expect(steps[sLast].state).toEqual(snapLastBefore);
            expect(steps[sMid].state).not.toContain(999999);
            expect(steps[sLast].state).not.toContain(888888);
          }
        });
      });
    });
  });

  /* ========================================================================= */
  /* 3. Searching Techniques: Edge Cases & Missing Target Matrix               */
  /* ========================================================================= */
  describe('Priority 2 Searching Techniques: Edge Cases & Missing Targets', () => {
    /* 3.1 Sublist Search */
    describe('Sublist Search', () => {
      const mainList = [10, 20, 30, 40, 50, 60, 70, 80];

      it('handles empty inputs []', () => {
        const stepsEmptyMain = generateSublistSearchSteps([], [10, 20]);
        expect(stepsEmptyMain[stepsEmptyMain.length - 1].type).toBe('not_found');

        const stepsEmptyPattern = generateSublistSearchSteps(mainList, []);
        expect(stepsEmptyPattern[stepsEmptyPattern.length - 1].type).toBe('found');
      });

      it('handles single-element inputs [42]', () => {
        const hit = generateSublistSearchSteps([42], [42]);
        expect(hit[hit.length - 1].type).toBe('found');

        const miss = generateSublistSearchSteps([42], [99]);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles two-element inputs (matching and non-matching)', () => {
        const hit = generateSublistSearchSteps([10, 20], [10, 20]);
        expect(hit[hit.length - 1].type).toBe('found');

        const miss = generateSublistSearchSteps([10, 20], [20, 10]);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles heavy duplicate values [2, 1, 2, 1, 2, 1]', () => {
        const arr = [2, 1, 2, 1, 2, 1];
        const pattern = [1, 2, 1];
        const steps = generateSublistSearchSteps(arr, pattern);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
        expect(finalStep.pointers?.start).toBe(1);
      });

      it('handles negative values and alternating signs', () => {
        const arr = [-30, 20, -10, 40, -50];
        const pattern = [20, -10];
        const steps = generateSublistSearchSteps(arr, pattern);
        expect(steps[steps.length - 1].type).toBe('found');
        expect(steps[steps.length - 1].pointers?.start).toBe(1);
      });

      it('reliably returns not_found for missing search targets: smaller than min, larger than max, interspersed', () => {
        // Smaller than min
        const stepsBelow = generateSublistSearchSteps(mainList, [5, 10]);
        expect(stepsBelow[stepsBelow.length - 1].type).toBe('not_found');

        // Larger than max
        const stepsAbove = generateSublistSearchSteps(mainList, [80, 90]);
        expect(stepsAbove[stepsAbove.length - 1].type).toBe('not_found');

        // Interspersed (elements exist in array but not contiguous)
        const stepsInterspersed = generateSublistSearchSteps(mainList, [20, 40]);
        expect(stepsInterspersed[stepsInterspersed.length - 1].type).toBe('not_found');
      });
    });

    /* 3.2 Binary Search on Answer */
    describe('Binary Search on Answer', () => {
      const workloads = [12, 19, 24, 33, 42, 49, 55];

      it('handles empty input []', () => {
        const steps = generateBinarySearchOnAnswerSteps([], 3);
        expect(steps[steps.length - 1].type).toBe('not_found');
      });

      it('handles single-element input [42]', () => {
        const steps = generateBinarySearchOnAnswerSteps([42], 1);
        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('found');
        expect(Number(finalStep.pointers?.optimal)).toBe(42);
      });

      it('handles two-element inputs (sorted and unsorted)', () => {
        const stepsSorted = generateBinarySearchOnAnswerSteps([10, 20], 2);
        expect(Number(stepsSorted[stepsSorted.length - 1].pointers?.optimal)).toBe(20);

        const stepsUnsorted = generateBinarySearchOnAnswerSteps([20, 10], 2);
        expect(Number(stepsUnsorted[stepsUnsorted.length - 1].pointers?.optimal)).toBe(20);
      });

      it('handles heavy duplicate values (all 5s, alternating [2, 1, 2, 1, 2, 1])', () => {
        const all5s = [5, 5, 5, 5, 5, 5];
        const steps5s = generateBinarySearchOnAnswerSteps(all5s, 3);
        expect(steps5s[steps5s.length - 1].type).toBe('found');
        expect(Number(steps5s[steps5s.length - 1].pointers?.optimal)).toBe(10); // 2 elements per partition

        const alternating = [2, 1, 2, 1, 2, 1];
        const stepsAlt = generateBinarySearchOnAnswerSteps(alternating, 3);
        expect(stepsAlt[stepsAlt.length - 1].type).toBe('found');
        expect(Number(stepsAlt[stepsAlt.length - 1].pointers?.optimal)).toBe(3);
      });

      it('handles already sorted and reverse-sorted arrays', () => {
        const sorted = [10, 20, 30, 40];
        const stepsSorted = generateBinarySearchOnAnswerSteps(sorted, 2);
        expect(stepsSorted[stepsSorted.length - 1].type).toBe('found');

        const reverse = [40, 30, 20, 10];
        const stepsReverse = generateBinarySearchOnAnswerSteps(reverse, 2);
        expect(stepsReverse[stepsReverse.length - 1].type).toBe('found');
      });
    });

    /* 3.3 Two Pointers Search */
    describe('Two Pointers Search', () => {
      const sorted = [10, 15, 23, 34, 45, 56, 67, 78, 89];

      it('handles empty input []', () => {
        const steps = generateTwoPointersSearchSteps([], 50);
        expect(steps[steps.length - 1].type).toBe('not_found');
      });

      it('handles single-element input [42] (cannot form a pair)', () => {
        const steps = generateTwoPointersSearchSteps([42], 42);
        expect(steps[steps.length - 1].type).toBe('not_found');
      });

      it('handles two-element inputs (sorted and unsorted input)', () => {
        // [10, 20] target 30 -> found
        const hit = generateTwoPointersSearchSteps([10, 20], 30);
        expect(hit[hit.length - 1].type).toBe('found');

        // [20, 10] target 30 -> internally sorted -> found
        const hitUnsorted = generateTwoPointersSearchSteps([20, 10], 30);
        expect(hitUnsorted[hitUnsorted.length - 1].type).toBe('found');

        // Missing target
        const miss = generateTwoPointersSearchSteps([10, 20], 99);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles heavy duplicate values (all 5s)', () => {
        const steps = generateTwoPointersSearchSteps([5, 5, 5, 5], 10);
        expect(steps[steps.length - 1].type).toBe('found');
      });

      it('handles negative values and alternating signs', () => {
        const neg = [-30, -20, -10, 0, 10, 20, 30];
        // -30 + 30 = 0
        const hitZero = generateTwoPointersSearchSteps(neg, 0);
        expect(hitZero[hitZero.length - 1].type).toBe('found');

        // -20 + -10 = -30
        const hitNeg = generateTwoPointersSearchSteps(neg, -30);
        expect(hitNeg[hitNeg.length - 1].type).toBe('found');
      });

      it('reliably returns not_found for missing targets: smaller than min, larger than max, interspersed', () => {
        // Smaller than min sum (min pair is 10 + 15 = 25)
        const stepsBelow = generateTwoPointersSearchSteps(sorted, 10);
        expect(stepsBelow[stepsBelow.length - 1].type).toBe('not_found');

        // Larger than max sum (max pair is 78 + 89 = 167)
        const stepsAbove = generateTwoPointersSearchSteps(sorted, 200);
        expect(stepsAbove[stepsAbove.length - 1].type).toBe('not_found');

        // Interspersed (inside range, but no two elements sum to target)
        // 26 is between 25 and 167, but no pair sums to 26
        const stepsInterspersed = generateTwoPointersSearchSteps(sorted, 26);
        expect(stepsInterspersed[stepsInterspersed.length - 1].type).toBe('not_found');
      });
    });

    /* 3.4 Sliding Window Search */
    describe('Sliding Window Search', () => {
      const arr = [12, 19, 24, 33, 42, 49, 55];

      it('handles empty input []', () => {
        const steps = generateSlidingWindowSearchSteps([], 42);
        expect(steps[steps.length - 1].type).toBe('not_found');
      });

      it('handles single-element input [42]', () => {
        const hit = generateSlidingWindowSearchSteps([42], 42);
        expect(hit[hit.length - 1].type).toBe('found');

        const miss = generateSlidingWindowSearchSteps([42], 99);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles two-element inputs (sorted and unsorted)', () => {
        const hitSingle = generateSlidingWindowSearchSteps([10, 20], 10);
        expect(hitSingle[hitSingle.length - 1].type).toBe('found');

        const hitCombined = generateSlidingWindowSearchSteps([10, 20], 30);
        expect(hitCombined[hitCombined.length - 1].type).toBe('found');

        const miss = generateSlidingWindowSearchSteps([10, 20], 25);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles heavy duplicate values (all 5s, alternating [2, 1, 2, 1, 2, 1])', () => {
        const steps5s = generateSlidingWindowSearchSteps([5, 5, 5, 5, 5], 15);
        expect(steps5s[steps5s.length - 1].type).toBe('found');

        const stepsAlt = generateSlidingWindowSearchSteps([2, 1, 2, 1, 2, 1], 5); // 2 + 1 + 2 = 5
        expect(stepsAlt[stepsAlt.length - 1].type).toBe('found');
      });

      it('reliably returns not_found for missing targets: smaller than min, larger than max sum, interspersed', () => {
        // Smaller than min single element (min is 12)
        const stepsBelow = generateSlidingWindowSearchSteps(arr, 5);
        expect(stepsBelow[stepsBelow.length - 1].type).toBe('not_found');

        // Larger than total sum (sum is 234)
        const stepsAbove = generateSlidingWindowSearchSteps(arr, 999);
        expect(stepsAbove[stepsAbove.length - 1].type).toBe('not_found');

        // Interspersed: target 30 (no contiguous subarray sums to 30)
        const stepsGap = generateSlidingWindowSearchSteps(arr, 30);
        expect(stepsGap[stepsGap.length - 1].type).toBe('not_found');
      });
    });

    /* 3.5 Hash-Based Search */
    describe('Hash-Based Search', () => {
      const arr = [12, 19, 24, 33, 42, 49, 55, 63, 71, 78];

      it('handles empty input []', () => {
        const steps = generateHashBasedSearchSteps([], 42);
        expect(steps[steps.length - 1].type).toBe('not_found');
      });

      it('handles single-element input [42]', () => {
        const hit = generateHashBasedSearchSteps([42], 42);
        expect(hit[hit.length - 1].type).toBe('found');

        const miss = generateHashBasedSearchSteps([42], 99);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles two-element inputs [1, 2] and [2, 1]', () => {
        const hit = generateHashBasedSearchSteps([1, 2], 2);
        expect(hit[hit.length - 1].type).toBe('found');

        const miss = generateHashBasedSearchSteps([2, 1], 99);
        expect(miss[miss.length - 1].type).toBe('not_found');
      });

      it('handles heavy duplicate values (all 5s, alternating [2, 1, 2, 1, 2, 1])', () => {
        const steps5s = generateHashBasedSearchSteps([5, 5, 5, 5, 5], 5);
        expect(steps5s[steps5s.length - 1].type).toBe('found');

        const stepsAlt = generateHashBasedSearchSteps([2, 1, 2, 1, 2, 1], 1);
        expect(stepsAlt[stepsAlt.length - 1].type).toBe('found');
      });

      it('handles negative values and alternating signs with correct modulo wrap', () => {
        const negArr = [-35, -20, -7, 0, 7, 14, 21];
        const hitNeg = generateHashBasedSearchSteps(negArr, -35);
        expect(hitNeg[hitNeg.length - 1].type).toBe('found');

        const hitZero = generateHashBasedSearchSteps(negArr, 0);
        expect(hitZero[hitZero.length - 1].type).toBe('found');
      });

      it('reliably returns not_found for missing targets: smaller than min, larger than max, interspersed', () => {
        // Smaller than min
        const stepsBelow = generateHashBasedSearchSteps(arr, -100);
        expect(stepsBelow[stepsBelow.length - 1].type).toBe('not_found');

        // Larger than max
        const stepsAbove = generateHashBasedSearchSteps(arr, 1000);
        expect(stepsAbove[stepsAbove.length - 1].type).toBe('not_found');

        // Interspersed (inside range, but not present in array: 25)
        const stepsGap = generateHashBasedSearchSteps(arr, 25);
        expect(stepsGap[stepsGap.length - 1].type).toBe('not_found');
      });
    });
  });

  /* ========================================================================= */
  /* 4. Deterministic Backward Stepping: Exact State & Metric Restoration      */
  /* ========================================================================= */
  describe('Deterministic Backward Stepping Across All Algorithms', () => {
    // Test non-trivial input
    const sampleArray = [34, -12, 89, 5, 0, 71, 45, 1, 99];

    // 4.1 All Sorting Algorithms
    allSortingAlgorithms.forEach(({ name, fn, isStooge }) => {
      it(`${name}: stepping backward restores exact prior state snapshots, metrics, and step indices`, () => {
        const input = isStooge ? [5, 2, 8, 1, 9] : sampleArray;
        const steps = fn(input);
        expect(steps.length).toBeGreaterThan(1);

        const controller = new PlaybackController(steps);

        // Step forward completely to the end
        const total = steps.length;
        controller.goToStep(total - 1);
        expect(controller.getCurrentStepIndex()).toBe(total - 1);

        // Verify backward stepping from total - 1 down to 0
        for (let i = total - 1; i >= 0; i--) {
          const currentStep = controller.getCurrentStep();
          expect(currentStep).not.toBeNull();
          expect(controller.getCurrentStepIndex()).toBe(i);

          // State snapshot must match pre-computed step exactly
          expect(currentStep?.state).toEqual(steps[i].state);

          // Metrics must match pre-computed step exactly
          expect(currentStep?.metrics.operations).toBe(steps[i].metrics.operations);
          expect(currentStep?.metrics.comparisons).toBe(steps[i].metrics.comparisons);
          expect(currentStep?.explanation).toBe(steps[i].explanation);

          // Step backward (unless at 0)
          if (i > 0) {
            controller.stepBackward();
          }
        }

        // Stepping backward at step 0 must clamp cleanly to 0
        controller.stepBackward();
        expect(controller.getCurrentStepIndex()).toBe(0);
        expect(controller.getCurrentStep()?.state).toEqual(steps[0].state);

        // Re-advance forward by 1 step to ensure bidirectional consistency
        controller.stepForward();
        expect(controller.getCurrentStepIndex()).toBe(1);
        expect(controller.getCurrentStep()?.state).toEqual(steps[1].state);
      });
    });

    // 4.2 Priority 2 Searching Techniques
    it('Sublist Search: deterministic backward stepping restores exact pattern match state', () => {
      const steps = generateSublistSearchSteps([10, 20, 30, 40, 50, 60], [30, 40]);
      const controller = new PlaybackController(steps);
      controller.goToStep(steps.length - 1);

      for (let i = steps.length - 1; i >= 0; i--) {
        expect(controller.getCurrentStepIndex()).toBe(i);
        expect(controller.getCurrentStep()?.state).toEqual(steps[i].state);
        expect(controller.getCurrentStep()?.metrics).toEqual(steps[i].metrics);
        if (i > 0) controller.stepBackward();
      }
    });

    it('Binary Search on Answer: deterministic backward stepping restores exact feasibility range', () => {
      const steps = generateBinarySearchOnAnswerSteps([12, 19, 24, 33, 42], 3);
      const controller = new PlaybackController(steps);
      controller.goToStep(steps.length - 1);

      for (let i = steps.length - 1; i >= 0; i--) {
        expect(controller.getCurrentStepIndex()).toBe(i);
        expect(controller.getCurrentStep()?.state).toEqual(steps[i].state);
        expect(controller.getCurrentStep()?.metrics).toEqual(steps[i].metrics);
        if (i > 0) controller.stepBackward();
      }
    });

    it('Two Pointers Search: deterministic backward stepping restores exact left/right convergence', () => {
      const steps = generateTwoPointersSearchSteps([5, 12, 18, 25, 33, 42], 37);
      const controller = new PlaybackController(steps);
      controller.goToStep(steps.length - 1);

      for (let i = steps.length - 1; i >= 0; i--) {
        expect(controller.getCurrentStepIndex()).toBe(i);
        expect(controller.getCurrentStep()?.state).toEqual(steps[i].state);
        expect(controller.getCurrentStep()?.metrics).toEqual(steps[i].metrics);
        if (i > 0) controller.stepBackward();
      }
    });

    it('Sliding Window Search: deterministic backward stepping restores exact window bounds and sum', () => {
      const steps = generateSlidingWindowSearchSteps([10, 20, 30, 40, 50], 50);
      const controller = new PlaybackController(steps);
      controller.goToStep(steps.length - 1);

      for (let i = steps.length - 1; i >= 0; i--) {
        expect(controller.getCurrentStepIndex()).toBe(i);
        expect(controller.getCurrentStep()?.state).toEqual(steps[i].state);
        expect(controller.getCurrentStep()?.metrics).toEqual(steps[i].metrics);
        if (i > 0) controller.stepBackward();
      }
    });

    it('Hash-Based Search: deterministic backward stepping restores exact bucket inspection and chain', () => {
      const steps = generateHashBasedSearchSteps([14, 21, 28, 35, 42], 28);
      const controller = new PlaybackController(steps);
      controller.goToStep(steps.length - 1);

      for (let i = steps.length - 1; i >= 0; i--) {
        expect(controller.getCurrentStepIndex()).toBe(i);
        expect(controller.getCurrentStep()?.state).toEqual(steps[i].state);
        expect(controller.getCurrentStep()?.metrics).toEqual(steps[i].metrics);
        if (i > 0) controller.stepBackward();
      }
    });
  });

  /* ========================================================================= */
  /* 5. Monotonicity of Metrics & Pointer Invariants                           */
  /* ========================================================================= */
  describe('Execution Metrics Monotonicity & Pointer Invariants', () => {
    allSortingAlgorithms.forEach(({ name, fn, isStooge }) => {
      it(`${name}: enforces monotonic non-decreasing operation counts`, () => {
        const input = isStooge ? [4, 2, 7, 1] : [15, -3, 8, 0, 42, -9];
        const steps = fn(input);

        let prevOps = 0;
        let prevComps = 0;

        steps.forEach((step) => {
          expect(step.metrics.operations).toBeGreaterThanOrEqual(prevOps);
          prevOps = step.metrics.operations;

          expect(step.metrics.comparisons).toBeGreaterThanOrEqual(prevComps);
          prevComps = step.metrics.comparisons;
        });
      });
    });
  });
});
