/**
 * Fenwick Tree (Binary Indexed Tree / BIT) Pure Step Generator
 *
 * Implements 1-based Binary Indexed Tree with genuine bitwise LSB isolation:
 * - LSB computation: (i & -i)
 * - Prefix Sum query: accumulates down tree by stripping LSB (i -= i & -i)
 * - Point Update (Add): propagates delta up tree by adding LSB (i += i & -i)
 * - Range Sum query: query(R) - query(L - 1)
 * - Binary bit string representations and range responsibility intervals
 */

import { Step, Metrics } from '../../types';

export interface FenwickNodeData {
  index: number; // 1-based index (1..n)
  binaryStr: string; // e.g. "0100" (4-bit binary representation)
  lsb: number; // isolated LSB value: i & (-i)
  lsbBinaryStr: string; // e.g. "0100"
  rangeCovered: [number, number]; // [index - lsb + 1, index] in 1-based coordinates
  treeValue: number; // current value in tree[index]
  originalValue: number; // corresponding value in array[index - 1]
}

export interface FenwickTreeState {
  array: number[]; // 0-based original array of size n
  tree: number[]; // 1-based BIT array of size n + 1 (tree[0] is unused sentinel)
  nodes: FenwickNodeData[];
  activeIndex?: number | null; // active 1-based index
  visitedIndices?: number[];
  queryTarget?: number | null;
  queryAccumulator?: number;
  updateTarget?: { index: number; delta: number } | null;
  phase?: 'building' | 'querying' | 'updating' | 'complete';
  operationName?: string;
  bitExplanation?: string;
}

export function toBinaryString(num: number, bits: number = 4): string {
  if (num <= 0) return '0'.repeat(bits);
  return num.toString(2).padStart(bits, '0');
}

export function computeFenwickNodes(
  array: number[],
  tree: number[]
): FenwickNodeData[] {
  const n = array.length;
  const bits = Math.max(4, Math.ceil(Math.log2(n + 1)));
  const nodes: FenwickNodeData[] = [];

  for (let i = 1; i <= n; i++) {
    const lsb = i & (-i);
    nodes.push({
      index: i,
      binaryStr: toBinaryString(i, bits),
      lsb,
      lsbBinaryStr: toBinaryString(lsb, bits),
      rangeCovered: [i - lsb + 1, i],
      treeValue: tree[i] ?? 0,
      originalValue: array[i - 1] ?? 0,
    });
  }

  return nodes;
}

export function cloneFenwickState(state: FenwickTreeState): FenwickTreeState {
  return {
    array: [...state.array],
    tree: [...state.tree],
    nodes: state.nodes.map((n) => ({ ...n, rangeCovered: [...n.rangeCovered] })),
    activeIndex: state.activeIndex,
    visitedIndices: state.visitedIndices ? [...state.visitedIndices] : [],
    queryTarget: state.queryTarget,
    queryAccumulator: state.queryAccumulator,
    updateTarget: state.updateTarget ? { ...state.updateTarget } : null,
    phase: state.phase,
    operationName: state.operationName,
    bitExplanation: state.bitExplanation,
  };
}

/**
 * Builds Fenwick Tree from an array and returns initial state
 */
export function createFenwickFromArray(array: number[]): FenwickTreeState {
  const steps = generateFenwickBuildSteps(array);
  if (steps.length > 0) {
    return steps[steps.length - 1].state;
  }
  const n = array.length;
  const tree = new Array(n + 1).fill(0);
  return {
    array: [...array],
    tree,
    nodes: computeFenwickNodes(array, tree),
  };
}

/**
 * Generates steps for Fenwick Tree Build
 */
