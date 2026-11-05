import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type StoogeSortPhase =
  | 'compare_ends'
  | 'recurse_first_two_thirds'
  | 'recurse_last_two_thirds'
  | 'recurse_first_two_thirds_again'
  | 'complete';

export interface StoogeSortStateExtension {
  range: [number, number];
  stoogePhase: 1 | 2 | 3;
  depth: number;
  thirdLength: number;
  phase: StoogeSortPhase;
}

/**
 * Pure deterministic step generator for Stooge Sort.
 * Recursive algorithm that swaps endpoints if inverted, then recursively sorts
 * the first 2/3, the last 2/3, and the first 2/3 again with overlapping brackets.
 */
export function generateStoogeSortSteps(initialArray: number[]): Step<number[]>[] {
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
    extension?: Partial<StoogeSortStateExtension>
  ) => {
    const ext: StoogeSortStateExtension = {
      range: extension?.range ?? [0, Math.max(0, n - 1)],
      stoogePhase: extension?.stoogePhase ?? 1,
      depth: extension?.depth ?? 0,
      thirdLength: extension?.thirdLength ?? 0,
      phase: extension?.phase ?? 'compare_ends',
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
      range: [0, 0],
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
      range: [0, 0],
    });
    pushStep('complete', 'Stooge Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
      range: [0, 0],
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Stooge Sort on ${n} elements. Recursively sorts overlapping 2/3 partitions.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { range: [0, n - 1], depth: 0, phase: 'compare_ends' }
  );

  function stooge(low: number, high: number, depth: number) {
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `[Depth ${depth}] Comparing boundary endpoints: arr[${low}] (${arr[low]}) and arr[${high}] (${arr[high]}).`,
      [low, high],
      undefined,
      { low, high, depth },
      2,
      { range: [low, high], depth, stoogePhase: 1, phase: 'compare_ends' }
    );

    if (arr[low] > arr[high]) {
      const tmp = arr[low];
      arr[low] = arr[high];
      arr[high] = tmp;
      swaps++;
      operations += 2;

      pushStep(
        'swap',
        `[Depth ${depth}] Endpoints out of order: Swapped arr[${low}] (${arr[high]}) and arr[${high}] (${arr[low]}).`,
        [low, high],
        undefined,
        { low, high, depth },
        3,
        { range: [low, high], depth, stoogePhase: 1, phase: 'compare_ends' }
      );
    }

    if (high - low + 1 >= 3) {
      const t = Math.floor((high - low + 1) / 3);

      // Recursive Phase 1: First 2/3
      pushStep(
        'partition',
        `[Depth ${depth}] Sub-array length ${high - low + 1} >= 3 (third t = ${t}). Phase 1: Sorting FIRST 2/3 [${low}..${high - t}].`,
        Array.from({ length: high - t - low + 1 }, (_, k) => low + k),
        undefined,
        { low, high: high - t, t, depth },
        4,
        { range: [low, high - t], depth: depth + 1, stoogePhase: 1, thirdLength: t, phase: 'recurse_first_two_thirds' }
      );
      stooge(low, high - t, depth + 1);

      // Recursive Phase 2: Last 2/3
      pushStep(
        'partition',
        `[Depth ${depth}] Phase 2: Sorting LAST 2/3 [${low + t}..${high}].`,
        Array.from({ length: high - (low + t) + 1 }, (_, k) => low + t + k),
        undefined,
        { low: low + t, high, t, depth },
        5,
        { range: [low + t, high], depth: depth + 1, stoogePhase: 2, thirdLength: t, phase: 'recurse_last_two_thirds' }
      );
      stooge(low + t, high, depth + 1);

      // Recursive Phase 3: First 2/3 again
      pushStep(
        'partition',
        `[Depth ${depth}] Phase 3: Sorting FIRST 2/3 [${low}..${high - t}] again to ensure proper placement.`,
        Array.from({ length: high - t - low + 1 }, (_, k) => low + k),
        undefined,
        { low, high: high - t, t, depth },
        6,
        { range: [low, high - t], depth: depth + 1, stoogePhase: 3, thirdLength: t, phase: 'recurse_first_two_thirds_again' }
      );
      stooge(low, high - t, depth + 1);
    }
  }

  stooge(0, n - 1, 0);

  pushStep(
    'sorted',
    'Stooge Sort overlapping recursion complete. Array is fully sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { range: [0, n - 1], depth: 0, phase: 'complete' }
  );

  pushStep(
    'complete',
    'Stooge Sort complete! Array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { range: [0, n - 1], depth: 0, phase: 'complete' }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
