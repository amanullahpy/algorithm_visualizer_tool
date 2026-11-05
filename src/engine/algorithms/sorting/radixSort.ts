import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type RadixSortPhase = 'distribute' | 'collect' | 'complete';

export interface RadixBucketItem {
  originalIndex: number;
  value: number;
  shiftedVal?: number;
}

export interface RadixSortStateExtension {
  buckets?: RadixBucketItem[][];
  digitPlace?: number;
  exp?: number;
  digitName?: string;
  phase?: RadixSortPhase;
  offset?: number;
  pass?: number;
}

/**
 * Pure deterministic step generator for Radix Sort (LSD - Least Significant Digit).
 * Distributes elements into 10 buckets (0-9) per digit place, collecting stably.
 * Supports negative numbers via offset normalization.
 * Enriched with 10 buckets snapshot, digitPlace, exp, digitName, and phase.
 */
export function generateRadixSortSteps(initialArray: number[]): Step<number[]>[] {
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
    extension?: RadixSortStateExtension
  ) => {
    const snapshot = createSortingSnapshot(arr, extension);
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

  const emptyBuckets = (): RadixBucketItem[][] =>
    Array.from({ length: 10 }, () => []);

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      buckets: emptyBuckets(),
      digitPlace: 0,
      exp: 1,
      digitName: 'none',
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep(
      'start',
      'Single-element array is trivially sorted.',
      [0],
      undefined,
      { i: 0 },
      1,
      {
        buckets: emptyBuckets(),
        digitPlace: 0,
        exp: 1,
        digitName: 'ones',
        phase: 'distribute',
      }
    );
    pushStep(
      'complete',
      'Radix Sort complete. Single element is sorted.',
      [0],
      undefined,
      { i: 0 },
      10,
      {
        buckets: emptyBuckets(),
        digitPlace: 0,
        exp: 1,
        digitName: 'ones',
        phase: 'complete',
      }
    );
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  // Normalize for negative numbers if any exist
  const minVal = Math.min(...arr);
  const offset = minVal < 0 ? -minVal : 0;
  const shiftedArr = arr.map((x) => x + offset);

  pushStep(
    'start',
    `Starting Radix Sort (LSD) on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    {
      buckets: emptyBuckets(),
      digitPlace: 0,
      exp: 1,
      digitName: 'ones',
      phase: 'distribute',
      offset,
    }
  );

  if (offset > 0) {
    pushStep(
      'partition',
      `Negative numbers detected (min = ${minVal}). Shifted array by +${offset} for non-negative digit processing.`,
      undefined,
      undefined,
      { minVal, offset },
      2,
      {
        buckets: emptyBuckets(),
        digitPlace: 0,
        exp: 1,
        digitName: 'ones',
        phase: 'distribute',
        offset,
      }
    );
  }

  // Find max value in shifted array
  const maxVal = Math.max(...shiftedArr);

  let exp = 1;
  let pass = 1;

  while (Math.floor(maxVal / exp) > 0) {
    const digitPlaceName =
      exp === 1
        ? 'ones (10^0)'
        : exp === 10
        ? 'tens (10^1)'
        : exp === 100
        ? 'hundreds (10^2)'
        : `10^${Math.log10(exp)}`;

    // Buckets 0-9 for this pass
    const buckets: RadixBucketItem[][] = emptyBuckets();

    pushStep(
      'pivot',
      `Pass ${pass}: Sorting elements by their ${digitPlaceName} digit (exp = ${exp}).`,
      undefined,
      undefined,
      { pass, exp, place: digitPlaceName },
      3,
      {
        buckets: buckets.map((b) => [...b]),
        digitPlace: pass - 1,
        exp,
        digitName: digitPlaceName,
        phase: 'distribute',
        pass,
      }
    );

    for (let i = 0; i < n; i++) {
      const shifted = shiftedArr[i];
      const digit = Math.floor(shifted / exp) % 10;
      buckets[digit].push({ originalIndex: i, value: arr[i], shiftedVal: shifted });
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Element ${arr[i]} has digit ${digit} at place ${digitPlaceName}. Distributing to bucket ${digit}.`,
        [i],
        undefined,
        { index: i, value: arr[i], digit, bucket: digit },
        4,
        {
          buckets: buckets.map((b) => [...b]),
          digitPlace: pass - 1,
          exp,
          digitName: digitPlaceName,
          phase: 'distribute',
          pass,
        }
      );
    }

    // Collect elements back from buckets in stable order
    let outIdx = 0;
    for (let digit = 0; digit < 10; digit++) {
      for (const item of buckets[digit]) {
        arr[outIdx] = item.value;
        shiftedArr[outIdx] = item.shiftedVal!;
        swaps++;
        operations++;

        pushStep(
          'move',
          `Collected element ${item.value} from bucket ${digit} to array index ${outIdx}.`,
          [outIdx],
          undefined,
          { index: outIdx, value: item.value, bucket: digit },
          6,
          {
            buckets: buckets.map((b) => [...b]),
            digitPlace: pass - 1,
            exp,
            digitName: digitPlaceName,
            phase: 'collect',
            pass,
          }
        );
        outIdx++;
      }
    }

    pushStep(
      'partition',
      `Completed pass ${pass} for ${digitPlaceName} place. Array is now stably ordered by current digits.`,
      Array.from({ length: n }, (_, k) => k),
      undefined,
      { pass, exp },
      7,
      {
        buckets: buckets.map((b) => [...b]),
        digitPlace: pass - 1,
        exp,
        digitName: digitPlaceName,
        phase: 'collect',
        pass,
      }
    );

    exp *= 10;
    pass++;
  }

  // All passes complete
  pushStep(
    'sorted',
    'All digit places processed. Array is now sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    {
      buckets: emptyBuckets(),
      digitPlace: pass - 1,
      exp,
      digitName: 'complete',
      phase: 'complete',
    }
  );

  pushStep(
    'complete',
    'Radix Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    {
      buckets: emptyBuckets(),
      digitPlace: pass - 1,
      exp,
      digitName: 'complete',
      phase: 'complete',
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
