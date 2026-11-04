import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Merge Sort.
 * Recursively splits array into halves, merges sorted halves with comparisons and moves.
 */
export function generateMergeSortSteps(initialArray: number[]): Step<number[]>[] {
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
    pushStep('complete', 'Merge Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Merge Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

  const merge = (left: number, mid: number, right: number) => {
    const leftPart = arr.slice(left, mid + 1);
    const rightPart = arr.slice(mid + 1, right + 1);

    pushStep(
      'merge',
      `Merging sorted subarrays [${left}..${mid}] and [${mid + 1}..${right}].`,
      Array.from({ length: right - left + 1 }, (_, idx) => left + idx),
      [left, mid, right],
      { left, mid, right },
      6
    );

    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftPart.length && j < rightPart.length) {
      comparisons++;
      operations++;

      const leftIdx = left + i;
      const rightIdx = mid + 1 + j;

      pushStep(
        'compare',
        `Comparing left subarray element ${leftPart[i]} (index ${leftIdx}) with right subarray element ${rightPart[j]} (index ${rightIdx}).`,
        [leftIdx, rightIdx],
        [k],
        { leftIdx, rightIdx, targetPos: k },
        7
      );

      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i];
        swaps++; // move count
        operations++;

        pushStep(
          'move',
          `Selected smaller element ${leftPart[i]} from left subarray into index ${k}.`,
          [k],
          [leftIdx, rightIdx],
          { targetPos: k, value: leftPart[i] },
          8
        );
        i++;
      } else {
        arr[k] = rightPart[j];
        swaps++;
        operations++;

        pushStep(
          'move',
          `Selected smaller element ${rightPart[j]} from right subarray into index ${k}.`,
          [k],
          [leftIdx, rightIdx],
          { targetPos: k, value: rightPart[j] },
          8
        );
        j++;
      }
      k++;
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      swaps++;
      operations++;

      pushStep(
        'move',
        `Copying remaining left subarray element ${leftPart[i]} to index ${k}.`,
        [k],
        undefined,
        { targetPos: k, value: leftPart[i] },
        9
      );
      i++;
      k++;
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      swaps++;
      operations++;

      pushStep(
        'move',
        `Copying remaining right subarray element ${rightPart[j]} to index ${k}.`,
        [k],
        undefined,
        { targetPos: k, value: rightPart[j] },
        9
      );
      j++;
      k++;
    }

    pushStep(
      'sorted',
      `Subarray [${left}..${right}] is now fully merged and sorted.`,
      Array.from({ length: right - left + 1 }, (_, idx) => left + idx),
      undefined,
      { left, right },
      10
    );
  };

  const sort = (left: number, right: number) => {
    if (left >= right) return;

    const mid = Math.floor((left + right) / 2);

    pushStep(
      'split',
      `Splitting subarray [${left}..${right}] at mid index ${mid} into [${left}..${mid}] and [${mid + 1}..${right}].`,
      [left, right],
      [mid],
      { left, mid, right },
      4
    );

    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  };

  sort(0, n - 1);

  // Complete step
  pushStep(
    'complete',
    'Merge Sort complete! Entire array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
