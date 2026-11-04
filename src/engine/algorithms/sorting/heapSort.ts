import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Heap Sort.
 * Builds max-heap structure, iteratively extracts max element to end, and restores heap.
 */
export function generateHeapSortSteps(initialArray: number[]): Step<number[]>[] {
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
    pushStep('complete', 'Heap Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Heap Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

  const sortedSuffix: number[] = [];

  const heapify = (heapSize: number, rootIndex: number) => {
    let largest = rootIndex;
    const leftChild = 2 * rootIndex + 1;
    const rightChild = 2 * rootIndex + 2;

    if (leftChild < heapSize) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Comparing left child arr[${leftChild}] (${arr[leftChild]}) with current largest arr[${largest}] (${arr[largest]}).`,
        [leftChild, largest],
        sortedSuffix.length > 0 ? [...sortedSuffix] : undefined,
        { rootIndex, leftChild, largest, heapSize },
        4
      );

      if (arr[leftChild] > arr[largest]) {
        largest = leftChild;
      }
    }

    if (rightChild < heapSize) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Comparing right child arr[${rightChild}] (${arr[rightChild]}) with current largest arr[${largest}] (${arr[largest]}).`,
        [rightChild, largest],
        sortedSuffix.length > 0 ? [...sortedSuffix] : undefined,
        { rootIndex, rightChild, largest, heapSize },
        5
      );

      if (arr[rightChild] > arr[largest]) {
        largest = rightChild;
      }
    }

    if (largest !== rootIndex) {
      const temp = arr[rootIndex];
      arr[rootIndex] = arr[largest];
      arr[largest] = temp;
      swaps++;
      operations++;

      pushStep(
        'swap',
        `Swapped root arr[${rootIndex}] (${temp}) with larger child arr[${largest}] (${arr[rootIndex]}) to satisfy max-heap.`,
        [rootIndex, largest],
        sortedSuffix.length > 0 ? [...sortedSuffix] : undefined,
        { rootIndex, largest, heapSize },
        6
      );

      heapify(heapSize, largest);
    }
  };

  // Phase 1: Build max heap
  pushStep(
    'partition',
    'Phase 1: Building max-heap from bottom-up.',
    undefined,
    undefined,
    undefined,
    2
  );

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    pushStep(
      'pivot',
      `Heapifying subtree at parent index ${i} (${arr[i]}).`,
      [i],
      undefined,
      { parent: i },
      3
    );
    heapify(n, i);
  }

  pushStep(
    'partition',
    `Max-heap successfully constructed. Maximum element (${arr[0]}) is now at root (index 0).`,
    [0],
    undefined,
    { root: 0 },
    3
  );

  // Phase 2: Extract elements from heap
  for (let i = n - 1; i > 0; i--) {
    // Swap root (current maximum) to the end of the heap
    const maxVal = arr[0];
    const endVal = arr[i];
    arr[0] = endVal;
    arr[i] = maxVal;
    swaps++;
    operations++;

    pushStep(
      'swap',
      `Extracted max element ${maxVal} from root to sorted position at index ${i}.`,
      [0, i],
      sortedSuffix.length > 0 ? [...sortedSuffix] : undefined,
      { root: 0, targetIndex: i },
      7
    );

    sortedSuffix.push(i);

    pushStep(
      'sorted',
      `Element ${maxVal} at index ${i} is now in its final sorted position.`,
      [i],
      [...sortedSuffix],
      { sorted: i },
      8
    );

    // Sift down new root to rebuild max heap for remaining i elements
    heapify(i, 0);
  }

  // Final element at index 0 is sorted
  sortedSuffix.push(0);
  pushStep(
    'sorted',
    `Final remaining root element arr[0] (${arr[0]}) is confirmed sorted.`,
    [0],
    [...sortedSuffix],
    { sorted: 0 },
    9
  );

  pushStep(
    'complete',
    'Heap Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
