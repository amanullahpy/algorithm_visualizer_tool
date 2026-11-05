/**
 * Disjoint Set Union (DSU / Union-Find) Pure Step Generator
 *
 * Implements:
 * - makeSet(n): initialize n singleton sets
 * - find(x) with Path Compression (two-pass flattening pointers directly to root)
 * - union(x, y) by Rank / Size (attaching shorter tree to taller tree)
 * - Near-linear O(alpha(n)) inverse Ackermann time complexity
 * - SVG coordinate layout computation for partition forest
 */

import { Step, Metrics } from '../../types';

export interface DsuElement {
  id: number;
  label: string;
  parent: number;
  rank: number;
  size: number;
  isRoot: boolean;
  x?: number;
  y?: number;
}

export interface DsuSetCluster {
  rootId: number;
  members: number[];
  rank: number;
  size: number;
}

export interface DsuState {
  size: number; // total elements count
  elements: Record<number, DsuElement>;
  sets: DsuSetCluster[];
  activeElementId?: number | null;
  pathCompressedIds?: number[];
  unionRoots?: [number, number] | null;
  numSets: number;
  phase?: 'idle' | 'finding' | 'compressing' | 'unioning' | 'complete';
  operationName?: string;
}

export function cloneDsuElements(
  elements: Record<number, DsuElement>
): Record<number, DsuElement> {
  const cloned: Record<number, DsuElement> = {};
  for (const [idStr, el] of Object.entries(elements)) {
    const id = Number(idStr);
    cloned[id] = { ...el };
  }
  return cloned;
}

export function computeDsuClusters(
  elements: Record<number, DsuElement>,
  size: number
): DsuSetCluster[] {
  const rootGroups: Record<number, number[]> = {};

  // Find root for each element
  for (let i = 0; i < size; i++) {
    let curr = i;
    while (elements[curr].parent !== curr) {
      curr = elements[curr].parent;
    }
    if (!rootGroups[curr]) rootGroups[curr] = [];
    rootGroups[curr].push(i);
  }

  const clusters: DsuSetCluster[] = [];
  for (const [rootStr, members] of Object.entries(rootGroups)) {
    const rootId = Number(rootStr);
    clusters.push({
      rootId,
      members,
      rank: elements[rootId].rank,
      size: elements[rootId].size,
    });
  }

  clusters.sort((a, b) => a.rootId - b.rootId);
  return clusters;
}

/**
 * Computes SVG coordinates for DSU forest
 */
export function layoutDsuForest(
  elements: Record<number, DsuElement>,
  size: number,
  width: number = 760
): void {
  const clusters = computeDsuClusters(elements, size);
  if (clusters.length === 0) return;

  const clusterWidth = width / clusters.length;

  clusters.forEach((cluster, cIdx) => {
    const clusterLeft = cIdx * clusterWidth;
    const clusterRight = clusterLeft + clusterWidth;
    const rootX = (clusterLeft + clusterRight) / 2;
    const rootY = 55;

    elements[cluster.rootId].x = rootX;
    elements[cluster.rootId].y = rootY;

    // Children are non-root members
    const nonRootMembers = cluster.members.filter((m) => m !== cluster.rootId);
    if (nonRootMembers.length === 0) return;

    // Arrange children in levels or rows beneath root
    const childrenByParent: Record<number, number[]> = {};
    for (const m of nonRootMembers) {
      const p = elements[m].parent;
      if (!childrenByParent[p]) childrenByParent[p] = [];
      childrenByParent[p].push(m);
    }

    function placeChildren(pId: number, depth: number, lBound: number, rBound: number) {
      const children = childrenByParent[pId] || [];
      if (children.length === 0) return;

      const span = (rBound - lBound) / children.length;
      children.forEach((cId, idx) => {
        elements[cId].x = lBound + span * (idx + 0.5);
        elements[cId].y = rootY + depth * 70;
        placeChildren(cId, depth + 1, lBound + span * idx, lBound + span * (idx + 1));
      });
    }

    placeChildren(cluster.rootId, 1, clusterLeft + 10, clusterRight - 10);
  });
}

/**
 * Initializes DSU with n singleton elements (0..n-1)
 */
export function createDsu(n: number = 8): DsuState {
  const elements: Record<number, DsuElement> = {};

  for (let i = 0; i < n; i++) {
    elements[i] = {
      id: i,
      label: String(i),
      parent: i,
      rank: 0,
      size: 1,
      isRoot: true,
    };
  }

  layoutDsuForest(elements, n, 760);

  return {
    size: n,
    elements,
    sets: computeDsuClusters(elements, n),
    numSets: n,
    phase: 'complete',
    operationName: `Initialized ${n} Disjoint Sets`,
  };
}

