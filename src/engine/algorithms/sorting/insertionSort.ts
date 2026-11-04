import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Insertion Sort.
 * Builds sorted prefix incrementally by shifting larger elements and inserting key.
 */
export function generateInsertionSortSteps(initialArray: number[]): Step<number[]>[] {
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
    pushStep('complete', 'Insertion Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Insertion Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

  // Single element at index 0 is trivially a sorted prefix
  pushStep(
    'sorted',
    `Element at index 0 (${arr[0]}) is the base sorted prefix of size 1.`,
    [0],
    [0],
    { sortedBoundary: 0 },
    2
  );

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    operations++;

    pushStep(
      'pivot',
      `Pass ${i}: Selected key ${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`,
      [i],
      Array.from({ length: i }, (_, k) => k),
      { keyIndex: i, keyVal: key },
      3
    );

    let j = i - 1;
    let didShift = false;

    while (j >= 0) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Comparing sorted prefix element arr[${j}] (${arr[j]}) with key ${key}.`,
        [j, j + 1],
        Array.from({ length: i }, (_, k) => k),
        { j, keyIndex: i, keyVal: key },
        5
      );

      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps++; // counting shift as move/swap operation
        operations++;
        didShift = true;

        pushStep(
          'move',
          `Shifted arr[${j}] (${arr[j]}) rightward to index ${j + 1} since ${arr[j]} > ${key}.`,
          [j, j + 1],
          undefined,
          { from: j, to: j + 1, keyVal: key },
          6
        );
        j--;
      } else {
        break;
      }
    }

    arr[j + 1] = key;
    operations++;

    pushStep(
      'insert',
      didShift
        ? `Inserted key ${key} into vacated position at index ${j + 1}.`
        : `Key ${key} is already greater than or equal to prefix elements. Stays at index ${j + 1}.`,
      [j + 1],
      Array.from({ length: i + 1 }, (_, k) => k),
      { insertedAt: j + 1, keyVal: key },
      7
    );

    pushStep(
      'sorted',
      `Sorted prefix now encompasses indices [0..${i}].`,
      Array.from({ length: i + 1 }, (_, k) => k),
      undefined,
      { sortedBoundary: i },
      8
    );
  }

  // Final step
  pushStep(
    'complete',
    'Insertion Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
