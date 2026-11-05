import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type TimSortPhase =
  | 'run_detection'
  | 'binary_insertion'
  | 'stack_collapse'
  | 'merge'
  | 'complete';

export interface TimSortRun {
  start: number;
  length: number;
}

export interface TimSortStateExtension {
  runs: TimSortRun[];
  runStack: TimSortRun[];
  minRun: number;
  activeRun?: TimSortRun;
  mergingRuns?: [TimSortRun, TimSortRun];
  phase: TimSortPhase;
}

/**
 * Pure deterministic step generator for TimSort (adaptive hybrid of merge sort & insertion sort).
 * Features minRun calculation, natural run detection with descent reversal,
 * binary insertion sort extension, run stack management, collapse invariant maintenance,
 * and stable run merging.
 */
export function generateTimSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  // Visualizer-adapted minRun to ensure meaningful run visualization on arrays of 5-35 items
  const minRun = n <= 8 ? 3 : n <= 16 ? 4 : Math.min(8, Math.max(4, Math.floor(n / 3)));

  const detectedRuns: TimSortRun[] = [];
  const runStack: TimSortRun[] = [];

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<TimSortStateExtension>
  ) => {
    const ext: TimSortStateExtension = {
      runs: detectedRuns.map((r) => ({ ...r })),
      runStack: runStack.map((r) => ({ ...r })),
      minRun,
      activeRun: extension?.activeRun,
      mergingRuns: extension?.mergingRuns,
      phase: extension?.phase ?? 'run_detection',
    };
    const snapshot = createSortingSnapshot(arr, ext);
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type,
      state: snapshot,
      activeIndices: activeIndices ? [...activeIndices] : undefined,
      secondaryIndices: secondaryIndices ? [...secondaryIndices] : undefined,
      pointers: pointers ? { ...pointers } : undefined,
      codeLine,
      explanation,
      metrics: {
        comparisons,
        swaps,
        operations,
      },
    });
  };

  if (n === 0) {
    pushStep('complete', 'Empty array is already sorted.', [], undefined, undefined, 10, {
      phase: 'complete',
    });
    steps[0].totalSteps = 1;
    return steps;
  }

  if (n === 1) {
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
      runs: [{ start: 0, length: 1 }],
      runStack: [{ start: 0, length: 1 }],
    });
    pushStep('complete', 'TimSort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
      runs: [{ start: 0, length: 1 }],
      runStack: [{ start: 0, length: 1 }],
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting TimSort on ${n} elements. Calculated minRun threshold = ${minRun}.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { phase: 'run_detection' }
  );

  let i = 0;
  while (i < n) {
    const runStart = i;
    let runLen = 1;

    if (i < n - 1) {
      comparisons++;
      operations++;
      if (arr[i + 1] < arr[i]) {
        // Strictly descending run
        runLen++;
        while (runStart + runLen < n && arr[runStart + runLen] < arr[runStart + runLen - 1]) {
          comparisons++;
          operations++;
          runLen++;
        }
        // Reverse descending run to make it ascending
        pushStep(
          'swap',
          `Detected strictly descending run of length ${runLen} at [${runStart}..${runStart + runLen - 1}]. Reversing to ascending.`,
          Array.from({ length: runLen }, (_, k) => runStart + k),
          undefined,
          { runStart, runLen },
          2,
          {
            activeRun: { start: runStart, length: runLen },
            phase: 'run_detection',
          }
        );

        let left = runStart;
        let right = runStart + runLen - 1;
        while (left < right) {
          const tmp = arr[left];
          arr[left] = arr[right];
          arr[right] = tmp;
          swaps++;
          operations += 2;
          left++;
          right--;
        }
      } else {
        // Ascending or flat run
        runLen++;
        while (runStart + runLen < n && arr[runStart + runLen] >= arr[runStart + runLen - 1]) {
          comparisons++;
          operations++;
          runLen++;
        }
      }
    }

    // Binary insertion sort extension if runLen < minRun
    if (runLen < minRun && runStart + runLen <= n) {
      const targetLen = Math.min(minRun, n - runStart);
      pushStep(
        'pivot',
        `Run at [${runStart}..${runStart + runLen - 1}] has length ${runLen} < minRun (${minRun}). Extending to length ${targetLen} via binary insertion sort.`,
        Array.from({ length: runLen }, (_, k) => runStart + k),
        undefined,
        { runStart, runLen, minRun: targetLen },
        3,
        {
          activeRun: { start: runStart, length: targetLen },
          phase: 'binary_insertion',
        }
      );

      for (let j = runStart + runLen; j < runStart + targetLen; j++) {
        const key = arr[j];
        // Binary search for insertion position within [runStart, j)
        let low = runStart;
        let high = j;
        while (low < high) {
          const mid = Math.floor((low + high) / 2);
          comparisons++;
          operations++;
          if (key < arr[mid]) {
            high = mid;
          } else {
            low = mid + 1;
          }
        }

        // Shift elements right
        for (let k = j; k > low; k--) {
          arr[k] = arr[k - 1];
          swaps++;
          operations++;
        }
        arr[low] = key;
        operations++;

        pushStep(
          'insert',
          `Binary inserted arr[${j}] (${key}) into run position ${low}.`,
          [low],
          Array.from({ length: j - runStart + 1 }, (_, k) => runStart + k),
          { insertedAt: low, key },
          4,
          {
            activeRun: { start: runStart, length: j - runStart + 1 },
            phase: 'binary_insertion',
          }
        );
      }

      runLen = targetLen;
    }

    const currentRun: TimSortRun = { start: runStart, length: runLen };
    detectedRuns.push(currentRun);
    runStack.push(currentRun);
    i += runLen;

    pushStep(
      'partition',
      `Pushed sorted run [${runStart}..${runStart + runLen - 1}] (len ${runLen}) onto run stack. Total stack runs: ${runStack.length}.`,
      Array.from({ length: runLen }, (_, k) => runStart + k),
      undefined,
      { stackSize: runStack.length, runLen },
      5,
      {
        activeRun: currentRun,
        phase: 'stack_collapse',
      }
    );

    // Maintain TimSort stack collapse invariants:
    // Invariant 1: runLen[n-3] > runLen[n-2] + runLen[n-1]
    // Invariant 2: runLen[n-2] > runLen[n-1]
    collapseStack();
  }

  // Force merge remaining runs on stack until only 1 remains
  while (runStack.length > 1) {
    const runB = runStack.pop()!;
    const runA = runStack.pop()!;
    mergeTwoRuns(runA, runB);
  }

  function collapseStack() {
    while (runStack.length >= 2) {
      const len = runStack.length;
      if (
        len >= 3 &&
        runStack[len - 3].length <= runStack[len - 2].length + runStack[len - 1].length
      ) {
        // Collapse invariant broken: merge shorter of len-3 or len-1 with len-2
        if (runStack[len - 3].length < runStack[len - 1].length) {
          const runC = runStack.pop()!;
          const runB = runStack.pop()!;
          const runA = runStack.pop()!;
          mergeTwoRuns(runA, runB);
          runStack.push(runC);
        } else {
          const runB = runStack.pop()!;
          const runA = runStack.pop()!;
          mergeTwoRuns(runA, runB);
        }
      } else if (runStack[len - 2].length <= runStack[len - 1].length) {
        const runB = runStack.pop()!;
        const runA = runStack.pop()!;
        mergeTwoRuns(runA, runB);
      } else {
        break;
      }
    }
  }

  function mergeTwoRuns(runA: TimSortRun, runB: TimSortRun) {
    pushStep(
      'merge',
      `Merging run A [${runA.start}..${runA.start + runA.length - 1}] (len ${runA.length}) with run B [${runB.start}..${runB.start + runB.length - 1}] (len ${runB.length}).`,
      Array.from({ length: runA.length }, (_, k) => runA.start + k),
      Array.from({ length: runB.length }, (_, k) => runB.start + k),
      { runAStart: runA.start, runBStart: runB.start },
      7,
      {
        mergingRuns: [runA, runB],
        phase: 'merge',
      }
    );

    const merged: number[] = [];
    let pA = runA.start;
    const endA = runA.start + runA.length;
    let pB = runB.start;
    const endB = runB.start + runB.length;

    while (pA < endA && pB < endB) {
      comparisons++;
      operations++;
      if (arr[pA] <= arr[pB]) {
        merged.push(arr[pA++]);
      } else {
        merged.push(arr[pB++]);
      }
    }

    while (pA < endA) {
      merged.push(arr[pA++]);
      operations++;
    }
    while (pB < endB) {
      merged.push(arr[pB++]);
      operations++;
    }

    // Write back to arr
    for (let k = 0; k < merged.length; k++) {
      arr[runA.start + k] = merged[k];
      swaps++;
      operations++;
    }

    const newRun: TimSortRun = { start: runA.start, length: runA.length + runB.length };
    runStack.push(newRun);

    pushStep(
      'sorted',
      `Merged runs into single sorted run of length ${newRun.length} at [${newRun.start}..${newRun.start + newRun.length - 1}].`,
      Array.from({ length: newRun.length }, (_, k) => newRun.start + k),
      undefined,
      { mergedLength: newRun.length },
      8,
      {
        activeRun: newRun,
        phase: 'merge',
      }
    );
  }

  pushStep(
    'sorted',
    'All runs collapsed and merged into a single sorted array.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { phase: 'complete' }
  );

  pushStep(
    'complete',
    'TimSort complete! Array is stably sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { phase: 'complete' }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
