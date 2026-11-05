import { Step } from '../../types';

export interface AVLNodeData {
  id: string;
  key: number;
  height: number;
  balanceFactor: number;
  leftId: string | null;
  rightId: string | null;
  x?: number;
  y?: number;
}

export interface AVLTreeState {
  nodes: Record<string, AVLNodeData>;
  rootId: string | null;
  highlightNodeIds?: string[];
  imbalancedNodeId?: string | null;
  rotationType?: 'LL' | 'RR' | 'LR' | 'RL' | null;
  phase?: 'searching' | 'inserting' | 'deleting' | 'rebalancing' | 'rotating' | 'complete';
  operationName?: string;
}

// Helpers
function getHeight(nodes: Record<string, AVLNodeData>, id: string | null): number {
  if (!id || !nodes[id]) return 0;
  return nodes[id].height;
}

function updateNodeMeta(nodes: Record<string, AVLNodeData>, id: string) {
  const node = nodes[id];
  if (!node) return;
  const lh = getHeight(nodes, node.leftId);
  const rh = getHeight(nodes, node.rightId);
  node.height = 1 + Math.max(lh, rh);
  node.balanceFactor = lh - rh;
}

// Layout coordinate computer for SVG rendering
export function layoutAVLTree(
  nodes: Record<string, AVLNodeData>,
  rootId: string | null,
  width: number = 700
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
    node.y = depth * 70 + 40;

    assignPositions(node.leftId, depth + 1, leftBound, node.x);
    assignPositions(node.rightId, depth + 1, node.x, rightBound);
  }

  assignPositions(rootId, 0, 0, width);
}

function cloneNodes(nodes: Record<string, AVLNodeData>): Record<string, AVLNodeData> {
  const cloned: Record<string, AVLNodeData> = {};
  for (const [k, v] of Object.entries(nodes)) {
    cloned[k] = { ...v };
  }
  return cloned;
}

/**
 * Creates initial balanced AVL tree from values.
 */
export function createAVLFromValues(values: number[]): AVLTreeState {
  let state: AVLTreeState = { nodes: {}, rootId: null };
  for (const val of values) {
    const steps = generateAVLInsertSteps(state, val);
    if (steps.length > 0) {
      state = steps[steps.length - 1].state;
    }
  }
  return state;
}

/**
 * Generates steps for AVL Tree Insert with automatic self-balancing rotations.
 */
