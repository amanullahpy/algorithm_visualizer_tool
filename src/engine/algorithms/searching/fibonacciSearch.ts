import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Fibonacci Search.
 * Uses Fibonacci numbers to divide array into intervals without division operations.
 */
export function generateFibonacciSearchSteps(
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

  // Initialize Fibonacci numbers
  let fibMMm2 = 0; // (m-2)'th Fibonacci number
  let fibMMm1 = 1; // (m-1)'th Fibonacci number
  let fibM = fibMMm2 + fibMMm1; // m'th Fibonacci number

  while (fibM < n) {
    fibMMm2 = fibMMm1;
    fibMMm1 = fibM;
    fibM = fibMMm2 + fibMMm1;
    operations++;
  }

  let offset = -1;

  pushStep(
    'start',
    `Starting Fibonacci Search for target ${target}. Smallest Fibonacci number >= ${n} is Fib=${fibM} (fibMMm1=${fibMMm1}, fibMMm2=${fibMMm2}).`,
    undefined,
    [0, n - 1],
    { fibM, fibMMm1, fibMMm2, offset, target },
    1
  );

  let found = false;

  while (fibM > 1) {
    const i = Math.min(offset + fibMMm2, n - 1);
    const val = arr[i];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Inspecting Fibonacci test index ${i} (offset ${offset} + fibMMm2 ${fibMMm2}): arr[${i}] (${val}) vs target ${target}.`,
      [i],
      [Math.max(0, offset + 1), n - 1],
      { i, offset, fibM, fibMMm1, fibMMm2, target },
      3
    );

    if (val < target) {
      operations++;
      fibM = fibMMm1;
      fibMMm1 = fibMMm2;
      fibMMm2 = fibM - fibMMm1;
      offset = i;

      pushStep(
        'move',
        `arr[${i}] (${val}) < ${target}. Moving offset forward to ${offset}, shifting Fibonacci down by 1.`,
        [i],
        [Math.max(0, offset + 1), n - 1],
        { offset, fibM, fibMMm1, fibMMm2, target },
        5
      );
    } else if (val > target) {
      operations++;
      fibM = fibMMm2;
      fibMMm1 = fibMMm1 - fibMMm2;
      fibMMm2 = fibM - fibMMm1;

      pushStep(
        'move',
        `arr[${i}] (${val}) > ${target}. Keeping offset at ${offset}, shifting Fibonacci down by 2.`,
        [i],
        [Math.max(0, offset + 1), n - 1],
        { offset, fibM, fibMMm1, fibMMm2, target },
        7
      );
    } else {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} successfully found at index ${i}!`,
        [i],
        [Math.max(0, offset + 1), n - 1],
        { found: i, i, offset, target },
        8
      );
      break;
    }
  }

  // Comparing the last element with target if needed
  if (!found && fibMMm1 === 1 && offset + 1 < n) {
    const finalIdx = offset + 1;
    const finalVal = arr[finalIdx];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Final check at offset + 1: arr[${finalIdx}] (${finalVal}) against target ${target}.`,
      [finalIdx],
      [finalIdx, finalIdx],
      { finalIdx, target },
      9
    );

    if (finalVal === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} found at final offset index ${finalIdx}!`,
        [finalIdx],
        [finalIdx, finalIdx],
        { found: finalIdx, target },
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
