/**
 * Segment Tree Pure Step Generator
 *
 * Implements standard array-backed binary segment tree supporting:
 * - Deterministic build from input array
 * - Range Sum queries [queryL, queryR] with exact overlap classification (Total, Disjoint, Partial)
 * - Point Updates propagating from leaf back up to the root
 * - Dual representation: Hierarchical tree node graph + linear flat array buffer (size 4*n)
 */

import { Step, Metrics } from '../../types';

export interface SegmentTreeNodeData {
  id: string;
  treeIndex: number; // 1-based index in flat treeArray
  leftBound: number; // L in array [0..n-1]
  rightBound: number; // R in array [0..n-1]
  value: number; // aggregate sum
  leftId: string | null;
  rightId: string | null;
  parentId: string | null;
  depth: number;
  x?: number;
  y?: number;
}

export interface SegmentTreeState {
  array: number[]; // underlying original array
  treeArray: (number | null)[]; // 1-based flat segment tree buffer (size 4*n)
  nodes: Record<string, SegmentTreeNodeData>;
  rootId: string | null;
  highlightNodeIds?: string[];
  activeIndices?: number[]; // indices in original array
  queryRange?: [number, number] | null;
  updateTarget?: { index: number; value: number } | null;
  queryAccumulator?: number;
  phase?: 'building' | 'querying' | 'updating' | 'complete';
  operationName?: string;
}

export function cloneSegmentTreeNodes(
  nodes: Record<string, SegmentTreeNodeData>
): Record<string, SegmentTreeNodeData> {
  const cloned: Record<string, SegmentTreeNodeData> = {};
  for (const [id, node] of Object.entries(nodes)) {
    cloned[id] = { ...node };
  }
  return cloned;
}

/**
 * Computes SVG coordinates for Segment Tree nodes
 */
export function layoutSegmentTree(
  nodes: Record<string, SegmentTreeNodeData>,
  rootId: string | null,
  width: number = 760
): void {
  if (!rootId || !nodes[rootId]) return;

  function assignPositions(
    id: string | null,
    depth: number,
    leftBound: number,
    rightBound: number
  ) {
    if (!id || !nodes[id]) return;
    const node = nodes[id];
    node.x = (leftBound + rightBound) / 2;
    node.y = depth * 75 + 45;

    if (node.leftId && nodes[node.leftId]) {
      assignPositions(node.leftId, depth + 1, leftBound, node.x);
    }
    if (node.rightId && nodes[node.rightId]) {
      assignPositions(node.rightId, depth + 1, node.x, rightBound);
    }
  }

  assignPositions(rootId, 0, 0, width);
}

/**
 * Builds Segment Tree from an array and returns initial state
 */
export function createSegmentTreeFromArray(array: number[]): SegmentTreeState {
  const steps = generateSegmentTreeBuildSteps(array);
  if (steps.length > 0) {
    return steps[steps.length - 1].state;
  }
  return {
    array: [...array],
    treeArray: [],
    nodes: {},
    rootId: null,
  };
}

/**
 * Generates steps for Segment Tree Build
 */
