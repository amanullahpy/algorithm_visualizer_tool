import { Step } from '../../types';

export interface ArrayState {
  array: (number | string)[];
  highlightIndices?: number[];
  shiftedIndices?: number[];
  targetIndex?: number;
  phase?: 'inspecting' | 'shifting' | 'inserting' | 'deleting' | 'found' | 'complete';
  operationName?: string;
}

/**
 * Generates deterministic steps for inserting an element at a given index with right-shifting animations.
 * Features 3-part dynamic step explanations (What, Why, Next).
 */
export function generateArrayInsertSteps(
  initialArray: (number | string)[],
  index: number,
  value: number | string
): Step<ArrayState>[] {
  const steps: Step<ArrayState>[] = [];
  const arr = [...initialArray];
  const targetIdx = Math.max(0, Math.min(index, arr.length));
  const n = arr.length;

  let comparisons = 0;
  let operations = 0;

  // Step 0: Start / Validation
  operations++;
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...arr],
      targetIndex: targetIdx,
      phase: 'inspecting',
      operationName: `Insert ${value} at [${targetIdx}]`,
    },
    activeIndices: [targetIdx],
    pointers: { target: targetIdx, insertVal: value },
    codeLine: 1,
    explanation: `[1/3 What] Validating insert index [${targetIdx}] to insert value ${value}.\n[2/3 Why] Arrays require contiguous physical memory; creating space at index [${targetIdx}] requires moving subsequent elements.\n[3/3 Next] Elements from index [${n - 1}] down to [${targetIdx}] will shift right by 1 position.`,
    metrics: { comparisons, operations, elementCount: arr.length, shifts: 0 },
  });

  // Intermediate array representation showing vacancy
  const workingArr: (number | string)[] = [...arr, ''];
  let shiftCount = 0;

  // Step through each rightward shift from n-1 down to targetIdx
  for (let i = n - 1; i >= targetIdx; i--) {
    operations++;
    shiftCount++;
    const movingVal = arr[i];
    workingArr[i + 1] = movingVal;
    workingArr[i] = ''; // temporary vacancy

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: {
        array: [...workingArr],
        highlightIndices: [i + 1],
        shiftedIndices: [i],
        targetIndex: targetIdx,
        phase: 'shifting',
        operationName: `Shift [${i}] → [${i + 1}]`,
      },
      activeIndices: [i + 1],
      secondaryIndices: [i],
      pointers: { from: i, to: i + 1, target: targetIdx },
      codeLine: 2,
      explanation: `[1/3 What] Shifting element "${movingVal}" from index [${i}] right to index [${i + 1}].\n[2/3 Why] Creating an empty slot at index [${targetIdx}] requires propagating space from the end of the array.\n[3/3 Next] ${
        i > targetIdx
          ? `Next, shifting element at index [${i - 1}] to index [${i}].`
          : `Vacancy at target index [${targetIdx}] is ready; inserting incoming value ${value}.`
      }`,
      metrics: { comparisons, operations, elementCount: n, shifts: shiftCount },
    });
  }

  // Insert value into the created vacancy
  workingArr[targetIdx] = value;
  operations++;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: {
      array: [...workingArr],
      highlightIndices: [targetIdx],
      targetIndex: targetIdx,
      phase: 'inserting',
      operationName: `Write ${value} at [${targetIdx}]`,
    },
    activeIndices: [targetIdx],
    pointers: { inserted: targetIdx },
    codeLine: 3,
    explanation: `[1/3 What] Writing incoming element "${value}" into vacant slot at index [${targetIdx}].\n[2/3 Why] Element shifting is complete; index [${targetIdx}] is now safely available without overwriting.\n[3/3 Next] Array size increases from ${n} to ${n + 1}; finalize operation state.`,
    metrics: { comparisons, operations, elementCount: n + 1, shifts: shiftCount },
  });

  // Final Complete Step
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...workingArr],
      highlightIndices: [targetIdx],
      phase: 'complete',
      operationName: `Insert Complete`,
    },
    activeIndices: [targetIdx],
    codeLine: 4,
    explanation: `[1/3 What] Insertion of "${value}" at index [${targetIdx}] succeeded.\n[2/3 Why] All array elements preserve contiguous order with 0 gaps.\n[3/3 Next] Array is ready for next operation or traversal.`,
    metrics: { comparisons, operations, elementCount: workingArr.length, shifts: shiftCount },
  });

  // Update totalSteps across all generated steps
  const total = steps.length;
  steps.forEach((s) => {
    s.totalSteps = total;
  });

  return steps;
}

