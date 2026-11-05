import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type CombSortPhase = 'gap_update' | 'compare' | 'swap' | 'pass_complete' | 'complete';

export interface CombSortStateExtension {
  gap: number;
  shrinkFactor: number;
  swappedInPass: boolean;
  strideIndices?: [number, number];
  turtlesEliminated: number;
  phase: CombSortPhase;
}

/**
 * Pure deterministic step generator for Comb Sort.
 * Improves on Bubble Sort by eliminating "turtles" (small values near array end)
 * using an initial large gap shrunk by 1.3 on each pass, applying the Comb Sort 11 rule.
 */
export function generateCombSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;
  let turtlesEliminated = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<CombSortStateExtension>
  ) => {
    const ext: CombSortStateExtension = {
      gap: extension?.gap ?? 1,
      shrinkFactor: 1.3,
      swappedInPass: extension?.swappedInPass ?? false,
      strideIndices: extension?.strideIndices,
      turtlesEliminated,
      phase: extension?.phase ?? 'compare',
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
      gap: 0,
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      gap: 1,
      phase: 'complete',
    });
    pushStep('complete', 'Comb Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      gap: 1,
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  let gap = n;
  const shrinkFactor = 1.3;
  let swapped = true;
  let passCount = 0;

  pushStep(
    'start',
    `Starting Comb Sort on ${n} elements with initial gap = ${gap} and shrink factor = ${shrinkFactor}.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { gap, phase: 'gap_update' }
  );

  while (gap > 1 || swapped) {
    passCount++;
    // Update gap
    gap = Math.floor(gap / shrinkFactor);
    if (gap < 1) gap = 1;
    // Comb Sort 11 refinement rule: gap of 9 or 10 becomes 11
    if (gap === 9 || gap === 10) gap = 11;

    swapped = false;

    pushStep(
      'partition',
      `Pass ${passCount}: Shrunk gap to ${gap}. Comparing elements spaced ${gap} indices apart.`,
      undefined,
      undefined,
      { pass: passCount, gap },
      2,
      { gap, phase: 'gap_update', swappedInPass: false }
    );

    for (let i = 0; i + gap < n; i++) {
      const j = i + gap;
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Comparing arr[${i}] (${arr[i]}) and arr[${j}] (${arr[j]}) with gap ${gap}.`,
        [i, j],
        undefined,
        { i, j, gap },
        3,
        {
          gap,
          strideIndices: [i, j],
          phase: 'compare',
          swappedInPass: swapped,
        }
      );

      if (arr[i] > arr[j]) {
        // Swap
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
        swaps++;
        operations += 2;
        swapped = true;

        if (gap >= 2 && j >= Math.floor(n / 2)) {
          turtlesEliminated++;
        }

        pushStep(
          'swap',
          `Inversion detected: Swapping arr[${i}] (${arr[j]}) with arr[${j}] (${arr[i]}). Turtle element eliminated across gap ${gap}.`,
          [i, j],
          undefined,
          { i, j, gap, turtlesEliminated },
          4,
          {
            gap,
            strideIndices: [i, j],
            phase: 'swap',
            swappedInPass: true,
          }
        );
      }
    }

    pushStep(
      'partition',
      `Completed pass ${passCount} with gap ${gap}. Swaps occurred: ${swapped ? 'Yes' : 'No'}.`,
      Array.from({ length: n }, (_, k) => k),
      undefined,
      { pass: passCount, gap, swapped: swapped ? 'yes' : 'no' },
      5,
      { gap, phase: 'pass_complete', swappedInPass: swapped }
    );
  }

  pushStep(
    'sorted',
    'Comb Sort finished: gap is 1 and no swaps occurred during the final pass.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { gap: 1, phase: 'complete' }
  );

  pushStep(
    'complete',
    'Comb Sort complete! All turtles eliminated; array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { gap: 1, phase: 'complete' }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
