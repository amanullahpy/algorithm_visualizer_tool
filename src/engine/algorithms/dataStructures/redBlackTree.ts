/**
 * Red-Black Tree Pure Step Generator
 *
 * Implements CLRS Red-Black Tree operations with genuine balancing invariants:
 * 1. Every node is either red or black.
 * 2. Root is always black.
 * 3. Every leaf (NIL sentinel) is black.
 * 4. If a node is red, both its children are black (no consecutive reds).
 * 5. All simple paths from root to leaves contain identical black-height.
 *
 * Operations supported:
 * - Insert with Case 1 (Red uncle recoloring), Case 2 (Triangle rotation), Case 3 (Line rotation)
 * - Delete with Cases 1-4 Double-Black fixup and sibling rotations
 * - Tree layout computation for SVG rendering with NIL sentinel visualization
 */

import { Step, Metrics } from '../../types';

export type RBColor = 'red' | 'black';

export interface RBNodeData {
  id: string;
  key: number | null; // null for NIL sentinel
  color: RBColor;
  leftId: string | null;
  rightId: string | null;
  parentId: string | null;
  isNil?: boolean;
  x?: number;
  y?: number;
}

export interface RBTreeState {
  nodes: Record<string, RBNodeData>;
  rootId: string | null;
  highlightNodeIds?: string[];
  activeColoringNodeIds?: string[];
  rotationNodeId?: string | null;
  phase?: 'searching' | 'inserting' | 'recoloring' | 'rotating' | 'deleting' | 'fixup' | 'complete';
  operationName?: string;
  blackHeight?: number;
}

let nextNodeId = 1;

export function createNilNode(parentId: string | null = null): RBNodeData {
  return {
    id: `nil-${nextNodeId++}`,
    key: null,
    color: 'black',
    leftId: null,
    rightId: null,
    parentId,
    isNil: true,
  };
}

export function cloneRBNodes(nodes: Record<string, RBNodeData>): Record<string, RBNodeData> {
  const cloned: Record<string, RBNodeData> = {};
  for (const [id, node] of Object.entries(nodes)) {
    cloned[id] = { ...node };
  }
  return cloned;
}

/**
 * Compute SVG Layout for Red-Black Tree
 */
export function layoutRBTree(
  nodes: Record<string, RBNodeData>,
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

    // Only lay out children if not NIL
    if (!node.isNil) {
      if (node.leftId && nodes[node.leftId]) {
        assignPositions(node.leftId, depth + 1, leftBound, node.x);
      }
      if (node.rightId && nodes[node.rightId]) {
        assignPositions(node.rightId, depth + 1, node.x, rightBound);
      }
    }
  }

  assignPositions(rootId, 0, 0, width);
}

/**
 * Computes black-height along left path
 */
export function computeBlackHeight(
  nodes: Record<string, RBNodeData>,
  rootId: string | null
): number {
  if (!rootId || !nodes[rootId] || nodes[rootId].isNil) return 0;
  let curr: string | null = rootId;
  let bh = 0;
  while (curr && nodes[curr] && !nodes[curr].isNil) {
    if (nodes[curr].color === 'black') bh++;
    curr = nodes[curr].leftId;
  }
  return bh + 1; // +1 for the NIL leaf
}

/**
 * Verifies all 5 CLRS Red-Black Invariants
 */
export function verifyRBInvariants(
  nodes: Record<string, RBNodeData>,
  rootId: string | null
): { valid: boolean; violations: string[] } {
  const violations: string[] = [];
  if (!rootId || !nodes[rootId] || nodes[rootId].isNil) {
    return { valid: true, violations: [] };
  }

  // Invariant 2: Root must be black
  if (nodes[rootId].color !== 'black') {
    violations.push(`Root node (${nodes[rootId].key}) is red, violating Invariant 2.`);
  }

  function checkSubtree(id: string | null): { blackHeight: number; valid: boolean } {
    if (!id || !nodes[id] || nodes[id].isNil) {
      return { blackHeight: 1, valid: true }; // Invariant 3: Leaves (NIL) are black
    }
    const node = nodes[id];

    // Invariant 4: No consecutive reds
    if (node.color === 'red') {
      if (node.leftId && nodes[node.leftId] && !nodes[node.leftId].isNil && nodes[node.leftId].color === 'red') {
        violations.push(`Consecutive red nodes: parent (${node.key}) and left child (${nodes[node.leftId].key}).`);
      }
      if (node.rightId && nodes[node.rightId] && !nodes[node.rightId].isNil && nodes[node.rightId].color === 'red') {
        violations.push(`Consecutive red nodes: parent (${node.key}) and right child (${nodes[node.rightId].key}).`);
      }
    }

    const left = checkSubtree(node.leftId);
    const right = checkSubtree(node.rightId);

    // Invariant 5: Equal black-height on all descendant paths
    if (left.blackHeight !== right.blackHeight) {
      violations.push(
        `Black-height mismatch at node (${node.key}): left path=${left.blackHeight}, right path=${right.blackHeight}.`
      );
    }

    const currentBh = (node.color === 'black' ? 1 : 0) + left.blackHeight;
    return {
      blackHeight: currentBh,
      valid: left.valid && right.valid && left.blackHeight === right.blackHeight,
    };
  }

  checkSubtree(rootId);
  return { valid: violations.length === 0, violations };
}

