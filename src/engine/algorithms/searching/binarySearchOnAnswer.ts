import { Step, StepType } from '../../types';

export interface BinarySearchOnAnswerState {
  array: number[];
  workloads: number[];
  low: number;
  high: number;
  mid: number;
  k: number;
  isFeasible: boolean | null;
  partitionsNeeded: number;
  bestAnswer: number | null;
  partitionGroups: number[][];
}

/**
 * Pure deterministic step generator for Binary Search on Answer.
 * Classical monotonic predicate search over an answer range [low, high]
 * for the optimal capacity / allocation problem (allocating jobs to at most K partitions).
 * Demonstrates domain identification, mid candidate evaluation, predicate verification (feasible vs infeasible),
 * and optimal boundary reduction.
 */
export function generateBinarySearchOnAnswerSteps(
  workloadsInput: number[],
  kTargetInput: number = 3
): Step<BinarySearchOnAnswerState>[] {
  const steps: Step<BinarySearchOnAnswerState>[] = [];
  const workloads = workloadsInput.length > 0 ? [...workloadsInput] : [];
  const n = workloads.length;

  // Ensure positive partition limit
  const k = Math.max(1, Math.min(n || 1, Math.floor(Math.abs(Number(kTargetInput) || 3))));

  let comparisons = 0;
  let operations = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    stateData?: Partial<BinarySearchOnAnswerState>
  ) => {
    const currentState: BinarySearchOnAnswerState = {
      array: [...workloads],
      workloads: [...workloads],
      low: stateData?.low ?? 0,
      high: stateData?.high ?? 0,
      mid: stateData?.mid ?? 0,
      k,
      isFeasible: stateData?.isFeasible ?? null,
      partitionsNeeded: stateData?.partitionsNeeded ?? 0,
      bestAnswer: stateData?.bestAnswer ?? null,
      partitionGroups: stateData?.partitionGroups ? stateData.partitionGroups.map((g) => [...g]) : [],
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

  // Edge case: Empty workload array
  if (n === 0) {
    operations++;
    pushStep(
      'not_found',
      `Workload array is empty. No answer range can be constructed.`,
      [],
      undefined,
      { target: k },
      1,
      { low: 0, high: 0, mid: 0, isFeasible: false, partitionsNeeded: 0, bestAnswer: null }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  // Answer domain boundaries:
  // low = max(workloads) (a container must be at least large enough to hold the single largest item)
  // high = sum(workloads) (one container holds all items)
  const maxJob = Math.max(...workloads);
  const totalSum = workloads.reduce((acc, v) => acc + v, 0);

  let low = maxJob;
  let high = totalSum;
  let bestAnswer: number | null = null;

  pushStep(
    'start',
    `Initializing Binary Search on Answer for ${n} workload jobs with max partition limit K = ${k}. Answer domain: [low=${low} (max job) .. high=${high} (sum of all jobs)].`,
    undefined,
    undefined,
    { low, high, optimal: -1, target: k },
    1,
    { low, high, mid: 0, isFeasible: null, partitionsNeeded: 0, bestAnswer: null }
  );

  // Helper to evaluate monotonic feasibility predicate
  const checkFeasibility = (capacity: number) => {
    let currentBucketSum = 0;
    let partitionsUsed = 1;
    const groups: number[][] = [[]];

    for (let i = 0; i < n; i++) {
      const val = workloads[i];
      if (currentBucketSum + val > capacity) {
        partitionsUsed++;
        currentBucketSum = val;
        groups.push([val]);
      } else {
        currentBucketSum += val;
        groups[groups.length - 1].push(val);
      }
    }

    return {
      feasible: partitionsUsed <= k,
      partitionsUsed,
      groups,
    };
  };

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;
    operations++;

    const { feasible, partitionsUsed, groups } = checkFeasibility(mid);

    pushStep(
      'compare',
      `Testing candidate capacity mid = ${mid} in range [${low}..${high}]. Checking if workload can be partitioned into at most ${k} buckets with max sum <= ${mid}.`,
      Array.from({ length: n }, (_, i) => i),
      undefined,
      { low, mid, high, optimal: bestAnswer ?? -1, target: k },
      3,
      {
        low,
        high,
        mid,
        isFeasible: feasible,
        partitionsNeeded: partitionsUsed,
        bestAnswer,
        partitionGroups: groups,
      }
    );

    if (feasible) {
      bestAnswer = mid;
      operations++;
      const oldHigh = high;
      high = mid - 1;

      pushStep(
        'move',
        `Predicate PASSED: Capacity ${mid} is FEASIBLE! Required ${partitionsUsed} partitions (<= limit ${k}). Recording best answer = ${bestAnswer}. Eliminating upper half [${mid}..${oldHigh}], updating high to ${high}.`,
        undefined,
        undefined,
        { low, mid, high, optimal: bestAnswer, target: k },
        5,
        {
          low,
          high,
          mid,
          isFeasible: true,
          partitionsNeeded: partitionsUsed,
          bestAnswer,
          partitionGroups: groups,
        }
      );
    } else {
      operations++;
      const oldLow = low;
      low = mid + 1;

      pushStep(
        'move',
        `Predicate FAILED: Capacity ${mid} is INFEASIBLE! Requires ${partitionsUsed} partitions (exceeds limit ${k}). Capacity is too small. Eliminating lower half [${oldLow}..${mid}], updating low to ${low}.`,
        undefined,
        undefined,
        { low, mid, high, optimal: bestAnswer ?? -1, target: k },
        8,
        {
          low,
          high,
          mid,
          isFeasible: false,
          partitionsNeeded: partitionsUsed,
          bestAnswer,
          partitionGroups: groups,
        }
      );
    }
  }

  // Final conclusion step
  operations++;
  const finalVerification = checkFeasibility(bestAnswer ?? maxJob);

  pushStep(
    'found',
    `Optimal boundary identified! Minimum feasible capacity is ${bestAnswer} (dividing ${n} jobs into ${finalVerification.partitionsUsed} partitions with limit K = ${k}).`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    { low, high, optimal: bestAnswer ?? maxJob, found: bestAnswer ?? maxJob, target: k },
    10,
    {
      low,
      high,
      mid: bestAnswer ?? maxJob,
      isFeasible: true,
      partitionsNeeded: finalVerification.partitionsUsed,
      bestAnswer,
      partitionGroups: finalVerification.groups,
    }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
