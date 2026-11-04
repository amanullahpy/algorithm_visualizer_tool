/**
 * B-Tree Pure Step Generator & SVG Layout Calculator
 * 
 * Provides deterministic, immutable step snapshots for:
 * - Insert (proactive splitting of full nodes with degree t)
 * - Search (binary/linear search within node and recursive child navigation)
 * - In-order Traversal
 * - Dynamic SVG layout calculator for multi-key nodes
 */

import { Step, Metrics } from '../../types';

export interface BTreeNodeData {
  id: string;
  keys: number[];
  isLeaf: boolean;
  children: BTreeNodeData[];
  x?: number;
  y?: number;
  width?: number;
}

export interface BTreeState {
  root: BTreeNodeData | null;
  degree: number; // minimum degree t (default 2: 2-3-4 tree)
  activeNodeId: string | null;
  activeKeyIndex?: number | null;
  visitedNodeIds: string[];
  traversalOrder: number[];
  targetKey?: number;
  found: boolean;
  operation: 'idle' | 'insert' | 'search' | 'traverse';
  message?: string;
  viewBox?: { width: number; height: number };
}

export function cloneBTreeNode(node: BTreeNodeData | null): BTreeNodeData | null {
  if (!node) return null;
  return {
    id: node.id,
    keys: [...node.keys],
    isLeaf: node.isLeaf,
    children: node.children.map(c => cloneBTreeNode(c)!),
    x: node.x,
    y: node.y,
    width: node.width,
  };
}

export function cloneBTreeState(state: BTreeState): BTreeState {
  return {
    root: cloneBTreeNode(state.root),
    degree: state.degree,
    activeNodeId: state.activeNodeId,
    activeKeyIndex: state.activeKeyIndex,
    visitedNodeIds: [...state.visitedNodeIds],
    traversalOrder: [...state.traversalOrder],
    targetKey: state.targetKey,
    found: state.found,
    operation: state.operation,
    message: state.message,
    viewBox: state.viewBox ? { ...state.viewBox } : undefined,
  };
}

/** Compute dynamic layout for B-Tree nodes */
export function computeBTreeLayout(
  root: BTreeNodeData | null,
  levelHeight: number = 90
): { root: BTreeNodeData | null; width: number; height: number } {
  if (!root) {
    return { root: null, width: 500, height: 300 };
  }

  let currentX = 50;
  let maxDepth = 0;

  // Post-order placement for non-overlapping multi-key nodes
  function layoutNode(node: BTreeNodeData, depth: number) {
    if (depth > maxDepth) maxDepth = depth;
    const keyWidth = 36;
    const padding = 16;
    const nodeWidth = Math.max(70, node.keys.length * keyWidth + padding);
    node.width = nodeWidth;

    if (node.isLeaf) {
      node.x = currentX + nodeWidth / 2;
      currentX += nodeWidth + 40;
    } else {
      for (const child of node.children) {
        layoutNode(child, depth + 1);
      }
      if (node.children.length > 0) {
        const firstChildX = node.children[0].x!;
        const lastChildX = node.children[node.children.length - 1].x!;
        node.x = (firstChildX + lastChildX) / 2;
      } else {
        node.x = currentX + nodeWidth / 2;
        currentX += nodeWidth + 40;
      }
    }
    node.y = (depth + 1) * levelHeight;
  }

  layoutNode(root, 0);

  const totalWidth = Math.max(500, currentX + 60);
  const totalHeight = Math.max(300, (maxDepth + 2) * levelHeight + 30);

  return { root, width: totalWidth, height: totalHeight };
}

export function refreshBTreeLayout(state: BTreeState): void {
  const layout = computeBTreeLayout(state.root);
  state.root = layout.root;
  state.viewBox = { width: layout.width, height: layout.height };
}

export function createBTree(degree: number = 2, initialKeys: number[] = []): BTreeState {
  let state: BTreeState = {
    root: null,
    degree,
    activeNodeId: null,
    activeKeyIndex: null,
    visitedNodeIds: [],
    traversalOrder: [],
    found: false,
    operation: 'idle',
    message: `Initialized B-Tree (degree t = ${degree}).`,
    viewBox: { width: 500, height: 300 },
  };

  for (const k of initialKeys) {
    const steps = generateBTreeInsertSteps(state, k);
    if (steps.length > 0) {
      state = steps[steps.length - 1].state;
    }
  }

  refreshBTreeLayout(state);
  return state;
}

