import { Step, StepType } from '../../types';

export interface HashSearchBucketItem {
  value: number;
  originalIndex: number;
}

export interface HashSearchState {
  array: number[];
  tableSize: number;
  buckets: HashSearchBucketItem[][];
  hashIndex: number | null;
  target: number;
  chainIndex: number | null;
  found: boolean;
}

/**
 * Pure deterministic step generator for Hash-Based / Direct Search.
 * Maps elements into modulo hash buckets with separate chaining collision resolution.
 * Demonstrates hash calculation hash(val) = val % m, direct O(1) bucket jump,
 * collision chain inspection, and constant-time search detection.
 */
export function generateHashBasedSearchSteps(
  initialArray: number[],
  target: number,
  tableSizeOverride?: number
): Step<HashSearchState>[] {
  const steps: Step<HashSearchState>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  // Fixed modulo table size (default 7 for clear visual bucket layout)
  const m = tableSizeOverride || 7;

  // Helper hash function handling negative numbers
  const hashFunc = (val: number): number => {
    return ((val % m) + m) % m;
  };

  // Pre-populate buckets with original array items
  const buckets: HashSearchBucketItem[][] = Array.from({ length: m }, () => []);
  for (let i = 0; i < n; i++) {
    const val = arr[i];
    const h = hashFunc(val);
    buckets[h].push({ value: val, originalIndex: i });
  }

  let comparisons = 0;
  let operations = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    stateOverride?: Partial<HashSearchState>
  ) => {
    const currentState: HashSearchState = {
      array: [...arr],
      tableSize: m,
      buckets: buckets.map((b) => b.map((item) => ({ ...item }))),
      hashIndex: stateOverride?.hashIndex ?? null,
      target,
      chainIndex: stateOverride?.chainIndex ?? null,
      found: stateOverride?.found ?? false,
    };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type,
      state: currentState,
      activeIndices: activeIndices ? [...activeIndices] : undefined,
      secondaryIndices: secondaryIndices ? [...secondaryIndices] : undefined,
      pointers: pointers ? { ...pointers } : undefined,
      codeLine,
      explanation,
      metrics: {
        comparisons,
        operations,
      },
    });
  };

  // Edge case: Empty array
  if (n === 0) {
    operations++;
    pushStep(
      'not_found',
      `Hash table is empty. Target ${target} cannot be found.`,
      [],
      undefined,
      { target, tableSize: m },
      1,
      { hashIndex: null, chainIndex: null, found: false }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  const hashIndex = hashFunc(target);
  operations++;

  // Step 1: Compute hash and jump directly to bucket
  pushStep(
    'start',
    `Computing hash index for target ${target}: hash(${target}) = (${target} % ${m} + ${m}) % ${m} = ${hashIndex}. Jumping directly to bucket slot [${hashIndex}] in O(1) time.`,
    undefined,
    [hashIndex],
    { hashIndex, target, tableSize: m },
    1,
    { hashIndex, chainIndex: null, found: false }
  );

  const bucket = buckets[hashIndex];
  operations++;

  // Step 2: Inspect bucket slot
  pushStep(
    'move',
    `Inspecting bucket slot [${hashIndex}]. Slot currently contains ${bucket.length} collision chain element(s).`,
    bucket.map((item) => item.originalIndex),
    [hashIndex],
    { hashIndex, target, tableSize: m },
    3,
    { hashIndex, chainIndex: null, found: false }
  );

  if (bucket.length === 0) {
    operations++;
    pushStep(
      'not_found',
      `Bucket slot [${hashIndex}] is EMPTY! In O(1) constant time, we definitively conclude target ${target} does not exist in the hash table.`,
      [],
      [hashIndex],
      { hashIndex, target, tableSize: m },
      5,
      { hashIndex, chainIndex: null, found: false }
    );
  } else {
    let found = false;

    for (let c = 0; c < bucket.length; c++) {
      comparisons++;
      operations++;
      const item = bucket[c];

      pushStep(
        'compare',
        `Inspecting chain entry ${c + 1}/${bucket.length} in bucket [${hashIndex}]: value = ${item.value} (original array index ${item.originalIndex}). Comparing with target ${target}.`,
        [item.originalIndex],
        [hashIndex],
        { hashIndex, chainIndex: c, target, tableSize: m },
        7,
        { hashIndex, chainIndex: c, found: false }
      );

      if (item.value === target) {
        found = true;
        operations++;

        pushStep(
          'found',
          `Target ${target} successfully FOUND in bucket [${hashIndex}] at chain position ${c} (original array index ${item.originalIndex})! Constant-time O(1) average lookup verified.`,
          [item.originalIndex],
          [hashIndex],
          { hashIndex, chainIndex: c, found: item.originalIndex, target, tableSize: m },
          9,
          { hashIndex, chainIndex: c, found: true }
        );
        break;
      }
    }

    if (!found) {
      operations++;
      pushStep(
        'not_found',
        `Chain exhausted: Inspected all ${bucket.length} entries in bucket [${hashIndex}]. Target ${target} does not exist in the hash table.`,
        [],
        [hashIndex],
        { hashIndex, target, tableSize: m },
        11,
        { hashIndex, chainIndex: bucket.length - 1, found: false }
      );
    }
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
