import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type PigeonholeSortPhase = 'distribute' | 'collect' | 'complete';

export interface PigeonholeSortStateExtension {
  holes: number[][];
  minVal: number;
  maxVal: number;
  holeCount: number;
  phase: PigeonholeSortPhase;
}

/**
 * Pure deterministic step generator for Pigeonhole Sort.
 * Sets up a discrete pigeonhole hole for each value in the range [min..max],
 * populates the holes with elements, and sweeps linearly to gather them back in sorted order.
 */
export function generatePigeonholeSortSteps(initialArray: number[]): Step<number[]>[] {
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
    extension?: Partial<PigeonholeSortStateExtension>
  ) => {
    const ext: PigeonholeSortStateExtension = {
      holes: extension?.holes ?? [],
      minVal: extension?.minVal ?? 0,
      maxVal: extension?.maxVal ?? 0,
      holeCount: extension?.holeCount ?? 0,
      phase: extension?.phase ?? 'distribute',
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
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      minVal: arr[0],
      maxVal: arr[0],
      holeCount: 1,
      holes: [[arr[0]]],
      phase: 'complete',
    });
    pushStep('complete', 'Pigeonhole Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      minVal: arr[0],
      maxVal: arr[0],
      holeCount: 1,
      holes: [[arr[0]]],
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  let min = arr[0];
  let max = arr[0];
  for (let i = 1; i < n; i++) {
    comparisons += 2;
    operations += 2;
    if (arr[i] < min) min = arr[i];
    if (arr[i] > max) max = arr[i];
  }

  const range = max - min + 1;
  const holes: number[][] = Array.from({ length: range }, () => []);

  pushStep(
    'start',
    `Starting Pigeonhole Sort on ${n} elements. Range is [${min}..${max}] (${range} pigeonholes).`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    {
      minVal: min,
      maxVal: max,
      holeCount: range,
      holes: holes.map((h) => [...h]),
      phase: 'distribute',
    }
  );

  pushStep(
    'partition',
    `Allocated ${range} pigeonholes indexed from 0 (${min}) to ${range - 1} (${max}).`,
    undefined,
    undefined,
    { min, max, range },
    2,
    {
      minVal: min,
      maxVal: max,
      holeCount: range,
      holes: holes.map((h) => [...h]),
      phase: 'distribute',
    }
  );

  // Distribute into pigeonholes
  for (let i = 0; i < n; i++) {
    const val = arr[i];
    const holeIdx = val - min;
    holes[holeIdx].push(val);
    operations++;

    pushStep(
      'move',
      `Placed arr[${i}] (${val}) into pigeonhole [${holeIdx}] (key = ${val}).`,
      [i],
      undefined,
      { index: i, value: val, hole: holeIdx },
      3,
      {
        minVal: min,
        maxVal: max,
        holeCount: range,
        holes: holes.map((h) => [...h]),
        phase: 'distribute',
      }
    );
  }

  pushStep(
    'partition',
    `All ${n} elements placed into pigeonholes. Now performing linear sweep to gather sorted array.`,
    undefined,
    undefined,
    undefined,
    4,
    {
      minVal: min,
      maxVal: max,
      holeCount: range,
      holes: holes.map((h) => [...h]),
      phase: 'collect',
    }
  );

  // Collect from pigeonholes
  let outIdx = 0;
  for (let h = 0; h < range; h++) {
    while (holes[h].length > 0) {
      const val = holes[h].shift()!;
      arr[outIdx] = val;
      operations++;
      swaps++;

      pushStep(
        'move',
        `Collected value ${val} from pigeonhole ${h} into sorted array index ${outIdx}.`,
        [outIdx],
        Array.from({ length: outIdx }, (_, k) => k),
        { hole: h, outIdx, value: val },
        5,
        {
          minVal: min,
          maxVal: max,
          holeCount: range,
          holes: holes.map((hk) => [...hk]),
          phase: 'collect',
        }
      );
      outIdx++;
    }
  }

  pushStep(
    'sorted',
    'Linear sweep complete. All pigeonholes emptied into sorted array.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    {
      minVal: min,
      maxVal: max,
      holeCount: range,
      holes: holes.map((h) => [...h]),
      phase: 'complete',
    }
  );

  pushStep(
    'complete',
    'Pigeonhole Sort complete! Array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    {
      minVal: min,
      maxVal: max,
      holeCount: range,
      holes: holes.map((h) => [...h]),
      phase: 'complete',
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
