import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type BucketSortPhase = 'scatter' | 'sort_bucket' | 'gather' | 'complete';

export interface BucketSortStateExtension {
  buckets?: number[][];
  bucketRanges?: [number, number][];
  activeBucketIndex?: number;
  phase?: BucketSortPhase;
  bucketCount?: number;
}

/**
 * Pure deterministic step generator for Bucket Sort.
 * Distributes elements uniformly into k buckets, sorts each bucket (via insertion sort),
 * and gathers buckets back into the original array.
 * Enriched with buckets, bucketRanges, activeBucketIndex, and phase.
 */
export function generateBucketSortSteps(
  initialArray: number[],
  customBucketCount?: number
): Step<number[]>[] {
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
    extension?: BucketSortStateExtension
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

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      buckets: [],
      bucketRanges: [],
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
        buckets: [[arr[0]]],
        bucketRanges: [[arr[0], arr[0]]],
        activeBucketIndex: 0,
        phase: 'scatter',
      }
    );
    pushStep(
      'complete',
      'Bucket Sort complete. Single element is sorted.',
      [0],
      undefined,
      { i: 0 },
      10,
      {
        buckets: [[arr[0]]],
        bucketRanges: [[arr[0], arr[0]]],
        activeBucketIndex: 0,
        phase: 'complete',
      }
    );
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

  // If all elements are equal
  if (min === max) {
    pushStep(
      'sorted',
      `All elements are identical (${min}). Array is already sorted.`,
      Array.from({ length: n }, (_, i) => i),
      Array.from({ length: n }, (_, i) => i),
      undefined,
      9,
      {
        buckets: [[...arr]],
        bucketRanges: [[min, max]],
        activeBucketIndex: 0,
        phase: 'complete',
      }
    );
    pushStep(
      'complete',
      'Bucket Sort complete!',
      Array.from({ length: n }, (_, i) => i),
      Array.from({ length: n }, (_, i) => i),
      undefined,
      10,
      {
        buckets: [[...arr]],
        bucketRanges: [[min, max]],
        activeBucketIndex: 0,
        phase: 'complete',
      }
    );
    const total = steps.length;
    steps.forEach((s) => (s.totalSteps = total));
    return steps;
  }

  const bucketCount = customBucketCount || Math.max(2, Math.min(n, 5));
  const range = max - min;
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

  // Compute bucket ranges
  const bucketRanges: [number, number][] = [];
  const stepSize = (range + 1) / bucketCount;
  for (let b = 0; b < bucketCount; b++) {
    const bMin = Math.round(min + b * stepSize);
    const bMax = b === bucketCount - 1 ? max : Math.round(min + (b + 1) * stepSize - 1);
    bucketRanges.push([bMin, bMax]);
  }

  pushStep(
    'start',
    `Starting Bucket Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    {
      buckets: buckets.map((b) => [...b]),
      bucketRanges,
      phase: 'scatter',
      bucketCount,
    }
  );

  pushStep(
    'partition',
    `Created ${bucketCount} buckets for range [${min}..${max}].`,
    undefined,
    undefined,
    { min, max, bucketCount },
    2,
    {
      buckets: buckets.map((b) => [...b]),
      bucketRanges,
      phase: 'scatter',
      bucketCount,
    }
  );

  // Distribute elements into buckets
  for (let i = 0; i < n; i++) {
    const val = arr[i];
    operations++;
    // Normalize index between 0 and bucketCount - 1
    const rawBucket = Math.floor(((val - min) / range) * (bucketCount - 1));
    const bucketIdx = Math.max(0, Math.min(bucketCount - 1, rawBucket));

    buckets[bucketIdx].push(val);

    pushStep(
      'move',
      `Distributing arr[${i}] (${val}) into bucket ${bucketIdx}.`,
      [i],
      undefined,
      { index: i, value: val, bucket: bucketIdx },
      4,
      {
        buckets: buckets.map((b) => [...b]),
        bucketRanges,
        activeBucketIndex: bucketIdx,
        phase: 'scatter',
        bucketCount,
      }
    );
  }

  pushStep(
    'partition',
    `All ${n} elements distributed across ${bucketCount} buckets. Now sorting each bucket individually.`,
    undefined,
    undefined,
    undefined,
    5,
    {
      buckets: buckets.map((b) => [...b]),
      bucketRanges,
      phase: 'sort_bucket',
      bucketCount,
    }
  );

  // Sort each bucket (using insertion sort)
  for (let b = 0; b < bucketCount; b++) {
    const bucket = buckets[b];
    if (bucket.length <= 1) continue;

    for (let i = 1; i < bucket.length; i++) {
      const key = bucket[i];
      let j = i - 1;
      while (j >= 0 && bucket[j] > key) {
        comparisons++;
        swaps++;
        operations++;
        bucket[j + 1] = bucket[j];
        j--;
      }
      bucket[j + 1] = key;
      operations++;
    }

    pushStep(
      'sorted',
      `Bucket ${b} (${bucket.join(', ')}) is now sorted.`,
      undefined,
      undefined,
      { bucket: b, bucketSize: bucket.length },
      6,
      {
        buckets: buckets.map((bk) => [...bk]),
        bucketRanges,
        activeBucketIndex: b,
        phase: 'sort_bucket',
        bucketCount,
      }
    );
  }

  // Concatenate buckets back into arr
  let outIdx = 0;
  for (let b = 0; b < bucketCount; b++) {
    for (const val of buckets[b]) {
      arr[outIdx] = val;
      operations++;
      swaps++;

      pushStep(
        'move',
        `Writing element ${val} from bucket ${b} to output index ${outIdx}.`,
        [outIdx],
        Array.from({ length: outIdx }, (_, k) => k),
        { index: outIdx, value: val, bucket: b },
        8,
        {
          buckets: buckets.map((bk) => [...bk]),
          bucketRanges,
          activeBucketIndex: b,
          phase: 'gather',
          bucketCount,
        }
      );
      outIdx++;
    }
  }

  pushStep(
    'sorted',
    'All buckets concatenated. Array is fully sorted.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    {
      buckets: buckets.map((bk) => [...bk]),
      bucketRanges,
      phase: 'complete',
      bucketCount,
    }
  );

  pushStep(
    'complete',
    'Bucket Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    {
      buckets: buckets.map((bk) => [...bk]),
      bucketRanges,
      phase: 'complete',
      bucketCount,
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
