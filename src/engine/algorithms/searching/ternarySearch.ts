import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Ternary Search.
 * Divides search space into three parts using mid1 and mid2, tri-partition narrowing.
 */
export function generateTernarySearchSteps(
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
    `Starting Ternary Search for target ${target} across range [${low}..${high}].`,
    undefined,
    [low, high],
    { low, high, target },
    1
  );

  let found = false;

  while (low <= high) {
    const mid1 = low + Math.floor((high - low) / 3);
    const mid2 = high - Math.floor((high - low) / 3);
    const val1 = arr[mid1];
    const val2 = arr[mid2];

    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Checking first tri-section point mid1 at index ${mid1} (${val1}) against target ${target}.`,
      [mid1],
      [low, high],
      { low, mid1, mid2, high, target },
      3
    );

    if (val1 === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} found at mid1 index ${mid1}!`,
        [mid1],
        [low, high],
        { found: mid1, low, mid1, mid2, high, target },
        4
      );
      break;
    }

    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Checking second tri-section point mid2 at index ${mid2} (${val2}) against target ${target}.`,
      [mid2],
      [low, high],
      { low, mid1, mid2, high, target },
      5
    );

    if (val2 === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} found at mid2 index ${mid2}!`,
        [mid2],
        [low, high],
        { found: mid2, low, mid1, mid2, high, target },
        6
      );
      break;
    }

    operations++;
    if (target < val1) {
      const oldHigh = high;
      high = mid1 - 1;

      pushStep(
        'move',
        `Target ${target} < arr[${mid1}] (${val1}). Narrowing search space to left third: [${low}..${high}].`,
        [mid1],
        [low, high],
        { low, high, target },
        7
      );
    } else if (target > val2) {
      const oldLow = low;
      low = mid2 + 1;

      pushStep(
        'move',
        `Target ${target} > arr[${mid2}] (${val2}). Narrowing search space to right third: [${low}..${high}].`,
        [mid2],
        [low, high],
        { low, high, target },
        9
      );
    } else {
      low = mid1 + 1;
      high = mid2 - 1;

      pushStep(
        'move',
        `Target ${target} lies between arr[${mid1}] (${val1}) and arr[${mid2}] (${val2}). Narrowing search space to middle third: [${low}..${high}].`,
        [mid1, mid2],
        [low, high],
        { low, high, target },
        10
      );
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Search range exhausted (low=${low} > high=${high}). Target ${target} does not exist in the array.`,
      [],
      undefined,
      { low, high, target },
      11
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
