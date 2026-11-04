import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Quick Sort.
 * Uses Lomuto partitioning with recursive bounds and sorted pivot placement.
 */
export function generateQuickSortSteps(initialArray: number[]): Step<number[]>[] {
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
    pushStep('complete', 'Quick Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Quick Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

  const sortedPivots: number[] = [];

  const partition = (low: number, high: number): number => {
    const pivot = arr[high];
    operations++;

    pushStep(
      'pivot',
      `Selected pivot ${pivot} at index ${high} for subarray [${low}..${high}].`,
      [high],
      sortedPivots.length > 0 ? [...sortedPivots] : undefined,
      { pivotIndex: high, pivotValue: pivot, low, high },
      3
    );

    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Comparing arr[${j}] (${arr[j]}) with pivot ${pivot}.`,
        [j, high],
        sortedPivots.length > 0 ? [...sortedPivots] : undefined,
        { j, pivotIndex: high, partitionIdx: i >= low ? i : low },
        5
      );

      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          swaps++;
          operations++;

          pushStep(
            'swap',
            `Swapped arr[${i}] (${arr[i]}) and arr[${j}] (${arr[j]}) because ${arr[i]} <= pivot ${pivot}.`,
            [i, j],
            sortedPivots.length > 0 ? [...sortedPivots] : undefined,
            { i, j, pivotIndex: high },
            6
          );
        }
      }
    }

    // Place pivot at its final partition index (i + 1)
    const pivotFinalIndex = i + 1;
    if (pivotFinalIndex !== high) {
      const temp = arr[pivotFinalIndex];
      arr[pivotFinalIndex] = arr[high];
      arr[high] = temp;
      swaps++;
      operations++;

      pushStep(
        'swap',
        `Swapping pivot ${pivot} into its correct partition location at index ${pivotFinalIndex}.`,
        [pivotFinalIndex, high],
        sortedPivots.length > 0 ? [...sortedPivots] : undefined,
        { pivotFinal: pivotFinalIndex },
        8
      );
    }

    sortedPivots.push(pivotFinalIndex);

    pushStep(
      'sorted',
      `Pivot element ${pivot} is now fixed in its final sorted position at index ${pivotFinalIndex}.`,
      [pivotFinalIndex],
      [...sortedPivots],
      { pivotFinal: pivotFinalIndex },
      9
    );

    return pivotFinalIndex;
  };

  const quickSort = (low: number, high: number) => {
    if (low < high) {
      const pi = partition(low, high);
      quickSort(low, pi - 1);
      quickSort(pi + 1, high);
    } else if (low === high) {
      if (!sortedPivots.includes(low)) {
        sortedPivots.push(low);
        pushStep(
          'sorted',
          `Single-element partition at index ${low} (${arr[low]}) is sorted.`,
          [low],
          [...sortedPivots],
          { sorted: low },
          9
        );
      }
    }
  };

  quickSort(0, n - 1);

  // Complete step
  pushStep(
    'complete',
    'Quick Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
