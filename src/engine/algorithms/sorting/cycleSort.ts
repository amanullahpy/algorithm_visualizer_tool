import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type CycleSortPhase =
  | 'find_position'
  | 'place_item'
  | 'cycle_continue'
  | 'cycle_complete'
  | 'complete';

export interface CycleSortStateExtension {
  cycleStart: number;
  currentItem: number | null;
  currentPosition: number;
  writesCount: number;
  phase: CycleSortPhase;
}

/**
 * Pure deterministic step generator for Cycle Sort.
 * Minimizes memory writes by finding the cycle of displacements for each element
 * and placing elements directly into their final destination positions.
 */
export function generateCycleSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;
  let writesCount = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<CycleSortStateExtension>
  ) => {
    const ext: CycleSortStateExtension = {
      cycleStart: extension?.cycleStart ?? 0,
      currentItem: extension?.currentItem ?? null,
      currentPosition: extension?.currentPosition ?? 0,
      writesCount,
      phase: extension?.phase ?? 'find_position',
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
        writesCount,
      },
    });
  };

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
    });
    pushStep('complete', 'Cycle Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Cycle Sort on ${n} elements. Optimizing for theoretical minimal writes.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { cycleStart: 0, phase: 'find_position' }
  );

  for (let cycleStart = 0; cycleStart < n - 1; cycleStart++) {
    let item = arr[cycleStart];

    // Find position where item should go
    let pos = cycleStart;
    for (let i = cycleStart + 1; i < n; i++) {
      comparisons++;
      operations++;
      if (arr[i] < item) {
        pos++;
      }
    }

    pushStep(
      'pivot',
      `Cycle started at index ${cycleStart}. Lifted item ${item} into hand. Correct rank position is ${pos}.`,
      [cycleStart],
      [pos],
      { cycleStart, item, targetPos: pos },
      2,
      {
        cycleStart,
        currentItem: item,
        currentPosition: pos,
        phase: 'find_position',
      }
    );

    // If item is already at correct position, skip this cycle
    if (pos === cycleStart) {
      pushStep(
        'sorted',
        `Item ${item} is already in its final sorted position at index ${cycleStart}. Cycle is trivial.`,
        [cycleStart],
        Array.from({ length: cycleStart + 1 }, (_, k) => k),
        { cycleStart, item },
        3,
        {
          cycleStart,
          currentItem: null,
          currentPosition: pos,
          phase: 'cycle_complete',
        }
      );
      continue;
    }

    // Ignore duplicate elements
    while (item === arr[pos]) {
      pos++;
    }

    // Put item into its right position
    if (pos !== cycleStart) {
      const displaced = arr[pos];
      arr[pos] = item;
      item = displaced;
      writesCount++;
      swaps++;
      operations++;

      pushStep(
        'swap',
        `Placed item into target position ${pos}. Displaced element ${item} is now held in hand (Writes: ${writesCount}).`,
        [pos],
        [cycleStart],
        { pos, displaced: item, writes: writesCount },
        4,
        {
          cycleStart,
          currentItem: item,
          currentPosition: pos,
          phase: 'place_item',
        }
      );
    }

    // Rotate rest of the cycle until cycleStart is filled
    while (pos !== cycleStart) {
      pos = cycleStart;
      for (let i = cycleStart + 1; i < n; i++) {
        comparisons++;
        operations++;
        if (arr[i] < item) {
          pos++;
        }
      }

      while (item === arr[pos]) {
        pos++;
      }

      if (item !== arr[pos]) {
        const displaced = arr[pos];
        arr[pos] = item;
        item = displaced;
        writesCount++;
        swaps++;
        operations++;

        pushStep(
          'move',
          `Continuing cycle: placed element into position ${pos}. Next displaced item in hand: ${item} (Writes: ${writesCount}).`,
          [pos],
          [cycleStart],
          { pos, item, writes: writesCount },
          5,
          {
            cycleStart,
            currentItem: item,
            currentPosition: pos,
            phase: 'cycle_continue',
          }
        );
      }
    }

    pushStep(
      'sorted',
      `Cycle rooted at ${cycleStart} closed successfully. Array up to ${cycleStart} is sorted.`,
      Array.from({ length: cycleStart + 1 }, (_, k) => k),
      undefined,
      { cycleStart, writes: writesCount },
      6,
      {
        cycleStart,
        currentItem: null,
        currentPosition: cycleStart,
        phase: 'cycle_complete',
      }
    );
  }

  pushStep(
    'sorted',
    'All cycles resolved. Array is completely sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    {
      cycleStart: n - 1,
      currentItem: null,
      currentPosition: n - 1,
      phase: 'complete',
    }
  );

  pushStep(
    'complete',
    `Cycle Sort complete! Total memory writes performed: ${writesCount} (guaranteed minimal).`,
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    {
      cycleStart: n - 1,
      currentItem: null,
      currentPosition: n - 1,
      phase: 'complete',
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
