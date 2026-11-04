import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Selection Sort.
 * Scans unsorted subarray for the minimum element, swaps it into sorted prefix.
 */
export function generateSelectionSortSteps(initialArray: number[]): Step<number[]>[] {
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

  // Edge case: empty array
  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10);
    steps[0].totalSteps = 1;
    return steps;
  }

  // Edge case: single element
  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1);
    pushStep('complete', 'Selection Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  // Start step
  pushStep(
    'start',
    `Starting Selection Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

  const sortedPrefix: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    operations++;

    // Initial assumption of minimum
    pushStep(
      'pivot',
      `Pass ${i + 1}: Assuming arr[${i}] (${arr[i]}) is the minimum element in unsorted portion.`,
      [i],
      sortedPrefix.length > 0 ? [...sortedPrefix] : undefined,
      { current: i, min: i },
      3
    );

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Comparing arr[${j}] (${arr[j]}) with current minimum arr[${minIdx}] (${arr[minIdx]}).`,
        [j, minIdx],
        sortedPrefix.length > 0 ? [...sortedPrefix] : undefined,
        { current: i, min: minIdx, j },
        5
      );

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        operations++;

        pushStep(
          'pivot',
          `Found smaller element: arr[${minIdx}] (${arr[minIdx]}) is new candidate minimum.`,
          [minIdx],
          sortedPrefix.length > 0 ? [...sortedPrefix] : undefined,
          { current: i, min: minIdx },
          6
        );
      }
    }

    if (minIdx !== i) {
      const temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
      swaps++;
      operations++;

      pushStep(
        'swap',
        `Swapping minimum element arr[${minIdx}] (${arr[i]}) into sorted prefix at index ${i}.`,
        [i, minIdx],
        sortedPrefix.length > 0 ? [...sortedPrefix] : undefined,
        { current: i, min: minIdx },
        8
      );
    } else {
      pushStep(
        'sorted',
        `Element arr[${i}] (${arr[i]}) was already the minimum in unsorted portion. No swap needed.`,
        [i],
        sortedPrefix.length > 0 ? [...sortedPrefix] : undefined,
        { current: i },
        8
      );
    }

    sortedPrefix.push(i);
    pushStep(
      'sorted',
      `Index ${i} (${arr[i]}) is now confirmed in its final sorted position.`,
      [i],
      [...sortedPrefix],
      { sorted: i },
      9
    );
  }

  // The last element is automatically sorted
  if (!sortedPrefix.includes(n - 1)) {
    sortedPrefix.push(n - 1);
  }

  // Complete step
  pushStep(
    'complete',
    'Selection Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    [...sortedPrefix],
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