export function generateAVLInsertSteps(
  currentState: AVLTreeState,
  key: number
): Step<AVLTreeState>[] {
  const steps: Step<AVLTreeState>[] = [];
  const nodes = cloneNodes(currentState.nodes);
  let rootId = currentState.rootId;

  let comparisons = 0;
  let operations = 0;

  // Case: Empty tree
  if (!rootId || !nodes[rootId]) {
    const newId = `node_${key}_${Date.now()}`;
    nodes[newId] = {
      id: newId,
      key,
      height: 1,
      balanceFactor: 0,
      leftId: null,
      rightId: null,
    };
    rootId = newId;
    layoutAVLTree(nodes, rootId);

    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'insert',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [newId],
        phase: 'complete',
        operationName: `Inserted Root (${key})`,
      },
      activeIndices: [key],
      codeLine: 1,
      explanation: `[1/3 What] Inserted node (${key}) as the root of the AVL Tree.\n[2/3 Why] Tree was empty; root has height 1 and balance factor 0.\n[3/3 Next] AVL balance invariant strictly satisfied.`,
      metrics: { comparisons: 0, operations: 1 },
    });
    return steps;
  }

  // 1. BST Search path down to insertion leaf
  let currId: string = rootId;
  const pathIds: string[] = [];

  while (currId) {
    pathIds.push(currId);
    comparisons++;
    operations++;
    const currNode = nodes[currId];

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [currId],
        phase: 'searching',
        operationName: `Compare ${key} with Node (${currNode.key})`,
      },
      codeLine: 2,
      explanation: `[1/3 What] Comparing incoming key ${key} with current node (${currNode.key}).\n[2/3 Why] AVL tree obeys standard BST ordering (left < key < right).\n[3/3 Next] ${
        key < currNode.key
          ? `Key is smaller; navigate to left child (${currNode.leftId ? nodes[currNode.leftId].key : 'vacant leaf'}).`
          : key > currNode.key
          ? `Key is larger; navigate to right child (${currNode.rightId ? nodes[currNode.rightId].key : 'vacant leaf'}).`
          : 'Duplicate key detected; node already exists.'
      }`,
      metrics: { comparisons, operations },
    });

    if (key === currNode.key) {
      // Duplicate key: return early
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'complete',
        state: {
          nodes: cloneNodes(nodes),
          rootId,
          highlightNodeIds: [currId],
          phase: 'complete',
          operationName: `Duplicate Key (${key})`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Key (${key}) already exists in the AVL Tree.\n[2/3 Why] Binary Search Trees enforce distinct keys.\n[3/3 Next] Tree structure preserved without modification.`,
        metrics: { comparisons, operations },
      });
      const total = steps.length;
      steps.forEach((s) => (s.totalSteps = total));
      return steps;
    }

    if (key < currNode.key) {
      if (!currNode.leftId) {
        // Found insertion slot
        const newId = `node_${key}_${Date.now()}`;
        nodes[newId] = {
          id: newId,
          key,
          height: 1,
          balanceFactor: 0,
          leftId: null,
          rightId: null,
        };
        currNode.leftId = newId;
        pathIds.push(newId);
        layoutAVLTree(nodes, rootId);

        operations++;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'insert',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [newId],
            phase: 'inserting',
            operationName: `Insert (${key}) as Left Child of (${currNode.key})`,
          },
          codeLine: 3,
          explanation: `[1/3 What] Inserted new node (${key}) as the left child of (${currNode.key}).\n[2/3 Why] Reached empty slot satisfying BST ordering.\n[3/3 Next] Trace back up ancestor path to update heights and verify AVL balance factors.`,
          metrics: { comparisons, operations },
        });
        break;
      } else {
        currId = currNode.leftId;
      }
    } else {
      if (!currNode.rightId) {
        // Found insertion slot
        const newId = `node_${key}_${Date.now()}`;
        nodes[newId] = {
          id: newId,
          key,
          height: 1,
          balanceFactor: 0,
          leftId: null,
          rightId: null,
        };
        currNode.rightId = newId;
        pathIds.push(newId);
        layoutAVLTree(nodes, rootId);

        operations++;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'insert',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [newId],
            phase: 'inserting',
            operationName: `Insert (${key}) as Right Child of (${currNode.key})`,
          },
          codeLine: 3,
          explanation: `[1/3 What] Inserted new node (${key}) as the right child of (${currNode.key}).\n[2/3 Why] Reached empty slot satisfying BST ordering.\n[3/3 Next] Trace back up ancestor path to update heights and verify AVL balance factors.`,
          metrics: { comparisons, operations },
        });
        break;
      } else {
        currId = currNode.rightId;
      }
    }
  }

  // 2. Unwind ancestor stack: update heights and check balance factors
  // Recursive rotation logic on subtree
  function balanceSubtree(subRootId: string): string {
    updateNodeMeta(nodes, subRootId);
    const node = nodes[subRootId];
    const bf = node.balanceFactor;

    // Check imbalance
    if (bf > 1) {
      // Left heavy
      const leftChild = nodes[node.leftId!];
      if (leftChild.balanceFactor >= 0) {
        // Left-Left (LL) -> Right Rotation
        operations++;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.leftId!],
            imbalancedNodeId: subRootId,
            rotationType: 'LL',
            phase: 'rebalancing',
            operationName: `LL Imbalance at (${node.key}) [BF = ${bf}]`,
          },
          codeLine: 4,
          explanation: `[1/3 What] LL Imbalance detected at node (${node.key}): Balance Factor = ${bf} > 1 and left child BF ≥ 0.\n[2/3 Why] Left subtree is 2 levels taller than right subtree.\n[3/3 Next] Perform single Right Rotation on (${node.key}) to restore balance.`,
          metrics: { comparisons, operations },
        });

        const rotatedId = rightRotate(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'LL',
            phase: 'rotating',
            operationName: `Right Rotation (LL) on (${node.key}) Complete`,
          },
          codeLine: 5,
          explanation: `[1/3 What] Right Rotation completed: (${nodes[rotatedId].key}) is now the subtree root.\n[2/3 Why] Subtree height reduced by 1; balance factors restored to {-1, 0, 1}.\n[3/3 Next] Continue up the ancestor chain.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      } else {
        // Left-Right (LR) -> Left Rotate left child, then Right Rotate node
        operations += 2;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.leftId!],
            imbalancedNodeId: subRootId,
            rotationType: 'LR',
            phase: 'rebalancing',
            operationName: `LR Imbalance at (${node.key}) [BF = ${bf}]`,
          },
          codeLine: 4,
          explanation: `[1/3 What] LR Imbalance detected at node (${node.key}): Balance Factor = ${bf} > 1 and left child is right-heavy.\n[2/3 Why] Zig-zag insertion shape requires double rotation.\n[3/3 Next] Step 1: Left Rotation on child (${leftChild.key}); Step 2: Right Rotation on (${node.key}).`,
          metrics: { comparisons, operations },
        });

        node.leftId = leftRotate(node.leftId!);
        const rotatedId = rightRotate(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'LR',
            phase: 'rotating',
            operationName: `LR Double Rotation Complete on (${node.key})`,
          },
          codeLine: 5,
          explanation: `[1/3 What] Double rotation (LR) completed: node (${nodes[rotatedId].key}) is new subtree root.\n[2/3 Why] Both left and right subtrees now strictly balanced.\n[3/3 Next] Continue ancestor verification.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      }
    } else if (bf < -1) {
      // Right heavy
      const rightChild = nodes[node.rightId!];
      if (rightChild.balanceFactor <= 0) {
        // Right-Right (RR) -> Left Rotation
        operations++;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.rightId!],
            imbalancedNodeId: subRootId,
            rotationType: 'RR',
            phase: 'rebalancing',
            operationName: `RR Imbalance at (${node.key}) [BF = ${bf}]`,
          },
          codeLine: 4,
          explanation: `[1/3 What] RR Imbalance detected at node (${node.key}): Balance Factor = ${bf} < -1 and right child BF ≤ 0.\n[2/3 Why] Right subtree is 2 levels taller than left subtree.\n[3/3 Next] Perform single Left Rotation on (${node.key}) to restore balance.`,
          metrics: { comparisons, operations },
        });

        const rotatedId = leftRotate(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'RR',
            phase: 'rotating',
            operationName: `Left Rotation (RR) on (${node.key}) Complete`,
          },
          codeLine: 5,
          explanation: `[1/3 What] Left Rotation completed: (${nodes[rotatedId].key}) is now the subtree root.\n[2/3 Why] Subtree height reduced by 1; balance factors restored.\n[3/3 Next] Continue up the ancestor chain.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      } else {
        // Right-Left (RL) -> Right Rotate right child, then Left Rotate node
        operations += 2;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.rightId!],
            imbalancedNodeId: subRootId,
            rotationType: 'RL',
            phase: 'rebalancing',
            operationName: `RL Imbalance at (${node.key}) [BF = ${bf}]`,
          },
          codeLine: 4,
          explanation: `[1/3 What] RL Imbalance detected at node (${node.key}): Balance Factor = ${bf} < -1 and right child is left-heavy.\n[2/3 Why] Zag-zig shape requires double rotation.\n[3/3 Next] Step 1: Right Rotation on child (${rightChild.key}); Step 2: Left Rotation on (${node.key}).`,
          metrics: { comparisons, operations },
        });

        node.rightId = rightRotate(node.rightId!);
        const rotatedId = leftRotate(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'RL',
            phase: 'rotating',
            operationName: `RL Double Rotation Complete on (${node.key})`,
          },
          codeLine: 5,
          explanation: `[1/3 What] Double rotation (RL) completed: node (${nodes[rotatedId].key}) is new subtree root.\n[2/3 Why] Both subtrees now strictly height-balanced.\n[3/3 Next] Continue ancestor verification.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      }
    }

    return subRootId;
  }

  function rightRotate(yId: string): string {
    const y = nodes[yId];
    const xId = y.leftId!;
    const x = nodes[xId];
    const T2 = x.rightId;

    x.rightId = yId;
    y.leftId = T2;

    updateNodeMeta(nodes, yId);
    updateNodeMeta(nodes, xId);

    return xId;
  }

  function leftRotate(xId: string): string {
    const x = nodes[xId];
    const yId = x.rightId!;
    const y = nodes[yId];
    const T2 = y.leftId;

    y.leftId = xId;
    x.rightId = T2;

    updateNodeMeta(nodes, xId);
    updateNodeMeta(nodes, yId);

    return yId;
  }

  // Walk backwards up the path
  let parentSubtreeId: string | null = null;
  for (let i = pathIds.length - 1; i >= 0; i--) {
    const id = pathIds[i];
    const balancedId = balanceSubtree(id);

    if (i === 0) {
      rootId = balancedId;
    } else {
      const parentId = pathIds[i - 1];
      const parent = nodes[parentId];
      if (parent.leftId === id) parent.leftId = balancedId;
      if (parent.rightId === id) parent.rightId = balancedId;
    }
  }

  layoutAVLTree(nodes, rootId);

  // Final Complete Step
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      nodes: cloneNodes(nodes),
      rootId,
      highlightNodeIds: [],
      phase: 'complete',
      operationName: `Insert (${key}) Complete`,
    },
    codeLine: 6,
    explanation: `[1/3 What] Insertion of key (${key}) complete with full AVL height balancing verified.\n[2/3 Why] All nodes strictly satisfy |Balance Factor| ≤ 1.\n[3/3 Next] Tree height guaranteed within 1.44 log₂(n); ready for next operation.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for AVL Tree Deletion with in-order successor resolution
 * and upward self-balancing rotations.
 */
