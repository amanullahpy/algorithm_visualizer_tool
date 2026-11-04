import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Bubble Sort.
 * Yields immutable Step<number[]> snapshots with comparisons, swaps, sorted suffix tracking.
 */
export function generateBubbleSortSteps(initialArray: number[]): Step<number[]>[] {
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
      totalSteps: 0, // will be updated at the end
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
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 11);
    steps[0].totalSteps = 1;
    return steps;
  }

  // Edge case: single-element array
  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1);
    pushStep('complete', 'Sorting complete. The single element is in position.', [0], undefined, { i: 0 }, 11);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  // Initial step
  pushStep(
    'start',
    `Starting Bubble Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

  const sortedSuffix: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    let swappedInPass = false;

    for (let j = 0; j < n - i - 1; j++) {
      operations++;
      comparisons++;
      const valA = arr[j];
      const valB = arr[j + 1];

      // Comparison step
      pushStep(
        'compare',
        `Comparing arr[${j}] (${valA}) and arr[${j + 1}] (${valB}).`,
        [j, j + 1],
        sortedSuffix.length > 0 ? [...sortedSuffix] : undefined,
        { j, next: j + 1, pass: i + 1 },
        6
      );

      if (arr[j] > arr[j + 1]) {
        // Perform swap in local array
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swaps++;
        operations++;
        swappedInPass = true;

        // Swap step
        pushStep(
          'swap',
          `Swapped arr[${j}] (${valB}) and arr[${j + 1}] (${valA}) because ${valA} > ${valB}.`,
          [j, j + 1],
          sortedSuffix.length > 0 ? [...sortedSuffix] : undefined,
          { j, next: j + 1, pass: i + 1 },
          7
        );
      }
    }

    // Mark current largest element as sorted at position n - 1 - i
    const newlySortedIndex = n - 1 - i;
    sortedSuffix.push(newlySortedIndex);
    operations++;

    pushStep(
      'sorted',
      `Element ${arr[newlySortedIndex]} at index ${newlySortedIndex} is now in its final sorted position.`,
      [newlySortedIndex],
      [...sortedSuffix],
      { sorted: newlySortedIndex, pass: i + 1 },
      9
    );

    // Optimization: If no two elements were swapped by inner loop, array is sorted
    if (!swappedInPass) {
      // Mark all remaining unsorted elements as sorted
      for (let k = 0; k < newlySortedIndex; k++) {
        if (!sortedSuffix.includes(k)) {
          sortedSuffix.push(k);
        }
      }
      pushStep(
        'sorted',
        'No swaps occurred in this pass. Remaining elements are already sorted.',
        Array.from({ length: n }, (_, idx) => idx),
        [...sortedSuffix],
        { pass: i + 1 },
        10
      );
      break;
    }
  }

  // Ensure index 0 is also marked sorted
  if (!sortedSuffix.includes(0)) {
    sortedSuffix.push(0);
  }

  // Final completion step
  pushStep(
    'complete',
    'Bubble Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    [...sortedSuffix],
    undefined,
    11
  );

  // Set totalSteps on every step
  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
