/**
 * Queue Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for FIFO operations:
 * - Enqueue (adds to rear with overflow guard)
 * - Dequeue (removes from front, correctly resetting front and rear to -1 when empty)
 * - Peek (inspects front element)
 */

import { Step, Metrics } from '../../types';

export interface QueueItem<T = number> {
  id: string;
  value: T;
}

export interface QueueState<T = number> {
  items: QueueItem<T>[];
  frontIndex: number; // 0 if non-empty, -1 if empty
  rearIndex: number;  // items.length - 1 if non-empty, -1 if empty
  capacity: number;
  lastDequeued?: QueueItem<T> | null;
  activeId?: string | null;
  message?: string;
  isOverflow?: boolean;
  isUnderflow?: boolean;
}

export function cloneQueueState<T>(state: QueueState<T>): QueueState<T> {
  return {
    items: state.items.map(it => ({ ...it })),
    frontIndex: state.frontIndex,
    rearIndex: state.rearIndex,
    capacity: state.capacity,
    lastDequeued: state.lastDequeued ? { ...state.lastDequeued } : null,
    activeId: state.activeId,
    message: state.message,
    isOverflow: state.isOverflow,
    isUnderflow: state.isUnderflow,
  };
}

export function createQueueFromValues<T = number>(values: T[], capacity: number = 8): QueueState<T> {
  const items: QueueItem<T>[] = values.slice(0, capacity).map((val, idx) => ({
    id: `queue-item-${idx}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    value: val,
  }));

  const isEmpty = items.length === 0;

  return {
    items,
    frontIndex: isEmpty ? -1 : 0,
    rearIndex: isEmpty ? -1 : items.length - 1,
    capacity,
    lastDequeued: null,
    activeId: null,
    message: isEmpty ? 'Empty queue initialized.' : `Queue initialized with ${items.length} items.`,
  };
}

export function generateEnqueueSteps<T = number>(
  initialState: QueueState<T>,
  value: T
): Step<QueueState<T>>[] {
  const steps: Step<QueueState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneQueueState(initialState);
  currentState.lastDequeued = null;
  currentState.isOverflow = false;
  currentState.isUnderflow = false;

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneQueueState(currentState),
    pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
    codeLine: 1,
    explanation: `Attempting to ENQUEUE value ${value} to rear of queue.`,
    metrics: { ...metrics },
  });

  // Step 2: Check overflow
  metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
  if (currentState.items.length >= currentState.capacity) {
    currentState.isOverflow = true;
    currentState.message = `Queue Overflow! Maximum capacity (${currentState.capacity}) reached.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneQueueState(currentState),
      pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
      codeLine: 2,
      explanation: `Queue Overflow! Cannot enqueue to full queue (size ${currentState.items.length} >= capacity ${currentState.capacity}).`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Step 3: Create element
  const newItemId = `queue-item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const newItem: QueueItem<T> = { id: newItemId, value };
  currentState.activeId = newItemId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneQueueState(currentState),
    pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
    codeLine: 3,
    explanation: `Created new item [${value}] for queue.`,
    metrics: { ...metrics },
  });

  // Step 4: Add to rear
  currentState.items.push(newItem);
  if (currentState.frontIndex === -1) {
    currentState.frontIndex = 0;
  }
  currentState.rearIndex = currentState.items.length - 1;
  currentState.message = `Enqueued [${value}] at rear (index ${currentState.rearIndex}).`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneQueueState(currentState),
    pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
    codeLine: 4,
    explanation: `Enqueue complete. Front is at index ${currentState.frontIndex}, Rear is at index ${currentState.rearIndex}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateDequeueSteps<T = number>(
  initialState: QueueState<T>
): Step<QueueState<T>>[] {
  const steps: Step<QueueState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneQueueState(initialState);
  currentState.lastDequeued = null;
  currentState.isOverflow = false;
  currentState.isUnderflow = false;

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneQueueState(currentState),
    pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
    codeLine: 1,
    explanation: 'Attempting to DEQUEUE element from front of queue.',
    metrics: { ...metrics },
  });

  // Step 2: Check underflow
  metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
  if (currentState.items.length === 0 || currentState.frontIndex < 0) {
    currentState.isUnderflow = true;
    currentState.frontIndex = -1;
    currentState.rearIndex = -1;
    currentState.message = 'Queue Underflow! Cannot dequeue from empty queue.';
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneQueueState(currentState),
      pointers: { front: -1, rear: -1 },
      codeLine: 2,
      explanation: 'Queue Underflow! Queue is completely empty.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Step 3: Identify front element
  const dequeuedItem = currentState.items[0];
  currentState.activeId = dequeuedItem.id;
  currentState.message = `Selecting front element [${dequeuedItem.value}] for removal.`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'delete',
    state: cloneQueueState(currentState),
    pointers: { front: 0, rear: currentState.rearIndex },
    codeLine: 3,
    explanation: `Identified front element [${dequeuedItem.value}].`,
    metrics: { ...metrics },
  });

  // Step 4: Remove front element and reset pointers
  currentState.items.shift();
  currentState.lastDequeued = dequeuedItem;
  currentState.activeId = null;

  // KEY FIX: When queue becomes empty, BOTH front and rear become -1!
  if (currentState.items.length === 0) {
    currentState.frontIndex = -1;
    currentState.rearIndex = -1;
    currentState.message = `Dequeued [${dequeuedItem.value}]. Queue is now empty (front = -1, rear = -1).`;
  } else {
    currentState.frontIndex = 0;
    currentState.rearIndex = currentState.items.length - 1;
    currentState.message = `Dequeued [${dequeuedItem.value}]. New front is [${currentState.items[0].value}].`;
  }

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneQueueState(currentState),
    pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
    codeLine: 4,
    explanation: `Successfully dequeued [${dequeuedItem.value}]. Front: ${currentState.frontIndex}, Rear: ${currentState.rearIndex}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateQueuePeekSteps<T = number>(
  initialState: QueueState<T>
): Step<QueueState<T>>[] {
  const steps: Step<QueueState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneQueueState(initialState);
  currentState.lastDequeued = null;

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneQueueState(currentState),
    pointers: { front: currentState.frontIndex, rear: currentState.rearIndex },
    codeLine: 1,
    explanation: 'PEEK operation: Inspecting front element without removing.',
    metrics: { ...metrics },
  });

  if (currentState.items.length === 0 || currentState.frontIndex < 0) {
    currentState.isUnderflow = true;
    currentState.message = 'Queue is empty. Peek returns null.';
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneQueueState(currentState),
      pointers: { front: -1, rear: -1 },
      codeLine: 2,
      explanation: 'Queue is empty. No front element exists.',
      metrics: { ...metrics },
    });
  } else {
    const frontItem = currentState.items[0];
    currentState.activeId = frontItem.id;
    currentState.message = `Peek: Front element is [${frontItem.value}].`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'found',
      state: cloneQueueState(currentState),
      pointers: { front: 0, rear: currentState.rearIndex },
      codeLine: 3,
      explanation: `Front element is [${frontItem.value}] at index 0.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
