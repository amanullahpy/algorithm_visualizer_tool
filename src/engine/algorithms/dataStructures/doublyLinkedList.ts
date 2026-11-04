/**
 * Doubly Linked List Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for:
 * - Insert at head
 * - Insert at tail
 * - Insert at index
 * - Delete by value
 * - Search
 * - Forward & Backward Traversals
 */

import { Step, Metrics } from '../../types';

export interface DoublyLinkedListNode<T = number> {
  id: string;
  value: T;
  next: string | null;
  prev: string | null;
}

export interface DoublyLinkedListState<T = number> {
  nodes: Record<string, DoublyLinkedListNode<T>>;
  headId: string | null;
  tailId: string | null;
  nodeOrder: string[];
  activeId: string | null;
  comparingId?: string | null;
  message?: string;
}

export function cloneDoublyLinkedListState<T>(state: DoublyLinkedListState<T>): DoublyLinkedListState<T> {
  const clonedNodes: Record<string, DoublyLinkedListNode<T>> = {};
  for (const [id, node] of Object.entries(state.nodes)) {
    clonedNodes[id] = { ...node };
  }
  return {
    nodes: clonedNodes,
    headId: state.headId,
    tailId: state.tailId,
    nodeOrder: [...state.nodeOrder],
    activeId: state.activeId,
    comparingId: state.comparingId,
    message: state.message,
  };
}

