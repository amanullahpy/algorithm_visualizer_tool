/**
 * Binary Search Tree (BST) Pure Step Generator & Non-Overlapping Layout Engine
 * 
 * Provides deterministic, immutable step snapshots for:
 * - Insert (with comparison steps and pointer navigation)
 * - Search (with comparison highlighting, found, and not_found)
 * - Delete (leaf, 1 child, and 2 children with inorder successor replacement)
 * - Traversals (Inorder, Preorder, Postorder, Level-order)
 * - Dynamic SVG coordinate calculation guaranteeing zero subtree overlap
 */

import { Step, Metrics } from '../../types';

export interface BSTNode {
  id: string;
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
  x?: number;
  y?: number;
}

export interface BSTState {
  root: BSTNode | null;
  activeNodeId: string | null;
  comparedNodeId: string | null;
  visitedNodeIds: string[];
  traversalOrder: number[];
  targetValue?: number;
  found: boolean;
  operation: 'idle' | 'insert' | 'delete' | 'search' | 'inorder' | 'preorder' | 'postorder' | 'levelorder';
  message?: string;
  totalNodes: number;
  maxDepth: number;
  viewBox?: { width: number; height: number };
}

/** Deep clone a BST tree */
export function cloneBSTNode(node: BSTNode | null): BSTNode | null {
  if (!node) return null;
  return {
    id: node.id,
    value: node.value,
    x: node.x,
    y: node.y,
    left: cloneBSTNode(node.left),
    right: cloneBSTNode(node.right),
  };
}

/** Deep clone BSTState */
export function cloneBSTState(state: BSTState): BSTState {
  return {
    root: cloneBSTNode(state.root),
    activeNodeId: state.activeNodeId,
    comparedNodeId: state.comparedNodeId,
    visitedNodeIds: [...state.visitedNodeIds],
    traversalOrder: [...state.traversalOrder],
    targetValue: state.targetValue,
    found: state.found,
    operation: state.operation,
    message: state.message,
    totalNodes: state.totalNodes,
    maxDepth: state.maxDepth,
    viewBox: state.viewBox ? { ...state.viewBox } : undefined,
  };
}

/**
 * Dynamic Coordinate Calculator:
 * Uses In-Order Indexing for X coordinates and Depth for Y coordinates.
 * This mathematically guarantees ZERO subtree overlaps across any tree topology!
 */
export function computeTreeLayout(
  root: BSTNode | null,
  horizontalSpacing: number = 70,
  levelHeight: number = 75
): { root: BSTNode | null; totalNodes: number; maxDepth: number; width: number; height: number } {
  if (!root) {
    return { root: null, totalNodes: 0, maxDepth: 0, width: 400, height: 250 };
  }

  let inorderIndex = 0;
  let maxDepth = 0;

  // 1. Assign inorder indices and depths
  function traverse(node: BSTNode | null, depth: number) {
    if (!node) return;
    if (depth > maxDepth) maxDepth = depth;

    traverse(node.left, depth + 1);
    node.x = (inorderIndex + 1) * horizontalSpacing;
    node.y = (depth + 1) * levelHeight;
    inorderIndex++;
    traverse(node.right, depth + 1);
  }

  traverse(root, 0);

  const totalWidth = Math.max(450, (inorderIndex + 1) * horizontalSpacing + 60);
  const totalHeight = Math.max(300, (maxDepth + 2) * levelHeight + 40);

  return {
    root,
    totalNodes: inorderIndex,
    maxDepth,
    width: totalWidth,
    height: totalHeight,
  };
}

/** Recompute layout for an entire BST state */
export function refreshBSTLayout(state: BSTState): void {
  const layout = computeTreeLayout(state.root);
  state.root = layout.root;
  state.totalNodes = layout.totalNodes;
  state.maxDepth = layout.maxDepth;
  state.viewBox = { width: layout.width, height: layout.height };
}

