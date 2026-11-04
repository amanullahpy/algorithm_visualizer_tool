/**
 * Singly Linked List Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for:
 * - Insert at head
 * - Insert at tail
 * - Insert at index
 * - Delete by value
 * - Delete at index
 * - Search
 * - Traversal
 */

import { Step, Metrics } from '../../types';

export interface SinglyLinkedListNode<T = number> {
  id: string;
  value: T;
  next: string | null;
}

export interface SinglyLinkedListState<T = number> {
  nodes: Record<string, SinglyLinkedListNode<T>>;
  headId: string | null;
  tailId: string | null;
  nodeOrder: string[]; // Sequential array of node IDs from head to tail
  activeId: string | null;
  targetId?: string | null;
  comparingId?: string | null;
  message?: string;
}

/** Helper to deep clone a linked list state */
export function cloneLinkedListState<T>(state: SinglyLinkedListState<T>): SinglyLinkedListState<T> {
  const clonedNodes: Record<string, SinglyLinkedListNode<T>> = {};
  for (const [id, node] of Object.entries(state.nodes)) {
    clonedNodes[id] = { ...node };
  }
  return {
    nodes: clonedNodes,
    headId: state.headId,
    tailId: state.tailId,
    nodeOrder: [...state.nodeOrder],
    activeId: state.activeId,
    targetId: state.targetId,
    comparingId: state.comparingId,
    message: state.message,
  };
}

