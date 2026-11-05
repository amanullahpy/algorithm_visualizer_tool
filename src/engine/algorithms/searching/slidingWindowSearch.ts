import { Step, StepType } from '../../types';

export interface SlidingWindowState {
  array: number[];
  left: number;
  right: number;
  windowSum: number;
  windowLength: number;
  target: number;
  foundWindow: [number, number] | null;
}

/**
 * Pure deterministic step generator for Sliding Window Search (Target Sum Subarray).
 * Searches for a contiguous subsegment whose elements sum to target.
 * Demonstrates expanding right pointer, contracting left pointer, tracking running sum,
 * and dynamic window bracket boundaries.
 */
export function generateSlidingWindowSearchSteps(
  initialArray: number[],
  target: number
): Step<SlidingWindowState>[] {
  const steps: Step<SlidingWindowState>[] = [];
  const arr = [...initialArray];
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
    stateOverride?: Partial<SlidingWindowState>
  ) => {
    const currentState: SlidingWindowState = {
      array: [...arr],
      left: stateOverride?.left ?? 0,
      right: stateOverride?.right ?? 0,
      windowSum: stateOverride?.windowSum ?? 0,
      windowLength: stateOverride?.windowLength ?? 0,
      target,
      foundWindow: stateOverride?.foundWindow ?? null,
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
      `Array is empty. No sliding window can be formed for target sum ${target}.`,
      [],
      undefined,
      { target },
      1,
      { left: 0, right: 0, windowSum: 0, windowLength: 0, foundWindow: null }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  let left = 0;
  let currentSum = 0;
  let found = false;

  pushStep(
    'start',
    `Starting Sliding Window Search for contiguous subarray with target sum ${target}. Initial window is empty.`,
    undefined,
    undefined,
    { left: 0, right: 0, windowSum: 0, target },
    1,
    { left: 0, right: 0, windowSum: 0, windowLength: 0, foundWindow: null }
  );

  for (let right = 0; right < n; right++) {
    currentSum += arr[right];
    operations++;
    const currentWindowIndices = Array.from({ length: right - left + 1 }, (_, k) => left + k);

    pushStep(
      'move',
      `Expanding window to the right by including index ${right} (${arr[right]}). Active window [${left}..${right}] (length ${right - left + 1}). Window sum = ${currentSum}.`,
      currentWindowIndices,
      [left, right],
      { left, right, windowSum: currentSum, target, windowLength: right - left + 1 },
      3,
      { left, right, windowSum: currentSum, windowLength: right - left + 1, foundWindow: null }
    );

    // Contract window from the left while sum exceeds target
    while (currentSum > target && left < right) {
      operations++;
      const valRemoved = arr[left];
      currentSum -= valRemoved;
      const oldLeft = left;
      left++;
      const contractedIndices = Array.from({ length: right - left + 1 }, (_, k) => left + k);

      pushStep(
        'move',
        `Window sum (${currentSum + valRemoved}) > target (${target}). Contracting window from left: removing index ${oldLeft} (${valRemoved}). New window [${left}..${right}], new sum = ${currentSum}.`,
        contractedIndices,
        [left, right],
        { left, right, windowSum: currentSum, target, windowLength: right - left + 1 },
        5,
        { left, right, windowSum: currentSum, windowLength: right - left + 1, foundWindow: null }
      );
    }

    comparisons++;
    pushStep(
      'compare',
      `Comparing active window [${left}..${right}] sum (${currentSum}) against target sum (${target}).`,
      Array.from({ length: right - left + 1 }, (_, k) => left + k),
      [left, right],
      { left, right, windowSum: currentSum, target, windowLength: right - left + 1 },
      7,
      { left, right, windowSum: currentSum, windowLength: right - left + 1, foundWindow: null }
    );

    if (currentSum === target) {
      found = true;
      operations++;
      const matchedIndices = Array.from({ length: right - left + 1 }, (_, k) => left + k);

      pushStep(
        'found',
        `Target sum ${target} successfully FOUND in contiguous window [${left}..${right}]! Window length = ${right - left + 1}, elements: [${matchedIndices.map((i) => arr[i]).join(', ')}].`,
        matchedIndices,
        [left, right],
        { left, right, windowSum: currentSum, found: left, target, windowLength: right - left + 1 },
        8,
        { left, right, windowSum: currentSum, windowLength: right - left + 1, foundWindow: [left, right] }
      );
      break;
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Right pointer reached end of array. No contiguous subsegment in the array sums to target ${target}.`,
      [],
      undefined,
      { left, right: n - 1, target },
      10,
      { left, right: n - 1, windowSum: currentSum, windowLength: 0, foundWindow: null }
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
