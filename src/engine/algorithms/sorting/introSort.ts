import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type IntroSortAlgorithm = 'quick' | 'heap' | 'insertion';
export type IntroSortPhase =
  | 'quick_partition'
  | 'heap_fallback'
  | 'insertion_fallback'
  | 'complete';

export interface IntroSortStateExtension {
  currentAlgorithm: IntroSortAlgorithm;
  recursionDepth: number;
  maxDepthLimit: number;
  partitionRange: [number, number];
  phase: IntroSortPhase;
}

/**
 * Pure deterministic step generator for Introsort (Intro Sort).
 * Hybrid algorithm starting with Quick Sort, falling back to Heap Sort
 * when recursion depth exceeds 2 * floor(log2(n)), and switching to
 * Insertion Sort for small partitions (<= 5 elements).
 */
export function generateIntroSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  const maxDepthLimit = n > 1 ? 2 * Math.floor(Math.log2(n)) : 1;
  let currentAlgo: IntroSortAlgorithm = 'quick';

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<IntroSortStateExtension>
  ) => {
    const ext: IntroSortStateExtension = {
      currentAlgorithm: extension?.currentAlgorithm ?? currentAlgo,
      recursionDepth: extension?.recursionDepth ?? 0,
      maxDepthLimit,
      partitionRange: extension?.partitionRange ?? [0, Math.max(0, n - 1)],
      phase: extension?.phase ?? 'quick_partition',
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
    });
    pushStep('complete', 'Introsort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Introsort on ${n} elements. Calculated recursion depth limit: 2 * floor(log2(${n})) = ${maxDepthLimit}.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { currentAlgorithm: 'quick', recursionDepth: 0, phase: 'quick_partition' }
  );

  function insertionSortSubarray(low: number, high: number, depth: number) {
    currentAlgo = 'insertion';
    pushStep(
      'pivot',
      `[Depth ${depth}] Partition [${low}..${high}] has size ${high - low + 1} <= 5: Switching to INSERTION SORT.`,
      Array.from({ length: high - low + 1 }, (_, k) => low + k),
      undefined,
      { low, high, algorithm: 'insertion' },
      2,
      {
        currentAlgorithm: 'insertion',
        recursionDepth: depth,
        partitionRange: [low, high],
        phase: 'insertion_fallback',
      }
    );

    for (let i = low + 1; i <= high; i++) {
      const key = arr[i];
      let j = i - 1;
      operations++;

      while (j >= low) {
        comparisons++;
        operations++;
        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          swaps++;
          operations++;

          pushStep(
            'move',
            `[Insertion Sort] Shifting element ${arr[j + 1]} right into index ${j + 1}.`,
            [j + 1],
            [j],
            { j, key },
            3,
            {
              currentAlgorithm: 'insertion',
              recursionDepth: depth,
              partitionRange: [low, high],
              phase: 'insertion_fallback',
            }
          );
          j--;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      operations++;
      pushStep(
        'insert',
        `[Insertion Sort] Inserted key ${key} at position ${j + 1}.`,
        [j + 1],
        undefined,
        { insertedAt: j + 1, key },
        4,
        {
          currentAlgorithm: 'insertion',
          recursionDepth: depth,
          partitionRange: [low, high],
          phase: 'insertion_fallback',
        }
      );
    }
  }

  function heapSortSubarray(low: number, high: number, depth: number) {
    currentAlgo = 'heap';
    const count = high - low + 1;

    pushStep(
      'partition',
      `[Depth ${depth}] Depth limit reached (${depth} >= ${maxDepthLimit}): Falling back to HEAP SORT on [${low}..${high}].`,
      Array.from({ length: count }, (_, k) => low + k),
      undefined,
      { low, high, depth, algorithm: 'heap' },
      5,
      {
        currentAlgorithm: 'heap',
        recursionDepth: depth,
        partitionRange: [low, high],
        phase: 'heap_fallback',
      }
    );

    function siftDown(startIdx: number, endIdx: number) {
      let root = startIdx;
      while (2 * (root - low) + 1 + low <= endIdx) {
        let child = 2 * (root - low) + 1 + low;
        let swapIdx = root;

        comparisons++;
        operations++;
        if (arr[swapIdx] < arr[child]) {
          swapIdx = child;
        }
        if (child + 1 <= endIdx) {
          comparisons++;
          operations++;
          if (arr[swapIdx] < arr[child + 1]) {
            swapIdx = child + 1;
          }
        }

        if (swapIdx === root) {
          return;
        } else {
          const tmp = arr[root];
          arr[root] = arr[swapIdx];
          arr[swapIdx] = tmp;
          swaps++;
          operations += 2;

          pushStep(
            'swap',
            `[Heap Sort] Sift-down swapped parent arr[${root}] (${arr[swapIdx]}) with child arr[${swapIdx}] (${arr[root]}).`,
            [root, swapIdx],
            undefined,
            { root, child: swapIdx },
            6,
            {
              currentAlgorithm: 'heap',
              recursionDepth: depth,
              partitionRange: [low, high],
              phase: 'heap_fallback',
            }
          );
          root = swapIdx;
        }
      }
    }

    // Build max-heap
    for (let p = Math.floor(count / 2) - 1; p >= 0; p--) {
      siftDown(low + p, high);
    }

    // Extract elements
    for (let end = high; end > low; end--) {
      const tmp = arr[low];
      arr[low] = arr[end];
      arr[end] = tmp;
      swaps++;
      operations += 2;

      pushStep(
        'swap',
        `[Heap Sort] Extracted max heap root to position ${end}.`,
        [low, end],
        undefined,
        { root: low, end },
        7,
        {
          currentAlgorithm: 'heap',
          recursionDepth: depth,
          partitionRange: [low, high],
          phase: 'heap_fallback',
        }
      );
      siftDown(low, end - 1);
    }
  }

  function introsortHelper(low: number, high: number, depthLimit: number, currentDepth: number) {
    if (low >= high) return;

    if (high - low + 1 <= 5) {
      insertionSortSubarray(low, high, currentDepth);
      return;
    }

    if (depthLimit <= 0) {
      heapSortSubarray(low, high, currentDepth);
      return;
    }

    currentAlgo = 'quick';
    // Partition using Lomuto
    const pivotVal = arr[high];
    let pIndex = low;

    pushStep(
      'pivot',
      `[Quick Sort Phase - Depth ${currentDepth}] Chosen pivot ${pivotVal} at index ${high}. Partitioning range [${low}..${high}].`,
      [high],
      Array.from({ length: high - low + 1 }, (_, k) => low + k),
      { pivotIndex: high, pivotValue: pivotVal, depth: currentDepth },
      8,
      {
        currentAlgorithm: 'quick',
        recursionDepth: currentDepth,
        partitionRange: [low, high],
        phase: 'quick_partition',
      }
    );

    for (let j = low; j < high; j++) {
      comparisons++;
      operations++;

      pushStep(
        'compare',
        `[Quick Sort] Comparing arr[${j}] (${arr[j]}) with pivot (${pivotVal}).`,
        [j, high],
        [pIndex],
        { j, pivotVal, pIndex },
        8,
        {
          currentAlgorithm: 'quick',
          recursionDepth: currentDepth,
          partitionRange: [low, high],
          phase: 'quick_partition',
        }
      );

      if (arr[j] <= pivotVal) {
        if (j !== pIndex) {
          const tmp = arr[j];
          arr[j] = arr[pIndex];
          arr[pIndex] = tmp;
          swaps++;
          operations += 2;

          pushStep(
            'swap',
            `[Quick Sort] Swapped arr[${j}] (${arr[pIndex]}) into partition index ${pIndex}.`,
            [j, pIndex],
            [high],
            { j, pIndex, pivotVal },
            8,
            {
              currentAlgorithm: 'quick',
              recursionDepth: currentDepth,
              partitionRange: [low, high],
              phase: 'quick_partition',
            }
          );
        }
        pIndex++;
      }
    }

    // Place pivot at pIndex
    const tmp = arr[high];
    arr[high] = arr[pIndex];
    arr[pIndex] = tmp;
    swaps++;
    operations += 2;

    pushStep(
      'sorted',
      `[Quick Sort] Pivot ${pivotVal} settled at final index ${pIndex}.`,
      [pIndex],
      undefined,
      { pivotFinal: pIndex, pivotValue: pivotVal },
      9,
      {
        currentAlgorithm: 'quick',
        recursionDepth: currentDepth,
        partitionRange: [low, high],
        phase: 'quick_partition',
      }
    );

    introsortHelper(low, pIndex - 1, depthLimit - 1, currentDepth + 1);
    introsortHelper(pIndex + 1, high, depthLimit - 1, currentDepth + 1);
  }

  introsortHelper(0, n - 1, maxDepthLimit, 0);

  pushStep(
    'sorted',
    'Introsort complete: All sub-arrays sorted via optimal hybrid switching.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { currentAlgorithm: 'quick', phase: 'complete' }
  );

  pushStep(
    'complete',
    'Introsort complete! Array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { currentAlgorithm: 'quick', phase: 'complete' }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
