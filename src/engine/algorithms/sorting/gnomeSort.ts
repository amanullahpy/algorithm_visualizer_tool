import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type GnomeAction = 'forward' | 'backward_swap';
export type GnomeSortPhase = 'step_forward' | 'swap_backward' | 'complete';

export interface GnomeSortStateExtension {
  gnomePosition: number;
  gnomeAction: GnomeAction;
  phase: GnomeSortPhase;
}

/**
 * Pure deterministic step generator for Gnome Sort (Stupid Sort).
 * The gnome steps forward through flower pots as long as they are sorted,
 * but swaps the current and previous pot and steps backward when an inversion is found.
 */
export function generateGnomeSortSteps(initialArray: number[]): Step<number[]>[] {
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
    extension?: Partial<GnomeSortStateExtension>
  ) => {
    const ext: GnomeSortStateExtension = {
      gnomePosition: extension?.gnomePosition ?? 0,
      gnomeAction: extension?.gnomeAction ?? 'forward',
      phase: extension?.phase ?? 'step_forward',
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
      gnomePosition: 0,
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single element array is trivially sorted.', [0], undefined, { pos: 0 }, 1, {
      gnomePosition: 0,
      phase: 'complete',
    });
    pushStep('complete', 'Gnome Sort complete. Single element is sorted.', [0], undefined, { pos: 0 }, 10, {
      gnomePosition: 0,
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Gnome Sort on ${n} elements. Gnome begins at index 0.`,
    [0],
    undefined,
    { pos: 0 },
    1,
    { gnomePosition: 0, gnomeAction: 'forward', phase: 'step_forward' }
  );

  let pos = 0;

  while (pos < n) {
    if (pos === 0) {
      operations++;
      pushStep(
        'move',
        `Gnome is at start (pos 0). Stepping forward to index 1.`,
        [0],
        undefined,
        { pos: 0 },
        2,
        { gnomePosition: 0, gnomeAction: 'forward', phase: 'step_forward' }
      );
      pos++;
      continue;
    }

    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Gnome inspects pair: arr[${pos - 1}] (${arr[pos - 1]}) and arr[${pos}] (${arr[pos]}).`,
      [pos - 1, pos],
      undefined,
      { 'pos-1': pos - 1, pos },
      3,
      { gnomePosition: pos, gnomeAction: 'forward', phase: 'step_forward' }
    );

    if (arr[pos] >= arr[pos - 1]) {
      // Ordered, step forward
      pushStep(
        'move',
        `Pots in order (${arr[pos - 1]} <= ${arr[pos]}). Gnome steps forward to index ${pos + 1}.`,
        [pos],
        undefined,
        { pos, nextPos: pos + 1 },
        4,
        { gnomePosition: pos, gnomeAction: 'forward', phase: 'step_forward' }
      );
      pos++;
    } else {
      // Out of order, swap and step backward
      const tmp = arr[pos];
      arr[pos] = arr[pos - 1];
      arr[pos - 1] = tmp;
      swaps++;
      operations += 2;

      pushStep(
        'swap',
        `Inversion detected! Gnome swaps arr[${pos - 1}] (${arr[pos]}) and arr[${pos}] (${arr[pos - 1]}), then steps backward to index ${pos - 1}.`,
        [pos - 1, pos],
        undefined,
        { 'pos-1': pos - 1, pos, swapped: `${arr[pos - 1]} <-> ${arr[pos]}` },
        5,
        { gnomePosition: pos, gnomeAction: 'backward_swap', phase: 'swap_backward' }
      );
      pos--;
    }
  }

  pushStep(
    'sorted',
    'Gnome reached the end of the array (pos === n). All elements are verified sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { gnomePosition: n, phase: 'complete' }
  );

  pushStep(
    'complete',
    'Gnome Sort complete! Array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { gnomePosition: n, phase: 'complete' }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
