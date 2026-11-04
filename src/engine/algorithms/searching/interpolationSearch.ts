import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Interpolation Search.
 * Estimates probe position assuming uniform distribution.
 * Implements division-by-zero guard for identical elements (arr[high] === arr[low]).
 */
export function generateInterpolationSearchSteps(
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
    `Starting Interpolation Search for target ${target} in range [${low}..${high}].`,
    undefined,
    [low, high],
    { low, high, target },
    1
  );

  let found = false;

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    // Division-by-zero guard for identical elements
    if (arr[high] === arr[low]) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Boundary elements are identical: arr[${low}] == arr[${high}] (${arr[low]}).`,
        [low, high],
        [low, high],
        { low, high, target },
        3
      );

      if (arr[low] === target) {
        found = true;
        operations++;
        pushStep(
          'found',
          `Target ${target} matches boundary value at index ${low}!`,
          [low],
          [low, high],
          { found: low, low, high, target },
          4
        );
      }
      break;
    }

    // Interpolation probe calculation
    const deltaVal = arr[high] - arr[low];
    const fraction = (target - arr[low]) / deltaVal;
    const estimatedOffset = Math.floor(fraction * (high - low));
    const probe = Math.max(low, Math.min(high, low + estimatedOffset));

    const probeVal = arr[probe];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Calculated probe index ${probe} using interpolation formula: pos = ${low} + floor(((${target} - ${arr[low]}) * (${high} - ${low})) / (${arr[high]} - ${arr[low]})) = ${probe}. arr[${probe}] = ${probeVal}.`,
      [probe],
      [low, high],
      { low, probe, high, target },
      5
    );

    if (probeVal === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} successfully found at probe index ${probe}!`,
        [probe],
        [low, high],
        { found: probe, low, probe, high, target },
        6
      );
      break;
    } else if (probeVal < target) {
      operations++;
      const oldLow = low;
      low = probe + 1;

      pushStep(
        'move',
        `Probe value ${probeVal} < ${target}. Target is to the right. Advancing low from ${oldLow} to ${low}.`,
        [probe],
        [low, high],
        { low, probe, high, target },
        7
      );
    } else {
      operations++;
      const oldHigh = high;
      high = probe - 1;

      pushStep(
        'move',
        `Probe value ${probeVal} > ${target}. Target is to the left. Decreasing high from ${oldHigh} to ${high}.`,
        [probe],
        [low, high],
        { low, probe, high, target },
        9
      );
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Target ${target} is outside valid interpolation search bounds or not present in the array.`,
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
