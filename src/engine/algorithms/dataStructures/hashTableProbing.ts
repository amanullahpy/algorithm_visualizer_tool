/**
 * Hash Table Open Addressing Pure Step Generator
 *
 * Implements Linear Probing and Quadratic Probing collision resolution
 * with tombstone marker handling for deleted slots.
 *
 * - Linear Probing: index = (h(k) + i) % M
 * - Quadratic Probing: index = (h(k) + i + i^2) % M
 * - Operations: Insert, Lookup, Delete (with 'DELETED' tombstone markers)
 */

import { Step, Metrics } from '../../types';
import { computeHash } from './hashTable';

export type ProbingMode = 'linear' | 'quadratic';

export interface ProbingSlot<K = string, V = number> {
  index: number;
  key: K | null;
  value: V | null;
  hash: number | null;
  isOccupied: boolean;
  isDeleted: boolean; // Tombstone
}

export interface HashTableProbingState<K = string, V = number> {
  size: number;
  slots: ProbingSlot<K, V>[];
  mode: ProbingMode;
  activeSlotIndex: number | null;
  probedIndices: number[];
  activeKey: K | null;
  activeHash?: number | null;
  probeCount: number;
  collisionDetected: boolean;
  totalEntries: number;
  message?: string;
  phase?: 'idle' | 'inserting' | 'searching' | 'deleting' | 'complete';
  operationName?: string;
}

export function cloneProbingState<K, V>(
  state: HashTableProbingState<K, V>
): HashTableProbingState<K, V> {
  return {
    size: state.size,
    slots: state.slots.map((s) => ({ ...s })),
    mode: state.mode,
    activeSlotIndex: state.activeSlotIndex,
    probedIndices: [...state.probedIndices],
    activeKey: state.activeKey,
    activeHash: state.activeHash,
    probeCount: state.probeCount,
    collisionDetected: state.collisionDetected,
    totalEntries: state.totalEntries,
    message: state.message,
    phase: state.phase,
    operationName: state.operationName,
  };
}

export function getProbeOffset(mode: ProbingMode, i: number): number {
  if (mode === 'linear') {
    return i;
  }
  // Quadratic probing: i + i^2
  return i + i * i;
}

export function createHashTableProbing<K extends string = string, V = number>(
  size: number = 7,
  mode: ProbingMode = 'linear',
  initialEntries: Array<[K, V]> = []
): HashTableProbingState<K, V> {
  const slots: ProbingSlot<K, V>[] = Array.from({ length: size }, (_, i) => ({
    index: i,
    key: null,
    value: null,
    hash: null,
    isOccupied: false,
    isDeleted: false,
  }));

  let totalEntries = 0;
  for (const [key, value] of initialEntries) {
    const { rawHash, bucketIndex } = computeHash(key, size);
    for (let i = 0; i < size; i++) {
      const probeIdx = (bucketIndex + getProbeOffset(mode, i)) % size;
      const slot = slots[probeIdx];
      if (!slot.isOccupied || slot.key === key) {
        slot.key = key;
        slot.value = value;
        slot.hash = rawHash;
        slot.isOccupied = true;
        slot.isDeleted = false;
        totalEntries++;
        break;
      }
    }
  }

  return {
    size,
    slots,
    mode,
    activeSlotIndex: null,
    probedIndices: [],
    activeKey: null,
    probeCount: 0,
    collisionDetected: false,
    totalEntries,
    message: `Initialized ${mode === 'linear' ? 'Linear' : 'Quadratic'} Probing Hash Table with ${size} slots.`,
  };
}

/**
 * Generates steps for Open Addressing Insert
 */
