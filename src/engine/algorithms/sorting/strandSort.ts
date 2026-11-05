import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type StrandSortPhase = 'pull_strand' | 'merge_strand' | 'complete';

export interface StrandSortStateExtension {
  remainingList: number[];
  activeStrand: number[];
  accumulatedOutput: number[];
  phase: StrandSortPhase;
}

/**
 * Pure deterministic step generator for Strand Sort.
 * Repeatedly extracts ordered sub-sequences ("strands") from an unsorted remainder pool
 * and merges each strand into a growing sorted output list.
 */
export function generateStrandSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  let remaining = [...initialArray];
  let activeStrand: number[] = [];
  let accumulatedOutput: number[] = [];

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<StrandSortStateExtension>
  ) => {
    const ext: StrandSortStateExtension = {
      remainingList: [...remaining],
      activeStrand: [...activeStrand],
      accumulatedOutput: [...accumulatedOutput],
      phase: extension?.phase ?? 'pull_strand',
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
    accumulatedOutput = [arr[0]];
    remaining = [];
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
    });
    pushStep('complete', 'Strand Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Strand Sort on ${n} elements. Initializing unsorted pool and empty output list.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { phase: 'pull_strand' }
  );

  let pass = 1;

  while (remaining.length > 0) {
    // Pull first element into active strand
    const firstVal = remaining.shift()!;
    activeStrand = [firstVal];
    operations++;

    pushStep(
      'partition',
      `Strand Pass ${pass}: Pulled initial element ${firstVal} from unsorted pool into new active strand.`,
      undefined,
      undefined,
      { pass, strandHead: firstVal, poolRemaining: remaining.length },
      2,
      { phase: 'pull_strand' }
    );

    // Scan remaining elements for non-decreasing chain
    const nextRemaining: number[] = [];
    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i];
      const lastInStrand = activeStrand[activeStrand.length - 1];
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `Checking if pool candidate ${candidate} >= last strand element ${lastInStrand}.`,
        undefined,
        undefined,
        { candidate, lastInStrand },
        3,
        { phase: 'pull_strand' }
      );

      if (candidate >= lastInStrand) {
        activeStrand.push(candidate);
        pushStep(
          'insert',
          `Candidate ${candidate} is >= ${lastInStrand}. Appending to active strand: [${activeStrand.join(', ')}].`,
          undefined,
          undefined,
          { appended: candidate, strandLength: activeStrand.length },
          4,
          { phase: 'pull_strand' }
        );
      } else {
        nextRemaining.push(candidate);
      }
    }
    remaining = nextRemaining;

    // Merge activeStrand into accumulatedOutput
    pushStep(
      'merge',
      `Merging extracted strand [${activeStrand.join(', ')}] with accumulated output [${accumulatedOutput.join(', ')}].`,
      undefined,
      undefined,
      { strandSize: activeStrand.length, outputSize: accumulatedOutput.length },
      5,
      { phase: 'merge_strand' }
    );

    const merged: number[] = [];
    let pOut = 0;
    let pStrand = 0;

    while (pOut < accumulatedOutput.length && pStrand < activeStrand.length) {
      comparisons++;
      operations++;
      if (accumulatedOutput[pOut] <= activeStrand[pStrand]) {
        merged.push(accumulatedOutput[pOut++]);
      } else {
        merged.push(activeStrand[pStrand++]);
      }
    }

    while (pOut < accumulatedOutput.length) {
      merged.push(accumulatedOutput[pOut++]);
      operations++;
    }
    while (pStrand < activeStrand.length) {
      merged.push(activeStrand[pStrand++]);
      operations++;
    }

    accumulatedOutput = merged;
    activeStrand = [];

    // Reflect current sorted prefix in arr
    for (let k = 0; k < accumulatedOutput.length; k++) {
      arr[k] = accumulatedOutput[k];
      swaps++;
      operations++;
    }

    pushStep(
      'sorted',
      `Merged successfully! Accumulated output has ${accumulatedOutput.length} elements: [${accumulatedOutput.join(', ')}]. Remaining pool: ${remaining.length}.`,
      Array.from({ length: accumulatedOutput.length }, (_, k) => k),
      undefined,
      { sortedLength: accumulatedOutput.length, remainingCount: remaining.length },
      6,
      { phase: 'merge_strand' }
    );

    pass++;
  }

  pushStep(
    'sorted',
    'Unsorted pool exhausted. All strands have been merged into the output list.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { phase: 'complete' }
  );

  pushStep(
    'complete',
    'Strand Sort complete! Array is sorted in ascending order.',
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
