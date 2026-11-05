import { Step, StepType } from '../../types';
import { createSortingSnapshot } from './sortingSnapshot';

export type TreeSortPhase = 'building_bst' | 'in_order_traversal' | 'complete';

export interface TreeSortNode {
  id: number;
  value: number;
  left?: number;
  right?: number;
  isVisited?: boolean;
}

export interface TreeSortStateExtension {
  treeNodes: TreeSortNode[];
  treeRootId: number | null;
  inOrderSequence: number[];
  activeNodeId?: number;
  phase: TreeSortPhase;
}

/**
 * Pure deterministic step generator for Tree Sort.
 * Inserts all elements sequentially into a Binary Search Tree (BST),
 * then executes an In-Order (Left-Root-Right) traversal to emit elements in sorted order.
 */
export function generateTreeSortSteps(initialArray: number[]): Step<number[]>[] {
  const steps: Step<number[]>[] = [];
  const arr = [...initialArray];
  const n = arr.length;

  let comparisons = 0;
  let swaps = 0;
  let operations = 0;

  const treeNodes: TreeSortNode[] = [];
  let rootId: number | null = null;
  const inOrderSequence: number[] = [];

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    extension?: Partial<TreeSortStateExtension>
  ) => {
    const ext: TreeSortStateExtension = {
      treeNodes: treeNodes.map((node) => ({ ...node })),
      treeRootId: rootId,
      inOrderSequence: [...inOrderSequence],
      activeNodeId: extension?.activeNodeId,
      phase: extension?.phase ?? 'building_bst',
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
    treeNodes.push({ id: 0, value: arr[0], isVisited: true });
    rootId = 0;
    inOrderSequence.push(arr[0]);
    pushStep('start', 'Single-element array is trivially sorted.', [0], undefined, { i: 0 }, 1, {
      phase: 'complete',
      activeNodeId: 0,
    });
    pushStep('complete', 'Tree Sort complete. Single element is sorted.', [0], undefined, { i: 0 }, 10, {
      phase: 'complete',
      activeNodeId: 0,
    });
    steps.forEach((s) => (s.totalSteps = steps.length));
    return steps;
  }

  pushStep(
    'start',
    `Starting Tree Sort on ${n} elements. Initializing empty Binary Search Tree.`,
    Array.from({ length: n }, (_, i) => i),
    undefined,
    undefined,
    1,
    { phase: 'building_bst' }
  );

  // BST Insertion
  for (let i = 0; i < n; i++) {
    const val = arr[i];
    const newNode: TreeSortNode = { id: i, value: val };
    treeNodes.push(newNode);
    operations++;

    if (rootId === null) {
      rootId = i;
      pushStep(
        'insert',
        `Inserted element arr[${i}] (${val}) as the BST root.`,
        [i],
        undefined,
        { inserted: val, nodeId: i },
        2,
        {
          activeNodeId: i,
          phase: 'building_bst',
        }
      );
    } else {
      let currId: number = rootId;
      let inserted = false;

      while (!inserted) {
        const currNode = treeNodes[currId];
        comparisons++;
        operations++;

        pushStep(
          'compare',
          `Traversing BST: Comparing element arr[${i}] (${val}) with node ${currNode.value}.`,
          [i],
          undefined,
          { currentVal: currNode.value, insertVal: val, nodeId: currId },
          3,
          {
            activeNodeId: currId,
            phase: 'building_bst',
          }
        );

        if (val < currNode.value) {
          if (currNode.left === undefined) {
            currNode.left = i;
            inserted = true;
            pushStep(
              'insert',
              `Inserted arr[${i}] (${val}) as LEFT child of node ${currNode.value}.`,
              [i],
              undefined,
              { parent: currNode.value, child: val, position: 'left' },
              4,
              {
                activeNodeId: i,
                phase: 'building_bst',
              }
            );
          } else {
            currId = currNode.left;
          }
        } else {
          // Greater or equal goes right
          if (currNode.right === undefined) {
            currNode.right = i;
            inserted = true;
            pushStep(
              'insert',
              `Inserted arr[${i}] (${val}) as RIGHT child of node ${currNode.value}.`,
              [i],
              undefined,
              { parent: currNode.value, child: val, position: 'right' },
              4,
              {
                activeNodeId: i,
                phase: 'building_bst',
              }
            );
          } else {
            currId = currNode.right;
          }
        }
      }
    }
  }

  pushStep(
    'partition',
    `Binary Search Tree fully built with ${n} nodes. Now initiating In-Order (Left-Root-Right) traversal.`,
    undefined,
    undefined,
    undefined,
    5,
    { phase: 'in_order_traversal' }
  );

  // In-Order Traversal (LNR)
  let outIdx = 0;
  function inOrder(nodeId: number | undefined | null) {
    if (nodeId === undefined || nodeId === null) return;
    const node = treeNodes[nodeId];

    // Recurse left
    if (node.left !== undefined) {
      inOrder(node.left);
    }

    // Visit current
    node.isVisited = true;
    inOrderSequence.push(node.value);
    arr[outIdx] = node.value;
    operations++;
    swaps++;

    pushStep(
      'traverse',
      `In-Order visit: Node ${node.value} (Left subtree complete). Emitting to sorted output index ${outIdx}.`,
      [outIdx],
      Array.from({ length: outIdx }, (_, k) => k),
      { outIdx, value: node.value, nodeId },
      6,
      {
        activeNodeId: nodeId,
        phase: 'in_order_traversal',
      }
    );
    outIdx++;

    // Recurse right
    if (node.right !== undefined) {
      inOrder(node.right);
    }
  }

  inOrder(rootId);

  pushStep(
    'sorted',
    'In-order traversal finished. All nodes visited in non-decreasing order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    9,
    { phase: 'complete' }
  );

  pushStep(
    'complete',
    'Tree Sort complete! Array is sorted in ascending order.',
    Array.from({ length: n }, (_, i) => i),
    Array.from({ length: n }, (_, i) => i),
    undefined,
    10,
    { phase: 'complete' }
  );

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
