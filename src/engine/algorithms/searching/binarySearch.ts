import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Binary Search.
 * Operates on sorted array, tracks low, mid, high pointers and eliminates search regions.
 */
export function generateBinarySearchSteps(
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

  let low = 0;
  let high = n - 1;

  pushStep(
    'start',
    `Starting Binary Search for target ${target} within initial range [${low}..${high}].`,
    undefined,
    [low, high],
    { low, high, target },
    1
  );

  let found = false;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = arr[mid];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Evaluating midpoint at index ${mid} (${midVal}) against target ${target}. Current search range is [${low}..${high}].`,
      [mid],
      [low, high],
      { low, mid, high, target },
      3
    );

    if (midVal === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} successfully found at index ${mid}!`,
        [mid],
        [low, high],
        { low, mid, high, found: mid, target },
        4
      );
      break;
    } else if (midVal < target) {
      operations++;
      const oldLow = low;
      low = mid + 1;

      pushStep(
        'move',
        `Since arr[${mid}] (${midVal}) < ${target}, target must reside in the upper half. Eliminating range [${oldLow}..${mid}], updating low pointer to ${low}.`,
        [mid],
        [low, high],
        { low, mid, high, target },
        6
      );
    } else {
      operations++;
      const oldHigh = high;
      high = mid - 1;

      pushStep(
        'move',
        `Since arr[${mid}] (${midVal}) > ${target}, target must reside in the lower half. Eliminating range [${mid}..${oldHigh}], updating high pointer to ${high}.`,
        [mid],
        [low, high],
        { low, mid, high, target },
        8
      );
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Search space exhausted (low=${low} > high=${high}). Target ${target} does not exist in the array.`,
      [],
      undefined,
      { low, high, target },
      10
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
