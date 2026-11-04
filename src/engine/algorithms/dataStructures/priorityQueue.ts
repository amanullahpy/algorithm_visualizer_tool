import { Step } from '../../types';

export interface PriorityQueueItem {
  value: number;
  priority: number;
}

export interface PriorityQueueState {
  heap: PriorityQueueItem[];
  mode: 'max' | 'min';
  activeIndices?: number[];
  comparedIndices?: number[];
  swappedIndices?: number[];
  phase?: 'inspecting' | 'sifting_up' | 'sifting_down' | 'complete';
  operationName?: string;
}

function comparePriority(a: PriorityQueueItem, b: PriorityQueueItem, mode: 'max' | 'min'): boolean {
  if (mode === 'max') {
    return a.priority > b.priority;
  }
  return a.priority < b.priority;
}

/**
 * Generates steps for inserting an element into a Priority Queue (Binary Heap) with sift-up rebalancing.
 * Includes 3-part dynamic step explanations.
 */
export function generatePQInsertSteps(
  currentHeap: PriorityQueueItem[],
  item: PriorityQueueItem,
  mode: 'max' | 'min' = 'max'
): Step<PriorityQueueState>[] {
  const steps: Step<PriorityQueueState>[] = [];
  const heap: PriorityQueueItem[] = currentHeap.map((x) => ({ ...x }));
  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  // Step 0: Append to end of complete binary tree
  heap.push({ ...item });
  let currIdx = heap.length - 1;
  operations++;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'insert',
    state: {
      heap: heap.map((x) => ({ ...x })),
      mode,
      activeIndices: [currIdx],
      phase: 'inspecting',
      operationName: `Insert (${item.value}, prio: ${item.priority})`,
    },
    activeIndices: [currIdx],
    pointers: { newIndex: currIdx },
    codeLine: 1,
    explanation: `[1/3 What] Appended element (${item.value}, priority: ${item.priority}) at index [${currIdx}] (next available leaf in complete binary tree).\n[2/3 Why] Complete binary tree shape invariant requires appending at the first available leaf slot.\n[3/3 Next] Sift-up: comparing with parent to restore heap order property.`,
    metrics: { comparisons, swaps, operations, heapSize: heap.length },
  });

  // Sift-Up loop
  while (currIdx > 0) {
    const parentIdx = Math.floor((currIdx - 1) / 2);
    comparisons++;
    operations++;

    const isViolated = comparePriority(heap[currIdx], heap[parentIdx], mode);

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        heap: heap.map((x) => ({ ...x })),
        mode,
        activeIndices: [currIdx],
        comparedIndices: [parentIdx],
        phase: 'sifting_up',
        operationName: `Compare Child [${currIdx}] with Parent [${parentIdx}]`,
      },
      activeIndices: [currIdx],
      secondaryIndices: [parentIdx],
      pointers: { child: currIdx, parent: parentIdx },
      codeLine: 2,
      explanation: `[1/3 What] Comparing child node at index [${currIdx}] (prio: ${heap[currIdx].priority}) with parent at [${parentIdx}] (prio: ${heap[parentIdx].priority}).\n[2/3 Why] ${
        isViolated
          ? `In ${mode}-heap, child priority (${heap[currIdx].priority}) violates heap property with parent (${heap[parentIdx].priority}).`
          : `Heap order satisfied: child priority does not exceed parent priority.`
      }\n[3/3 Next] ${
        isViolated
          ? `Swap child [${currIdx}] with parent [${parentIdx}] and continue sifting up.`
          : 'Sift-up complete: heap order property restored.'
      }`,
      metrics: { comparisons, swaps, operations, heapSize: heap.length },
    });

    if (!isViolated) {
      break;
    }

    // Swap child and parent
    swaps++;
    operations++;
    const temp = heap[currIdx];
    heap[currIdx] = heap[parentIdx];
    heap[parentIdx] = temp;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'swap',
      state: {
        heap: heap.map((x) => ({ ...x })),
        mode,
        activeIndices: [parentIdx],
        swappedIndices: [currIdx, parentIdx],
        phase: 'sifting_up',
        operationName: `Swap [${currIdx}] ⇄ [${parentIdx}]`,
      },
      activeIndices: [parentIdx],
      secondaryIndices: [currIdx],
      pointers: { curr: parentIdx },
      codeLine: 3,
      explanation: `[1/3 What] Swapped node upward to index [${parentIdx}].\n[2/3 Why] Restoring heap invariant along the ancestor branch toward the root.\n[3/3 Next] ${
        parentIdx > 0 ? `Compare with next parent at index [${Math.floor((parentIdx - 1) / 2)}].` : 'Node reached root index [0]; sift-up finishes.'
      }`,
      metrics: { comparisons, swaps, operations, heapSize: heap.length },
    });

    currIdx = parentIdx;
  }

  // Final Complete step
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      heap: heap.map((x) => ({ ...x })),
      mode,
      activeIndices: [currIdx],
      phase: 'complete',
      operationName: 'Insertion Complete',
    },
    activeIndices: [currIdx],
    codeLine: 4,
    explanation: `[1/3 What] Insertion of (${item.value}, priority: ${item.priority}) succeeded in O(log n) time.\n[2/3 Why] Every parent node satisfies the ${mode}-heap order property.\n[3/3 Next] Priority Queue is ready for next operation or peek.`,
    metrics: { comparisons, swaps, operations, heapSize: heap.length },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for extracting root (highest priority) from Priority Queue with sift-down rebalancing.
 */