export function generateAVLDeleteSteps(
  currentState: AVLTreeState,
  key: number
): Step<AVLTreeState>[] {
  const steps: Step<AVLTreeState>[] = [];
  const nodes = cloneNodes(currentState.nodes);
  let rootId = currentState.rootId;

  let comparisons = 0;
  let operations = 0;

  if (!rootId || !nodes[rootId]) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'not_found',
      state: {
        nodes: cloneNodes(nodes),
        rootId: null,
        highlightNodeIds: [],
        phase: 'complete',
        operationName: `Delete (${key}) - Tree Empty`,
      },
      codeLine: 1,
      explanation: `[1/3 What] Tree is empty.\n[2/3 Why] Cannot delete key (${key}) from an empty tree.\n[3/3 Next] Operation terminates with zero changes.`,
      metrics: { comparisons: 0, operations: 0 },
    });
    return steps;
  }

  // 1. Search phase to locate target node and record path
  const pathIds: string[] = [];
  let currId: string | null = rootId;
  let targetId: string | null = null;

  while (currId && nodes[currId]) {
    pathIds.push(currId);
    const currNode: AVLNodeData = nodes[currId];
    comparisons++;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [currId],
        phase: 'searching',
        operationName: `Searching for (${key}) at (${currNode.key})`,
      },
      codeLine: 2,
      explanation: `[1/3 What] Comparing delete target key (${key}) with current node (${currNode.key}).\n[2/3 Why] Standard BST search traversal to locate node for deletion.\n[3/3 Next] ${
        key === currNode.key
          ? `Target found! Prepare node removal.`
          : key < currNode.key
          ? `Key is smaller, traverse left child.`
          : `Key is larger, traverse right child.`
      }`,
      metrics: { comparisons, operations },
    });

    if (key === currNode.key) {
      targetId = currId;
      break;
    } else if (key < currNode.key) {
      currId = currNode.leftId;
    } else {
      currId = currNode.rightId;
    }
  }

  if (!targetId) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [],
        phase: 'complete',
        operationName: `Key (${key}) Not Found`,
      },
      codeLine: 3,
      explanation: `[1/3 What] Key (${key}) was not found in the AVL tree.\n[2/3 Why] Reached null pointer without finding a matching key.\n[3/3 Next] No modifications performed.`,
      metrics: { comparisons, operations },
    });
    const total = steps.length;
    steps.forEach((s) => (s.totalSteps = total));
    return steps;
  }

  // Target found
  operations++;
  const targetNode = nodes[targetId];

  let rebalancePathIds: string[] = [];

  if (!targetNode.leftId && !targetNode.rightId) {
    // Leaf node
    const parentId = pathIds.length > 1 ? pathIds[pathIds.length - 2] : null;
    if (!parentId) {
      rootId = null;
    } else {
      const parent = nodes[parentId];
      if (parent.leftId === targetId) parent.leftId = null;
      if (parent.rightId === targetId) parent.rightId = null;
    }
    delete nodes[targetId];
    rebalancePathIds = pathIds.slice(0, -1);

    layoutAVLTree(nodes, rootId);
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: parentId ? [parentId] : [],
        phase: 'deleting',
        operationName: `Deleted Leaf Node (${key})`,
      },
      codeLine: 4,
      explanation: `[1/3 What] Node (${key}) is a leaf with no children.\n[2/3 Why] Can be severed immediately from its parent.\n[3/3 Next] Recompute ancestor heights and rebalance.`,
      metrics: { comparisons, operations },
    });
  } else if (!targetNode.leftId || !targetNode.rightId) {
    // Single child
    const childId = targetNode.leftId || targetNode.rightId!;
    const parentId = pathIds.length > 1 ? pathIds[pathIds.length - 2] : null;

    if (!parentId) {
      rootId = childId;
    } else {
      const parent = nodes[parentId];
      if (parent.leftId === targetId) parent.leftId = childId;
      if (parent.rightId === targetId) parent.rightId = childId;
    }
    delete nodes[targetId];
    rebalancePathIds = pathIds.slice(0, -1);
    rebalancePathIds.push(childId);

    layoutAVLTree(nodes, rootId);
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [childId],
        phase: 'deleting',
        operationName: `Bypassed Node (${key}) with Child (${nodes[childId].key})`,
      },
      codeLine: 4,
      explanation: `[1/3 What] Node (${key}) has exactly one child (${nodes[childId].key}).\n[2/3 Why] Spliced child directly into parent's pointer.\n[3/3 Next] Rebalance ancestors from spliced point up to root.`,
      metrics: { comparisons, operations },
    });
  } else {
    // Two children: find in-order successor (min node in right subtree)
    const succPath: string[] = [];
    let succParentId: string = targetId;
    let succId: string = targetNode.rightId!;

    while (nodes[succId].leftId) {
      succPath.push(succId);
      succParentId = succId;
      succId = nodes[succId].leftId!;
    }
    succPath.push(succId);

    const succNode = nodes[succId];
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'split',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [targetId, succId],
        phase: 'searching',
        operationName: `Found In-Order Successor (${succNode.key}) for (${key})`,
      },
      codeLine: 5,
      explanation: `[1/3 What] Node (${key}) has 2 children. Located in-order successor (${succNode.key}) (smallest in right subtree).\n[2/3 Why] The in-order successor maintains the binary search tree ordering invariant.\n[3/3 Next] Replace (${key}) value with (${succNode.key}) and splice out successor.`,
      metrics: { comparisons, operations },
    });

    targetNode.key = succNode.key;

    const succChildId = succNode.rightId;
    if (succParentId === targetId) {
      targetNode.rightId = succChildId;
    } else {
      nodes[succParentId].leftId = succChildId;
    }
    delete nodes[succId];

    rebalancePathIds = Array.from(new Set([...pathIds, ...succPath.slice(0, -1)]));

    layoutAVLTree(nodes, rootId);
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'delete',
      state: {
        nodes: cloneNodes(nodes),
        rootId,
        highlightNodeIds: [targetId],
        phase: 'deleting',
        operationName: `Replaced (${key}) with Successor (${succNode.key})`,
      },
      codeLine: 6,
      explanation: `[1/3 What] Successor key (${succNode.key}) copied to target position; successor node removed.\n[2/3 Why] Preserves binary search order with successor having at most one child.\n[3/3 Next] Unwind ancestor stack and rebalance tree if any balance factor exceeds ±1.`,
      metrics: { comparisons, operations },
    });
  }

  function rightRotateDel(yId: string): string {
    const y = nodes[yId];
    const xId = y.leftId!;
    const x = nodes[xId];
    const T2 = x.rightId;

    x.rightId = yId;
    y.leftId = T2;

    updateNodeMeta(nodes, yId);
    updateNodeMeta(nodes, xId);
    return xId;
  }

  function leftRotateDel(xId: string): string {
    const x = nodes[xId];
    const yId = x.rightId!;
    const y = nodes[yId];
    const T2 = y.leftId;

    y.leftId = xId;
    x.rightId = T2;

    updateNodeMeta(nodes, xId);
    updateNodeMeta(nodes, yId);
    return yId;
  }

  function balanceSubtreeDel(subRootId: string): string {
    updateNodeMeta(nodes, subRootId);
    const node = nodes[subRootId];
    const bf = node.balanceFactor;

    if (bf > 1) {
      const leftChild = nodes[node.leftId!];
      if (leftChild.balanceFactor >= 0) {
        operations++;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.leftId!],
            imbalancedNodeId: subRootId,
            rotationType: 'LL',
            phase: 'rebalancing',
            operationName: `LL Imbalance at (${node.key}) [BF = ${bf}] after Deletion`,
          },
          codeLine: 7,
          explanation: `[1/3 What] LL Imbalance after deletion at node (${node.key}): Balance Factor = ${bf} > 1 and left child BF ≥ 0.\n[2/3 Why] Deletion from right subtree caused left heavy imbalance.\n[3/3 Next] Perform single Right Rotation on (${node.key}).`,
          metrics: { comparisons, operations },
        });

        const rotatedId = rightRotateDel(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'LL',
            phase: 'rotating',
            operationName: `Right Rotation (LL) on (${node.key}) Complete`,
          },
          codeLine: 8,
          explanation: `[1/3 What] Right Rotation completed: (${nodes[rotatedId].key}) is now subtree root.\n[2/3 Why] Height reduced and balance restored.\n[3/3 Next] Continue checking ancestors up to root.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      } else {
        operations += 2;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.leftId!],
            imbalancedNodeId: subRootId,
            rotationType: 'LR',
            phase: 'rebalancing',
            operationName: `LR Imbalance at (${node.key}) [BF = ${bf}] after Deletion`,
          },
          codeLine: 7,
          explanation: `[1/3 What] LR Imbalance at node (${node.key}): Balance Factor = ${bf} > 1 and left child is right-heavy.\n[2/3 Why] Left child's right subtree is taller.\n[3/3 Next] Left Rotate (${leftChild.key}) then Right Rotate (${node.key}).`,
          metrics: { comparisons, operations },
        });

        node.leftId = leftRotateDel(node.leftId!);
        const rotatedId = rightRotateDel(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'LR',
            phase: 'rotating',
            operationName: `LR Double Rotation Complete on (${node.key})`,
          },
          codeLine: 8,
          explanation: `[1/3 What] Double rotation (LR) completed: node (${nodes[rotatedId].key}) is subtree root.\n[2/3 Why] Both subtrees now strictly balanced.\n[3/3 Next] Continue checking ancestors.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      }
    } else if (bf < -1) {
      const rightChild = nodes[node.rightId!];
      if (rightChild.balanceFactor <= 0) {
        operations++;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.rightId!],
            imbalancedNodeId: subRootId,
            rotationType: 'RR',
            phase: 'rebalancing',
            operationName: `RR Imbalance at (${node.key}) [BF = ${bf}] after Deletion`,
          },
          codeLine: 7,
          explanation: `[1/3 What] RR Imbalance at node (${node.key}): Balance Factor = ${bf} < -1 and right child BF ≤ 0.\n[2/3 Why] Deletion from left subtree caused right heavy imbalance.\n[3/3 Next] Perform single Left Rotation on (${node.key}).`,
          metrics: { comparisons, operations },
        });

        const rotatedId = leftRotateDel(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'RR',
            phase: 'rotating',
            operationName: `Left Rotation (RR) on (${node.key}) Complete`,
          },
          codeLine: 8,
          explanation: `[1/3 What] Left Rotation completed: (${nodes[rotatedId].key}) is now subtree root.\n[2/3 Why] Restored balance factor to {-1, 0, 1}.\n[3/3 Next] Continue checking ancestors.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      } else {
        operations += 2;
        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneNodes(nodes),
            rootId,
            highlightNodeIds: [subRootId, node.rightId!],
            imbalancedNodeId: subRootId,
            rotationType: 'RL',
            phase: 'rebalancing',
            operationName: `RL Imbalance at (${node.key}) [BF = ${bf}] after Deletion`,
          },
          codeLine: 7,
          explanation: `[1/3 What] RL Imbalance at node (${node.key}): Balance Factor = ${bf} < -1 and right child is left-heavy.\n[2/3 Why] Right child's left subtree is taller.\n[3/3 Next] Right Rotate (${rightChild.key}) then Left Rotate (${node.key}).`,
          metrics: { comparisons, operations },
        });

        node.rightId = rightRotateDel(node.rightId!);
        const rotatedId = leftRotateDel(subRootId);
        layoutAVLTree(nodes, rootId === subRootId ? rotatedId : rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneNodes(nodes),
            rootId: rootId === subRootId ? rotatedId : rootId,
            highlightNodeIds: [rotatedId],
            rotationType: 'RL',
            phase: 'rotating',
            operationName: `RL Double Rotation Complete on (${node.key})`,
          },
          codeLine: 8,
          explanation: `[1/3 What] Double rotation (RL) completed: node (${nodes[rotatedId].key}) is subtree root.\n[2/3 Why] Subtree balance factors restored.\n[3/3 Next] Continue checking ancestors.`,
          metrics: { comparisons, operations },
        });

        return rotatedId;
      }
    }

    return subRootId;
  }

  for (let i = rebalancePathIds.length - 1; i >= 0; i--) {
    const id = rebalancePathIds[i];
    if (!nodes[id]) continue;
    const balancedId = balanceSubtreeDel(id);

    if (i === 0 || id === rootId) {
      rootId = balancedId;
    } else {
      const parentId = rebalancePathIds[i - 1];
      if (parentId && nodes[parentId]) {
        const parent = nodes[parentId];
        if (parent.leftId === id) parent.leftId = balancedId;
        if (parent.rightId === id) parent.rightId = balancedId;
      }
    }
  }

  if (rootId && nodes[rootId]) {
    rootId = balanceSubtreeDel(rootId);
  }

  layoutAVLTree(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      nodes: cloneNodes(nodes),
      rootId,
      highlightNodeIds: [],
      phase: 'complete',
      operationName: `Delete (${key}) Complete`,
    },
    codeLine: 9,
    explanation: `[1/3 What] Deletion of key (${key}) complete with AVL height balancing preserved.\n[2/3 Why] All nodes strictly satisfy |Balance Factor| ≤ 1.\n[3/3 Next] Tree remains balanced with height O(log n); ready for next operation.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
