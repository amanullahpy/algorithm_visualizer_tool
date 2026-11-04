import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Exponential Search.
 * Finds range by repeatedly doubling indices (1, 2, 4, 8...), then performs binary search.
 */
export function generateExponentialSearchSteps(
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

  pushStep(
    'start',
    `Starting Exponential Search for target ${target} across ${n} elements.`,
    undefined,
    [0, n - 1],
    { target },
    1
  );

  // Check element at index 0
  comparisons++;
  operations++;

  pushStep(
    'compare',
    `Checking element at base index 0 (${arr[0]}) against target ${target}.`,
    [0],
    [0, n - 1],
    { index: 0, target },
    2
  );

  if (arr[0] === target) {
    operations++;
    pushStep(
      'found',
      `Target ${target} found at index 0!`,
      [0],
      [0, n - 1],
      { found: 0, target },
      3
    );
    const total = steps.length;
    steps.forEach((s) => (s.totalSteps = total));
    return steps;
  }

  // Phase 1: Range finding by doubling
  let i = 1;
  let found = false;

  while (i < n && arr[i] <= target) {
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Exponential check: arr[${i}] (${arr[i]}) <= ${target}. Target is further, doubling search bound.`,
      [i],
      [Math.floor(i / 2), Math.min(i, n - 1)],
      { bound: i, target },
      4
    );

    if (arr[i] === target) {
      found = true;
      operations++;
      pushStep(
        'found',
        `Target ${target} successfully found at index ${i}!`,
        [i],
        [Math.floor(i / 2), Math.min(i, n - 1)],
        { found: i, target },
        5
      );
      const total = steps.length;
      steps.forEach((s) => (s.totalSteps = total));
      return steps;
    }

    i *= 2;
  }

  // Phase 2: Binary Search in identified range [i / 2 .. min(i, n - 1)]
  let low = Math.floor(i / 2);
  let high = Math.min(i, n - 1);

  pushStep(
    'pivot',
    `Bounded search range identified: [${low}..${high}]. Switching to Binary Search.`,
    undefined,
    [low, high],
    { low, high, target },
    6
  );

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = arr[mid];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Binary search range [${low}..${high}]: inspecting midpoint index ${mid} (${midVal}) against target ${target}.`,
      [mid],
      [low, high],
      { low, mid, high, target },
      7
    );

    if (midVal === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} found at index ${mid}!`,
        [mid],
        [low, high],
        { found: mid, low, mid, high, target },
        8
      );
      break;
    } else if (midVal < target) {
      operations++;
      low = mid + 1;

      pushStep(
        'move',
        `arr[${mid}] (${midVal}) < ${target}. Advancing low pointer to ${low}.`,
        [mid],
        [low, high],
        { low, mid, high, target },
        9
      );
    } else {
      operations++;
      high = mid - 1;

      pushStep(
        'move',
        `arr[${mid}] (${midVal}) > ${target}. Decreasing high pointer to ${high}.`,
        [mid],
        [low, high],
        { low, mid, high, target },
        10
      );
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Target ${target} was not found in the array.`,
      [],
      undefined,
      { target },
      11
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
