import { Step, StepType } from '../../types';

/**
 * Pure deterministic step generator for Jump Search.
 * Jumps in blocks of sqrt(n) then performs linear search within candidate block.
 * Fixes out-of-bounds boundary errors from legacy visualizers.
 */
export function generateJumpSearchSteps(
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

  const blockSize = Math.max(1, Math.floor(Math.sqrt(n)));
  let step = blockSize;
  let prev = 0;

  pushStep(
    'start',
    `Starting Jump Search for target ${target}. Computed optimal block jump size = floor(sqrt(${n})) = ${blockSize}.`,
    undefined,
    [0, n - 1],
    { blockSize, step, prev, target },
    1
  );

  let found = false;

  // Phase 1: Block jumping
  while (prev < n) {
    const boundaryIdx = Math.min(step, n) - 1;
    const boundaryVal = arr[boundaryIdx];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Checking block boundary at index ${boundaryIdx} (${boundaryVal}). Comparing with target ${target}.`,
      [boundaryIdx],
      [prev, boundaryIdx],
      { prev, step: boundaryIdx, target },
      3
    );

    if (boundaryVal >= target) {
      pushStep(
        'pivot',
        `Boundary arr[${boundaryIdx}] (${boundaryVal}) >= ${target}. Target must be in block [${prev}..${boundaryIdx}]. Initiating linear scan.`,
        [boundaryIdx],
        [prev, boundaryIdx],
        { blockStart: prev, blockEnd: boundaryIdx, target },
        4
      );
      break;
    }

    operations++;
    prev = step;
    step += blockSize;

    if (prev < n) {
      pushStep(
        'move',
        `Boundary value ${boundaryVal} < ${target}. Jumping ahead to next block starting at index ${prev}.`,
        [boundaryIdx],
        [prev, Math.min(step, n) - 1],
        { prev, step: Math.min(step, n) - 1, target },
        5
      );
    }
  }

  // Phase 2: Linear scan within block
  const blockEnd = Math.min(step, n);
  for (let curr = prev; curr < blockEnd; curr++) {
    const currVal = arr[curr];
    comparisons++;
    operations++;

    pushStep(
      'compare',
      `Linear scan inside block: checking arr[${curr}] (${currVal}) against target ${target}.`,
      [curr],
      [prev, blockEnd - 1],
      { curr, target, blockStart: prev, blockEnd: blockEnd - 1 },
      7
    );

    if (currVal === target) {
      found = true;
      operations++;

      pushStep(
        'found',
        `Target ${target} successfully found at index ${curr}!`,
        [curr],
        [prev, blockEnd - 1],
        { found: curr, target },
        8
      );
      break;
    }

    if (currVal > target) {
      // Since array is sorted, if currVal > target, target cannot exist
      break;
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
      10
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