export function generateSegmentTreeBuildSteps(
  initialArray: number[]
): Step<SegmentTreeState>[] {
  const steps: Step<SegmentTreeState>[] = [];
  const array = [...initialArray];
  const n = array.length;

  if (n === 0) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'start',
      state: { array: [], treeArray: [], nodes: {}, rootId: null, phase: 'complete' },
      codeLine: 1,
      explanation: '[1/3 What] Empty array.\n[2/3 Why] Segment Tree cannot be built on empty array.\n[3/3 Next] Complete.',
      metrics: { comparisons: 0, operations: 0 },
    });
    return steps;
  }

  const treeArraySize = Math.max(16, 4 * n);
  const treeArray: (number | null)[] = new Array(treeArraySize).fill(null);
  const nodes: Record<string, SegmentTreeNodeData> = {};
  let rootId: string | null = null;

  let comparisons = 0;
  let operations = 0;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...array],
      treeArray: [...treeArray],
      nodes: {},
      rootId: null,
      phase: 'building',
      operationName: `Build Segment Tree (n=${n})`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin Segment Tree build for input array [${array.join(', ')}].\n[2/3 Why] Segment tree divides array into nested intervals [L..R], allowing O(log n) range sum queries and point updates.\n[3/3 Next] Recursively subdivide array starting at interval [0..${n - 1}].`,
    metrics: { comparisons, operations },
  });

  function build(
    treeIdx: number,
    l: number,
    r: number,
    parentId: string | null,
    depth: number
  ): string {
    operations++;
    const nodeId = `seg-${l}-${r}`;
    if (treeIdx === 1) rootId = nodeId;

    const node: SegmentTreeNodeData = {
      id: nodeId,
      treeIndex: treeIdx,
      leftBound: l,
      rightBound: r,
      value: 0,
      leftId: null,
      rightId: null,
      parentId,
      depth,
    };
    nodes[nodeId] = node;

    if (l === r) {
      // Leaf node
      node.value = array[l];
      treeArray[treeIdx] = array[l];
      layoutSegmentTree(nodes, rootId);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'insert',
        state: {
          array: [...array],
          treeArray: [...treeArray],
          nodes: cloneSegmentTreeNodes(nodes),
          rootId,
          highlightNodeIds: [nodeId],
          activeIndices: [l],
          phase: 'building',
          operationName: `Leaf [${l}..${r}] = ${array[l]}`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Base case reached: interval [${l}..${r}] has length 1.\n[2/3 Why] Leaf node stores exact single element array[${l}] = ${array[l]}.\n[3/3 Next] Return to parent node for interval aggregation.`,
        metrics: { comparisons, operations },
      });

      return nodeId;
    }

    const mid = Math.floor((l + r) / 2);

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'split',
      state: {
        array: [...array],
        treeArray: [...treeArray],
        nodes: cloneSegmentTreeNodes(nodes),
        rootId,
        highlightNodeIds: [nodeId],
        activeIndices: Array.from({ length: r - l + 1 }, (_, i) => l + i),
        phase: 'building',
        operationName: `Split [${l}..${r}] into [${l}..${mid}] and [${mid + 1}..${r}]`,
      },
      codeLine: 3,
      explanation: `[1/3 What] Dividing interval [${l}..${r}] around midpoint ${mid}.\n[2/3 Why] Balanced binary partition yields tree height O(log n).\n[3/3 Next] Build left child [${l}..${mid}], then right child [${mid + 1}..${r}].`,
      metrics: { comparisons, operations },
    });

    const leftChildId = build(2 * treeIdx, l, mid, nodeId, depth + 1);
    const rightChildId = build(2 * treeIdx + 1, mid + 1, r, nodeId, depth + 1);

    node.leftId = leftChildId;
    node.rightId = rightChildId;
    node.value = nodes[leftChildId].value + nodes[rightChildId].value;
    treeArray[treeIdx] = node.value;

    layoutSegmentTree(nodes, rootId);

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'merge',
      state: {
        array: [...array],
        treeArray: [...treeArray],
        nodes: cloneSegmentTreeNodes(nodes),
        rootId,
        highlightNodeIds: [nodeId, leftChildId, rightChildId],
        activeIndices: Array.from({ length: r - l + 1 }, (_, i) => l + i),
        phase: 'building',
        operationName: `Merge [${l}..${r}] = ${node.value}`,
      },
      codeLine: 4,
      explanation: `[1/3 What] Aggregated interval [${l}..${r}]: left child (${nodes[leftChildId].value}) + right child (${nodes[rightChildId].value}) = ${node.value}.\n[2/3 Why] Sum of sub-intervals represents total range sum.\n[3/3 Next] Continue tree build upward.`,
      metrics: { comparisons, operations },
    });

    return nodeId;
  }

  build(1, 0, n - 1, null, 0);

  layoutSegmentTree(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...array],
      treeArray: [...treeArray],
      nodes: cloneSegmentTreeNodes(nodes),
      rootId,
      highlightNodeIds: [],
      phase: 'complete',
      operationName: 'Segment Tree Build Complete',
    },
    codeLine: 5,
    explanation: `[1/3 What] Segment Tree successfully built with root sum ${nodes[rootId!].value}.\n[2/3 Why] Hierarchical ranges precompute sums across all powers-of-two partitions.\n[3/3 Next] Tree ready for Range Sum queries and Point Updates.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Range Query [queryL, queryR]
 */
export function generateSegmentTreeQuerySteps(
  currentState: SegmentTreeState,
  queryL: number,
  queryR: number
): Step<SegmentTreeState>[] {
  const steps: Step<SegmentTreeState>[] = [];
  const { array, treeArray, rootId } = currentState;
  const nodes = cloneSegmentTreeNodes(currentState.nodes);
  const n = array.length;

  let comparisons = 0;
  let operations = 0;

  // Clamp query bounds
  const qL = Math.max(0, Math.min(queryL, n - 1));
  const qR = Math.max(qL, Math.min(queryR, n - 1));

  let totalSum = 0;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...array],
      treeArray: [...treeArray],
      nodes: cloneSegmentTreeNodes(nodes),
      rootId,
      highlightNodeIds: rootId ? [rootId] : [],
      queryRange: [qL, qR],
      queryAccumulator: 0,
      phase: 'querying',
      operationName: `Query Range Sum [${qL}..${qR}]`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin Range Sum Query on interval [${qL}..${qR}].\n[2/3 Why] Segment tree computes range sum in O(log n) by combining at most 2 nodes per level.\n[3/3 Next] Traverse tree nodes checking overlap with [${qL}..${qR}].`,
    metrics: { comparisons, operations },
  });

  function query(nodeId: string | null): number {
    if (!nodeId || !nodes[nodeId]) return 0;
    const node = nodes[nodeId];
    comparisons++;

    // Case 1: Node interval completely outside query range (Disjoint)
    if (node.rightBound < qL || node.leftBound > qR) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: {
          array: [...array],
          treeArray: [...treeArray],
          nodes: cloneSegmentTreeNodes(nodes),
          rootId,
          highlightNodeIds: [nodeId],
          queryRange: [qL, qR],
          queryAccumulator: totalSum,
          phase: 'querying',
          operationName: `Disjoint: [${node.leftBound}..${node.rightBound}] outside [${qL}..${qR}]`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Node interval [${node.leftBound}..${node.rightBound}] is completely outside query range [${qL}..${qR}].\n[2/3 Why] Zero overlap; this branch contributes nothing to query sum.\n[3/3 Next] Prune branch and return 0.`,
        metrics: { comparisons, operations },
      });
      return 0;
    }

    // Case 2: Node interval completely inside query range (Total overlap)
    if (node.leftBound >= qL && node.rightBound <= qR) {
      operations++;
      totalSum += node.value;

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: {
          array: [...array],
          treeArray: [...treeArray],
          nodes: cloneSegmentTreeNodes(nodes),
          rootId,
          highlightNodeIds: [nodeId],
          queryRange: [qL, qR],
          queryAccumulator: totalSum,
          phase: 'querying',
          operationName: `Match: [${node.leftBound}..${node.rightBound}] = ${node.value} (Sum: ${totalSum})`,
        },
        codeLine: 3,
        explanation: `[1/3 What] Node interval [${node.leftBound}..${node.rightBound}] is completely within [${qL}..${qR}].\n[2/3 Why] Can use precomputed sum (${node.value}) directly without descending deeper.\n[3/3 Next] Added ${node.value} to query total (now ${totalSum}).`,
        metrics: { comparisons, operations },
      });

      return node.value;
    }

    // Case 3: Partial overlap -> recurse left and right
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'split',
      state: {
        array: [...array],
        treeArray: [...treeArray],
        nodes: cloneSegmentTreeNodes(nodes),
        rootId,
        highlightNodeIds: [nodeId],
        queryRange: [qL, qR],
        queryAccumulator: totalSum,
        phase: 'querying',
        operationName: `Partial Overlap: Split [${node.leftBound}..${node.rightBound}]`,
      },
      codeLine: 4,
      explanation: `[1/3 What] Interval [${node.leftBound}..${node.rightBound}] partially overlaps [${qL}..${qR}].\n[2/3 Why] Only part of this interval falls within the target range.\n[3/3 Next] Recurse left child [${node.leftBound}..${Math.floor((node.leftBound + node.rightBound) / 2)}] and right child.`,
      metrics: { comparisons, operations },
    });

    const leftVal = query(node.leftId);
    const rightVal = query(node.rightId);
    return leftVal + rightVal;
  }

  query(rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...array],
      treeArray: [...treeArray],
      nodes: cloneSegmentTreeNodes(nodes),
      rootId,
      highlightNodeIds: [],
      queryRange: [qL, qR],
      queryAccumulator: totalSum,
      phase: 'complete',
      operationName: `Range Sum [${qL}..${qR}] = ${totalSum}`,
    },
    codeLine: 5,
    explanation: `[1/3 What] Query complete! Total sum for range [${qL}..${qR}] is ${totalSum}.\n[2/3 Why] Combined results from exact canonical interval coverings.\n[3/3 Next] Ready for next query or update.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Point Update (index -> newValue)
 */
export function generateSegmentTreeUpdateSteps(
  currentState: SegmentTreeState,
  targetIndex: number,
  newValue: number
): Step<SegmentTreeState>[] {
  const steps: Step<SegmentTreeState>[] = [];
  const array = [...currentState.array];
  const treeArray = [...currentState.treeArray];
  const nodes = cloneSegmentTreeNodes(currentState.nodes);
  const rootId = currentState.rootId;
  const n = array.length;

  let comparisons = 0;
  let operations = 0;

  if (targetIndex < 0 || targetIndex >= n) {
    return steps;
  }

  const oldValue = array[targetIndex];

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      array: [...array],
      treeArray: [...treeArray],
      nodes: cloneSegmentTreeNodes(nodes),
      rootId,
      highlightNodeIds: rootId ? [rootId] : [],
      activeIndices: [targetIndex],
      updateTarget: { index: targetIndex, value: newValue },
      phase: 'updating',
      operationName: `Update array[${targetIndex}] = ${newValue} (was ${oldValue})`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin Point Update: set array[${targetIndex}] = ${newValue} (previous: ${oldValue}).\n[2/3 Why] Changes at a leaf propagate up log n ancestor intervals to the root.\n[3/3 Next] Descend to leaf node [${targetIndex}..${targetIndex}].`,
    metrics: { comparisons, operations },
  });

  function update(nodeId: string | null): void {
    if (!nodeId || !nodes[nodeId]) return;
    const node = nodes[nodeId];
    comparisons++;

    if (node.leftBound === node.rightBound) {
      // Leaf found
      operations++;
      array[targetIndex] = newValue;
      node.value = newValue;
      treeArray[node.treeIndex] = newValue;

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'insert',
        state: {
          array: [...array],
          treeArray: [...treeArray],
          nodes: cloneSegmentTreeNodes(nodes),
          rootId,
          highlightNodeIds: [nodeId],
          activeIndices: [targetIndex],
          updateTarget: { index: targetIndex, value: newValue },
          phase: 'updating',
          operationName: `Leaf updated: array[${targetIndex}] = ${newValue}`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Reached leaf node [${targetIndex}..${targetIndex}]. Updated value from ${oldValue} to ${newValue}.\n[2/3 Why] Leaf corresponds directly to single cell array[${targetIndex}].\n[3/3 Next] Ascend and update ancestor interval sums.`,
        metrics: { comparisons, operations },
      });
      return;
    }

    const mid = Math.floor((node.leftBound + node.rightBound) / 2);
    if (targetIndex <= mid) {
      update(node.leftId);
    } else {
      update(node.rightId);
    }

    // Recompute sum for this internal node
    const leftVal = node.leftId ? nodes[node.leftId].value : 0;
    const rightVal = node.rightId ? nodes[node.rightId].value : 0;
    node.value = leftVal + rightVal;
    treeArray[node.treeIndex] = node.value;
    operations++;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'merge',
      state: {
        array: [...array],
        treeArray: [...treeArray],
        nodes: cloneSegmentTreeNodes(nodes),
        rootId,
        highlightNodeIds: [nodeId],
        activeIndices: [targetIndex],
        updateTarget: { index: targetIndex, value: newValue },
        phase: 'updating',
        operationName: `Updated ancestor [${node.leftBound}..${node.rightBound}] = ${node.value}`,
      },
      codeLine: 3,
      explanation: `[1/3 What] Recomputed ancestor [${node.leftBound}..${node.rightBound}]: ${leftVal} + ${rightVal} = ${node.value}.\n[2/3 Why] Point change in leaf propagates upward along direct parent branch.\n[3/3 Next] Continue propagating to root.`,
      metrics: { comparisons, operations },
    });
  }

  update(rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      array: [...array],
      treeArray: [...treeArray],
      nodes: cloneSegmentTreeNodes(nodes),
      rootId,
      highlightNodeIds: [],
      activeIndices: [targetIndex],
      phase: 'complete',
      operationName: `Update Complete (Root = ${nodes[rootId!].value})`,
    },
    codeLine: 4,
    explanation: `[1/3 What] Point Update complete! Root total is now ${nodes[rootId!].value}.\n[2/3 Why] Exactly log₂(n) nodes updated in O(log n) time.\n[3/3 Next] Tree ready for new queries.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
