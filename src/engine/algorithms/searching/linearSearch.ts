import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Linear Search.
 * Sequentially inspects elements from left to right until target is found or array ends.
 */
export function generateLinearSearchSteps(
  initialArray: number[],
  target: number
): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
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
    codeLine?: number
  ) => {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type,
      state: [...arr],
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

  // Edge case: empty array
  if (n === 0) {
    pushStep(
      'not_found',
      `Array is empty. Target ${target} cannot be found.`,
      [],
      undefined,
      { target },
      1
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  // Initial step
  pushStep(
    'start',
    `Starting Linear Search for target ${target} across ${n} elements.`,
    undefined,
    undefined,
    { target },
    1
  );

  let foundIndex = -1;

  for (let i = 0; i < n; i++) {
    comparisons++;
    operations++;
    const currentVal = arr[i];

    pushStep(
      'compare',
      `Inspecting element at index ${i}: comparing ${currentVal} with target ${target}.`,
      [i],
      undefined,
      { i, current: currentVal, target },
      3
    );

    if (currentVal === target) {
      foundIndex = i;
      operations++;

      pushStep(
        'found',
        `Target ${target} successfully found at index ${i}!`,
        [i],
        undefined,
        { i, target, found: i },
        4
      );
      break;
    }
  }

  if (foundIndex === -1) {
    operations++;
    pushStep(
      'not_found',
      `Target ${target} was not found in the array after inspecting all ${n} elements.`,
      [],
      undefined,
      { target },
      6
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