/**
 * Generates deterministic steps for deleting an element at an index with left-shifting animations.
 */
export function generateArrayDeleteSteps(
  initialArray: (number | string)[],
  index: number
): Step<ArrayState>[] {
  const steps: Step<ArrayState>[] = [];
  const arr = [...initialArray];

  if (arr.length === 0) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'complete',
      state: { array: [], phase: 'complete', operationName: 'Delete Failed' },
      explanation: '[1/3 What] Cannot delete from an empty array.\n[2/3 Why] Underflow: array contains 0 elements.\n[3/3 Next] Add elements before performing deletion.',
      metrics: { comparisons: 0, operations: 1, elementCount: 0, shifts: 0 },
    });
    return steps;
  }

  const targetIdx = Math.max(0, Math.min(index, arr.length - 1));
  const removedVal = arr[targetIdx];
  const n = arr.length;
  let operations = 0;
  let shiftCount = 0;

  // Step 0: Mark target for removal
  operations++;
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'delete',
    state: {
      array: [...arr],
      highlightIndices: [targetIdx],
      targetIndex: targetIdx,
      phase: 'deleting',
      operationName: `Remove [${targetIdx}] ("${removedVal}")`,
    },
    activeIndices: [targetIdx],
    pointers: { target: targetIdx, deletedVal: removedVal },
    codeLine: 1,
    explanation: `[1/3 What] Removing element "${removedVal}" at index [${targetIdx}].\n[2/3 Why] Deleting this element creates a vacancy at index [${targetIdx}].\n[3/3 Next] All subsequent elements from [${targetIdx + 1}] to [${n - 1}] will shift left to fill the gap.`,
    metrics: { comparisons: 0, operations, elementCount: n, shifts: 0 },
  });

  // Shift subsequent elements left
  const workingArr = [...arr];
  for (let i = targetIdx; i < n - 1; i++) {
    operations++;
    shiftCount++;
    const nextVal = workingArr[i + 1];
    workingArr[i] = nextVal;
    workingArr[i + 1] = ''; // temporary gap at shifted slot

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: {
        array: [...workingArr],
        highlightIndices: [i],
        shiftedIndices: [i + 1],
        targetIndex: targetIdx,
        phase: 'shifting',
        operationName: `Shift [${i + 1}] ← [${i}]`,
      },
      activeIndices: [i],
      secondaryIndices: [i + 1],
      pointers: { to: i, from: i + 1 },
      codeLine: 2,
      explanation: `[1/3 What] Shifting element "${nextVal}" left from index [${i + 1}] to index [${i}].\n[2/3 Why] Array contiguous density invariant requires eliminating vacant slots.\n[3/3 Next] ${
        i + 1 < n - 1
          ? `Next, shifting element at index [${i + 2}] to index [${i + 1}].`
          : `Left shift complete; shrinking array capacity to length ${n - 1}.`
      }`,
      metrics: { comparisons: 0, operations, elementCount: n, shifts: shiftCount },
    });
  }

  // Remove the trailing empty slot
  const finalArr = workingArr.slice(0, n - 1);
  operations++;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: finalArr,
      highlightIndices: [],
      phase: 'complete',
      operationName: 'Delete Complete',
    },
    codeLine: 3,
    explanation: `[1/3 What] Deletion complete. Element "${removedVal}" was removed and gap was filled.\n[2/3 Why] Array size successfully reduced from ${n} to ${n - 1} with zero fragmentation.\n[3/3 Next] Array is ready for subsequent operations.`,
    metrics: { comparisons: 0, operations, elementCount: finalArr.length, shifts: shiftCount },
  });

  const total = steps.length;
  steps.forEach((s) => {
    s.totalSteps = total;
  });

  return steps;
}

