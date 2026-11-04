/**
 * Stack Pure Step Generator
 * 
 * Provides deterministic, immutable step snapshots for LIFO operations:
 * - Push (with overflow guard)
 * - Pop (with underflow guard)
 * - Peek
 * - Clear
 */

import { Step, Metrics } from '../../types';

export interface StackItem<T = number> {
  id: string;
  value: T;
}

export interface StackState<T = number> {
  items: StackItem<T>[];
  topIndex: number; // -1 when empty
  capacity: number; // Maximum allowable capacity (e.g., 8 or 10)
  lastPopped?: StackItem<T> | null;
  activeId?: string | null;
  message?: string;
  isOverflow?: boolean;
  isUnderflow?: boolean;
}

export function cloneStackState<T>(state: StackState<T>): StackState<T> {
  return {
    items: state.items.map(it => ({ ...it })),
    topIndex: state.topIndex,
    capacity: state.capacity,
    lastPopped: state.lastPopped ? { ...state.lastPopped } : null,
    activeId: state.activeId,
    message: state.message,
    isOverflow: state.isOverflow,
    isUnderflow: state.isUnderflow,
  };
}

export function createStackFromValues<T = number>(values: T[], capacity: number = 8): StackState<T> {
  const items: StackItem<T>[] = values.slice(0, capacity).map((val, idx) => ({
    id: `stack-item-${idx}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    value: val,
  }));

  return {
    items,
    topIndex: items.length - 1,
    capacity,
    lastPopped: null,
    activeId: null,
    message: items.length > 0 ? `Initialized stack with ${items.length} items.` : 'Empty stack initialized.',
  };
}

export function generatePushSteps<T = number>(
  initialState: StackState<T>,
  value: T
): Step<StackState<T>>[] {
  const steps: Step<StackState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneStackState(initialState);
  currentState.lastPopped = null;
  currentState.isOverflow = false;
  currentState.isUnderflow = false;

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex },
    codeLine: 1,
    explanation: `Attempting to PUSH value ${value} onto stack.`,
    metrics: { ...metrics },
  });

  // Step 2: Check for stack overflow
  metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
  if (currentState.items.length >= currentState.capacity) {
    currentState.isOverflow = true;
    currentState.message = `Stack Overflow! Capacity (${currentState.capacity}) reached.`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneStackState(currentState),
      pointers: { top: currentState.topIndex },
      codeLine: 2,
      explanation: `Stack Overflow! Cannot push onto full stack (size ${currentState.items.length} >= capacity ${currentState.capacity}).`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Step 3: Create element
  const newItemId = `stack-item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const newItem: StackItem<T> = { id: newItemId, value };
  currentState.activeId = newItemId;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex, nextTop: currentState.topIndex + 1 },
    codeLine: 3,
    explanation: `Prepared new stack item [${value}].`,
    metrics: { ...metrics },
  });

  // Step 4: Push to top
  currentState.items.push(newItem);
  currentState.topIndex = currentState.items.length - 1;
  currentState.message = `Pushed [${value}] onto top of stack.`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex },
    codeLine: 4,
    explanation: `Item [${value}] pushed. Top pointer updated to index ${currentState.topIndex}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generatePopSteps<T = number>(
  initialState: StackState<T>
): Step<StackState<T>>[] {
  const steps: Step<StackState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneStackState(initialState);
  currentState.lastPopped = null;
  currentState.isOverflow = false;
  currentState.isUnderflow = false;

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex },
    codeLine: 1,
    explanation: 'Attempting to POP element from top of stack.',
    metrics: { ...metrics },
  });

  // Step 2: Check underflow
  metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
  if (currentState.items.length === 0 || currentState.topIndex < 0) {
    currentState.isUnderflow = true;
    currentState.message = 'Stack Underflow! Cannot pop from empty stack.';
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: cloneStackState(currentState),
      pointers: { top: -1 },
      codeLine: 2,
      explanation: 'Stack Underflow! Stack is completely empty.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Step 3: Identify top element
  const poppedItem = currentState.items[currentState.topIndex];
  currentState.activeId = poppedItem.id;
  currentState.message = `Selecting top item [${poppedItem.value}] for removal.`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'delete',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex },
    codeLine: 3,
    explanation: `Selected top item [${poppedItem.value}] at index ${currentState.topIndex}.`,
    metrics: { ...metrics },
  });

  // Step 4: Remove and adjust top pointer
  currentState.items.pop();
  currentState.topIndex = currentState.items.length - 1;
  currentState.lastPopped = poppedItem;
  currentState.activeId = null;
  currentState.message = `Successfully popped [${poppedItem.value}].`;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex },
    codeLine: 4,
    explanation: `Popped [${poppedItem.value}]. New top index is ${currentState.topIndex >= 0 ? currentState.topIndex : 'empty (-1)'}.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

export function generatePeekSteps<T = number>(
  initialState: StackState<T>
): Step<StackState<T>>[] {
  const steps: Step<StackState<T>>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneStackState(initialState);
  currentState.lastPopped = null;

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneStackState(currentState),
    pointers: { top: currentState.topIndex },
    codeLine: 1,
    explanation: 'PEEK operation: Inspecting top element without removing.',
    metrics: { ...metrics },
  });

  if (currentState.items.length === 0 || currentState.topIndex < 0) {
    currentState.isUnderflow = true;
    currentState.message = 'Stack is empty. Peek returns null.';
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneStackState(currentState),
      pointers: { top: -1 },
      codeLine: 2,
      explanation: 'Stack is empty. No element to peek at.',
      metrics: { ...metrics },
    });
  } else {
    const topItem = currentState.items[currentState.topIndex];
    currentState.activeId = topItem.id;
    currentState.message = `Peek: Top element is [${topItem.value}].`;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'found',
      state: cloneStackState(currentState),
      pointers: { top: currentState.topIndex },
      codeLine: 3,
      explanation: `Top element is [${topItem.value}] at index ${currentState.topIndex}.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
