/**
 * Hash Table Pure Step Generator (Separate Chaining Collision Resolution)
 * 
 * Provides deterministic, immutable step snapshots for:
 * - Insert (computes hash, locates bucket, handles collision/overwrites)
 * - Lookup (computes hash, traverses chain, returns value or not found)
 * - Delete (computes hash, removes from chain)
 */

import { Step, Metrics } from '../../types';

export interface HashEntry<K = string, V = number> {
  id: string;
  key: K;
  value: V;
  hash: number;
}

export interface HashBucket<K = string, V = number> {
  index: number;
  entries: HashEntry<K, V>[];
}

export interface HashTableState<K = string, V = number> {
  size: number;
  buckets: HashBucket<K, V>[];
  activeBucketIndex: number | null;
  activeKey: K | null;
  activeHash?: number | null;
  collisionDetected: boolean;
  totalEntries: number;
  message?: string;
}

/** Simple, deterministic hash function: sum of char codes modulo table size */
export function computeHash(key: string, size: number): { rawHash: number; bucketIndex: number } {
  let rawHash = 0;
  for (let i = 0; i < key.length; i++) {
    rawHash = (rawHash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const bucketIndex = Math.abs(rawHash % size);
  return { rawHash, bucketIndex };
}

export function cloneHashTableState<K, V>(state: HashTableState<K, V>): HashTableState<K, V> {
  return {
    size: state.size,
    buckets: state.buckets.map(b => ({
      index: b.index,
      entries: b.entries.map(e => ({ ...e })),
    })),
    activeBucketIndex: state.activeBucketIndex,
    activeKey: state.activeKey,
    activeHash: state.activeHash,
    collisionDetected: state.collisionDetected,
    totalEntries: state.totalEntries,
    message: state.message,
  };
}

export function createHashTable<K extends string = string, V = number>(
  size: number = 7,
  initialEntries: Array<[K, V]> = []
): HashTableState<K, V> {
  const buckets: HashBucket<K, V>[] = Array.from({ length: size }, (_, i) => ({
    index: i,
    entries: [],
  }));

  let totalEntries = 0;
  for (const [key, value] of initialEntries) {
    const { rawHash, bucketIndex } = computeHash(key, size);
    buckets[bucketIndex].entries.push({
      id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      key,
      value,
      hash: rawHash,
    });
    totalEntries++;
  }

  return {
    size,
    buckets,
    activeBucketIndex: null,
    activeKey: null,
    collisionDetected: false,
    totalEntries,
    message: `Initialized Hash Table with ${size} buckets and ${totalEntries} entries.`,
  };
}

export function generateHashTableInsertSteps<V = number>(
  initialState: HashTableState<string, V>,
  key: string,
  value: V
): Step<HashTableState<string, V>>[] {
  const steps: Step<HashTableState<string, V>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneHashTableState(initialState);
  currentState.collisionDetected = false;

  const { rawHash, bucketIndex } = computeHash(key, currentState.size);

  // Step 1: Start & Hash Calculation
  metrics = { ...metrics, operations: metrics.operations + 1 };
  currentState.activeKey = key;
  currentState.activeHash = rawHash;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneHashTableState(currentState),
    pointers: { key, hash: rawHash, bucketIndex },
    codeLine: 1,
    explanation: `Calculating hash for key "${key}": hash("${key}") = ${rawHash}. Bucket index = ${rawHash} % ${currentState.size} = ${bucketIndex}.`,
    metrics: { ...metrics },
  });

  // Step 2: Focus Bucket
  currentState.activeBucketIndex = bucketIndex;
  const targetBucket = currentState.buckets[bucketIndex];
  const hadCollision = targetBucket.entries.length > 0;
  currentState.collisionDetected = hadCollision;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'move',
    state: cloneHashTableState(currentState),
    pointers: { bucket: bucketIndex },
    codeLine: 2,
    explanation: hadCollision
      ? `Navigated to Bucket [${bucketIndex}]. Collision detected! Bucket already contains ${targetBucket.entries.length} items.`
      : `Navigated to Bucket [${bucketIndex}]. Bucket is currently empty.`,
    metrics: { ...metrics },
  });

  // Step 3: Check for existing key in the chain (update vs append)
  let existingIndex = -1;
  for (let i = 0; i < targetBucket.entries.length; i++) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
    if (targetBucket.entries[i].key === key) {
      existingIndex = i;
      break;
    }
  }

  const newEntryId = `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  if (existingIndex !== -1) {
    // Update existing
    targetBucket.entries[existingIndex].value = value;
    currentState.message = `Updated existing key "${key}" in Bucket [${bucketIndex}] with new value ${value}.`;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'insert',
      state: cloneHashTableState(currentState),
      pointers: { bucket: bucketIndex, chainIndex: existingIndex },
      codeLine: 3,
      explanation: `Key "${key}" already existed in Bucket [${bucketIndex}] at chain index ${existingIndex}. Overwrote with value ${value}.`,
      metrics: { ...metrics },
    });
  } else {
    // Append to chain
    targetBucket.entries.push({
      id: newEntryId,
      key,
      value,
      hash: rawHash,
    });
    currentState.totalEntries += 1;
    currentState.message = `Inserted key-value pair ("${key}", ${value}) into Bucket [${bucketIndex}].`;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneHashTableState(currentState),
      pointers: { bucket: bucketIndex, chainLength: targetBucket.entries.length },
      codeLine: 4,
      explanation: `Appended ("${key}", ${value}) to Bucket [${bucketIndex}] chain. Chain length is now ${targetBucket.entries.length}.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateHashTableLookupSteps<V = number>(
  initialState: HashTableState<string, V>,
  key: string
): Step<HashTableState<string, V>>[] {
  const steps: Step<HashTableState<string, V>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneHashTableState(initialState);
  currentState.collisionDetected = false;

  const { rawHash, bucketIndex } = computeHash(key, currentState.size);

  // Step 1: Start & Hash calculation
  metrics = { ...metrics, operations: metrics.operations + 1 };
  currentState.activeKey = key;
  currentState.activeHash = rawHash;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneHashTableState(currentState),
    pointers: { key, hash: rawHash, bucketIndex },
    codeLine: 1,
    explanation: `LOOKUP: Computing hash for key "${key}": bucket = ${rawHash} % ${currentState.size} = ${bucketIndex}.`,
    metrics: { ...metrics },
  });

  // Step 2: Jump to Bucket
  currentState.activeBucketIndex = bucketIndex;
  const targetBucket = currentState.buckets[bucketIndex];
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'move',
    state: cloneHashTableState(currentState),
    pointers: { bucket: bucketIndex },
    codeLine: 2,
    explanation: `Searching Bucket [${bucketIndex}] containing ${targetBucket.entries.length} chained entries.`,
    metrics: { ...metrics },
  });

  // Step 3: Traverse chain
  let found = false;
  for (let i = 0; i < targetBucket.entries.length; i++) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
    const entry = targetBucket.entries[i];

    if (entry.key === key) {
      found = true;
      currentState.message = `Key "${key}" found in Bucket [${bucketIndex}] with value ${entry.value}!`;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: cloneHashTableState(currentState),
        pointers: { bucket: bucketIndex, chainIndex: i },
        codeLine: 3,
        explanation: `Found match in Bucket [${bucketIndex}] chain at position ${i}! Key "${key}" -> Value: ${entry.value}.`,
        metrics: { ...metrics },
      });
      break;
    } else {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneHashTableState(currentState),
        pointers: { bucket: bucketIndex, chainIndex: i },
        codeLine: 4,
        explanation: `Comparing chain entry "${entry.key}" with target "${key}". No match, checking next...`,
        metrics: { ...metrics },
      });
    }
  }

  if (!found) {
    currentState.message = `Key "${key}" was not found in Hash Table.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneHashTableState(currentState),
      pointers: { bucket: bucketIndex },
      codeLine: 5,
      explanation: `Reached end of chain in Bucket [${bucketIndex}]. Key "${key}" does not exist.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateHashTableDeleteSteps<V = number>(
  initialState: HashTableState<string, V>,
  key: string
): Step<HashTableState<string, V>>[] {
  const steps: Step<HashTableState<string, V>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneHashTableState(initialState);

  const { rawHash, bucketIndex } = computeHash(key, currentState.size);

  metrics = { ...metrics, operations: metrics.operations + 1 };
  currentState.activeKey = key;
  currentState.activeHash = rawHash;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneHashTableState(currentState),
    pointers: { key, bucket: bucketIndex },
    codeLine: 1,
    explanation: `DELETE: Locating key "${key}" at Bucket [${bucketIndex}].`,
    metrics: { ...metrics },
  });

  currentState.activeBucketIndex = bucketIndex;
  const targetBucket = currentState.buckets[bucketIndex];
  const initialLength = targetBucket.entries.length;

  const entryIndex = targetBucket.entries.findIndex(e => e.key === key);
  metrics = { ...metrics, comparisons: entryIndex >= 0 ? entryIndex + 1 : initialLength };

  if (entryIndex !== -1) {
    const deleted = targetBucket.entries.splice(entryIndex, 1)[0];
    currentState.totalEntries -= 1;
    currentState.message = `Deleted ("${key}", ${deleted.value}) from Bucket [${bucketIndex}].`;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: cloneHashTableState(currentState),
      pointers: { bucket: bucketIndex },
      codeLine: 2,
      explanation: `Successfully removed key "${key}" from Bucket [${bucketIndex}]. Remaining entries in bucket: ${targetBucket.entries.length}.`,
      metrics: { ...metrics },
    });
  } else {
    currentState.message = `Key "${key}" not found. Nothing deleted.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneHashTableState(currentState),
      pointers: { bucket: bucketIndex },
      codeLine: 3,
      explanation: `Key "${key}" was not found in Bucket [${bucketIndex}]. Deletion aborted.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