export function generateHashTableProbingInsertSteps<V = number>(
  initialState: HashTableProbingState<string, V>,
  key: string,
  value: V
): Step<HashTableProbingState<string, V>>[] {
  const steps: Step<HashTableProbingState<string, V>>[] = [];
  const state = cloneProbingState(initialState);
  const { size, mode } = state;
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const { rawHash, bucketIndex: baseIndex } = computeHash(key, size);
  state.activeKey = key;
  state.activeHash = rawHash;
  state.probedIndices = [];
  state.phase = 'inserting';

  // Step 1: Hash computation
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: cloneProbingState(state),
    codeLine: 1,
    explanation: `[1/3 What] Compute hash for key "${key}": hash=${rawHash}, base index = hash % ${size} = ${baseIndex}.\n[2/3 Why] Base slot is initial entry point before collision probing.\n[3/3 Next] Probe slot ${baseIndex}.`,
    metrics: { ...metrics },
  });

  let firstTombstoneIndex: number | null = null;
  let targetIndex: number | null = null;
  let collisionOccurred = false;

  for (let i = 0; i < size; i++) {
    const offset = getProbeOffset(mode, i);
    const probeIdx = (baseIndex + offset) % size;
    state.activeSlotIndex = probeIdx;
    state.probedIndices.push(probeIdx);
    state.probeCount = i + 1;
    metrics.comparisons++;

    const slot = state.slots[probeIdx];

    if (slot.isDeleted && firstTombstoneIndex === null) {
      firstTombstoneIndex = probeIdx;
    }

    if (!slot.isOccupied) {
      // Empty slot found!
      targetIndex = firstTombstoneIndex !== null ? firstTombstoneIndex : probeIdx;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: cloneProbingState(state),
        codeLine: 2,
        explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: Slot is unoccupied!\n[2/3 Why] Found suitable location for insertion.\n[3/3 Next] Write entry into slot ${targetIndex}.`,
        metrics: { ...metrics },
      });
      break;
    }

    if (slot.isOccupied && slot.key === key) {
      // Key already present -> overwrite
      targetIndex = probeIdx;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: cloneProbingState(state),
        codeLine: 3,
        explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: Key "${key}" already exists (value was ${slot.value}).\n[2/3 Why] Overwrite existing key to maintain unique-key invariant.\n[3/3 Next] Update value to ${value}.`,
        metrics: { ...metrics },
      });
      break;
    }

    // Collision!
    collisionOccurred = true;
    state.collisionDetected = true;
    metrics.operations++;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneProbingState(state),
      codeLine: 4,
      explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: Collision with key "${slot.key}".\n[2/3 Why] Slot already occupied by a different key.\n[3/3 Next] Compute next probe index using ${mode} formula: offset = ${getProbeOffset(mode, i + 1)}.`,
      metrics: { ...metrics },
    });
  }

  if (targetIndex !== null) {
    const targetSlot = state.slots[targetIndex];
    const isNew = !targetSlot.isOccupied || targetSlot.key !== key;

    targetSlot.key = key;
    targetSlot.value = value;
    targetSlot.hash = rawHash;
    targetSlot.isOccupied = true;
    targetSlot.isDeleted = false;
    if (isNew) state.totalEntries++;

    state.activeSlotIndex = targetIndex;
    state.phase = 'complete';
    metrics.operations++;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'insert',
      state: cloneProbingState(state),
      codeLine: 5,
      explanation: `[1/3 What] Inserted ("${key}": ${value}) into slot ${targetIndex} (total probes: ${state.probeCount}).\n[2/3 Why] Successfully resolved collisions using ${mode} probing.\n[3/3 Next] Insertion complete.`,
      metrics: { ...metrics },
    });
  } else {
    // Table is full
    state.phase = 'complete';
    state.message = 'Hash table is full! Insertion failed.';
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneProbingState(state),
      codeLine: 6,
      explanation: `[1/3 What] Probed all ${size} slots; table is completely full!\n[2/3 Why] Open addressing cannot insert when load factor alpha = 1.0.\n[3/3 Next] Rehash into a larger table size.`,
      metrics: { ...metrics },
    });
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Open Addressing Lookup
 */
export function generateHashTableProbingLookupSteps<V = number>(
  initialState: HashTableProbingState<string, V>,
  key: string
): Step<HashTableProbingState<string, V>>[] {
  const steps: Step<HashTableProbingState<string, V>>[] = [];
  const state = cloneProbingState(initialState);
  const { size, mode } = state;
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const { rawHash, bucketIndex: baseIndex } = computeHash(key, size);
  state.activeKey = key;
  state.activeHash = rawHash;
  state.probedIndices = [];
  state.phase = 'searching';

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: cloneProbingState(state),
    codeLine: 1,
    explanation: `[1/3 What] Begin lookup for key "${key}". Hash=${rawHash}, base index = ${baseIndex}.\n[2/3 Why] Probe sequence follows exact formula used during insertion.\n[3/3 Next] Check slot ${baseIndex}.`,
    metrics: { ...metrics },
  });

  let found = false;

  for (let i = 0; i < size; i++) {
    const offset = getProbeOffset(mode, i);
    const probeIdx = (baseIndex + offset) % size;
    state.activeSlotIndex = probeIdx;
    state.probedIndices.push(probeIdx);
    state.probeCount = i + 1;
    metrics.comparisons++;

    const slot = state.slots[probeIdx];

    if (!slot.isOccupied && !slot.isDeleted) {
      // Reached empty slot (not tombstone) -> key does not exist!
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'not_found',
        state: cloneProbingState(state),
        codeLine: 2,
        explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: Reached empty slot.\n[2/3 Why] In open addressing, an empty non-deleted slot terminates search because insertion would have used it.\n[3/3 Next] Key "${key}" does not exist in table.`,
        metrics: { ...metrics },
      });
      break;
    }

    if (slot.isOccupied && slot.key === key) {
      // Key found!
      found = true;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: cloneProbingState(state),
        codeLine: 3,
        explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: Found key "${key}"! Value = ${slot.value}.\n[2/3 Why] Keys match after ${i + 1} probes.\n[3/3 Next] Return value ${slot.value}.`,
        metrics: { ...metrics },
      });
      break;
    }

    // Tombstone or different key -> continue probing
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneProbingState(state),
      codeLine: 4,
      explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: ${
        slot.isDeleted ? 'Tombstone [DELETED] encountered' : `Found key "${slot.key}" != "${key}"`
      }.\n[2/3 Why] Must continue probing past tombstones to find items inserted after deletions.\n[3/3 Next] Advance to next probe index.`,
      metrics: { ...metrics },
    });
  }

  state.phase = 'complete';
  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Open Addressing Delete (Tombstone Marker)
 */
