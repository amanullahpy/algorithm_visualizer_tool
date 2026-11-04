import { Step } from '../../types';

export interface CircularQueueState {
  buffer: (number | string | null)[];
  capacity: number;
  front: number;
  rear: number;
  count: number;
  activeIndices?: number[];
  phase?: 'inspecting' | 'enqueue' | 'dequeue' | 'wrap' | 'complete';
  operationName?: string;
}

/**
 * Generates steps for Enqueue in a Circular Queue with modulo wrap-around tracking.
 */
export function generateCircularEnqueueSteps(
  currentBuffer: (number | string | null)[],
  capacity: number,
  front: number,
  rear: number,
  count: number,
  value: number | string
): Step<CircularQueueState>[] {
  const steps: Step<CircularQueueState>[] = [];
  const buffer = [...currentBuffer];

  // 1. Check Full
  if (count >= capacity) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'complete',
      state: {
        buffer: [...buffer],
        capacity,
        front,
        rear,
        count,
        phase: 'complete',
        operationName: 'Queue Overflow (Full)',
      },
      explanation: `[1/3 What] Cannot enqueue "${value}": Circular Queue is full (${count}/${capacity} slots occupied).\n[2/3 Why] Overflow condition: count equals capacity.\n[3/3 Next] Dequeue elements to free up ring buffer slots before enqueuing.`,
      metrics: { comparisons: 1, operations: 1, count, capacity },
    });
    return steps;
  }

  // 2. Compute new rear via modulo
  const nextRear = rear === -1 ? 0 : (rear + 1) % capacity;
  const isWrapped = rear !== -1 && nextRear < rear;
  let operations = 0;

  // Step 0: Inspect next available slot
  operations++;
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'compare',
    state: {
      buffer: [...buffer],
      capacity,
      front,
      rear,
      count,
      activeIndices: [nextRear],
      phase: 'inspecting',
      operationName: `Compute Rear = (${rear} + 1) % ${capacity} = ${nextRear}`,
    },
    activeIndices: [nextRear],
    pointers: { front, rear, target: nextRear },
    codeLine: 1,
    explanation: `[1/3 What] Calculating next rear slot: (rear + 1) % capacity = (${rear} + 1) % ${capacity} = [${nextRear}].\n[2/3 Why] Modulo arithmetic enables the rear pointer to wrap around from index ${capacity - 1} back to 0 without shifting elements.\n[3/3 Next] ${
      isWrapped ? 'Pointer wraps around to the beginning of the ring buffer.' : `Slot [${nextRear}] is confirmed vacant; writing "${value}".`
    }`,
    metrics: { comparisons: 1, operations, count, capacity },
  });

  // Step 1: Wrap-around animation step if applicable
  if (isWrapped) {
    operations++;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: {
        buffer: [...buffer],
        capacity,
        front,
        rear: nextRear,
        count,
        activeIndices: [nextRear],
        phase: 'wrap',
        operationName: `Wrap-Around to Index [0]`,
      },
      activeIndices: [nextRear],
      pointers: { front, rear: nextRear },
      codeLine: 2,
      explanation: `[1/3 What] Ring buffer wrap-around: rear pointer advanced past index [${capacity - 1}] and wrapped back to index [0].\n[2/3 Why] Circular reuse of previously dequeued slots eliminates memory waste.\n[3/3 Next] Write incoming value "${value}" into index [${nextRear}].`,
      metrics: { comparisons: 1, operations, count, capacity },
    });
  }

  // Step 2: Write element to buffer
  buffer[nextRear] = value;
  const newFront = front === -1 ? 0 : front;
  const newCount = count + 1;
  operations++;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: {
      buffer: [...buffer],
      capacity,
      front: newFront,
      rear: nextRear,
      count: newCount,
      activeIndices: [nextRear],
      phase: 'enqueue',
      operationName: `Enqueue "${value}" at [${nextRear}]`,
    },
    activeIndices: [nextRear],
    pointers: { front: newFront, rear: nextRear },
    codeLine: 3,
    explanation: `[1/3 What] Enqueued element "${value}" at rear slot [${nextRear}].\n[2/3 Why] O(1) constant time write directly into array slot.\n[3/3 Next] Increment queue item count to ${newCount}/${capacity}; operation complete.`,
    metrics: { comparisons: 1, operations, count: newCount, capacity },
  });

  // Step 3: Complete
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      buffer: [...buffer],
      capacity,
      front: newFront,
      rear: nextRear,
      count: newCount,
      activeIndices: [nextRear],
      phase: 'complete',
      operationName: `Enqueue Complete`,
    },
    activeIndices: [nextRear],
    codeLine: 4,
    explanation: `[1/3 What] Successfully enqueued "${value}". Current occupancy: ${newCount}/${capacity} slots.\n[2/3 Why] Ring buffer invariants strictly maintained.\n[3/3 Next] Ready for next enqueue or dequeue.`,
    metrics: { comparisons: 1, operations, count: newCount, capacity },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Dequeue from a Circular Queue with front pointer advancement.
 */
