import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type CountingSortPhase = 'counting' | 'prefix' | 'placing' | 'complete';

export interface CountingSortStateExtension {
  countArray?: number[];
  prefixSums?: number[];
  outputArray?: (number | null)[];
  minVal?: number;
  maxVal?: number;
  phase?: CountingSortPhase;
  offset?: number;
}

/**
 * Pure deterministic step generator for Counting Sort.
 * Stable non-comparison integer sort supporting negative numbers via offset.
 * Enriched with frequency counting array, prefix sums, and auxiliary output buffer.
 */
export function generateCountingSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: CountingSortStateExtension
  ) => {
    const snapshot = createSortingSnapshot(arr, extension);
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
      },
    });
  };

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      countArray: [],
      prefixSums: [],
      outputArray: [],
      minVal: 0,
      maxVal: 0,
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep(
      'start',
      'Single-element array is trivially sorted.',
      [0],
      undefined,
      { i: 0 },
      1,
      {
        countArray: [1],
        prefixSums: [1],
        outputArray: [arr[0]],
        minVal: arr[0],
        maxVal: arr[0],
        phase: 'counting',
      }
    );
    pushStep(
      'complete',
      'Counting Sort complete. Single element is sorted.',
      [0],
      undefined,
      { i: 0 },
      10,
      {
        countArray: [1],
        prefixSums: [1],
        outputArray: [arr[0]],
        minVal: arr[0],
        maxVal: arr[0],
        phase: 'complete',
      }
    );
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  // Find min and max
  let min = arr[0];
  let max = arr[0];

  for (let i = 1; i < n; i++) {
    comparisons += 2;
    operations += 2;
    if (arr[i] < min) min = arr[i];
    if (arr[i] > max) max = arr[i];
  }

  const range = max - min + 1;
  const count = new Array(range).fill(0);
  const output: (number | null)[] = new Array(n).fill(null);

  pushStep(
    'start',
    `Starting Counting Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    {
      countArray: [...count],
      prefixSums: [...count],
      outputArray: [...output],
      minVal: min,
      maxVal: max,
      phase: 'counting',
    }
  );

  pushStep(
    'pivot',
    `Found minimum value ${min} and maximum value ${max}. Count array range is ${range} (offset = ${min}).`,
    undefined,
    undefined,
    { min, max, range, offset: min },
    2,
    {
      countArray: [...count],
      prefixSums: [...count],
      outputArray: [...output],
      minVal: min,
      maxVal: max,
      phase: 'counting',
    }
  );

  // Count frequencies
  for (let i = 0; i < n; i++) {
    const val = arr[i];
    const countIndex = val - min;
    count[countIndex]++;
    operations++;

    pushStep(
      'compare',
      `Counting occurrence of value ${val} at index ${i} (count[${countIndex}] = ${count[countIndex]}).`,
      [i],
      undefined,
      { index: i, value: val, countIndex, count: count[countIndex] },
      4,
      {
        countArray: [...count],
        prefixSums: [...count],
        outputArray: [...output],
        minVal: min,
        maxVal: max,
        phase: 'counting',
      }
    );
  }

  // Prefix sums for cumulative count (gives exact stable output positions)
  const prefix = [...count];
  for (let k = 1; k < range; k++) {
    prefix[k] += prefix[k - 1];
    operations++;
  }

  pushStep(
    'partition',
    'Computed cumulative prefix sums in count array to determine final stable output positions.',
    undefined,
    undefined,
    { range },
    6,
    {
      countArray: [...count],
      prefixSums: [...prefix],
      outputArray: [...output],
      minVal: min,
      maxVal: max,
      phase: 'prefix',
    }
  );

  // Build stable output array iterating right-to-left using working cumulative positions
  const workingPrefix = [...prefix];
  for (let i = n - 1; i >= 0; i--) {
    const val = arr[i];
    const countIndex = val - min;
    const targetPos = workingPrefix[countIndex] - 1;
    workingPrefix[countIndex]--;
    output[targetPos] = val;
    operations++;
    swaps++;

    pushStep(
      'move',
      `Stable placement: placing arr[${i}] (${val}) into output position ${targetPos}.`,
      [i],
      [targetPos],
      { from: i, to: targetPos, value: val },
      7,
      {
        countArray: [...count],
        prefixSums: [...workingPrefix],
        outputArray: [...output],
        minVal: min,
        maxVal: max,
        phase: 'placing',
      }
    );
  }

  // Copy output array back to arr
  for (let i = 0; i < n; i++) {
    arr[i] = output[i] as number;
    operations++;

    pushStep(
      'move',
      `Writing sorted value ${arr[i]} from output buffer into array index ${i}.`,
      [i],
      Array.from({ length: i }, (_, k) => k),
      { index: i, value: arr[i] },
      8,
      {
        countArray: [...count],
        prefixSums: [...workingPrefix],
        outputArray: [...output],
        minVal: min,
        maxVal: max,
        phase: 'placing',
      }
    );
  }

  // Mark all elements sorted
  pushStep(
    'sorted',
    'All elements placed into sorted positions stably.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    {
      countArray: [...count],
      prefixSums: [...workingPrefix],
      outputArray: [...output],
      minVal: min,
      maxVal: max,
      phase: 'complete',
    }
  );

  pushStep(
    'complete',
    'Counting Sort complete! All elements are stably sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    {
      countArray: [...count],
      prefixSums: [...workingPrefix],
      outputArray: [...output],
      minVal: min,
      maxVal: max,
      phase: 'complete',
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