/**
 * Generates steps for find(x) with Path Compression
 */
export function generateDsuFindSteps(
  currentState: DsuState,
  targetId: number
): Step<DsuState>[] {
  const steps: Step<DsuState>[] = [];
  const elements = cloneDsuElements(currentState.elements);
  const n = currentState.size;

  let comparisons = 0;
  let operations = 0;

  if (targetId < 0 || targetId >= n) return steps;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      ...currentState,
      elements: cloneDsuElements(elements),
      activeElementId: targetId,
      pathCompressedIds: [],
      phase: 'finding',
      operationName: `find(${targetId})`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin find(${targetId}) operation.\n[2/3 Why] Locates the canonical representative (root) of the set containing element ${targetId}.\n[3/3 Next] Ascend parent pointers until root (parent[u] == u) is found.`,
    metrics: { comparisons, operations },
  });

  // Pass 1: Trace path to root
  const path: number[] = [targetId];
  let curr = targetId;

  while (elements[curr].parent !== curr) {
    comparisons++;
    curr = elements[curr].parent;
    path.push(curr);

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        ...currentState,
        elements: cloneDsuElements(elements),
        activeElementId: curr,
        pathCompressedIds: [...path],
        phase: 'finding',
        operationName: `Ascend to parent ${curr}`,
      },
      codeLine: 2,
      explanation: `[1/3 What] Ascended to parent node ${curr}.\n[2/3 Why] Element is not its own parent; continues climbing to root.\n[3/3 Next] Check if parent[${curr}] == ${curr}.`,
      metrics: { comparisons, operations },
    });
  }

  const rootId = curr;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'found',
    state: {
      ...currentState,
      elements: cloneDsuElements(elements),
      activeElementId: rootId,
      pathCompressedIds: [...path],
      phase: 'finding',
      operationName: `Root Representative = ${rootId}`,
    },
    codeLine: 3,
    explanation: `[1/3 What] Root representative found: node ${rootId} satisfies parent[${rootId}] == ${rootId}.\n[2/3 Why] Root represents the entire partition cluster.\n[3/3 Next] Begin Path Compression (Pass 2): point all visited path nodes directly to root ${rootId}.`,
    metrics: { comparisons, operations },
  });

  // Pass 2: Path Compression
  const compressedNodes: number[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const node = path[i];
    if (elements[node].parent !== rootId) {
      operations++;
      elements[node].parent = rootId;
      compressedNodes.push(node);

      layoutDsuForest(elements, n, 760);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'swap',
        state: {
          ...currentState,
          elements: cloneDsuElements(elements),
          activeElementId: node,
          pathCompressedIds: [node, rootId],
          phase: 'compressing',
          operationName: `Path Compress: parent[${node}] -> ${rootId}`,
        },
        codeLine: 4,
        explanation: `[1/3 What] Path Compression: Rewired parent pointer of node ${node} directly to root ${rootId}.\n[2/3 Why] Flattens tree height to <= 2 for future O(1) amortized finds.\n[3/3 Next] Continue path compression down the visited chain.`,
        metrics: { comparisons, operations },
      });
    }
  }

  layoutDsuForest(elements, n, 760);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      size: n,
      elements: cloneDsuElements(elements),
      sets: computeDsuClusters(elements, n),
      activeElementId: rootId,
      pathCompressedIds: [],
      numSets: currentState.numSets,
      phase: 'complete',
      operationName: `find(${targetId}) = ${rootId} Complete`,
    },
    codeLine: 5,
    explanation: `[1/3 What] find(${targetId}) finished. Root representative is ${rootId}.\n[2/3 Why] Path compression complete. Future lookups on this cluster will take instantaneous O(1) steps.\n[3/3 Next] Operation complete.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for union(x, y) by rank
 */
export function generateDsuUnionSteps(
  currentState: DsuState,
  xId: number,
  yId: number
): Step<DsuState>[] {
  const steps: Step<DsuState>[] = [];
  const elements = cloneDsuElements(currentState.elements);
  const n = currentState.size;

  let comparisons = 0;
  let operations = 0;

  if (xId < 0 || xId >= n || yId < 0 || yId >= n) return steps;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      ...currentState,
      elements: cloneDsuElements(elements),
      unionRoots: [xId, yId],
      phase: 'unioning',
      operationName: `union(${xId}, ${yId})`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin union(${xId}, ${yId}) operation.\n[2/3 Why] Merges the disjoint sets containing element ${xId} and element ${yId}.\n[3/3 Next] Find roots of both elements.`,
    metrics: { comparisons, operations },
  });

  // Find root of x
  let rootX = xId;
  while (elements[rootX].parent !== rootX) {
    comparisons++;
    rootX = elements[rootX].parent;
  }
  // Path compress x
  let cX = xId;
  while (elements[cX].parent !== rootX) {
    const next = elements[cX].parent;
    elements[cX].parent = rootX;
    cX = next;
  }

  // Find root of y
  let rootY = yId;
  while (elements[rootY].parent !== rootY) {
    comparisons++;
    rootY = elements[rootY].parent;
  }
  // Path compress y
  let cY = yId;
  while (elements[cY].parent !== rootY) {
    const next = elements[cY].parent;
    elements[cY].parent = rootY;
    cY = next;
  }

  operations += 2;
  layoutDsuForest(elements, n, 760);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'compare',
    state: {
      ...currentState,
      elements: cloneDsuElements(elements),
      unionRoots: [rootX, rootY],
      activeElementId: rootX,
      phase: 'unioning',
      operationName: `Roots: find(${xId})=${rootX}, find(${yId})=${rootY}`,
    },
    codeLine: 2,
    explanation: `[1/3 What] Located roots: root(${xId}) = ${rootX} (rank=${elements[rootX].rank}), root(${yId}) = ${rootY} (rank=${elements[rootY].rank}).\n[2/3 Why] Compare roots to verify whether elements belong to distinct sets.\n[3/3 Next] ${
      rootX === rootY
        ? `Both elements already share root ${rootX}; no union needed.`
        : `Roots differ; attach shorter tree under taller tree (Union by Rank).`
    }`,
    metrics: { comparisons, operations },
  });

  if (rootX === rootY) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: {
        size: n,
        elements: cloneDsuElements(elements),
        sets: computeDsuClusters(elements, n),
        unionRoots: [rootX, rootY],
        numSets: currentState.numSets,
        phase: 'complete',
        operationName: `Elements ${xId} and ${yId} Already in Same Set`,
      },
      codeLine: 3,
      explanation: `[1/3 What] Elements ${xId} and ${yId} are already connected in the same set (root: ${rootX}).\n[2/3 Why] Redundant union is ignored; cluster count remains ${currentState.numSets}.\n[3/3 Next] Operation terminates.`,
      metrics: { comparisons, operations },
    });
    const total = steps.length;
    steps.forEach((s) => (s.totalSteps = total));
    return steps;
  }

  // Union by Rank
  let newRoot = rootX;
  let attachedChild = rootY;

  if (elements[rootX].rank < elements[rootY].rank) {
    // Attach rootX under rootY
    newRoot = rootY;
    attachedChild = rootX;
    elements[rootX].parent = rootY;
    elements[rootX].isRoot = false;
    elements[rootY].size += elements[rootX].size;
  } else if (elements[rootX].rank > elements[rootY].rank) {
    // Attach rootY under rootX
    newRoot = rootX;
    attachedChild = rootY;
    elements[rootY].parent = rootX;
    elements[rootY].isRoot = false;
    elements[rootX].size += elements[rootY].size;
  } else {
    // Equal ranks: attach rootY under rootX, increment rootX.rank
    newRoot = rootX;
    attachedChild = rootY;
    elements[rootY].parent = rootX;
    elements[rootY].isRoot = false;
    elements[rootX].rank++;
    elements[rootX].size += elements[rootY].size;
  }

  operations++;
  const newNumSets = currentState.numSets - 1;
  layoutDsuForest(elements, n, 760);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: {
      size: n,
      elements: cloneDsuElements(elements),
      sets: computeDsuClusters(elements, n),
      activeElementId: newRoot,
      unionRoots: [newRoot, attachedChild],
      numSets: newNumSets,
      phase: 'unioning',
      operationName: `Linked ${attachedChild} -> ${newRoot} (Rank: ${elements[newRoot].rank})`,
    },
    codeLine: 4,
    explanation: `[1/3 What] Linked root ${attachedChild} under root ${newRoot}.\n[2/3 Why] Union by Rank minimizes tree depth by attaching shorter tree under taller tree.\n[3/3 Next] Total disjoint sets reduced to ${newNumSets}.`,
    metrics: { comparisons, operations },
  });

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      size: n,
      elements: cloneDsuElements(elements),
      sets: computeDsuClusters(elements, n),
      activeElementId: null,
      unionRoots: null,
      numSets: newNumSets,
      phase: 'complete',
      operationName: `union(${xId}, ${yId}) Complete (${newNumSets} Sets Remaining)`,
    },
    codeLine: 5,
    explanation: `[1/3 What] Union operation complete!\n[2/3 Why] Combined cluster now has size ${elements[newRoot].size} and rank ${elements[newRoot].rank}.\n[3/3 Next] Ready for next find or union query.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
