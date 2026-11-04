import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Bucket Sort.
 * Distributes elements uniformly into k buckets, sorts each bucket (via insertion sort),
 * and concatenates buckets back into the original array.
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
    pushStep('complete', 'Bucket Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10);
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Bucket Sort on array of ${n} elements.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1
  );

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
      9
    );
    pushStep(
      'complete',
      'Bucket Sort complete!',
      Array.from({ length: n }, (_, i) => i),
      Array.from({ length: n }, (_, i) => i),
      undefined,
      10
    );
    const total = steps.length;
    steps.forEach((s) => (s.totalSteps = total));
    return steps;
  }

  const bucketCount = customBucketCount || Math.max(2, Math.min(n, 5));
  const range = max - min;
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);

  pushStep(
    'partition',
    `Created ${bucketCount} buckets for range [${min}..${max}].`,
    undefined,
    undefined,
    { min, max, bucketCount },
    2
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
      4
    );
  }

  pushStep(
    'partition',
    `All ${n} elements distributed across ${bucketCount} buckets. Now sorting each bucket individually.`,
    undefined,
    undefined,
    undefined,
    5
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
      6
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
        8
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
    9
  );

  pushStep(
    'complete',
    'Bucket Sort complete! All elements are sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
