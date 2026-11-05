import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type PancakeSortPhase =
  | 'find_max'
  | 'flip_to_top'
  | 'flip_to_position'
  | 'complete';

export interface PancakeSortStateExtension {
  spatulaIndex: number;
  flipsCount: number;
  maxIndex: number;
  unsortedBoundary: number;
  phase: PancakeSortPhase;
}

/**
 * Pure deterministic step generator for Pancake Sort.
 * Sorts array purely through prefix reversals ("spatula flips").
 * Guaranteed to sort within 2n - 3 flips by flipping the maximum unsorted element
 * to index 0, then flipping it into its target position at the unsorted boundary.
 */
export function generatePancakeSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;
  let flipsCount = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<PancakeSortStateExtension>
  ) => {
    const ext: PancakeSortStateExtension = {
      spatulaIndex: extension?.spatulaIndex ?? 0,
      flipsCount,
      maxIndex: extension?.maxIndex ?? 0,
      unsortedBoundary: extension?.unsortedBoundary ?? n - 1,
      phase: extension?.phase ?? 'find_max',
    };
    const snapshot = createSortingSnapshot(arr, ext);
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type,
      state: snapshot,
      activeIndices: activeIndices ? [...activeIndices] : undefined,
      secondaryIndices: secondaryIndices ? [...secondaryIndices] : undefined,
      pointers: pointers ? { ...pointers } : undefined,
      codeLine,
      explanation,
      metrics: {
        comparisons,
        swaps,
        operations,
        flipsCount,
      },
    });
  };

  const flipPrefix = (k: number) => {
    let left = 0;
    let right = k;
    while (left < right) {
      const tmp = arr[left];
      arr[left] = arr[right];
      arr[right] = tmp;
      swaps++;
      operations += 2;
      left++;
      right--;
    }
    flipsCount++;
  };

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      phase: 'complete',
      spatulaIndex: 0,
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
      spatulaIndex: 0,
    });
    pushStep('complete', 'Pancake Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
      spatulaIndex: 0,
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Pancake Sort on ${n} elements. Maximum flips bound: ${2 * n - 3}.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { phase: 'find_max', unsortedBoundary: n - 1 }
  );

  for (let currSize = n; currSize > 1; currSize--) {
    // Find index of maximum element in arr[0 ... currSize - 1]
    let maxIdx = 0;
    for (let i = 1; i < currSize; i++) {
      comparisons++;
      operations++;
      if (arr[i] > arr[maxIdx]) {
        maxIdx = i;
      }
    }

    pushStep(
      'pivot',
      `Identified maximum element ${arr[maxIdx]} at index ${maxIdx} in unsorted boundary [0..${currSize - 1}].`,
      [maxIdx],
      [currSize - 1],
      { maxIdx, maxVal: arr[maxIdx], boundary: currSize - 1 },
      2,
      {
        maxIndex: maxIdx,
        spatulaIndex: maxIdx,
        unsortedBoundary: currSize - 1,
        phase: 'find_max',
      }
    );

    // If max element is not already at target boundary
    if (maxIdx !== currSize - 1) {
      // Step 1: Flip max element to index 0 if not already there
      if (maxIdx > 0) {
        flipPrefix(maxIdx);
        pushStep(
          'swap',
          `Spatula flip at index ${maxIdx}: Reversed prefix [0..${maxIdx}] to bring max element ${arr[0]} to index 0 (Flip #${flipsCount}).`,
          Array.from({ length: maxIdx + 1 }, (_, k) => k),
          undefined,
          { spatulaIndex: maxIdx, flips: flipsCount },
          4,
          {
            maxIndex: 0,
            spatulaIndex: maxIdx,
            unsortedBoundary: currSize - 1,
            phase: 'flip_to_top',
          }
        );
      }

      // Step 2: Flip prefix [0 ... currSize - 1] to bring max element to its target position
      flipPrefix(currSize - 1);
      pushStep(
        'swap',
        `Spatula flip at index ${currSize - 1}: Reversed prefix [0..${currSize - 1}] to place ${arr[currSize - 1]} at its sorted position (Flip #${flipsCount}).`,
        Array.from({ length: currSize }, (_, k) => k),
        [currSize - 1],
        { spatulaIndex: currSize - 1, flips: flipsCount },
        6,
        {
          maxIndex: currSize - 1,
          spatulaIndex: currSize - 1,
          unsortedBoundary: currSize - 1,
          phase: 'flip_to_position',
        }
      );
    }

    pushStep(
      'sorted',
      `Element arr[${currSize - 1}] (${arr[currSize - 1]}) is now permanently sorted at suffix.`,
      [currSize - 1],
      Array.from({ length: n - currSize + 1 }, (_, k) => currSize - 1 + k),
      { sortedIndex: currSize - 1 },
      7,
      {
        maxIndex: currSize - 1,
        spatulaIndex: currSize - 1,
        unsortedBoundary: currSize - 2,
        phase: 'flip_to_position',
      }
    );
  }

  pushStep(
    'sorted',
    'All prefixes flipped into place. Array is fully sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { phase: 'complete', spatulaIndex: 0, unsortedBoundary: 0 }
  );

  pushStep(
    'complete',
    `Pancake Sort complete! Sorted in ${flipsCount} spatula flips (<= ${2 * n - 3} bound).`,
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { phase: 'complete', spatulaIndex: 0, unsortedBoundary: 0 }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
