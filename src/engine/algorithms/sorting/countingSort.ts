import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Counting Sort.
 * Stable non-comparison integer sort supporting negative numbers via offset.
 * Fixes old visualizer stability and boundary bugs.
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
    codeLine?: number
  ) => {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type,
      state: [...arr],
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
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10);
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1);
    pushStep('complete', 'Counting Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Counting Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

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

  pushStep(
    'pivot',
    `Found minimum value ${min} and maximum value ${max}. Count array range is ${range} (offset = ${min}).`,
    undefined,
    undefined,
    { min, max, range, offset: min },
    2
  );

  // Initialize count array
  const count = new Array(range).fill(0);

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
      4
    );
  }

  // Prefix sums for cumulative count (gives exact stable output positions)
  for (let k = 1; k < range; k++) {
    count[k] += count[k - 1];
    operations++;
  }

  pushStep(
    'partition',
    'Computed cumulative prefix sums in count array to determine final stable output positions.',
    undefined,
    undefined,
    { range },
    6
  );

  // Build stable output array iterating right-to-left
  const output = new Array(n);

  for (let i = n - 1; i >= 0; i--) {
    const val = arr[i];
    const countIndex = val - min;
    const targetPos = count[countIndex] - 1;
    count[countIndex]--;
    output[targetPos] = val;
    operations++;
    swaps++;

    pushStep(
      'move',
      `Stable placement: placing arr[${i}] (${val}) into output position ${targetPos}.`,
      [i],
      [targetPos],
      { from: i, to: targetPos, value: val },
      7
    );
  }

  // Copy output array back to arr
  for (let i = 0; i < n; i++) {
    arr[i] = output[i];
    operations++;

    pushStep(
      'move',
      `Writing sorted value ${arr[i]} from output buffer into array index ${i}.`,
      [i],
      Array.from({ length: i }, (_, k) => k),
      { index: i, value: arr[i] },
      8
    );
  }

  // Mark all elements sorted
  pushStep(
    'sorted',
    'All elements placed into sorted positions stably.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9
  );

  pushStep(
    'complete',
    'Counting Sort complete! All elements are stably sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