/**
 * Generates steps for updating an element at a given index.
 */
export function generateArrayUpdateSteps(
  initialArray: (number | string)[],
  index: number,
  newValue: number | string
): Step<ArrayState>[] {
  const steps: Step<ArrayState>[] = [];
  const arr = [...initialArray];

  if (arr.length === 0 || index < 0 || index >= arr.length) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'complete',
      state: { array: arr, phase: 'complete', operationName: 'Update Out-of-Bounds' },
      explanation: `[1/3 What] Index [${index}] is outside array bounds (0 to ${arr.length - 1}).\n[2/3 Why] Bounds checking prevents memory segmentation fault.\n[3/3 Next] Choose a valid index within bounds.`,
      metrics: { comparisons: 1, operations: 1, elementCount: arr.length },
    });
    return steps;
  }

  const prevVal = arr[index];

  // Step 0: Inspect
  steps.push({
    stepIndex: 0,
    totalSteps: 3,
    type: 'compare',
    state: {
      array: [...arr],
      highlightIndices: [index],
      targetIndex: index,
      phase: 'inspecting',
      operationName: `Inspect [${index}]`,
    },
    activeIndices: [index],
    pointers: { target: index },
    codeLine: 1,
    explanation: `[1/3 What] Accessing element at index [${index}] currently containing "${prevVal}".\n[2/3 Why] O(1) random access allows instant memory cell addressing.\n[3/3 Next] Overwrite current value with new value "${newValue}".`,
    metrics: { comparisons: 1, operations: 1, elementCount: arr.length },
  });

  // Step 1: Overwrite
  arr[index] = newValue;
  steps.push({
    stepIndex: 1,
    totalSteps: 3,
    type: 'insert',
    state: {
      array: [...arr],
      highlightIndices: [index],
      targetIndex: index,
      phase: 'inserting',
      operationName: `Update [${index}] = "${newValue}"`,
    },
    activeIndices: [index],
    pointers: { updated: index },
    codeLine: 2,
    explanation: `[1/3 What] Overwriting index [${index}] with new value "${newValue}".\n[2/3 Why] Array mutation operates in O(1) constant time without shifting elements.\n[3/3 Next] Finalize updated array state.`,
    metrics: { comparisons: 1, operations: 2, elementCount: arr.length },
  });

  // Step 2: Complete
  steps.push({
    stepIndex: 2,
    totalSteps: 3,
    type: 'complete',
    state: {
      array: [...arr],
      highlightIndices: [index],
      phase: 'complete',
      operationName: 'Update Complete',
    },
    activeIndices: [index],
    codeLine: 3,
    explanation: `[1/3 What] Index [${index}] successfully updated from "${prevVal}" to "${newValue}".\n[2/3 Why] Array contiguity and element count remain unchanged at ${arr.length}.\n[3/3 Next] Ready for next operation.`,
    metrics: { comparisons: 1, operations: 2, elementCount: arr.length },
  });

  return steps;
}

/**
 * Generates steps for sequential linear search on array.
 */