/**
 * Step generator for B-Tree Insert
 */
export function generateBTreeInsertSteps(
  initialState: BTreeState,
  key: number
): Step<BTreeState>[] {
  const steps: Step<BTreeState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  const t = initialState.degree;
  const maxKeys = 2 * t - 1;

  let currentState = cloneBTreeState(initialState);
  currentState.operation = 'insert';
  currentState.targetKey = key;
  currentState.visitedNodeIds = [];

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBTreeState(currentState),
    pointers: { targetKey: key },
    codeLine: 1,
    explanation: `Starting B-Tree insertion of key ${key} (minimum degree t = ${t}, max keys per node = ${maxKeys}).`,
    metrics: { ...metrics },
  });

  if (!currentState.root) {
    const rootId = `btree-node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    currentState.root = {
      id: rootId,
      keys: [key],
      isLeaf: true,
      children: [],
    };
    refreshBTreeLayout(currentState);
    currentState.activeNodeId = rootId;
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBTreeState(currentState),
      pointers: { root: rootId },
      codeLine: 2,
      explanation: `Tree was empty. Created root node with key [${key}].`,
      metrics: { ...metrics },
    });

    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  // Helper to split child
  function splitChild(parent: BTreeNodeData, i: number, child: BTreeNodeData) {
    const rightId = `btree-node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const rightChild: BTreeNodeData = {
      id: rightId,
      keys: child.keys.slice(t),
      isLeaf: child.isLeaf,
      children: child.isLeaf ? [] : child.children.slice(t),
    };

    const medianKey = child.keys[t - 1];
    child.keys = child.keys.slice(0, t - 1);
    if (!child.isLeaf) {
      child.children = child.children.slice(0, t);
    }

    parent.children.splice(i + 1, 0, rightChild);
    parent.keys.splice(i, 0, medianKey);

    refreshBTreeLayout(currentState);
    metrics = { ...metrics, operations: metrics.operations + 1 };
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'split',
      state: cloneBTreeState(currentState),
      pointers: { parent: parent.id, promotedKey: medianKey },
      codeLine: 3,
      explanation: `Node reached maximum capacity (${maxKeys} keys). Split node around median [${medianKey}], promoting it to parent.`,
      metrics: { ...metrics },
    });
  }

  // Check if root is full
  if (currentState.root.keys.length === maxKeys) {
    const newRootId = `btree-node-root-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newRoot: BTreeNodeData = {
      id: newRootId,
      keys: [],
      isLeaf: false,
      children: [currentState.root],
    };

    splitChild(newRoot, 0, currentState.root);
    currentState.root = newRoot;
    refreshBTreeLayout(currentState);
  }

  // Insert into non-full node
  function insertNonFull(node: BTreeNodeData) {
    metrics = { ...metrics, operations: metrics.operations + 1 };
    currentState.activeNodeId = node.id;
    currentState.visitedNodeIds.push(node.id);

    let i = node.keys.length - 1;

    if (node.isLeaf) {
      // Find position and insert key
      while (i >= 0 && key < node.keys[i]) {
        metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
        i--;
      }

      if (i >= 0 && node.keys[i] === key) {
        // Duplicate key
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'compare',
          state: cloneBTreeState(currentState),
          pointers: { node: node.id },
          codeLine: 4,
          explanation: `Key ${key} already exists in B-Tree node [${node.keys.join(', ')}]. Duplicate ignored.`,
          metrics: { ...metrics },
        });
        return;
      }

      node.keys.splice(i + 1, 0, key);
      refreshBTreeLayout(currentState);
      currentState.activeKeyIndex = i + 1;

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'complete',
        state: cloneBTreeState(currentState),
        pointers: { node: node.id },
        codeLine: 5,
        explanation: `Inserted key [${key}] into leaf node. Node keys: [${node.keys.join(', ')}].`,
        metrics: { ...metrics },
      });
    } else {
      while (i >= 0 && key < node.keys[i]) {
        metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
        i--;
      }

      if (i >= 0 && node.keys[i] === key) {
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'compare',
          state: cloneBTreeState(currentState),
          pointers: { node: node.id },
          codeLine: 4,
          explanation: `Key ${key} already exists in internal node [${node.keys.join(', ')}]. Duplicate ignored.`,
          metrics: { ...metrics },
        });
        return;
      }

      i++;
      let child = node.children[i];

      // Proactive split if child is full
      if (child.keys.length === maxKeys) {
        splitChild(node, i, child);
        if (key > node.keys[i]) {
          i++;
        }
      }

      insertNonFull(node.children[i]);
    }
  }

  insertNonFull(currentState.root);
  currentState.activeNodeId = null;
  currentState.activeKeyIndex = null;

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for B-Tree Search
 */
export function generateBTreeSearchSteps(
  initialState: BTreeState,
  targetKey: number
): Step<BTreeState>[] {
  const steps: Step<BTreeState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneBTreeState(initialState);
  currentState.operation = 'search';
  currentState.targetKey = targetKey;
  currentState.visitedNodeIds = [];
  currentState.found = false;

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBTreeState(currentState),
    pointers: { targetKey },
    codeLine: 1,
    explanation: `Searching for key ${targetKey} in B-Tree.`,
    metrics: { ...metrics },
  });

  if (!currentState.root) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneBTreeState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: 'B-Tree is empty.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  let curr: BTreeNodeData | null = currentState.root;

  while (curr) {
    metrics = { ...metrics, operations: metrics.operations + 1 };
    currentState.activeNodeId = curr.id;
    currentState.visitedNodeIds.push(curr.id);

    let i = 0;
    while (i < curr.keys.length && targetKey > curr.keys[i]) {
      metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
      i++;
    }

    if (i < curr.keys.length && targetKey === curr.keys[i]) {
      currentState.found = true;
      currentState.activeKeyIndex = i;
      currentState.message = `Target key ${targetKey} found!`;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: cloneBTreeState(currentState),
        pointers: { node: curr.id, keyIndex: i },
        codeLine: 3,
        explanation: `Key ${targetKey} found in node at index ${i}! Keys: [${curr.keys.join(', ')}].`,
        metrics: { ...metrics },
      });
      steps.forEach(s => (s.totalSteps = steps.length));
      return steps;
    }

    if (curr.isLeaf) {
      break;
    }

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'traverse',
      state: cloneBTreeState(currentState),
      pointers: { node: curr.id, childIndex: i },
      codeLine: 4,
      explanation: `Navigating to child ${i} of node [${curr.keys.join(', ')}].`,
      metrics: { ...metrics },
    });

    curr = curr.children[i];
  }

  currentState.activeNodeId = null;
  currentState.activeKeyIndex = null;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'not_found',
    state: cloneBTreeState(currentState),
    pointers: {},
    codeLine: 5,
    explanation: `Key ${targetKey} not found in B-Tree.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for B-Tree In-order Traversal
 */
export function generateBTreeTraverseSteps(
  initialState: BTreeState
): Step<BTreeState>[] {
  const steps: Step<BTreeState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneBTreeState(initialState);
  currentState.operation = 'traverse';
  currentState.visitedNodeIds = [];
  currentState.traversalOrder = [];

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBTreeState(currentState),
    pointers: {},
    codeLine: 1,
    explanation: 'Beginning In-Order Traversal of B-Tree.',
    metrics: { ...metrics },
  });

  if (!currentState.root) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBTreeState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: 'Tree is empty.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  function traverse(node: BTreeNodeData) {
    currentState.activeNodeId = node.id;
    currentState.visitedNodeIds.push(node.id);

    let i = 0;
    for (i = 0; i < node.keys.length; i++) {
      if (!node.isLeaf && node.children[i]) {
        traverse(node.children[i]);
      }

      const key = node.keys[i];
      currentState.activeKeyIndex = i;
      currentState.traversalOrder.push(key);
      metrics = { ...metrics, operations: metrics.operations + 1 };

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'traverse',
        state: cloneBTreeState(currentState),
        pointers: { node: node.id, keyIndex: i },
        codeLine: 3,
        explanation: `Visited key [${key}]. Order so far: [${currentState.traversalOrder.join(', ')}].`,
        metrics: { ...metrics },
      });
    }

    if (!node.isLeaf && node.children[i]) {
      traverse(node.children[i]);
    }
  }

  traverse(currentState.root);
  currentState.activeNodeId = null;
  currentState.activeKeyIndex = null;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneBTreeState(currentState),
    pointers: {},
    codeLine: 4,
    explanation: `B-Tree traversal complete. Total keys: ${currentState.traversalOrder.length}. Order: [${currentState.traversalOrder.join(', ')}].`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
