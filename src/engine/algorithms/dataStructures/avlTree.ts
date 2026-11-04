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
  phase?: 'searching' | 'inserting' | 'rebalancing' | 'rotating' | 'complete';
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