export function generateArraySearchSteps(
  initialArray: (number | string)[],
  target: number | string
): Step<ArrayState>[] {
  const steps: Step<ArrayState>[] = [];
  const arr = [...initialArray];
  let comparisons = 0;
  let operations = 0;

  if (arr.length === 0) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'not_found',
      state: { array: [], phase: 'complete', operationName: 'Empty Array Search' },
      explanation: `[1/3 What] Cannot search target "${target}" in an empty array.\n[2/3 Why] Array contains 0 elements.\n[3/3 Next] Insert elements to perform search.`,
      metrics: { comparisons: 0, operations: 1, elementCount: 0 },
    });
    return steps;
  }

  // Iterate through elements
  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    operations++;
    const currentVal = arr[i];
    const isMatch = String(currentVal) === String(target);

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: isMatch ? 'found' : 'compare',
      state: {
        array: [...arr],
        highlightIndices: [i],
        targetIndex: i,
        phase: isMatch ? 'found' : 'inspecting',
        operationName: `Compare [${i}]: "${currentVal}" vs "${target}"`,
      },
      activeIndices: [i],
      pointers: { curr: i, target: target },
      codeLine: isMatch ? 3 : 2,
      explanation: isMatch
        ? `[1/3 What] MATCH FOUND: Element at index [${i}] equals target "${target}".\n[2/3 Why] Linear search satisfied equality condition.\n[3/3 Next] Return matched index [${i}]; search completes successfully.`
        : `[1/3 What] Comparing element at index [${i}] ("${currentVal}") with target "${target}".\n[2/3 Why] Element does not match target.\n[3/3 Next] Advancing search pointer to index [${i + 1}].`,
      metrics: { comparisons, operations, elementCount: arr.length },
    });

    if (isMatch) {
      // Complete step
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'complete',
        state: {
          array: [...arr],
          highlightIndices: [i],
          phase: 'complete',
          operationName: `Found at Index [${i}]`,
        },
        activeIndices: [i],
        codeLine: 4,
        explanation: `[1/3 What] Search complete: target "${target}" found at index [${i}] after ${comparisons} comparisons.\n[2/3 Why] Best/Average search time achieved.\n[3/3 Next] Visualizer returns to idle state.`,
        metrics: { comparisons, operations, elementCount: arr.length },
      });
      break;
    }
  }

  // If not found after loop
  if (!steps.some((s) => s.type === 'found')) {
    operations++;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: {
        array: [...arr],
        highlightIndices: [],
        phase: 'complete',
        operationName: 'Target Not Found',
      },
      codeLine: 5,
      explanation: `[1/3 What] Target "${target}" was not found in the array.\n[2/3 Why] All ${arr.length} elements inspected without match.\n[3/3 Next] Linear search terminates with index -1 (not found).`,
      metrics: { comparisons, operations, elementCount: arr.length },
    });
  }

  const total = steps.length;
  steps.forEach((s) => {
    s.totalSteps = total;
  });

  return steps;
}

/**
 * Generates steps for sequential array traversal.
 */
export function generateArrayTraverseSteps(
  initialArray: (number | string)[]
): Step<ArrayState>[] {
  const steps: Step<ArrayState>[] = [];
  const arr = [...initialArray];

  if (arr.length === 0) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'complete',
      state: { array: [], phase: 'complete', operationName: 'Empty Traversal' },
      explanation: '[1/3 What] Array is empty; 0 elements to traverse.\n[2/3 Why] Loop condition 0 < 0 immediately terminates.\n[3/3 Next] Insert elements to traverse.',
      metrics: { comparisons: 0, operations: 1, elementCount: 0 },
    });
    return steps;
  }

  for (let i = 0; i < arr.length; i++) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: {
        array: [...arr],
        highlightIndices: [i],
        targetIndex: i,
        phase: 'inspecting',
        operationName: `Traverse [${i}] = "${arr[i]}"`,
      },
      activeIndices: [i],
      pointers: { i },
      codeLine: 2,
      explanation: `[1/3 What] Visiting element at index [${i}]: "${arr[i]}".\n[2/3 Why] Sequential traversal accesses each contiguous element.\n[3/3 Next] ${
        i + 1 < arr.length ? `Moving to index [${i + 1}].` : 'Reached end of array; completing traversal.'
      }`,
      metrics: { comparisons: 0, operations: i + 1, elementCount: arr.length },
    });
  }

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...arr],
      highlightIndices: [],
      phase: 'complete',
      operationName: 'Traversal Complete',
    },
    codeLine: 3,
    explanation: `[1/3 What] Traversal complete: visited all ${arr.length} elements.\n[2/3 Why] Traversed full contiguous range from [0] to [${arr.length - 1}].\n[3/3 Next] Ready for next operation.`,
    metrics: { comparisons: 0, operations: arr.length, elementCount: arr.length },
  });

  const total = steps.length;
  steps.forEach((s) => {
    s.totalSteps = total;
  });

  return steps;
}