export function createDoublyLinkedListFromValues<T = number>(values: T[]): DoublyLinkedListState<T> {
  const nodes: Record<string, DoublyLinkedListNode<T>> = {};
  const nodeOrder: string[] = [];

  for (let i = 0; i < values.length; i++) {
    const id = `dnode-${i}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    nodes[id] = {
      id,
      value: values[i],
      next: null,
      prev: null,
    };
    nodeOrder.push(id);
  }

  for (let i = 0; i < nodeOrder.length; i++) {
    if (i > 0) {
      nodes[nodeOrder[i]].prev = nodeOrder[i - 1];
    }
    if (i < nodeOrder.length - 1) {
      nodes[nodeOrder[i]].next = nodeOrder[i + 1];
    }
  }

  return {
    nodes,
    headId: nodeOrder.length > 0 ? nodeOrder[0] : null,
    tailId: nodeOrder.length > 0 ? nodeOrder[nodeOrder.length - 1] : null,
    nodeOrder,
    activeId: null,
    message: nodeOrder.length > 0 ? `Initialized doubly linked list with ${nodeOrder.length} nodes` : 'Empty doubly linked list initialized',
  };
}

export function getDoublyLinkedListValues<T>(state: DoublyLinkedListState<T>, direction: 'forward' | 'backward' = 'forward'): T[] {
  const values: T[] = [];
  let curr = direction === 'forward' ? state.headId : state.tailId;
  const visited = new Set<string>();

  while (curr && state.nodes[curr] && !visited.has(curr)) {
    visited.add(curr);
    values.push(state.nodes[curr].value);
    curr = direction === 'forward' ? state.nodes[curr].next : state.nodes[curr].prev;
  }
  return values;
}

export function generateDLLInsertHeadSteps<T = number>(
  initialState: DoublyLinkedListState<T>,
  value: T
): Step<DoublyLinkedListState<T>>[] {
  const steps: Step<DoublyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  const newNodeId = `dnode-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  let currentState = cloneDoublyLinkedListState(initialState);

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneDoublyLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null', tail: currentState.tailId ?? 'null' },
    codeLine: 1,
    explanation: `Beginning insertion of value ${value} at head of Doubly Linked List.`,
    metrics: { ...metrics },
  });

  // Step 2: Create new node
  currentState.nodes[newNodeId] = { id: newNodeId, value, next: null, prev: null };
  currentState.activeId = newNodeId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneDoublyLinkedListState(currentState),
    pointers: { newNode: newNodeId },
    codeLine: 2,
    explanation: `Created new doubly linked node [${value}].`,
    metrics: { ...metrics },
  });

  if (!currentState.headId) {
    currentState.headId = newNodeId;
    currentState.tailId = newNodeId;
    currentState.nodeOrder = [newNodeId];
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { head: newNodeId, tail: newNodeId },
      codeLine: 3,
      explanation: `List was empty. Head and tail now both point to [${value}].`,
      metrics: { ...metrics },
    });
  } else {
    // Wire new node next to current head
    currentState.nodes[newNodeId].next = currentState.headId;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { newNode: newNodeId, head: currentState.headId },
      codeLine: 4,
      explanation: `Set newNode.next -> current head [${currentState.nodes[currentState.headId].value}].`,
      metrics: { ...metrics },
    });

    // Wire current head prev to new node
    const oldHeadId = currentState.headId;
    currentState.nodes[oldHeadId].prev = newNodeId;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { oldHead: oldHeadId, newNode: newNodeId },
      codeLine: 5,
      explanation: `Set oldHead.prev -> newNode [${value}]. Bi-directional link established.`,
      metrics: { ...metrics },
    });

    // Update head pointer
    currentState.headId = newNodeId;
    currentState.nodeOrder = [newNodeId, ...currentState.nodeOrder];
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { head: newNodeId, tail: currentState.tailId },
      codeLine: 6,
      explanation: `Head pointer updated to [${value}]. Insertion complete.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateDLLInsertTailSteps<T = number>(
  initialState: DoublyLinkedListState<T>,
  value: T
): Step<DoublyLinkedListState<T>>[] {
  const steps: Step<DoublyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  const newNodeId = `dnode-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  let currentState = cloneDoublyLinkedListState(initialState);

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneDoublyLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null', tail: currentState.tailId ?? 'null' },
    codeLine: 1,
    explanation: `Beginning insertion of value ${value} at tail.`,
    metrics: { ...metrics },
  });

  currentState.nodes[newNodeId] = { id: newNodeId, value, next: null, prev: null };
  currentState.activeId = newNodeId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneDoublyLinkedListState(currentState),
    pointers: { newNode: newNodeId },
    codeLine: 2,
    explanation: `Created new doubly linked node [${value}].`,
    metrics: { ...metrics },
  });

  if (!currentState.headId) {
    currentState.headId = newNodeId;
    currentState.tailId = newNodeId;
    currentState.nodeOrder = [newNodeId];
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { head: newNodeId, tail: newNodeId },
      codeLine: 3,
      explanation: `List was empty. Head and tail set to new node [${value}].`,
      metrics: { ...metrics },
    });
  } else {
    const oldTailId = currentState.tailId!;
    currentState.nodes[newNodeId].prev = oldTailId;
    currentState.nodes[oldTailId].next = newNodeId;
    metrics = { ...metrics, operations: metrics.operations + 2 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { oldTail: oldTailId, newNode: newNodeId },
      codeLine: 4,
      explanation: `Linked oldTail.next -> newNode and newNode.prev -> oldTail.`,
      metrics: { ...metrics },
    });

    currentState.tailId = newNodeId;
    currentState.nodeOrder = [...currentState.nodeOrder, newNodeId];
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { head: currentState.headId, tail: newNodeId },
      codeLine: 5,
      explanation: `Updated tail pointer to new node [${value}].`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateDLLDeleteByValueSteps<T = number>(
  initialState: DoublyLinkedListState<T>,
  value: T
): Step<DoublyLinkedListState<T>>[] {
  const steps: Step<DoublyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneDoublyLinkedListState(initialState);

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneDoublyLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null', tail: currentState.tailId ?? 'null' },
    codeLine: 1,
    explanation: `Searching for node with value ${value} to delete.`,
    metrics: { ...metrics },
  });

  if (!currentState.headId) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneDoublyLinkedListState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: 'List is empty. No nodes to delete.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  let currId: string | null = currentState.headId;
  let found = false;

  while (currId && currentState.nodes[currId]) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
    currentState.activeId = currId;
    currentState.comparingId = currId;

    const isMatch = currentState.nodes[currId].value === value;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: isMatch ? 'found' : 'compare',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { current: currId },
      codeLine: 3,
      explanation: isMatch
        ? `Found node [${value}] to delete.`
        : `Node [${currentState.nodes[currId].value}] != target ${value}. Continuing...`,
      metrics: { ...metrics },
    });

    if (isMatch) {
      found = true;
      break;
    }
    currId = currentState.nodes[currId].next;
  }

  if (found && currId) {
    const targetNode = currentState.nodes[currId];
    const prevId = targetNode.prev;
    const nextId = targetNode.next;

    if (prevId && currentState.nodes[prevId]) {
      currentState.nodes[prevId].next = nextId;
    } else {
      // Deleting head
      currentState.headId = nextId;
    }

    if (nextId && currentState.nodes[nextId]) {
      currentState.nodes[nextId].prev = prevId;
    } else {
      // Deleting tail
      currentState.tailId = prevId;
    }

    delete currentState.nodes[currId];
    currentState.nodeOrder = currentState.nodeOrder.filter(id => id !== currId);
    currentState.activeId = null;
    currentState.comparingId = null;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { head: currentState.headId ?? 'null', tail: currentState.tailId ?? 'null' },
      codeLine: 4,
      explanation: `Unlinked and deleted node [${value}]. Updated adjacent next and prev pointers.`,
      metrics: { ...metrics },
    });
  } else {
    currentState.activeId = null;
    currentState.comparingId = null;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneDoublyLinkedListState(currentState),
      pointers: {},
      codeLine: 5,
      explanation: `Value ${value} not found in the doubly linked list.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generateDLLTraverseSteps<T = number>(
  initialState: DoublyLinkedListState<T>,
  direction: 'forward' | 'backward' = 'forward'
): Step<DoublyLinkedListState<T>>[] {
  const steps: Step<DoublyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneDoublyLinkedListState(initialState);

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneDoublyLinkedListState(currentState),
    pointers: {
      head: currentState.headId ?? 'null',
      tail: currentState.tailId ?? 'null',
      start: (direction === 'forward' ? currentState.headId : currentState.tailId) ?? 'null',
    },
    codeLine: 1,
    explanation: `Beginning ${direction} traversal of Doubly Linked List.`,
    metrics: { ...metrics },
  });

  let currId = direction === 'forward' ? currentState.headId : currentState.tailId;
  let count = 0;

  while (currId && currentState.nodes[currId]) {
    metrics = { ...metrics, operations: metrics.operations + 1 };
    currentState.activeId = currId;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneDoublyLinkedListState(currentState),
      pointers: { current: currId },
      codeLine: 2,
      explanation: `Visiting node [${currentState.nodes[currId].value}] (${direction} step ${count + 1}).`,
      metrics: { ...metrics },
    });

    currId = direction === 'forward' ? currentState.nodes[currId].next : currentState.nodes[currId].prev;
    count++;
  }

  currentState.activeId = null;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneDoublyLinkedListState(currentState),
    pointers: {},
    codeLine: 3,
    explanation: `${direction.toUpperCase()} traversal finished. Total visited: ${count}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