/**
 * Builds a Red-Black Tree from initial array of values
 */
export function createRBTreeFromValues(values: number[]): RBTreeState {
  let state: RBTreeState = { nodes: {}, rootId: null };
  for (const val of values) {
    const steps = generateRBInsertSteps(state, val);
    if (steps.length > 0) {
      state = steps[steps.length - 1].state;
    }
  }
  return state;
}

/**
 * Generates steps for Red-Black Tree insertion with fixup recoloring and rotations
 */
export function generateRBInsertSteps(
  currentState: RBTreeState,
  key: number
): Step<RBTreeState>[] {
  const steps: Step<RBTreeState>[] = [];
  const nodes = cloneRBNodes(currentState.nodes);
  let rootId = currentState.rootId;

  let comparisons = 0;
  let operations = 0;

  // 1. Initial State Step
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      nodes: cloneRBNodes(nodes),
      rootId,
      highlightNodeIds: [],
      phase: 'searching',
      operationName: `Insert (${key})`,
      blackHeight: computeBlackHeight(nodes, rootId),
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin insertion of key (${key}) into Red-Black Tree.\n[2/3 Why] CLRS RB-Insert performs standard BST placement then fixes coloring invariants.\n[3/3 Next] Traverse tree from root to find insert position.`,
    metrics: { comparisons, operations },
  });

  // 2. BST Search for insertion spot
  let parentId: string | null = null;
  let currId: string | null = rootId;

  while (currId && nodes[currId] && !nodes[currId].isNil) {
    parentId = currId;
    const currNode: RBNodeData = nodes[currId];
    comparisons++;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        nodes: cloneRBNodes(nodes),
        rootId,
        highlightNodeIds: [currId],
        phase: 'searching',
        operationName: `Compare (${key}) with (${currNode.key})`,
        blackHeight: computeBlackHeight(nodes, rootId),
      },
      codeLine: 2,
      explanation: `[1/3 What] Comparing new key (${key}) with current node (${currNode.key}) [${currNode.color.toUpperCase()}].\n[2/3 Why] Binary search tree ordering guides placement.\n[3/3 Next] ${
        key === currNode.key
          ? `Key already exists in tree (duplicate).`
          : key < currNode.key!
          ? `Key is smaller, traverse to left child.`
          : `Key is larger, traverse to right child.`
      }`,
      metrics: { comparisons, operations },
    });

    if (key === currNode.key) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'complete',
        state: {
          nodes: cloneRBNodes(nodes),
          rootId,
          highlightNodeIds: [currId],
          phase: 'complete',
          operationName: `Key (${key}) Duplicate Ignored`,
          blackHeight: computeBlackHeight(nodes, rootId),
        },
        codeLine: 3,
        explanation: `[1/3 What] Key (${key}) is already present.\n[2/3 Why] BST unique-key invariant maintained.\n[3/3 Next] Tree remains unchanged.`,
        metrics: { comparisons, operations },
      });
      const total = steps.length;
      steps.forEach((s) => (s.totalSteps = total));
      return steps;
    } else if (key < currNode.key!) {
      currId = currNode.leftId;
    } else {
      currId = currNode.rightId;
    }
  }

  // 3. Create new RED node with NIL children
  const newId = `rb-${Date.now()}-${nextNodeId++}`;
  const nilLeft = createNilNode(newId);
  const nilRight = createNilNode(newId);
  nodes[nilLeft.id] = nilLeft;
  nodes[nilRight.id] = nilRight;

  const newNode: RBNodeData = {
    id: newId,
    key,
    color: 'red', // Always insert as RED
    leftId: nilLeft.id,
    rightId: nilRight.id,
    parentId,
    isNil: false,
  };
  nodes[newId] = newNode;
  operations++;

  if (!parentId) {
    rootId = newId;
  } else {
    const parent = nodes[parentId];
    if (key < parent.key!) {
      parent.leftId = newId;
    } else {
      parent.rightId = newId;
    }
  }

  layoutRBTree(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'insert',
    state: {
      nodes: cloneRBNodes(nodes),
      rootId,
      highlightNodeIds: [newId],
      activeColoringNodeIds: [newId],
      phase: 'inserting',
      operationName: `Inserted (${key}) as RED Node`,
      blackHeight: computeBlackHeight(nodes, rootId),
    },
    codeLine: 4,
    explanation: `[1/3 What] Inserted new node (${key}) with color RED and black NIL sentinel leaves.\n[2/3 Why] Inserting as RED preserves black-height (Invariant 5) along all paths.\n[3/3 Next] Check if parent is RED, which would violate Invariant 4 (no consecutive reds).`,
    metrics: { comparisons, operations },
  });

  // 4. Fixup Rotations and Recoloring
  // Rotation helpers
  function leftRotate(xId: string) {
    operations++;
    const x = nodes[xId];
    const yId = x.rightId!;
    const y = nodes[yId];

    x.rightId = y.leftId;
    if (y.leftId && nodes[y.leftId]) {
      nodes[y.leftId].parentId = xId;
    }

    y.parentId = x.parentId;
    if (!x.parentId) {
      rootId = yId;
    } else if (xId === nodes[x.parentId].leftId) {
      nodes[x.parentId].leftId = yId;
    } else {
      nodes[x.parentId].rightId = yId;
    }

    y.leftId = xId;
    x.parentId = yId;
  }

  function rightRotate(yId: string) {
    operations++;
    const y = nodes[yId];
    const xId = y.leftId!;
    const x = nodes[xId];

    y.leftId = x.rightId;
    if (x.rightId && nodes[x.rightId]) {
      nodes[x.rightId].parentId = yId;
    }

    x.parentId = y.parentId;
    if (!y.parentId) {
      rootId = xId;
    } else if (yId === nodes[y.parentId].rightId) {
      nodes[y.parentId].rightId = xId;
    } else {
      nodes[y.parentId].leftId = xId;
    }

    x.rightId = yId;
    y.parentId = xId;
  }

  let zId: string = newId;

  while (
    nodes[zId].parentId &&
    nodes[nodes[zId].parentId!].color === 'red'
  ) {
    const pId = nodes[zId].parentId!;
    const gpId = nodes[pId].parentId!;
    const gp = nodes[gpId];

    if (pId === gp.leftId) {
      const uncleId = gp.rightId;
      const uncle = uncleId ? nodes[uncleId] : null;

      if (uncle && !uncle.isNil && uncle.color === 'red') {
        // Case 1: Uncle is RED -> Recolor parent, uncle to BLACK, grandparent to RED
        nodes[pId].color = 'black';
        uncle.color = 'black';
        gp.color = 'red';
        operations += 3;

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneRBNodes(nodes),
            rootId,
            highlightNodeIds: [pId, uncle.id, gpId],
            activeColoringNodeIds: [pId, uncle.id, gpId],
            phase: 'recoloring',
            operationName: `Case 1 (Red Uncle): Recolor parent, uncle to BLACK; grandparent to RED`,
            blackHeight: computeBlackHeight(nodes, rootId),
          },
          codeLine: 5,
          explanation: `[1/3 What] Insert Fixup Case 1: Node (${nodes[zId].key}) parent (${nodes[pId].key}) and uncle (${uncle.key}) are both RED.\n[2/3 Why] Push blackness down: parent and uncle become BLACK, grandparent (${gp.key}) becomes RED.\n[3/3 Next] Move focus z to grandparent (${gp.key}) and continue verifying invariants upward.`,
          metrics: { comparisons, operations },
        });

        zId = gpId;
      } else {
        // Uncle is BLACK
        if (zId === nodes[pId].rightId) {
          // Case 2: Triangle -> Left rotate on parent to form a line
          zId = pId;
          leftRotate(zId);
          layoutRBTree(nodes, rootId);

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'swap',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [zId],
              rotationNodeId: zId,
              phase: 'rotating',
              operationName: `Case 2 (Triangle): Left Rotate on (${nodes[zId].key})`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 6,
            explanation: `[1/3 What] Insert Fixup Case 2: Inner triangle configuration (left-right child).\n[2/3 Why] Left rotate parent (${nodes[zId].key}) to transform triangle into straight line Case 3.\n[3/3 Next] Proceed to Case 3 line rotation.`,
            metrics: { comparisons, operations },
          });
        }

        // Case 3: Line -> Recolor parent BLACK, grandparent RED, Right Rotate grandparent
        const newPId = nodes[zId].parentId!;
        const newGpId = nodes[newPId].parentId!;
        nodes[newPId].color = 'black';
        nodes[newGpId].color = 'red';
        operations += 2;

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneRBNodes(nodes),
            rootId,
            highlightNodeIds: [newPId, newGpId],
            activeColoringNodeIds: [newPId, newGpId],
            phase: 'recoloring',
            operationName: `Case 3 (Line): Recolor parent to BLACK, grandparent to RED`,
            blackHeight: computeBlackHeight(nodes, rootId),
          },
          codeLine: 7,
          explanation: `[1/3 What] Insert Fixup Case 3: Straight line configuration.\n[2/3 Why] Recolor parent (${nodes[newPId].key}) to BLACK and grandparent (${nodes[newGpId].key}) to RED before rotation.\n[3/3 Next] Perform Right Rotation on grandparent.`,
          metrics: { comparisons, operations },
        });

        rightRotate(newGpId);
        layoutRBTree(nodes, rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneRBNodes(nodes),
            rootId,
            highlightNodeIds: [newPId],
            rotationNodeId: newGpId,
            phase: 'rotating',
            operationName: `Case 3: Right Rotate on (${nodes[newGpId].key}) Complete`,
            blackHeight: computeBlackHeight(nodes, rootId),
          },
          codeLine: 8,
          explanation: `[1/3 What] Right Rotation completed on (${nodes[newGpId].key}).\n[2/3 Why] Subtree balance restored: parent (${nodes[newPId].key}) is black root with two red children.\n[3/3 Next] Tree invariants restored.`,
          metrics: { comparisons, operations },
        });
      }
    } else {
      // Mirror: parent is right child of grandparent
      const uncleId = gp.leftId;
      const uncle = uncleId ? nodes[uncleId] : null;

      if (uncle && !uncle.isNil && uncle.color === 'red') {
        // Case 1 Mirror: Uncle is RED
        nodes[pId].color = 'black';
        uncle.color = 'black';
        gp.color = 'red';
        operations += 3;

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneRBNodes(nodes),
            rootId,
            highlightNodeIds: [pId, uncle.id, gpId],
            activeColoringNodeIds: [pId, uncle.id, gpId],
            phase: 'recoloring',
            operationName: `Case 1 Mirror (Red Uncle): Recolor parent, uncle to BLACK; grandparent to RED`,
            blackHeight: computeBlackHeight(nodes, rootId),
          },
          codeLine: 5,
          explanation: `[1/3 What] Case 1 Mirror: Uncle (${uncle.key}) is RED.\n[2/3 Why] Recolor parent and uncle BLACK, grandparent (${gp.key}) RED.\n[3/3 Next] Move z to grandparent and recheck.`,
          metrics: { comparisons, operations },
        });

        zId = gpId;
      } else {
        // Uncle is BLACK
        if (zId === nodes[pId].leftId) {
          // Case 2 Mirror: Triangle
          zId = pId;
          rightRotate(zId);
          layoutRBTree(nodes, rootId);

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'swap',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [zId],
              rotationNodeId: zId,
              phase: 'rotating',
              operationName: `Case 2 Mirror (Triangle): Right Rotate on (${nodes[zId].key})`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 6,
            explanation: `[1/3 What] Case 2 Mirror: Inner triangle configuration (right-left child).\n[2/3 Why] Right rotate parent to form line.\n[3/3 Next] Proceed to Case 3 line rotation.`,
            metrics: { comparisons, operations },
          });
        }

        // Case 3 Mirror: Line
        const newPId = nodes[zId].parentId!;
        const newGpId = nodes[newPId].parentId!;
        nodes[newPId].color = 'black';
        nodes[newGpId].color = 'red';
        operations += 2;

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'partition',
          state: {
            nodes: cloneRBNodes(nodes),
            rootId,
            highlightNodeIds: [newPId, newGpId],
            activeColoringNodeIds: [newPId, newGpId],
            phase: 'recoloring',
            operationName: `Case 3 Mirror (Line): Recolor parent to BLACK, grandparent to RED`,
            blackHeight: computeBlackHeight(nodes, rootId),
          },
          codeLine: 7,
          explanation: `[1/3 What] Case 3 Mirror: Straight line configuration.\n[2/3 Why] Parent (${nodes[newPId].key}) becomes BLACK; grandparent (${nodes[newGpId].key}) becomes RED.\n[3/3 Next] Perform Left Rotation on grandparent.`,
          metrics: { comparisons, operations },
        });

        leftRotate(newGpId);
        layoutRBTree(nodes, rootId);

        steps.push({
          stepIndex: steps.length,
          totalSteps: 0,
          type: 'swap',
          state: {
            nodes: cloneRBNodes(nodes),
            rootId,
            highlightNodeIds: [newPId],
            rotationNodeId: newGpId,
            phase: 'rotating',
            operationName: `Case 3 Mirror: Left Rotate on (${nodes[newGpId].key}) Complete`,
            blackHeight: computeBlackHeight(nodes, rootId),
          },
          codeLine: 8,
          explanation: `[1/3 What] Left Rotation completed on grandparent.\n[2/3 Why] Invariants restored.\n[3/3 Next] Check root color.`,
          metrics: { comparisons, operations },
        });
      }
    }
  }

  // Root must be strictly BLACK
  if (rootId && nodes[rootId].color !== 'black') {
    nodes[rootId].color = 'black';
    operations++;
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'partition',
      state: {
        nodes: cloneRBNodes(nodes),
        rootId,
        highlightNodeIds: [rootId],
        activeColoringNodeIds: [rootId],
        phase: 'recoloring',
        operationName: `Root Recolor to BLACK (Invariant 2)`,
        blackHeight: computeBlackHeight(nodes, rootId),
      },
      codeLine: 9,
      explanation: `[1/3 What] Recolor root node (${nodes[rootId].key}) to BLACK.\n[2/3 Why] Red-Black Tree Invariant 2 requires root to be unconditionally BLACK.\n[3/3 Next] Insertion and fixup complete.`,
      metrics: { comparisons, operations },
    });
  }

  layoutRBTree(nodes, rootId);

  // Final Complete Step
  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      nodes: cloneRBNodes(nodes),
      rootId,
      highlightNodeIds: [],
      phase: 'complete',
      operationName: `Insert (${key}) Complete`,
      blackHeight: computeBlackHeight(nodes, rootId),
    },
    codeLine: 10,
    explanation: `[1/3 What] Insertion of key (${key}) complete with all 5 Red-Black invariants strictly satisfied.\n[2/3 Why] Root is black, no consecutive reds, black-height = ${computeBlackHeight(nodes, rootId)}.\n[3/3 Next] Tree height guaranteed <= 2 log₂(n + 1). Ready for next operation.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Red-Black Tree deletion with double-black fixup
 */
export function generateRBDeleteSteps(
  currentState: RBTreeState,
  key: number
): Step<RBTreeState>[] {
  const steps: Step<RBTreeState>[] = [];
  const nodes = cloneRBNodes(currentState.nodes);
  let rootId = currentState.rootId;

  let comparisons = 0;
  let operations = 0;

  if (!rootId || !nodes[rootId] || nodes[rootId].isNil) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'not_found',
      state: {
        nodes: cloneRBNodes(nodes),
        rootId: null,
        highlightNodeIds: [],
        phase: 'complete',
        operationName: `Delete (${key}) - Tree Empty`,
        blackHeight: 0,
      },
      codeLine: 1,
      explanation: `[1/3 What] Tree is empty.\n[2/3 Why] Cannot delete key (${key}) from an empty tree.\n[3/3 Next] Operation terminates.`,
      metrics: { comparisons: 0, operations: 0 },
    });
    return steps;
  }

  // 1. Search for node z with key
  let zId: string | null = rootId;
  while (zId && nodes[zId] && !nodes[zId].isNil) {
    comparisons++;
    const zNode: RBNodeData = nodes[zId];

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        nodes: cloneRBNodes(nodes),
        rootId,
        highlightNodeIds: [zId],
        phase: 'searching',
        operationName: `Searching for (${key}) at (${zNode.key})`,
        blackHeight: computeBlackHeight(nodes, rootId),
      },
      codeLine: 2,
      explanation: `[1/3 What] Searching for delete target (${key}) at node (${zNode.key}) [${zNode.color.toUpperCase()}].\n[2/3 Why] Standard BST search to locate node.\n[3/3 Next] ${
        key === zNode.key
          ? `Target found! Prepare deletion.`
          : key < zNode.key!
          ? `Traverse left child.`
          : `Traverse right child.`
      }`,
      metrics: { comparisons, operations },
    });

    if (key === zNode.key) break;
    zId = key < zNode.key! ? zNode.leftId : zNode.rightId;
  }

  if (!zId || !nodes[zId] || nodes[zId].isNil) {
    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'not_found',
      state: {
        nodes: cloneRBNodes(nodes),
        rootId,
        highlightNodeIds: [],
        phase: 'complete',
        operationName: `Key (${key}) Not Found`,
        blackHeight: computeBlackHeight(nodes, rootId),
      },
      codeLine: 3,
      explanation: `[1/3 What] Key (${key}) was not found in the Red-Black tree.\n[2/3 Why] Reached sentinel leaf without match.\n[3/3 Next] Tree unchanged.`,
      metrics: { comparisons, operations },
    });
    const total = steps.length;
    steps.forEach((s) => (s.totalSteps = total));
    return steps;
  }

  // Helpers for deletion and rotations
  function leftRotate(xId: string) {
    operations++;
    const x = nodes[xId];
    const yId = x.rightId!;
    const y = nodes[yId];

    x.rightId = y.leftId;
    if (y.leftId && nodes[y.leftId]) {
      nodes[y.leftId].parentId = xId;
    }

    y.parentId = x.parentId;
    if (!x.parentId) {
      rootId = yId;
    } else if (xId === nodes[x.parentId].leftId) {
      nodes[x.parentId].leftId = yId;
    } else {
      nodes[x.parentId].rightId = yId;
    }

    y.leftId = xId;
    x.parentId = yId;
  }

  function rightRotate(yId: string) {
    operations++;
    const y = nodes[yId];
    const xId = y.leftId!;
    const x = nodes[xId];

    y.leftId = x.rightId;
    if (x.rightId && nodes[x.rightId]) {
      nodes[x.rightId].parentId = yId;
    }

    x.parentId = y.parentId;
    if (!y.parentId) {
      rootId = xId;
    } else if (yId === nodes[y.parentId].rightId) {
      nodes[y.parentId].rightId = xId;
    } else {
      nodes[y.parentId].leftId = xId;
    }

    x.rightId = yId;
    y.parentId = xId;
  }

  function transplant(uId: string, vId: string | null) {
    const u = nodes[uId];
    if (!u.parentId) {
      rootId = vId;
    } else if (uId === nodes[u.parentId].leftId) {
      nodes[u.parentId].leftId = vId;
    } else {
      nodes[u.parentId].rightId = vId;
    }
    if (vId && nodes[vId]) {
      nodes[vId].parentId = u.parentId;
    }
  }

  // 2. Perform CLRS RB-Delete
  let yId: string = zId;
  let yOriginalColor: RBColor = nodes[yId].color;
  let xId: string | null = null;

  const zNode = nodes[zId];
  const zLeft = zNode.leftId ? nodes[zNode.leftId] : null;
  const zRight = zNode.rightId ? nodes[zNode.rightId] : null;

  if (!zLeft || zLeft.isNil) {
    xId = zNode.rightId;
    transplant(zId, xId);
  } else if (!zRight || zRight.isNil) {
    xId = zNode.leftId;
    transplant(zId, xId);
  } else {
    // 2 non-NIL children: find successor in right subtree
    let succId = zNode.rightId!;
    while (nodes[succId].leftId && !nodes[nodes[succId].leftId!].isNil) {
      succId = nodes[succId].leftId!;
    }
    yId = succId;
    yOriginalColor = nodes[yId].color;
    xId = nodes[yId].rightId;

    if (nodes[yId].parentId === zId) {
      if (xId && nodes[xId]) {
        nodes[xId].parentId = yId;
      }
    } else {
      transplant(yId, nodes[yId].rightId);
      nodes[yId].rightId = zNode.rightId;
      if (nodes[yId].rightId && nodes[nodes[yId].rightId!]) {
        nodes[nodes[yId].rightId!].parentId = yId;
      }
    }

    transplant(zId, yId);
    nodes[yId].leftId = zNode.leftId;
    if (nodes[yId].leftId && nodes[nodes[yId].leftId!]) {
      nodes[nodes[yId].leftId!].parentId = yId;
    }
    nodes[yId].color = zNode.color;
  }

  delete nodes[zId];
  operations++;

  layoutRBTree(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'delete',
    state: {
      nodes: cloneRBNodes(nodes),
      rootId,
      highlightNodeIds: xId && !nodes[xId]?.isNil ? [xId] : [],
      phase: 'deleting',
      operationName: `Removed Node (${key}) [Spliced ${yOriginalColor.toUpperCase()}]`,
      blackHeight: computeBlackHeight(nodes, rootId),
    },
    codeLine: 4,
    explanation: `[1/3 What] Spliced node (${key}) out of the tree.\n[2/3 Why] Removed node had color ${yOriginalColor.toUpperCase()}.\n[3/3 Next] ${
      yOriginalColor === 'black'
        ? `A black node was removed, introducing Double-Black at replacement node. Begin RB-Delete-Fixup.`
        : `A red node was removed, so black-heights are unchanged. No fixup needed.`
    }`,
    metrics: { comparisons, operations },
  });

  // 3. Fixup if removed node was BLACK
  if (yOriginalColor === 'black' && xId) {
    let currX: string = xId;

    while (currX !== rootId && nodes[currX] && nodes[currX].color === 'black') {
      const pId = nodes[currX].parentId;
      if (!pId || !nodes[pId]) break;
      const parent = nodes[pId];

      if (currX === parent.leftId) {
        let wId = parent.rightId;
        if (!wId || !nodes[wId]) break;
        let w = nodes[wId];

        // Case 1: Sibling w is RED
        if (w.color === 'red') {
          w.color = 'black';
          parent.color = 'red';
          operations += 2;
          leftRotate(pId);
          layoutRBTree(nodes, rootId);

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'swap',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [wId, pId],
              rotationNodeId: pId,
              phase: 'rotating',
              operationName: `Delete Case 1: Sibling RED -> Recolor and Left Rotate on parent`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 5,
            explanation: `[1/3 What] Delete Fixup Case 1: Sibling (${w.key}) is RED.\n[2/3 Why] Convert to black sibling case by recoloring and left-rotating parent (${parent.key}).\n[3/3 Next] New sibling is now black; proceed to Cases 2, 3, or 4.`,
            metrics: { comparisons, operations },
          });

          wId = parent.rightId!;
          w = nodes[wId];
        }

        const wLeft = w.leftId ? nodes[w.leftId] : null;
        const wRight = w.rightId ? nodes[w.rightId] : null;
        const wLeftBlack = !wLeft || wLeft.isNil || wLeft.color === 'black';
        const wRightBlack = !wRight || wRight.isNil || wRight.color === 'black';

        // Case 2: Sibling w is BLACK and both its children are BLACK
        if (wLeftBlack && wRightBlack) {
          w.color = 'red';
          operations++;

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'partition',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [wId, pId],
              activeColoringNodeIds: [wId],
              phase: 'recoloring',
              operationName: `Delete Case 2: Sibling and children BLACK -> Recolor sibling RED, move double-black up`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 6,
            explanation: `[1/3 What] Delete Fixup Case 2: Sibling (${w.key}) and both children are BLACK.\n[2/3 Why] Take black away from sibling (color it RED) and push extra black up to parent (${parent.key}).\n[3/3 Next] Check parent node.`,
            metrics: { comparisons, operations },
          });

          currX = pId;
        } else {
          // Case 3: Sibling w is BLACK, w's left child is RED, right child is BLACK
          if (wRightBlack) {
            if (wLeft) wLeft.color = 'black';
            w.color = 'red';
            operations += 2;
            rightRotate(wId);
            layoutRBTree(nodes, rootId);

            steps.push({
              stepIndex: steps.length,
              totalSteps: 0,
              type: 'swap',
              state: {
                nodes: cloneRBNodes(nodes),
                rootId,
                highlightNodeIds: [wId],
                rotationNodeId: wId,
                phase: 'rotating',
                operationName: `Delete Case 3: Sibling near child RED -> Recolor and Right Rotate on sibling`,
                blackHeight: computeBlackHeight(nodes, rootId),
              },
              codeLine: 7,
              explanation: `[1/3 What] Delete Fixup Case 3: Sibling near child is RED, far child is BLACK.\n[2/3 Why] Recolor near child BLACK, sibling RED, right rotate sibling to align with Case 4.\n[3/3 Next] Proceed to Case 4.`,
              metrics: { comparisons, operations },
            });

            wId = parent.rightId!;
            w = nodes[wId];
          }

          // Case 4: Sibling w is BLACK, w's right child is RED
          w.color = parent.color;
          parent.color = 'black';
          if (w.rightId && nodes[w.rightId]) {
            nodes[w.rightId].color = 'black';
          }
          operations += 3;
          leftRotate(pId);
          layoutRBTree(nodes, rootId);

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'swap',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [wId, pId],
              rotationNodeId: pId,
              phase: 'rotating',
              operationName: `Delete Case 4: Sibling far child RED -> Rotate parent, restore invariants`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 8,
            explanation: `[1/3 What] Delete Fixup Case 4: Sibling far child is RED.\n[2/3 Why] Recolor sibling to parent's color, parent to BLACK, far child to BLACK, left rotate parent.\n[3/3 Next] Extra black absorbed; fixup loop terminates.`,
            metrics: { comparisons, operations },
          });

          currX = rootId!;
        }
      } else {
        // Mirror: currX is right child of parent
        let wId = parent.leftId;
        if (!wId || !nodes[wId]) break;
        let w = nodes[wId];

        // Case 1 Mirror
        if (w.color === 'red') {
          w.color = 'black';
          parent.color = 'red';
          operations += 2;
          rightRotate(pId);
          layoutRBTree(nodes, rootId);

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'swap',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [wId, pId],
              rotationNodeId: pId,
              phase: 'rotating',
              operationName: `Delete Case 1 Mirror: Sibling RED -> Recolor and Right Rotate parent`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 5,
            explanation: `[1/3 What] Case 1 Mirror: Sibling (${w.key}) is RED.\n[2/3 Why] Right rotate parent to convert to black sibling.\n[3/3 Next] Check Cases 2, 3, or 4.`,
            metrics: { comparisons, operations },
          });

          wId = parent.leftId!;
          w = nodes[wId];
        }

        const wLeft = w.leftId ? nodes[w.leftId] : null;
        const wRight = w.rightId ? nodes[w.rightId] : null;
        const wLeftBlack = !wLeft || wLeft.isNil || wLeft.color === 'black';
        const wRightBlack = !wRight || wRight.isNil || wRight.color === 'black';

        // Case 2 Mirror
        if (wLeftBlack && wRightBlack) {
          w.color = 'red';
          operations++;

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'partition',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [wId, pId],
              activeColoringNodeIds: [wId],
              phase: 'recoloring',
              operationName: `Delete Case 2 Mirror: Recolor sibling RED, move double-black to parent`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 6,
            explanation: `[1/3 What] Case 2 Mirror: Sibling and children are BLACK.\n[2/3 Why] Sibling colored RED, double-black pushed to parent.\n[3/3 Next] Recheck parent.`,
            metrics: { comparisons, operations },
          });

          currX = pId;
        } else {
          // Case 3 Mirror
          if (wLeftBlack) {
            if (wRight) wRight.color = 'black';
            w.color = 'red';
            operations += 2;
            leftRotate(wId);
            layoutRBTree(nodes, rootId);

            steps.push({
              stepIndex: steps.length,
              totalSteps: 0,
              type: 'swap',
              state: {
                nodes: cloneRBNodes(nodes),
                rootId,
                highlightNodeIds: [wId],
                rotationNodeId: wId,
                phase: 'rotating',
                operationName: `Delete Case 3 Mirror: Left rotate sibling`,
                blackHeight: computeBlackHeight(nodes, rootId),
              },
              codeLine: 7,
              explanation: `[1/3 What] Case 3 Mirror: Sibling near child is RED, far child is BLACK.\n[2/3 Why] Align with Case 4 via left rotation.\n[3/3 Next] Proceed to Case 4.`,
              metrics: { comparisons, operations },
            });

            wId = parent.leftId!;
            w = nodes[wId];
          }

          // Case 4 Mirror
          w.color = parent.color;
          parent.color = 'black';
          if (w.leftId && nodes[w.leftId]) {
            nodes[w.leftId].color = 'black';
          }
          operations += 3;
          rightRotate(pId);
          layoutRBTree(nodes, rootId);

          steps.push({
            stepIndex: steps.length,
            totalSteps: 0,
            type: 'swap',
            state: {
              nodes: cloneRBNodes(nodes),
              rootId,
              highlightNodeIds: [wId, pId],
              rotationNodeId: pId,
              phase: 'rotating',
              operationName: `Delete Case 4 Mirror: Right rotate parent, restore invariants`,
              blackHeight: computeBlackHeight(nodes, rootId),
            },
            codeLine: 8,
            explanation: `[1/3 What] Case 4 Mirror: Sibling far child is RED.\n[2/3 Why] Right rotate parent, absorb double black.\n[3/3 Next] Termination.`,
            metrics: { comparisons, operations },
          });

          currX = rootId!;
        }
      }
    }

    if (nodes[currX]) {
      nodes[currX].color = 'black';
    }
  }

  if (rootId && nodes[rootId]) {
    nodes[rootId].color = 'black';
  }

  layoutRBTree(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      nodes: cloneRBNodes(nodes),
      rootId,
      highlightNodeIds: [],
      phase: 'complete',
      operationName: `Delete (${key}) Complete`,
      blackHeight: computeBlackHeight(nodes, rootId),
    },
    codeLine: 9,
    explanation: `[1/3 What] Deletion of key (${key}) complete with all Red-Black invariants restored.\n[2/3 Why] Root is black, equal black-height (${computeBlackHeight(nodes, rootId)}) holds on every root-to-leaf path.\n[3/3 Next] Tree height guaranteed <= 2 log₂(n + 1).`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