/** Create a BST from an array of numbers */
export function createBSTFromValues(values: number[]): BSTState {
  let root: BSTNode | null = null;

  function insert(node: BSTNode | null, val: number): BSTNode {
    if (!node) {
      return {
        id: `node-${val}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        value: val,
        left: null,
        right: null,
      };
    }
    if (val < node.value) {
      node.left = insert(node.left, val);
    } else if (val > node.value) {
      node.right = insert(node.right, val);
    }
    return node;
  }

  for (const v of values) {
    root = insert(root, v);
  }

  const layout = computeTreeLayout(root);
  return {
    root: layout.root,
    activeNodeId: null,
    comparedNodeId: null,
    visitedNodeIds: [],
    traversalOrder: [],
    found: false,
    operation: 'idle',
    totalNodes: layout.totalNodes,
    maxDepth: layout.maxDepth,
    viewBox: { width: layout.width, height: layout.height },
    message: `BST initialized with ${layout.totalNodes} nodes.`,
  };
}

/**
 * Step generator for BST Insert
 */
export function generateBSTInsertSteps(
  initialState: BSTState,
  value: number
): Step<BSTState>[] {
  const steps: Step<BSTState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneBSTState(initialState);
  currentState.operation = 'insert';
  currentState.targetValue = value;
  currentState.visitedNodeIds = [];
  currentState.activeNodeId = null;
  currentState.comparedNodeId = null;

  // Step 1: Start
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBSTState(currentState),
    pointers: { target: value },
    codeLine: 1,
    explanation: `Beginning BST insertion for value ${value}.`,
    metrics: { ...metrics },
  });

  const newNodeId = `node-${value}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const newNode: BSTNode = {
    id: newNodeId,
    value,
    left: null,
    right: null,
  };

  if (!currentState.root) {
    currentState.root = newNode;
    refreshBSTLayout(currentState);
    currentState.activeNodeId = newNodeId;
    currentState.visitedNodeIds = [newNodeId];
    metrics = { ...metrics, operations: metrics.operations + 1 };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBSTState(currentState),
      pointers: { root: newNodeId },
      codeLine: 2,
      explanation: `Tree was empty. Created root node [${value}].`,
      metrics: { ...metrics },
    });

    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  let curr: BSTNode | null = currentState.root;
  let parent: BSTNode | null = null;
  let direction: 'left' | 'right' = 'left';

  while (curr) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
    currentState.activeNodeId = curr.id;
    currentState.comparedNodeId = curr.id;
    currentState.visitedNodeIds.push(curr.id);

    if (value === curr.value) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 3,
        explanation: `Value ${value} already exists in BST (at node [${curr.value}]). Duplicate ignored.`,
        metrics: { ...metrics },
      });
      steps.forEach(s => (s.totalSteps = steps.length));
      return steps;
    }

    if (value < curr.value) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 4,
        explanation: `${value} < ${curr.value}: Navigating to LEFT subtree.`,
        metrics: { ...metrics },
      });
      parent = curr;
      direction = 'left';
      curr = curr.left;
    } else {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 5,
        explanation: `${value} > ${curr.value}: Navigating to RIGHT subtree.`,
        metrics: { ...metrics },
      });
      parent = curr;
      direction = 'right';
      curr = curr.right;
    }
  }

  // Insert under parent
  if (parent) {
    if (direction === 'left') {
      parent.left = newNode;
    } else {
      parent.right = newNode;
    }
  }

  refreshBSTLayout(currentState);
  currentState.activeNodeId = newNodeId;
  currentState.comparedNodeId = null;
  currentState.visitedNodeIds.push(newNodeId);
  metrics = { ...metrics, operations: metrics.operations + 1 };

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneBSTState(currentState),
    pointers: { inserted: newNodeId, parent: parent?.id ?? 'none' },
    codeLine: 6,
    explanation: `Successfully inserted node [${value}] as ${direction.toUpperCase()} child of [${parent?.value}]. Non-overlapping layout recomputed.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for BST Search
 */
export function generateBSTSearchSteps(
  initialState: BSTState,
  target: number
): Step<BSTState>[] {
  const steps: Step<BSTState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneBSTState(initialState);
  currentState.operation = 'search';
  currentState.targetValue = target;
  currentState.visitedNodeIds = [];
  currentState.activeNodeId = null;
  currentState.comparedNodeId = null;
  currentState.found = false;

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBSTState(currentState),
    pointers: { target },
    codeLine: 1,
    explanation: `Searching for target value ${target} in BST.`,
    metrics: { ...metrics },
  });

  let curr = currentState.root;

  while (curr) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
    currentState.activeNodeId = curr.id;
    currentState.comparedNodeId = curr.id;
    currentState.visitedNodeIds.push(curr.id);

    if (curr.value === target) {
      currentState.found = true;
      currentState.message = `Target ${target} found!`;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: cloneBSTState(currentState),
        pointers: { found: curr.id },
        codeLine: 2,
        explanation: `Target value ${target} found at node [${curr.value}]!`,
        metrics: { ...metrics },
      });
      steps.forEach(s => (s.totalSteps = steps.length));
      return steps;
    }

    if (target < curr.value) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 3,
        explanation: `${target} < ${curr.value}: Moving to LEFT child.`,
        metrics: { ...metrics },
      });
      curr = curr.left;
    } else {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 4,
        explanation: `${target} > ${curr.value}: Moving to RIGHT child.`,
        metrics: { ...metrics },
      });
      curr = curr.right;
    }
  }

  currentState.activeNodeId = null;
  currentState.comparedNodeId = null;
  currentState.message = `Target ${target} not found in BST.`;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'not_found',
    state: cloneBSTState(currentState),
    pointers: {},
    codeLine: 5,
    explanation: `Reached NULL pointer. Target value ${target} does not exist in the BST.`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for BST Delete
 */
export function generateBSTDeleteSteps(
  initialState: BSTState,
  target: number
): Step<BSTState>[] {
  const steps: Step<BSTState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneBSTState(initialState);
  currentState.operation = 'delete';
  currentState.targetValue = target;
  currentState.visitedNodeIds = [];

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBSTState(currentState),
    pointers: { target },
    codeLine: 1,
    explanation: `Beginning deletion of value ${target} from BST.`,
    metrics: { ...metrics },
  });

  // Locate node to delete
  let curr = currentState.root;
  let parent: BSTNode | null = null;
  let isLeftChild = false;

  while (curr && curr.value !== target) {
    metrics = { ...metrics, comparisons: metrics.comparisons + 1 };
    parent = curr;
    currentState.activeNodeId = curr.id;
    currentState.visitedNodeIds.push(curr.id);

    if (target < curr.value) {
      isLeftChild = true;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 2,
        explanation: `${target} < ${curr.value}: Searching in left subtree.`,
        metrics: { ...metrics },
      });
      curr = curr.left;
    } else {
      isLeftChild = false;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: cloneBSTState(currentState),
        pointers: { current: curr.id },
        codeLine: 3,
        explanation: `${target} > ${curr.value}: Searching in right subtree.`,
        metrics: { ...metrics },
      });
      curr = curr.right;
    }
  }

  if (!curr) {
    currentState.activeNodeId = null;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: cloneBSTState(currentState),
      pointers: {},
      codeLine: 4,
      explanation: `Value ${target} was not found in BST. Deletion aborted.`,
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  currentState.activeNodeId = curr.id;
  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'found',
    state: cloneBSTState(currentState),
    pointers: { targetNode: curr.id },
    codeLine: 5,
    explanation: `Located target node [${curr.value}] to delete.`,
    metrics: { ...metrics },
  });

  // Case 1: Leaf node (no children)
  if (!curr.left && !curr.right) {
    if (!parent) {
      currentState.root = null;
    } else if (isLeftChild) {
      parent.left = null;
    } else {
      parent.right = null;
    }
    refreshBSTLayout(currentState);
    currentState.activeNodeId = null;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBSTState(currentState),
      pointers: {},
      codeLine: 6,
      explanation: `Case 1: Target node [${target}] was a leaf node. Successfully removed.`,
      metrics: { ...metrics },
    });
  }
  // Case 2: One child (has right child only)
  else if (!curr.left) {
    if (!parent) {
      currentState.root = curr.right;
    } else if (isLeftChild) {
      parent.left = curr.right;
    } else {
      parent.right = curr.right;
    }
    refreshBSTLayout(currentState);
    currentState.activeNodeId = null;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBSTState(currentState),
      pointers: {},
      codeLine: 7,
      explanation: `Case 2: Node [${target}] had only right child. Replaced node with its right child [${curr.right?.value}].`,
      metrics: { ...metrics },
    });
  }
  // Case 2: One child (has left child only)
  else if (!curr.right) {
    if (!parent) {
      currentState.root = curr.left;
    } else if (isLeftChild) {
      parent.left = curr.left;
    } else {
      parent.right = curr.left;
    }
    refreshBSTLayout(currentState);
    currentState.activeNodeId = null;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBSTState(currentState),
      pointers: {},
      codeLine: 8,
      explanation: `Case 2: Node [${target}] had only left child. Replaced node with its left child [${curr.left.value}].`,
      metrics: { ...metrics },
    });
  }
  // Case 3: Two children
  else {
    // Find in-order successor (smallest in right subtree)
    let successorParent: BSTNode = curr;
    let successor: BSTNode = curr.right;

    while (successor.left) {
      successorParent = successor;
      successor = successor.left;
    }

    currentState.comparedNodeId = successor.id;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'move',
      state: cloneBSTState(currentState),
      pointers: { targetNode: curr.id, successor: successor.id },
      codeLine: 9,
      explanation: `Case 3: Node [${target}] has two children. Found in-order successor [${successor.value}].`,
      metrics: { ...metrics },
    });

    // Copy value from successor to target node
    curr.value = successor.value;

    // Delete successor node
    if (successorParent !== curr) {
      successorParent.left = successor.right;
    } else {
      successorParent.right = successor.right;
    }

    refreshBSTLayout(currentState);
    currentState.activeNodeId = curr.id;
    currentState.comparedNodeId = null;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBSTState(currentState),
      pointers: { targetNode: curr.id },
      codeLine: 10,
      explanation: `Replaced [${target}] with in-order successor [${successor.value}] and unlinked successor node.`,
      metrics: { ...metrics },
    });
  }

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}

/**
 * Step generator for BST Traversals (Inorder, Preorder, Postorder, Level-order)
 */
export function generateBSTTraversalSteps(
  initialState: BSTState,
  traversalType: 'inorder' | 'preorder' | 'postorder' | 'levelorder'
): Step<BSTState>[] {
  const steps: Step<BSTState>[] = [];
  let metrics: Metrics = { comparisons: 0, operations: 0 };
  let currentState = cloneBSTState(initialState);
  currentState.operation = traversalType;
  currentState.visitedNodeIds = [];
  currentState.traversalOrder = [];
  currentState.activeNodeId = null;
  currentState.comparedNodeId = null;

  metrics = { ...metrics, operations: metrics.operations + 1 };
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'start',
    state: cloneBSTState(currentState),
    pointers: {},
    codeLine: 1,
    explanation: `Beginning ${traversalType.toUpperCase()} traversal of BST.`,
    metrics: { ...metrics },
  });

  if (!currentState.root) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'complete',
      state: cloneBSTState(currentState),
      pointers: {},
      codeLine: 2,
      explanation: 'Tree is empty. Traversal complete.',
      metrics: { ...metrics },
    });
    steps.forEach(s => (s.totalSteps = steps.length));
    return steps;
  }

  if (traversalType === 'levelorder') {
    const queue: BSTNode[] = [currentState.root];
    while (queue.length > 0) {
      const node = queue.shift()!;
      metrics = { ...metrics, operations: metrics.operations + 1 };
      currentState.activeNodeId = node.id;
      currentState.visitedNodeIds.push(node.id);
      currentState.traversalOrder.push(node.value);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'traverse',
        state: cloneBSTState(currentState),
        pointers: { current: node.id },
        codeLine: 3,
        explanation: `Visited node [${node.value}] (Level-order position ${currentState.traversalOrder.length}).`,
        metrics: { ...metrics },
      });

      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
  } else {
    let traverse: (node: BSTNode | null) => void;

    const visit = (node: BSTNode): void => {
      metrics = { ...metrics, operations: metrics.operations + 1 };
      currentState.activeNodeId = node.id;
      currentState.visitedNodeIds.push(node.id);
      currentState.traversalOrder.push(node.value);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'traverse',
        state: cloneBSTState(currentState),
        pointers: { current: node.id },
        codeLine: 4,
        explanation: `Visited node [${node.value}] in ${traversalType} order. Sequence: [${currentState.traversalOrder.join(', ')}].`,
        metrics: { ...metrics },
      });
    };

    traverse = (node: BSTNode | null): void => {
      if (!node) return;

      if (traversalType === 'preorder') {
        visit(node);
        traverse(node.left);
        traverse(node.right);
      } else if (traversalType === 'inorder') {
        traverse(node.left);
        visit(node);
        traverse(node.right);
      } else if (traversalType === 'postorder') {
        traverse(node.left);
        traverse(node.right);
        visit(node);
      }
    };

    traverse(currentState.root);
  }

  currentState.activeNodeId = null;
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: cloneBSTState(currentState),
    pointers: {},
    codeLine: 5,
    explanation: `${traversalType.toUpperCase()} traversal completed! Sequence: [${currentState.traversalOrder.join(', ')}].`,
    metrics: { ...metrics },
  });

  steps.forEach(s => (s.totalSteps = steps.length));
  return steps;
}
