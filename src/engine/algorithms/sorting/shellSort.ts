import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type ShellSortPhase =
  | 'gap_start'
  | 'comparing'
  | 'shifting'
  | 'inserted'
  | 'gap_complete'
  | 'complete';

export interface ShellSortStateExtension {
  gap: number;
  gapSequence: number[];
  strideIndices?: [number, number];
  phase: ShellSortPhase;
}

/**
 * Pure deterministic step generator for Shell Sort.
 * Utilizes Ciura gap sequence (with Shell fallback for small n) to perform
 * stride-based insertion sort passes with decreasing gap sizes.
 */
export function generateShellSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  // Compute gap sequence: Ciura sequence [701, 301, 132, 57, 23, 10, 4, 1]
  const ciura = [701, 301, 132, 57, 23, 10, 4, 1];
  let gapSequence = ciura.filter((g) => g < n);
  if (gapSequence.length === 0) {
    let g = Math.max(1, Math.floor(n / 2));
    gapSequence = [];
    while (g >= 1) {
      gapSequence.push(g);
      if (g === 1) break;
      g = Math.floor(g / 2);
    }
  }

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<ShellSortStateExtension>
  ) => {
    const ext: ShellSortStateExtension = {
      gap: extension?.gap ?? (gapSequence[0] || 1),
      gapSequence: [...gapSequence],
      strideIndices: extension?.strideIndices,
      phase: extension?.phase ?? 'comparing',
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
      gapSequence: [],
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      gap: 1,
      gapSequence: [1],
      phase: 'complete',
    });
    pushStep('complete', 'Shell Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      gap: 1,
      gapSequence: [1],
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Shell Sort on ${n} elements with gap sequence [${gapSequence.join(', ')}].`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    {
      gap: gapSequence[0],
      phase: 'gap_start',
    }
  );

  for (const gap of gapSequence) {
    pushStep(
      'partition',
      `Activating gap size h = ${gap}. Comparing sub-array elements spaced ${gap} positions apart.`,
      undefined,
      undefined,
      { gap },
      2,
      {
        gap,
        phase: 'gap_start',
      }
    );

    for (let i = gap; i < n; i++) {
      const temp = arr[i];
      let j = i;
      operations++;

      pushStep(
        'pivot',
        `Inspecting element arr[${i}] = ${temp} with stride gap ${gap}.`,
        [i],
        [i - gap],
        { i, gap, temp },
        3,
        {
          gap,
          strideIndices: [i - gap, i],
          phase: 'comparing',
        }
      );

      while (j >= gap) {
        comparisons++;
        operations++;
        pushStep(
          'compare',
          `Comparing arr[${j - gap}] (${arr[j - gap]}) > temp (${temp}) across gap ${gap}.`,
          [j - gap, j],
          undefined,
          { j, 'j-gap': j - gap, temp },
          4,
          {
            gap,
            strideIndices: [j - gap, j],
            phase: 'comparing',
          }
        );

        if (arr[j - gap] > temp) {
          arr[j] = arr[j - gap];
          swaps++;
          operations++;

          pushStep(
            'move',
            `Shifting arr[${j - gap}] (${arr[j]}) forward by gap ${gap} into index ${j}.`,
            [j],
            [j - gap],
            { from: j - gap, to: j, val: arr[j] },
            5,
            {
              gap,
              strideIndices: [j - gap, j],
              phase: 'shifting',
            }
          );
          j -= gap;
        } else {
          break;
        }
      }

      arr[j] = temp;
      operations++;
      pushStep(
        'insert',
        `Placed temp value ${temp} into stride insertion position ${j}.`,
        [j],
        undefined,
        { insertedAt: j, temp },
        6,
        {
          gap,
          phase: 'inserted',
        }
      );
    }

    pushStep(
      'partition',
      `Completed pass for gap ${gap}. Array is now ${gap}-sorted.`,
      Array.from({ length: n }, (_, k) => k),
      undefined,
      { gap },
      7,
      {
        gap,
        phase: 'gap_complete',
      }
    );
  }

  pushStep(
    'sorted',
    'Final gap 1 pass completed. All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    {
      gap: 1,
      phase: 'complete',
    }
  );

  pushStep(
    'complete',
    'Shell Sort complete! Array is fully sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    {
      gap: 1,
      phase: 'complete',
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