export function generateHashTableProbingDeleteSteps<V = number>(
  initialState: HashTableProbingState<string, V>,
  key: string
): Step<HashTableProbingState<string, V>>[] {
  const steps: Step<HashTableProbingState<string, V>>[] = [];
  const state = cloneProbingState(initialState);
  const { size, mode } = state;
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const { rawHash, bucketIndex: baseIndex } = computeHash(key, size);
  state.activeKey = key;
  state.activeHash = rawHash;
  state.probedIndices = [];
  state.phase = 'deleting';

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: cloneProbingState(state),
    codeLine: 1,
    explanation: `[1/3 What] Begin deletion for key "${key}". Hash=${rawHash}, base index=${baseIndex}.\n[2/3 Why] Locate key along probe sequence, then convert slot into a tombstone.\n[3/3 Next] Probe slot ${baseIndex}.`,
    metrics: { ...metrics },
  });

  for (let i = 0; i < size; i++) {
    const offset = getProbeOffset(mode, i);
    const probeIdx = (baseIndex + offset) % size;
    state.activeSlotIndex = probeIdx;
    state.probedIndices.push(probeIdx);
    state.probeCount = i + 1;
    metrics.comparisons++;

    const slot = state.slots[probeIdx];

    if (!slot.isOccupied && !slot.isDeleted) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'not_found',
        state: cloneProbingState(state),
        codeLine: 2,
        explanation: `[1/3 What] Probe ${i + 1} at slot ${probeIdx}: Empty slot reached.\n[2/3 Why] Key "${key}" is not in table.\n[3/3 Next] Deletion terminates with zero modifications.`,
        metrics: { ...metrics },
      });
      break;
    }

    if (slot.isOccupied && slot.key === key) {
      // Key found! Mark as deleted tombstone
      slot.isOccupied = false;
      slot.isDeleted = true;
      const oldVal = slot.value;
      slot.value = null;
      slot.key = null;
      state.totalEntries--;
      metrics.operations++;

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'delete',
        state: cloneProbingState(state),
        codeLine: 3,
        explanation: `[1/3 What] Found key "${key}" (value ${oldVal}) at slot ${probeIdx}. Marked slot as [DELETED] (Tombstone).\n[2/3 Why] Tombstones allow subsequent lookups to keep probing past this position.\n[3/3 Next] Deletion complete.`,
        metrics: { ...metrics },
      });
      break;
    }
  }

  state.phase = 'complete';
  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