export function generatePQExtractSteps(
  currentHeap: PriorityQueueItem[],
  mode: 'max' | 'min' = 'max'
): Step<PriorityQueueState>[] {
  const steps: Step<PriorityQueueState>[] = [];
  const heap = currentHeap.map((x) => ({ ...x }));
  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  if (heap.length === 0) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'complete',
      state: { heap: [], mode, phase: 'complete', operationName: 'Heap Underflow' },
      explanation: '[1/3 What] Cannot extract from empty Priority Queue.\n[2/3 Why] Underflow: queue contains 0 elements.\n[3/3 Next] Insert elements before extracting.',
      metrics: { comparisons: 0, swaps: 0, operations: 1, heapSize: 0 },
    });
    return steps;
  }

  const root = heap[0];
  operations++;

  // Step 0: Identify root
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'delete',
    state: {
      heap: heap.map((x) => ({ ...x })),
      mode,
      activeIndices: [0],
      phase: 'inspecting',
      operationName: `Extract Root (${root.value}, prio: ${root.priority})`,
    },
    activeIndices: [0],
    pointers: { root: 0 },
    codeLine: 1,
    explanation: `[1/3 What] Extracting root element (${root.value}, priority: ${root.priority}) with highest priority.\n[2/3 Why] Priority Queue serves the extreme priority element located at the root of the heap.\n[3/3 Next] Move last leaf element to root and sift down to rebalance.`,
    metrics: { comparisons, swaps, operations, heapSize: heap.length },
  });

  if (heap.length === 1) {
    heap.pop();
    steps.push({
      stepIndex: 1,
      totalSteps: 2,
      type: 'complete',
      state: { heap: [], mode, phase: 'complete', operationName: 'Extract Complete' },
      explanation: `[1/3 What] Extracted only element (${root.value}). Heap is now empty.\n[2/3 Why] Complete heap contained exactly 1 element.\n[3/3 Next] Ready for next operation.`,
      metrics: { comparisons, swaps, operations: 2, heapSize: 0 },
    });
    return steps;
  }

  // Move last leaf to root
  const lastLeaf = heap.pop()!;
  heap[0] = lastLeaf;
  swaps++;
  operations++;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'move',
    state: {
      heap: heap.map((x) => ({ ...x })),
      mode,
      activeIndices: [0],
      phase: 'sifting_down',
      operationName: `Move Last Leaf (${lastLeaf.value}) to Root`,
    },
    activeIndices: [0],
    pointers: { curr: 0 },
    codeLine: 2,
    explanation: `[1/3 What] Moved last leaf element (${lastLeaf.value}, priority: ${lastLeaf.priority}) to replace extracted root.\n[2/3 Why] Preserves complete binary tree shape invariant without holes.\n[3/3 Next] Sift-down: compare with children and swap with dominant child to restore heap order.`,
    metrics: { comparisons, swaps, operations, heapSize: heap.length },
  });

  // Sift-Down loop
  let currIdx = 0;
  const n = heap.length;

  while (true) {
    const leftChild = 2 * currIdx + 1;
    const rightChild = 2 * currIdx + 2;
    let targetChild = currIdx;

    if (leftChild < n) {
      comparisons++;
      if (comparePriority(heap[leftChild], heap[targetChild], mode)) {
        targetChild = leftChild;
      }
    }

    if (rightChild < n) {
      comparisons++;
      if (comparePriority(heap[rightChild], heap[targetChild], mode)) {
        targetChild = rightChild;
      }
    }

    if (targetChild === currIdx) {
      // Invariant satisfied
      break;
    }

    operations++;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        heap: heap.map((x) => ({ ...x })),
        mode,
        activeIndices: [currIdx],
        comparedIndices: [leftChild, rightChild].filter((idx) => idx < n),
        phase: 'sifting_down',
        operationName: `Compare Parent [${currIdx}] with Children`,
      },
      activeIndices: [currIdx],
      secondaryIndices: [targetChild],
      pointers: { parent: currIdx, bestChild: targetChild },
      codeLine: 3,
      explanation: `[1/3 What] Comparing parent [${currIdx}] (prio: ${heap[currIdx].priority}) with best child [${targetChild}] (prio: ${heap[targetChild].priority}).\n[2/3 Why] Child [${targetChild}] has superior priority and must rise to maintain heap property.\n[3/3 Next] Swap parent [${currIdx}] with child [${targetChild}] and continue trickling down.`,
      metrics: { comparisons, swaps, operations, heapSize: heap.length },
    });

    // Swap
    swaps++;
    operations++;
    const temp = heap[currIdx];
    heap[currIdx] = heap[targetChild];
    heap[targetChild] = temp;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'swap',
      state: {
        heap: heap.map((x) => ({ ...x })),
        mode,
        activeIndices: [targetChild],
        swappedIndices: [currIdx, targetChild],
        phase: 'sifting_down',
        operationName: `Swap [${currIdx}] ⇄ [${targetChild}]`,
      },
      activeIndices: [targetChild],
      secondaryIndices: [currIdx],
      pointers: { curr: targetChild },
      codeLine: 4,
      explanation: `[1/3 What] Swapped node downward to index [${targetChild}].\n[2/3 Why] Restoring local heap invariant between parent and children.\n[3/3 Next] Check next level of children below index [${targetChild}].`,
      metrics: { comparisons, swaps, operations, heapSize: heap.length },
    });

    currIdx = targetChild;
  }

  // Final Complete step
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      heap: heap.map((x) => ({ ...x })),
      mode,
      activeIndices: [0],
      phase: 'complete',
      operationName: `Extraction Complete (${root.value})`,
    },
    activeIndices: [0],
    codeLine: 5,
    explanation: `[1/3 What] Root element (${root.value}, prio: ${root.priority}) successfully extracted.\n[2/3 Why] Entire binary heap restored to valid order in O(log n) time.\n[3/3 Next] Ready for next priority queue query.`,
    metrics: { comparisons, swaps, operations, heapSize: heap.length },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Builds a Priority Queue from an arbitrary array of values in linear O(n) time.
 */
export function generatePQBuildHeapSteps(
  values: number[],
  mode: 'max' | 'min' = 'max'
): Step<PriorityQueueState>[] {
  const items: PriorityQueueItem[] = values.map((val) => ({ value: val, priority: val }));
  let currentHeap: PriorityQueueItem[] = [];
  const allSteps: Step<PriorityQueueState>[] = [];

  for (const item of items) {
    const steps = generatePQInsertSteps(currentHeap, item, mode);
    currentHeap = steps[steps.length - 1].state.heap;
    allSteps.push(...steps);
  }

  const total = allSteps.length;
  allSteps.forEach((s, idx) => {
    s.stepIndex = idx;
    s.totalSteps = total;
  });

  return allSteps;
}