export function generateCircularDequeueSteps(
  currentBuffer: (number | string | null)[],
  capacity: number,
  front: number,
  rear: number,
  count: number
): Step<CircularQueueState>[] {
  const steps: Step<CircularQueueState>[] = [];
  const buffer = [...currentBuffer];

  // 1. Check Empty
  if (count <= 0 || front === -1) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'complete',
      state: {
        buffer: [...buffer],
        capacity,
        front,
        rear,
        count: 0,
        phase: 'complete',
        operationName: 'Queue Underflow (Empty)',
      },
      explanation: '[1/3 What] Cannot dequeue: Circular Queue is empty (0 elements).\n[2/3 Why] Underflow: queue contains no items to retrieve.\n[3/3 Next] Enqueue elements before attempting dequeue.',
      metrics: { comparisons: 1, operations: 1, count: 0, capacity },
    });
    return steps;
  }

  const dequeuedVal = buffer[front];
  let operations = 0;

  // Step 0: Inspect element at front
  operations++;
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'delete',
    state: {
      buffer: [...buffer],
      capacity,
      front,
      rear,
      count,
      activeIndices: [front],
      phase: 'inspecting',
      operationName: `Read Front [${front}] ("${dequeuedVal}")`,
    },
    activeIndices: [front],
    pointers: { front, rear },
    codeLine: 1,
    explanation: `[1/3 What] Accessing front element "${dequeuedVal}" at index [${front}] for retrieval.\n[2/3 Why] FIFO protocol guarantees oldest enqueued element is dequeued first.\n[3/3 Next] Reclaim slot [${front}] and advance front pointer modulo capacity.`,
    metrics: { comparisons: 1, operations, count, capacity },
  });

  // Reclaim slot
  buffer[front] = null;
  operations++;

  let nextFront: number;
  let nextRear: number;
  const nextCount = count - 1;

  if (nextCount === 0) {
    nextFront = -1;
    nextRear = -1;
  } else {
    nextFront = (front + 1) % capacity;
    nextRear = rear;
  }

  const isWrapped = front === capacity - 1 && nextFront === 0;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'move',
    state: {
      buffer: [...buffer],
      capacity,
      front: nextFront,
      rear: nextRear,
      count: nextCount,
      activeIndices: nextFront !== -1 ? [nextFront] : [],
      phase: isWrapped ? 'wrap' : 'dequeue',
      operationName: `Advance Front = (${front} + 1) % ${capacity}`,
    },
    activeIndices: nextFront !== -1 ? [nextFront] : [],
    pointers: { front: nextFront, rear: nextRear },
    codeLine: 2,
    explanation: `[1/3 What] Slot [${front}] reclaimed. Front pointer advanced to index [${nextFront}].\n[2/3 Why] Modular pointer advance (${front} + 1) % ${capacity} reclaims memory instantly in O(1) without shifting any elements.\n[3/3 Next] Finalize queue state with ${nextCount}/${capacity} elements.`,
    metrics: { comparisons: 1, operations, count: nextCount, capacity },
  });

  // Complete step
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      buffer: [...buffer],
      capacity,
      front: nextFront,
      rear: nextRear,
      count: nextCount,
      activeIndices: [],
      phase: 'complete',
      operationName: `Dequeued "${dequeuedVal}"`,
    },
    codeLine: 3,
    explanation: `[1/3 What] Dequeued "${dequeuedVal}" successfully. Available capacity: ${capacity - nextCount} slots.\n[2/3 Why] FIFO order and pointer invariants preserved.\n[3/3 Next] Ready for subsequent ring buffer operations.`,
    metrics: { comparisons: 1, operations, count: nextCount, capacity },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
