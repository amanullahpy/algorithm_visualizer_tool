import { Step, StepType } from '../../types';

export interface TwoPointersState {
  array: number[];
  left: number;
  right: number;
  currentSum: number;
  target: number;
  foundPair: [number, number] | null;
}

/**
 * Pure deterministic step generator for Two Pointers Search (Two-Sum in Sorted Array).
 * Searches for a pair of numbers in a sorted array whose sum equals the target.
 * Demonstrates converging left (0) and right (n-1) pointers, current sum calculation,
 * comparison against target, and directional pointer adjustments.
 */
export function generateTwoPointersSearchSteps(
  initialArray: number[],
  target: number
): Step<TwoPointersState>[] {
  const steps: Step<TwoPointersState>[] = [];
  // Ensure array is sorted for two-pointer convergence
  const arr = [...initialArray].sort((a, b) => a - b);
  const n = arr.length;

  let comparisons = 0;
  let operations = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    stateOverride?: Partial<TwoPointersState>
  ) => {
    const currentState: TwoPointersState = {
      array: [...arr],
      left: stateOverride?.left ?? 0,
      right: stateOverride?.right ?? Math.max(0, n - 1),
      currentSum: stateOverride?.currentSum ?? 0,
      target,
      foundPair: stateOverride?.foundPair ?? null,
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
      `Array is empty. No pairs exist to search for target sum ${target}.`,
      [],
      undefined,
      { target },
      1,
      { left: 0, right: 0, currentSum: 0, foundPair: null }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  // Edge case: Single element (cannot form pair)
  if (n === 1) {
    operations++;
    pushStep(
      'not_found',
      `Array has only 1 element (${arr[0]}). At least two elements are required to form a pair sum.`,
      [0],
      undefined,
      { left: 0, right: 0, target },
      1,
      { left: 0, right: 0, currentSum: arr[0], foundPair: null }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  let left = 0;
  let right = n - 1;
  const initialSum = arr[left] + arr[right];

  pushStep(
    'start',
    `Starting Two Pointers Search on sorted array for target sum ${target}. Left pointer at index ${left} (${arr[left]}), Right pointer at index ${right} (${arr[right]}).`,
    [left, right],
    [left, right],
    { left, right, sum: initialSum, target },
    1,
    { left, right, currentSum: initialSum, foundPair: null }
  );

  let found = false;

  while (left < right) {
    const sum = arr[left] + arr[right];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Evaluating pair at indices [${left}, ${right}]: arr[${left}] (${arr[left]}) + arr[${right}] (${arr[right]}) = ${sum}. Target is ${target}.`,
      [left, right],
      [left, right],
      { left, right, sum, target },
      3,
      { left, right, currentSum: sum, foundPair: null }
    );

    if (sum === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target sum ${target} successfully FOUND! arr[${left}] (${arr[left]}) + arr[${right}] (${arr[right]}) = ${target}.`,
        [left, right],
        [left, right],
        { left, right, sum, foundLeft: left, foundRight: right, target },
        4,
        { left, right, currentSum: sum, foundPair: [left, right] }
      );
      break;
    } else if (sum < target) {
      operations++;
      const oldLeft = left;
      left++;

      pushStep(
        'move',
        `Current sum ${sum} < ${target}. To increase the sum in a sorted array, advance left pointer from index ${oldLeft} to ${left} (${arr[left]}).`,
        [left, right],
        [left, right],
        { left, right, sum, target },
        6,
        { left, right, currentSum: arr[left] + arr[right], foundPair: null }
      );
    } else {
      operations++;
      const oldRight = right;
      right--;

      pushStep(
        'move',
        `Current sum ${sum} > ${target}. To decrease the sum in a sorted array, decrement right pointer from index ${oldRight} to ${right} (${arr[right]}).`,
        [left, right],
        [left, right],
        { left, right, sum, target },
        8,
        { left, right, currentSum: arr[left] + arr[right], foundPair: null }
      );
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Pointers met or crossed (left=${left} >= right=${right}). No two elements in the array sum to target ${target}.`,
      [],
      undefined,
      { left, right, target },
      10,
      { left, right, currentSum: 0, foundPair: null }
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