/** Create an initial linked list state from an array of values */
export function createLinkedListFromValues<T = number>(values: T[]): SinglyLinkedListState<T> {
  const nodes: Record<string, SinglyLinkedListNode<T>> = {};
  const nodeOrder: string[] = [];

  for (let i = 0; i < values.length; i++) {
    const id = `node-${i}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    nodes[id] = {
      id,
      value: values[i],
      next: null,
    };
    nodeOrder.push(id);
  }

  for (let i = 0; i < nodeOrder.length - 1; i++) {
    nodes[nodeOrder[i]].next = nodeOrder[i + 1];
  }

  return {
    nodes,
    headId: nodeOrder.length > 0 ? nodeOrder[0] : null,
    tailId: nodeOrder.length > 0 ? nodeOrder[nodeOrder.length - 1] : null,
    nodeOrder,
    activeId: null,
    message: nodeOrder.length > 0 ? `Initialized linked list with ${nodeOrder.length} nodes` : 'Empty linked list initialized',
  };
}

/** Get values array from linked list state in traversal order */
export function getLinkedListValues<T>(state: SinglyLinkedListState<T>): T[] {
  const values: T[] = [];
  let curr = state.headId;
  const visited = new Set<string>();

  while (curr && state.nodes[curr] && !visited.has(curr)) {
    visited.add(curr);
    values.push(state.nodes[curr].value);
    curr = state.nodes[curr].next;
  }
  return values;
}

/**
 * Step generator for inserting at the head of a Singly Linked List
 */
export function generateInsertHeadSteps<T = number>(
  initialState: SinglyLinkedListState<T>,
  value: T
): Step<SinglyLinkedListState<T>>[] {
  const steps: Step<SinglyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const newNodeId = `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  let currentState = cloneLinkedListState(initialState);

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null', tail: currentState.tailId ?? 'null' },
    codeLine: 1,
    explanation: `Starting insertion of value ${value} at head of the linked list.`,
    metrics: { ...metrics },
  });

  // Step 2: Create new node
  currentState.nodes[newNodeId] = { id: newNodeId, value, next: null };
  currentState.activeId = newNodeId;
  currentState.message = `Created new node with value ${value}.`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneLinkedListState(currentState),
    activeIndices: [],
    pointers: { head: currentState.headId ?? 'null', newNode: newNodeId },
    codeLine: 2,
    explanation: `Allocated new node [${value}] at memory id ${newNodeId}.`,
    metrics: { ...metrics },
  });

  // Step 3: Connect new node next pointer to current head
  currentState.nodes[newNodeId].next = currentState.headId;
  currentState.message = `Set new node next pointer to current head (${currentState.headId ?? 'null'}).`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'move',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null', newNode: newNodeId },
    codeLine: 3,
    explanation: `Updated new node next pointer -> ${currentState.headId ? `[${currentState.nodes[currentState.headId].value}]` : 'null'}.`,
    metrics: { ...metrics },
  });

  // Step 4: Update head pointer to new node
  const oldHead = currentState.headId;
  currentState.headId = newNodeId;
  if (!currentState.tailId) {
    currentState.tailId = newNodeId;
  }
  currentState.nodeOrder = [newNodeId, ...currentState.nodeOrder];
  currentState.activeId = newNodeId;
  currentState.message = `Updated head pointer to new node [${value}].`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneLinkedListState(currentState),
    pointers: { head: newNodeId, tail: currentState.tailId },
    codeLine: 4,
    explanation: `Successfully inserted [${value}] at head. Head now points to ${newNodeId}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for inserting at the tail of a Singly Linked List
 */
export function generateInsertTailSteps<T = number>(
  initialState: SinglyLinkedListState<T>,
  value: T
): Step<SinglyLinkedListState<T>>[] {
  const steps: Step<SinglyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };

  const newNodeId = `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  let currentState = cloneLinkedListState(initialState);

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null', tail: currentState.tailId ?? 'null' },
    codeLine: 1,
    explanation: `Starting insertion of value ${value} at tail.`,
    metrics: { ...metrics },
  });

  // Step 2: Create new node
  currentState.nodes[newNodeId] = { id: newNodeId, value, next: null };
  currentState.activeId = newNodeId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneLinkedListState(currentState),
    pointers: { newNode: newNodeId },
    codeLine: 2,
    explanation: `Created new node [${value}].`,
    metrics: { ...metrics },
  });

  // If empty list
  if (!currentState.headId) {
    currentState.headId = newNodeId;
    currentState.tailId = newNodeId;
    currentState.nodeOrder = [newNodeId];
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneLinkedListState(currentState),
      pointers: { head: newNodeId, tail: newNodeId },
      codeLine: 4,
      explanation: `List was empty. Set both head and tail to new node [${value}].`,
      metrics: { ...metrics },
    });
  } else {
    // Connect tail node next to new node
    const oldTailId = currentState.tailId!;
    currentState.nodes[oldTailId].next = newNodeId;
    currentState.activeId = oldTailId;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: cloneLinkedListState(currentState),
      pointers: { tail: oldTailId, next: newNodeId },
      codeLine: 5,
      explanation: `Linked previous tail [${currentState.nodes[oldTailId].value}] next pointer to new node [${value}].`,
      metrics: { ...metrics },
    });

    // Update tail pointer to new node
    currentState.tailId = newNodeId;
    currentState.nodeOrder = [...currentState.nodeOrder, newNodeId];
    currentState.activeId = newNodeId;
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneLinkedListState(currentState),
      pointers: { head: currentState.headId, tail: newNodeId },
      codeLine: 6,
      explanation: `Updated tail pointer to new node [${value}]. Insertion complete.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for inserting at a specific index
 */
export function generateInsertAtIndexSteps<T = number>(
  initialState: SinglyLinkedListState<T>,
  index: number,
  value: T
): Step<SinglyLinkedListState<T>>[] {
  if (index <= 0) {
    return generateInsertHeadSteps(initialState, value);
  }
  if (index >= initialState.nodeOrder.length) {
    return generateInsertTailSteps(initialState, value);
  }

  const steps: Step<SinglyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneLinkedListState(initialState);
  const newNodeId = `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null' },
    codeLine: 1,
    explanation: `Starting insertion of [${value}] at index ${index}.`,
    metrics: { ...metrics },
  });

  // Traverse to index - 1
  let currId = currentState.headId;
  for (let i = 0; i < index - 1; i++) {
    metrics = { ...metrics, operations: metrics.operations + 1, comparisons: metrics.comparisons + 1 };
    currentState.activeId = currId;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneLinkedListState(currentState),
      pointers: { current: currId ?? 'null' },
      codeLine: 2,
      explanation: `Traversing to target position: currently at index ${i} (node [${currentState.nodes[currId!].value}]).`,
      metrics: { ...metrics },
    });
    currId = currentState.nodes[currId!].next;
  }

  const prevId = currId!;
  currentState.activeId = prevId;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'move',
    state: cloneLinkedListState(currentState),
    pointers: { prev: prevId },
    codeLine: 3,
    explanation: `Found predecessor node [${currentState.nodes[prevId].value}] at index ${index - 1}.`,
    metrics: { ...metrics },
  });

  // Create new node and wire next
  currentState.nodes[newNodeId] = {
    id: newNodeId,
    value,
    next: currentState.nodes[prevId].next,
  };
  currentState.activeId = newNodeId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneLinkedListState(currentState),
    pointers: { prev: prevId, newNode: newNodeId },
    codeLine: 4,
    explanation: `Created new node [${value}] with next pointing to ${currentState.nodes[newNodeId].next ? `[${currentState.nodes[currentState.nodes[newNodeId].next!].value}]` : 'null'}.`,
    metrics: { ...metrics },
  });

  // Wire prev.next to new node
  currentState.nodes[prevId].next = newNodeId;
  const newOrder = [...currentState.nodeOrder];
  newOrder.splice(index, 0, newNodeId);
  currentState.nodeOrder = newOrder;
  currentState.activeId = newNodeId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneLinkedListState(currentState),
    pointers: { prev: prevId, current: newNodeId },
    codeLine: 5,
    explanation: `Predecessor next pointer updated to point to new node. Node [${value}] inserted at index ${index}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for deleting a node by value
 */
export function generateDeleteByValueSteps<T = number>(
  initialState: SinglyLinkedListState<T>,
  value: T
): Step<SinglyLinkedListState<T>>[] {
  const steps: Step<SinglyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneLinkedListState(initialState);

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null' },
    codeLine: 1,
    explanation: `Initiating deletion of value ${value}.`,
    metrics: { ...metrics },
  });

  if (!currentState.headId) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneLinkedListState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: 'Linked list is empty. Nothing to delete.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Check if head node is the target
  metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
  currentState.activeId = currentState.headId;
  currentState.comparingId = currentState.headId;

  if (currentState.nodes[currentState.headId].value === value) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneLinkedListState(currentState),
      pointers: { head: currentState.headId },
      codeLine: 3,
      explanation: `Target value ${value} matches head node.`,
      metrics: { ...metrics },
    });

    const deletedId = currentState.headId;
    const nextHeadId = currentState.nodes[deletedId].next;
    currentState.headId = nextHeadId;
    if (currentState.tailId === deletedId) {
      currentState.tailId = null;
    }
    delete currentState.nodes[deletedId];
    currentState.nodeOrder = currentState.nodeOrder.filter(id => id !== deletedId);
    currentState.activeId = null;
    currentState.comparingId = null;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: cloneLinkedListState(currentState),
      pointers: { head: currentState.headId ?? 'null' },
      codeLine: 4,
      explanation: `Removed head node [${value}]. New head is ${currentState.headId ? `[${currentState.nodes[currentState.headId].value}]` : 'null'}.`,
      metrics: { ...metrics },
    });

    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Traverse to find node
  let prevId: string | null = currentState.headId;
  let currId: string | null = currentState.nodes[currentState.headId].next;
  let found = false;

  while (currId && currentState.nodes[currId]) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1, operations: metrics.operations + 1 };
    currentState.activeId = currId;
    currentState.comparingId = currId;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneLinkedListState(currentState),
      pointers: { prev: prevId!, current: currId },
      codeLine: 5,
      explanation: `Comparing node [${currentState.nodes[currId].value}] with target ${value}.`,
      metrics: { ...metrics },
    });

    if (currentState.nodes[currId].value === value) {
      found = true;
      break;
    }

    prevId = currId;
    currId = currentState.nodes[currId].next;
  }

  if (found && currId && prevId) {
    const nextId = currentState.nodes[currId].next;
    currentState.nodes[prevId].next = nextId;
    if (currentState.tailId === currId) {
      currentState.tailId = prevId;
    }
    delete currentState.nodes[currId];
    currentState.nodeOrder = currentState.nodeOrder.filter(id => id !== currId);
    currentState.activeId = prevId;
    currentState.comparingId = null;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: cloneLinkedListState(currentState),
      pointers: { prev: prevId, current: nextId ?? 'null' },
      codeLine: 6,
      explanation: `Bypassed and deleted node [${value}]. Predecessor next pointer now points to ${nextId ? `[${currentState.nodes[nextId].value}]` : 'null'}.`,
      metrics: { ...metrics },
    });
  } else {
    currentState.activeId = null;
    currentState.comparingId = null;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneLinkedListState(currentState),
      pointers: {},
      codeLine: 7,
      explanation: `Value ${value} was not found in the linked list. No nodes deleted.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for searching a value in the linked list
 */