export function generateFenwickBuildSteps(
  initialArray: number[]
): Step<FenwickTreeState>[] {
  const steps: Step<FenwickTreeState>[] = [];
  const array = [...initialArray];
  const n = array.length;
  const tree = new Array(n + 1).fill(0);

  let comparisons = 0;
  let operations = 0;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...array],
      tree: [...tree],
      nodes: computeFenwickNodes(array, tree),
      phase: 'building',
      operationName: `Build Fenwick Tree (n=${n})`,
      bitExplanation: 'Initialize tree array of size n+1 with zeros.',
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin Fenwick Tree (Binary Indexed Tree) build for array [${array.join(', ')}].\n[2/3 Why] Binary Indexed Trees store cumulative sub-interval sums using Least Significant Bit (LSB) indexing.\n[3/3 Next] Add each array element at 1-based index 1 through ${n}.`,
    metrics: { comparisons, operations },
  });

  for (let i = 1; i <= n; i++) {
    const val = array[i - 1];
    let idx = i;

    while (idx <= n) {
      operations++;
      const lsb = idx & (-idx);
      tree[idx] += val;

      const bits = Math.max(4, Math.ceil(Math.log2(n + 1)));
      const bitStr = toBinaryString(idx, bits);
      const lsbStr = toBinaryString(lsb, bits);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'insert',
        state: {
          array: [...array],
          tree: [...tree],
          nodes: computeFenwickNodes(array, tree),
          activeIndex: idx,
          visitedIndices: [idx],
          phase: 'building',
          operationName: `Add array[${i - 1}]=${val} -> tree[${idx}] += ${val}`,
          bitExplanation: `idx = ${idx} (${bitStr}) | LSB = ${lsb} (${lsbStr}) | Next = ${idx} + ${lsb} = ${idx + lsb}`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Added value ${val} to tree[${idx}] (new value: ${tree[idx]}).\n[2/3 Why] Index ${idx} (${bitStr}) has LSB ${lsb} (${lsbStr}) and covers interval [${idx - lsb + 1}..${idx}].\n[3/3 Next] Step to parent interval by adding LSB: ${idx} + ${lsb} = ${idx + lsb}.`,
        metrics: { comparisons, operations },
      });

      idx += lsb;
    }
  }

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...array],
      tree: [...tree],
      nodes: computeFenwickNodes(array, tree),
      activeIndex: null,
      visitedIndices: [],
      phase: 'complete',
      operationName: 'Fenwick Tree Ready',
      bitExplanation: 'Build complete. All interval prefix responsibilities populated.',
    },
    codeLine: 3,
    explanation: `[1/3 What] Fenwick Tree build complete for all ${n} elements.\n[2/3 Why] Space complexity is exactly O(n) without node pointer overhead.\n[3/3 Next] Tree ready for O(log n) Prefix Sum queries and Point Updates.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Prefix Sum query(targetIdx)
 */
export function generateFenwickPrefixSumSteps(
  currentState: FenwickTreeState,
  target1BasedIdx: number
): Step<FenwickTreeState>[] {
  const steps: Step<FenwickTreeState>[] = [];
  const { array, tree } = currentState;
  const n = array.length;

  let comparisons = 0;
  let operations = 0;

  const validTarget = Math.max(1, Math.min(target1BasedIdx, n));
  let sum = 0;
  let idx = validTarget;
  const visited: number[] = [];

  const bits = Math.max(4, Math.ceil(Math.log2(n + 1)));

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...array],
      tree: [...tree],
      nodes: computeFenwickNodes(array, tree),
      activeIndex: validTarget,
      visitedIndices: [],
      queryTarget: validTarget,
      queryAccumulator: 0,
      phase: 'querying',
      operationName: `Prefix Sum query(1..${validTarget})`,
      bitExplanation: `Start at index ${validTarget} (${toBinaryString(validTarget, bits)})`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin Prefix Sum query for range [1..${validTarget}] (elements array[0..${validTarget - 1}]).\n[2/3 Why] Sum is calculated by peeling off the Least Significant Bit at each step.\n[3/3 Next] Inspect tree[${validTarget}] and strip its LSB.`,
    metrics: { comparisons, operations },
  });

  while (idx > 0) {
    operations++;
    comparisons++;
    visited.push(idx);
    const lsb = idx & (-idx);
    const nodeVal = tree[idx];
    sum += nodeVal;

    const bitStr = toBinaryString(idx, bits);
    const lsbStr = toBinaryString(lsb, bits);
    const nextIdx = idx - lsb;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'found',
      state: {
        array: [...array],
        tree: [...tree],
        nodes: computeFenwickNodes(array, tree),
        activeIndex: idx,
        visitedIndices: [...visited],
        queryTarget: validTarget,
        queryAccumulator: sum,
        phase: 'querying',
        operationName: `Add tree[${idx}] = ${nodeVal} -> Sum = ${sum}`,
        bitExplanation: `idx = ${idx} (${bitStr}) | LSB = ${lsb} (${lsbStr}) | Peeling LSB: ${idx} - ${lsb} = ${nextIdx}`,
      },
      codeLine: 2,
      explanation: `[1/3 What] Added tree[${idx}] (${nodeVal}) to accumulator (new sum: ${sum}).\n[2/3 Why] tree[${idx}] covers interval [${idx - lsb + 1}..${idx}].\n[3/3 Next] Strip LSB: ${idx} - ${lsb} = ${nextIdx} (${toBinaryString(nextIdx, bits)}).`,
      metrics: { comparisons, operations },
    });

    idx = nextIdx;
  }

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...array],
      tree: [...tree],
      nodes: computeFenwickNodes(array, tree),
      activeIndex: null,
      visitedIndices: [...visited],
      queryTarget: validTarget,
      queryAccumulator: sum,
      phase: 'complete',
      operationName: `Prefix Sum [1..${validTarget}] = ${sum}`,
      bitExplanation: `Completed in ${visited.length} bitwise hops. Result: ${sum}`,
    },
    codeLine: 3,
    explanation: `[1/3 What] Prefix sum [1..${validTarget}] complete! Result is ${sum}.\n[2/3 Why] Accumulated disjoint intervals in exactly ${visited.length} steps (Hamming weight of ${validTarget}).\n[3/3 Next] Ready for next query or point update.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Point Update add(target1BasedIdx, delta)
 */
export function generateFenwickUpdateSteps(
  currentState: FenwickTreeState,
  target1BasedIdx: number,
  delta: number
): Step<FenwickTreeState>[] {
  const steps: Step<FenwickTreeState>[] = [];
  const array = [...currentState.array];
  const tree = [...currentState.tree];
  const n = array.length;

  let comparisons = 0;
  let operations = 0;

  if (target1BasedIdx < 1 || target1BasedIdx > n) return steps;

  const bits = Math.max(4, Math.ceil(Math.log2(n + 1)));
  array[target1BasedIdx - 1] += delta;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...array],
      tree: [...tree],
      nodes: computeFenwickNodes(array, tree),
      activeIndex: target1BasedIdx,
      visitedIndices: [],
      updateTarget: { index: target1BasedIdx, delta },
      phase: 'updating',
      operationName: `Add ${delta} at index ${target1BasedIdx}`,
      bitExplanation: `Update array[${target1BasedIdx - 1}] by ${delta}. Propagate to tree ancestors.`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin Point Update: add delta ${delta >= 0 ? `+${delta}` : delta} starting at index ${target1BasedIdx}.\n[2/3 Why] Adding delta to all covering intervals requires traversing index + LSB up to ${n}.\n[3/3 Next] Add delta to tree[${target1BasedIdx}].`,
    metrics: { comparisons, operations },
  });

  let idx = target1BasedIdx;
  const visited: number[] = [];

  while (idx <= n) {
    operations++;
    comparisons++;
    visited.push(idx);
    const lsb = idx & (-idx);
    tree[idx] += delta;

    const bitStr = toBinaryString(idx, bits);
    const lsbStr = toBinaryString(lsb, bits);
    const nextIdx = idx + lsb;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'insert',
      state: {
        array: [...array],
        tree: [...tree],
        nodes: computeFenwickNodes(array, tree),
        activeIndex: idx,
        visitedIndices: [...visited],
        updateTarget: { index: target1BasedIdx, delta },
        phase: 'updating',
        operationName: `tree[${idx}] += ${delta} (now ${tree[idx]})`,
        bitExplanation: `idx = ${idx} (${bitStr}) | LSB = ${lsb} (${lsbStr}) | Next = ${idx} + ${lsb} = ${nextIdx}`,
      },
      codeLine: 2,
      explanation: `[1/3 What] Added delta (${delta}) to tree[${idx}], new value: ${tree[idx]}.\n[2/3 Why] Interval [${idx - lsb + 1}..${idx}] includes target index ${target1BasedIdx}.\n[3/3 Next] Advance to next parent interval by adding LSB: ${idx} + ${lsb} = ${nextIdx}.`,
      metrics: { comparisons, operations },
    });

    idx = nextIdx;
  }

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...array],
      tree: [...tree],
      nodes: computeFenwickNodes(array, tree),
      activeIndex: null,
      visitedIndices: [...visited],
      phase: 'complete',
      operationName: `Update Complete (+${delta})`,
      bitExplanation: `Updated ${visited.length} tree cells in O(log n) time.`,
    },
    codeLine: 3,
    explanation: `[1/3 What] Point Update complete! Array[${target1BasedIdx - 1}] is now ${array[target1BasedIdx - 1]}.\n[2/3 Why] Exactly ${visited.length} intervals updated.\n[3/3 Next] Tree ready for subsequent queries.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
