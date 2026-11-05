import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type CocktailShakerDirection = 'forward' | 'backward';
export type CocktailShakerPhase =
  | 'forward_scan'
  | 'backward_scan'
  | 'bound_narrowed'
  | 'complete';

export interface CocktailShakerStateExtension {
  direction: CocktailShakerDirection;
  leftBound: number;
  rightBound: number;
  activeWindow: [number, number];
  phase: CocktailShakerPhase;
}

/**
 * Pure deterministic step generator for Cocktail Shaker Sort (Bidirectional Bubble Sort).
 * Traverses forward to bubble the maximum element to the right boundary,
 * then reverses backward to sink the minimum element to the left boundary,
 * narrowing bounds simultaneously from both ends.
 */
export function generateCocktailShakerSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  let start = 0;
  let end = n - 1;
  let direction: CocktailShakerDirection = 'forward';

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<CocktailShakerStateExtension>
  ) => {
    const ext: CocktailShakerStateExtension = {
      direction: extension?.direction ?? direction,
      leftBound: extension?.leftBound ?? start,
      rightBound: extension?.rightBound ?? end,
      activeWindow: extension?.activeWindow ?? [start, end],
      phase: extension?.phase ?? (direction === 'forward' ? 'forward_scan' : 'backward_scan'),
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
      },
    });
  };

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      phase: 'complete',
      leftBound: 0,
      rightBound: 0,
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
      leftBound: 0,
      rightBound: 0,
    });
    pushStep('complete', 'Cocktail Shaker Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
      leftBound: 0,
      rightBound: 0,
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Cocktail Shaker Sort on array of ${n} elements with bidirectional boundaries [0..${n - 1}].`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { direction: 'forward', phase: 'forward_scan' }
  );

  let swapped = true;

  while (swapped && start < end) {
    swapped = false;
    direction = 'forward';

    pushStep(
      'partition',
      `Forward pass: Bubbling largest unsorted element from index ${start} to ${end}.`,
      undefined,
      undefined,
      { start, end, direction: 'forward' },
      2,
      { direction: 'forward', phase: 'forward_scan', leftBound: start, rightBound: end }
    );

    // Forward pass
    for (let i = start; i < end; i++) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Forward check: Comparing arr[${i}] (${arr[i]}) > arr[${i + 1}] (${arr[i + 1]}).`,
        [i, i + 1],
        undefined,
        { i, 'i+1': i + 1, direction: 'forward' },
        3,
        { direction: 'forward', phase: 'forward_scan', leftBound: start, rightBound: end }
      );

      if (arr[i] > arr[i + 1]) {
        const tmp = arr[i];
        arr[i] = arr[i + 1];
        arr[i + 1] = tmp;
        swaps++;
        operations += 2;
        swapped = true;

        pushStep(
          'swap',
          `Forward swap: Exchanging arr[${i}] (${arr[i + 1]}) with arr[${i + 1}] (${arr[i]}).`,
          [i, i + 1],
          undefined,
          { i, 'i+1': i + 1 },
          4,
          { direction: 'forward', phase: 'forward_scan', leftBound: start, rightBound: end }
        );
      }
    }

    if (!swapped) {
      break;
    }

    end--;
    pushStep(
      'sorted',
      `Right boundary locked: arr[${end + 1}] is now in its final sorted position. Narrowing right bound to ${end}.`,
      [end + 1],
      Array.from({ length: n - end - 1 }, (_, k) => end + 1 + k),
      { rightBound: end },
      5,
      { direction: 'forward', phase: 'bound_narrowed', leftBound: start, rightBound: end }
    );

    swapped = false;
    direction = 'backward';

    pushStep(
      'partition',
      `Backward pass: Sinking smallest unsorted element from index ${end} down to ${start}.`,
      undefined,
      undefined,
      { start, end, direction: 'backward' },
      6,
      { direction: 'backward', phase: 'backward_scan', leftBound: start, rightBound: end }
    );

    // Backward pass
    for (let i = end - 1; i >= start; i--) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Backward check: Comparing arr[${i}] (${arr[i]}) > arr[${i + 1}] (${arr[i + 1]}).`,
        [i, i + 1],
        undefined,
        { i, 'i+1': i + 1, direction: 'backward' },
        7,
        { direction: 'backward', phase: 'backward_scan', leftBound: start, rightBound: end }
      );

      if (arr[i] > arr[i + 1]) {
        const tmp = arr[i];
        arr[i] = arr[i + 1];
        arr[i + 1] = tmp;
        swaps++;
        operations += 2;
        swapped = true;

        pushStep(
          'swap',
          `Backward swap: Exchanging arr[${i}] (${arr[i + 1]}) with arr[${i + 1}] (${arr[i]}).`,
          [i, i + 1],
          undefined,
          { i, 'i+1': i + 1 },
          8,
          { direction: 'backward', phase: 'backward_scan', leftBound: start, rightBound: end }
        );
      }
    }

    start++;
    pushStep(
      'sorted',
      `Left boundary locked: arr[${start - 1}] is now in its final sorted position. Narrowing left bound to ${start}.`,
      [start - 1],
      Array.from({ length: start }, (_, k) => k),
      { leftBound: start },
      9,
      { direction: 'backward', phase: 'bound_narrowed', leftBound: start, rightBound: end }
    );
  }

  pushStep(
    'sorted',
    'Bidirectional boundaries met; no further swaps needed. Array is fully sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { phase: 'complete', leftBound: 0, rightBound: n - 1 }
  );

  pushStep(
    'complete',
    'Cocktail Shaker Sort complete! Array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { phase: 'complete', leftBound: 0, rightBound: n - 1 }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