export function generateSearchSteps<T = number>(
  initialState: SinglyLinkedListState<T>,
  target: T
): Step<SinglyLinkedListState<T>>[] {
  const steps: Step<SinglyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneLinkedListState(initialState);

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null' },
    codeLine: 1,
    explanation: `Starting search for value ${target}.`,
    metrics: { ...metrics },
  });

  let currId = currentState.headId;
  let index = 0;
  let found = false;

  while (currId && currentState.nodes[currId]) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1, operations: metrics.operations + 1 };
    currentState.activeId = currId;
    currentState.comparingId = currId;

    const isMatch = currentState.nodes[currId].value === target;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: isMatch ? 'found' : 'compare',
      state: cloneLinkedListState(currentState),
      pointers: { current: currId },
      codeLine: isMatch ? 3 : 2,
      explanation: isMatch
        ? `Target ${target} found at index ${index}!`
        : `Node at index ${index} has value [${currentState.nodes[currId].value}] != ${target}. Continuing search...`,
      metrics: { ...metrics },
    });

    if (isMatch) {
      found = true;
      break;
    }

    currId = currentState.nodes[currId].next;
    index++;
  }

  if (!found) {
    currentState.activeId = null;
    currentState.comparingId = null;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneLinkedListState(currentState),
      pointers: {},
      codeLine: 4,
      explanation: `Reached end of list. Target ${target} not found.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for traversing the entire linked list
 */
export function generateTraverseSteps<T = number>(
  initialState: SinglyLinkedListState<T>
): Step<SinglyLinkedListState<T>>[] {
  const steps: Step<SinglyLinkedListState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneLinkedListState(initialState);

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneLinkedListState(currentState),
    pointers: { head: currentState.headId ?? 'null' },
    codeLine: 1,
    explanation: 'Starting full linked list traversal from head.',
    metrics: { ...metrics },
  });

  let currId = currentState.headId;
  let index = 0;

  while (currId && currentState.nodes[currId]) {
    metrics = { ...metrics, operations: metrics.operations + 1 };
    currentState.activeId = currId;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneLinkedListState(currentState),
      pointers: { current: currId },
      codeLine: 2,
      explanation: `Visiting node [${currentState.nodes[currId].value}] at index ${index}.`,
      metrics: { ...metrics },
    });

    currId = currentState.nodes[currId].next;
    index++;
  }

  currentState.activeId = null;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneLinkedListState(currentState),
    pointers: {},
    codeLine: 3,
    explanation: `Traversal completed. Total nodes visited: ${index}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
