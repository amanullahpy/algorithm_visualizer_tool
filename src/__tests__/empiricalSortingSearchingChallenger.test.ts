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
import {
  generateLinearSearchSteps,
  generateBinarySearchSteps,
  generateJumpSearchSteps,
  generateInterpolationSearchSteps,
  generateExponentialSearchSteps,
  generateTernarySearchSteps,
  generateFibonacciSearchSteps,
} from '../engine/algorithms/searching';
import { Step } from '../engine/types';

// Deterministic Pseudo-Random Number Generator (LCG) for reproducible fuzzing
function createPrng(seed = 123456789) {
  let s = seed >>> 0;
  return function next() {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Generate 100 randomized arrays of variable sizes (0 to 50) and value ranges (-100 to 100)
function generateFuzzArrays(count = 100): number[][] {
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

  // Fuzzed randomized arrays
  while (arrays.length < count) {
    const size = Math.floor(prng() * 50); // 0 to 49 elements
    const arr: number[] = [];
    const mode = Math.floor(prng() * 6);

    for (let j = 0; j < size; j++) {
      if (mode === 0) {
        // Heavy duplicates in small range
        arr.push(Math.floor(prng() * 5) - 2); // -2 to 2
      } else if (mode === 1) {
        // Broad range with negatives
        arr.push(Math.floor(prng() * 201) - 100); // -100 to 100
      } else if (mode === 2) {
        // Only positive numbers
        arr.push(Math.floor(prng() * 100) + 1);
      } else if (mode === 3) {
        // Only negative numbers
        arr.push(-(Math.floor(prng() * 100) + 1));
      } else if (mode === 4) {
        // Sparse values with extreme bounds
        arr.push(Math.floor(prng() * 1000) - 500);
      } else {
        // Uniform small integers
        arr.push(Math.floor(prng() * 20) - 10);
      }
    }

    arrays.push(arr);
  }

  return arrays;
}

const sortingAlgorithms = [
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

const searchingAlgorithms = [
  { name: 'Linear Search', fn: generateLinearSearchSteps },
  { name: 'Binary Search', fn: generateBinarySearchSteps },
  { name: 'Jump Search', fn: generateJumpSearchSteps },
  { name: 'Interpolation Search', fn: generateInterpolationSearchSteps },
  { name: 'Exponential Search', fn: generateExponentialSearchSteps },
  { name: 'Ternary Search', fn: generateTernarySearchSteps },
  { name: 'Fibonacci Search', fn: generateFibonacciSearchSteps },
];

describe('Empirical Adversarial Stress Testing — Challenger 1', () => {
  const fuzzArrays = generateFuzzArrays(110);

  describe('Sorting Algorithms: 100+ Fuzz Vectors & Invariants', () => {
    sortingAlgorithms.forEach(({ name, fn }) => {
      describe(name, () => {
        it(`strictly sorts all ${fuzzArrays.length} fuzzed arrays and preserves multi-set equality`, () => {
          let totalStepsCount = 0;

          fuzzArrays.forEach((inputArray, runIdx) => {
            const inputClone = [...inputArray];
            const steps = fn(inputArray);

            // Invariant 1: Caller input array is never mutated in place
            expect(inputArray).toEqual(inputClone);

            // Invariant 2: At least one step generated
            expect(steps.length).toBeGreaterThanOrEqual(1);
            totalStepsCount += steps.length;

            // Invariant 3: Step index and totalSteps integrity
            steps.forEach((step, idx) => {
              expect(step.stepIndex).toBe(idx);
              expect(step.totalSteps).toBe(steps.length);
              expect(typeof step.explanation).toBe('string');
              expect(step.explanation.length).toBeGreaterThan(0);
              expect(step.metrics).toBeDefined();
              expect(step.metrics.operations).toBeGreaterThanOrEqual(0);
            });

            // Invariant 4: Final step is 'complete'
            const finalStep = steps[steps.length - 1];
            expect(finalStep.type).toBe('complete');

            // Invariant 5: Output is strictly sorted in ascending order
            const expectedSorted = [...inputClone].sort((a, b) => a - b);
            expect(finalStep.state).toEqual(expectedSorted);

            // Invariant 6: Multi-set conservation (no elements added or lost)
            const inputSortedCopy = [...inputClone].sort((a, b) => a - b);
            const outputSortedCopy = [...finalStep.state].sort((a, b) => a - b);
            expect(outputSortedCopy).toEqual(inputSortedCopy);
          });

          expect(totalStepsCount).toBeGreaterThan(0);
        }, 20000);

        it('guarantees deep snapshot immutability between steps', () => {
          const testArray = [25, -10, 8, 0, 42, -5, 17, 3];
          const steps = fn(testArray);

          if (steps.length > 2) {
            // Pick three distinct steps across the timeline
            const s0 = 0;
            const sMid = Math.floor(steps.length / 2);
            const sLast = steps.length - 1;

            const snapMidBefore = [...steps[sMid].state];
            const snapLastBefore = [...steps[sLast].state];

            // Deliberately mutate state in step 0
            steps[s0].state[0] = 999999;
            steps[s0].state.push(888888);

            // Assert that mutations in step 0 DID NOT contaminate sMid or sLast
            expect(steps[sMid].state).toEqual(snapMidBefore);
            expect(steps[sLast].state).toEqual(snapLastBefore);
            expect(steps[sMid].state).not.toContain(999999);
            expect(steps[sLast].state).not.toContain(888888);
          }
        });
      });
    });
  });

  describe('Searching Algorithms: Target Finding, Boundaries & Zero-Division Safety', () => {
    // Generate sorted test arrays for searching
    const sortedTestArrays: number[][] = [
      [], // Empty
      [42], // Single
      [-10, 0, 10], // Short odd
      [-20, -10, 0, 10], // Short even
      [1, 1, 1, 1, 1, 1], // All identical
      [-5, -5, -5, -5], // All negative identical
      [-50, -30, -15, -2, 0, 7, 14, 28, 49, 72, 99, 150], // Wide range
      Array.from({ length: 35 }, (_, i) => i * 3 - 20), // 35 elements
      Array.from({ length: 50 }, (_, i) => i * 2), // 50 elements
    ];

    searchingAlgorithms.forEach(({ name, fn }) => {
      describe(name, () => {
        it('handles empty array cleanly', () => {
          const steps = fn([], 100);
          expect(steps.length).toBeGreaterThanOrEqual(1);
          const finalStep = steps[steps.length - 1];
          expect(finalStep.type).toBe('not_found');
          expect(steps[0].totalSteps).toBe(steps.length);
        });

        it('correctly finds every existing element in various sorted arrays', () => {
          sortedTestArrays.forEach((arr) => {
            if (arr.length === 0) return;

            // Test target at index 0
            const firstTarget = arr[0];
            const firstSteps = fn(arr, firstTarget);
            const firstFinal = firstSteps[firstSteps.length - 1];
            expect(firstFinal.type).toBe('found');
            expect(firstFinal.activeIndices).toBeDefined();
            expect(arr[firstFinal.activeIndices![0]]).toBe(firstTarget);

            // Test target at last index
            const lastTarget = arr[arr.length - 1];
            const lastSteps = fn(arr, lastTarget);
            const lastFinal = lastSteps[lastSteps.length - 1];
            expect(lastFinal.type).toBe('found');
            expect(lastFinal.activeIndices).toBeDefined();
            expect(arr[lastFinal.activeIndices![0]]).toBe(lastTarget);

            // Test target at middle index
            const midIdx = Math.floor(arr.length / 2);
            const midTarget = arr[midIdx];
            const midSteps = fn(arr, midTarget);
            const midFinal = midSteps[midSteps.length - 1];
            expect(midFinal.type).toBe('found');
            expect(midFinal.activeIndices).toBeDefined();
            expect(arr[midFinal.activeIndices![0]]).toBe(midTarget);
          });
        });

        it('reliably returns not_found when target is missing (out of bounds or inside gap)', () => {
          sortedTestArrays.forEach((arr) => {
            if (arr.length === 0) return;

            const min = arr[0];
            const max = arr[arr.length - 1];

            // Out of bounds: smaller than min
            const belowMin = min - 100;
            const belowSteps = fn(arr, belowMin);
            expect(belowSteps[belowSteps.length - 1].type).toBe('not_found');

            // Out of bounds: greater than max
            const aboveMax = max + 100;
            const aboveSteps = fn(arr, aboveMax);
            expect(aboveSteps[aboveSteps.length - 1].type).toBe('not_found');

            // Missing inside gaps (for arrays with step > 1)
            if (arr.length > 2 && arr[1] - arr[0] > 1) {
              const gapTarget = arr[0] + 1;
              if (!arr.includes(gapTarget)) {
                const gapSteps = fn(arr, gapTarget);
                expect(gapSteps[gapSteps.length - 1].type).toBe('not_found');
              }
            }
          });
        });

        it('guarantees snapshot immutability across search steps', () => {
          const testArray = [2, 4, 6, 8, 10, 12, 14, 16];
          const steps = fn(testArray, 10);

          if (steps.length > 1) {
            const lastStepBefore = [...steps[steps.length - 1].state];
            steps[0].state[0] = -999;
            expect(steps[steps.length - 1].state).toEqual(lastStepBefore);
            expect(steps[steps.length - 1].state[0]).toBe(2);
          }
        });
      });
    });

    describe('Exhaustive Target Position & Gap Search Matrix', () => {
      // Test every single index in arrays of lengths 1..30
      const testLengths = [1, 2, 3, 4, 5, 7, 8, 12, 13, 16, 21, 25, 30];

      searchingAlgorithms.forEach(({ name, fn }) => {
        it(`${name}: successfully finds target at EVERY valid index for lengths [${testLengths.join(', ')}]`, () => {
          testLengths.forEach((len) => {
            const arr = Array.from({ length: len }, (_, i) => i * 4 + 10); // [10, 14, 18, ...]
            for (let targetIdx = 0; targetIdx < len; targetIdx++) {
              const target = arr[targetIdx];
              const steps = fn(arr, target);
              const finalStep = steps[steps.length - 1];

              expect(finalStep.type, `${name} failed finding target ${target} at index ${targetIdx} (len ${len})`).toBe('found');
              expect(finalStep.activeIndices).toBeDefined();
              expect(arr[finalStep.activeIndices![0]]).toBe(target);
            }
          });
        });

        it(`${name}: correctly reports not_found in EVERY gap between elements`, () => {
          testLengths.forEach((len) => {
            if (len <= 1) return;
            const arr = Array.from({ length: len }, (_, i) => i * 10 + 10); // [10, 20, 30, ...]
            for (let i = 0; i < len - 1; i++) {
              const gapTarget = arr[i] + 5; // e.g. 15, 25, 35...
              const steps = fn(arr, gapTarget);
              const finalStep = steps[steps.length - 1];
              expect(finalStep.type, `${name} failed gap check for ${gapTarget} between ${arr[i]} and ${arr[i+1]}`).toBe('not_found');
            }
          });
        });
      });
    });

    describe('Execution Metrics Monotonicity & Pointer / Index Bound Invariants', () => {
      const allAlgorithms = [
        ...sortingAlgorithms.map((a) => ({ name: a.name, kind: 'sort' as const, fn: (arr: number[]) => a.fn(arr) })),
        ...searchingAlgorithms.map((a) => ({ name: a.name, kind: 'search' as const, fn: (arr: number[]) => a.fn(arr, 42) })),
      ];

      const sampleArrays = [
        [],
        [42],
        [10, 20, 30, 40, 50],
        [50, 40, 30, 20, 10],
        [5, 5, 5, 5, 5],
        [-10, 0, 10, 20, 30, 42, 50],
        [23, -5, 89, 0, 42, -18, 77, 12],
      ];

      allAlgorithms.forEach(({ name, fn, kind }) => {
        it(`${name}: maintains monotonic non-decreasing metrics and valid index bounds`, () => {
          sampleArrays.forEach((arr) => {
            const steps = fn(arr);
            const n = arr.length;

            let prevOps = 0;
            let prevComps = 0;

            steps.forEach((step, sIdx) => {
              // Metric monotonicity
              expect(step.metrics.operations).toBeGreaterThanOrEqual(prevOps);
              prevOps = step.metrics.operations;

              expect(step.metrics.comparisons).toBeGreaterThanOrEqual(prevComps);
              prevComps = step.metrics.comparisons;

              // Active indices bounds checking (focused elements)
              if (step.activeIndices && n > 0) {
                step.activeIndices.forEach((idx) => {
                  expect(idx).toBeGreaterThanOrEqual(0);
                  expect(idx).toBeLessThan(n);
                });
              }

              // Secondary indices bounds checking
              if (step.secondaryIndices && n > 0) {
                if (kind === 'sort') {
                  // In sorting algorithms, secondaryIndices are valid element indices (e.g. partition or sorted suffix)
                  step.secondaryIndices.forEach((idx) => {
                    expect(idx).toBeGreaterThanOrEqual(0);
                    expect(idx).toBeLessThan(n);
                  });
                } else {
                  // In searching algorithms, secondaryIndices represent [low, high] search bounds.
                  // Upon search space exhaustion, low can advance to n and high can retreat to -1.
                  step.secondaryIndices.forEach((bound) => {
                    expect(bound).toBeGreaterThanOrEqual(-1);
                    expect(bound).toBeLessThanOrEqual(n);
                  });
                }
              }

              // Check codeLine validity
              if (step.codeLine !== undefined) {
                expect(step.codeLine).toBeGreaterThan(0);
              }

              // Check pointers finiteness
              if (step.pointers) {
                Object.entries(step.pointers).forEach(([k, v]) => {
                  if (typeof v === 'number') {
                    expect(Number.isFinite(v), `${name} produced non-finite pointer ${k}=${v} at step ${sIdx}`).toBe(true);
                  }
                });
              }
            });
          });
        });
      });
    });

    describe('Interpolation Search Zero-Division & Identical Elements Stress Guard', () => {
      it('safely handles all identical elements without division by zero', () => {
        const identicalArrays = [
          [5, 5, 5, 5, 5, 5],
          [-10, -10, -10, -10],
          [0, 0, 0, 0, 0],
          [100, 100],
        ];

        identicalArrays.forEach((arr) => {
          const val = arr[0];

          // Target exists
          const hitSteps = generateInterpolationSearchSteps(arr, val);
          expect(hitSteps[hitSteps.length - 1].type).toBe('found');
          expect(arr[hitSteps[hitSteps.length - 1].activeIndices![0]]).toBe(val);

          // Verify no NaN or Infinity in pointers or explanation
          hitSteps.forEach((s) => {
            expect(s.explanation).not.toContain('NaN');
            expect(s.explanation).not.toContain('Infinity');
            if (s.pointers) {
              Object.values(s.pointers).forEach((p) => {
                if (typeof p === 'number') {
                  expect(Number.isFinite(p)).toBe(true);
                }
              });
            }
          });

          // Target missing (less than)
          const missLowSteps = generateInterpolationSearchSteps(arr, val - 1);
          expect(missLowSteps[missLowSteps.length - 1].type).toBe('not_found');

          // Target missing (greater than)
          const missHighSteps = generateInterpolationSearchSteps(arr, val + 1);
          expect(missHighSteps[missHighSteps.length - 1].type).toBe('not_found');
        });
      });
    });

    describe('Bucket Sort Zero Range Stress Guard', () => {
      it('safely handles all identical elements without division by zero', () => {
        const identicalArrays = [
          [7, 7, 7, 7, 7],
          [-4, -4, -4, -4],
          [0, 0, 0],
        ];

        identicalArrays.forEach((arr) => {
          const steps = generateBucketSortSteps(arr);
          expect(steps[steps.length - 1].type).toBe('complete');
          expect(steps[steps.length - 1].state).toEqual(arr);

          steps.forEach((s) => {
            expect(s.explanation).not.toContain('NaN');
            expect(s.explanation).not.toContain('Infinity');
          });
        });
      });
    });

    describe('Radix Sort Negative & All-Zero Stress Guard', () => {
      it('safely handles all zeros and all negative identical numbers', () => {
        const testCases = [
          [0, 0, 0, 0],
          [-8, -8, -8],
          [-10, 0, 10],
          [-99, -50, -2, -1],
        ];

        testCases.forEach((arr) => {
          const steps = generateRadixSortSteps(arr);
          expect(steps[steps.length - 1].type).toBe('complete');
          const expected = [...arr].sort((a, b) => a - b);
          expect(steps[steps.length - 1].state).toEqual(expected);
        });
      });
    });
  });
});
