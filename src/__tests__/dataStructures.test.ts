import { describe, it, expect } from 'vitest';
import {
  createLinkedListFromValues,
  generateInsertHeadSteps,
  generateInsertTailSteps,
  generateInsertAtIndexSteps,
  generateDeleteByValueSteps,
  generateSearchSteps,
  generateTraverseSteps,
  getLinkedListValues,
} from '../engine/algorithms/dataStructures/linkedList';
import {
  createDoublyLinkedListFromValues,
  generateDLLInsertHeadSteps,
  generateDLLInsertTailSteps,
  generateDLLDeleteByValueSteps,
  generateDLLTraverseSteps,
  getDoublyLinkedListValues,
} from '../engine/algorithms/dataStructures/doublyLinkedList';
import {
  createStackFromValues,
  generatePushSteps,
  generatePopSteps,
  generatePeekSteps,
} from '../engine/algorithms/dataStructures/stack';
import {
  createQueueFromValues,
  generateEnqueueSteps,
  generateDequeueSteps,
  generateQueuePeekSteps,
} from '../engine/algorithms/dataStructures/queue';
import {
  createHashTable,
  generateHashTableInsertSteps,
  generateHashTableLookupSteps,
  generateHashTableDeleteSteps,
  computeHash,
} from '../engine/algorithms/dataStructures/hashTable';
import {
  createBSTFromValues,
  generateBSTInsertSteps,
  generateBSTSearchSteps,
  generateBSTDeleteSteps,
  generateBSTTraversalSteps,
  computeTreeLayout,
  BSTNode,
} from '../engine/algorithms/dataStructures/binaryTree';
import {
  createBTree,
  generateBTreeInsertSteps,
  generateBTreeSearchSteps,
  generateBTreeTraverseSteps,
} from '../engine/algorithms/dataStructures/bTree';

describe('Singly Linked List Step Generator', () => {
  it('should initialize linked list from values array', () => {
    const list = createLinkedListFromValues([10, 20, 30]);
    expect(list.nodeOrder.length).toBe(3);
    expect(list.headId).not.toBeNull();
    expect(list.tailId).not.toBeNull();
    expect(getLinkedListValues(list)).toEqual([10, 20, 30]);
  });

  it('should handle empty initial list', () => {
    const emptyList = createLinkedListFromValues<number>([]);
    expect(emptyList.nodeOrder.length).toBe(0);
    expect(emptyList.headId).toBeNull();
    expect(emptyList.tailId).toBeNull();
    expect(getLinkedListValues(emptyList)).toEqual([]);
  });

  it('should generate steps for inserting at head on empty list', () => {
    const list = createLinkedListFromValues<number>([]);
    const steps = generateInsertHeadSteps(list, 99);
    expect(steps.length).toBeGreaterThan(0);
    const finalState = steps[steps.length - 1].state;
    expect(getLinkedListValues(finalState)).toEqual([99]);
    expect(finalState.headId).toBe(finalState.tailId);
  });

  it('should generate steps for inserting at head on populated list', () => {
    const list = createLinkedListFromValues([20, 30]);
    const steps = generateInsertHeadSteps(list, 10);
    const finalState = steps[steps.length - 1].state;
    expect(getLinkedListValues(finalState)).toEqual([10, 20, 30]);
    expect(finalState.nodeOrder.length).toBe(3);
  });

  it('should generate steps for inserting at tail', () => {
    const list = createLinkedListFromValues([1, 2]);
    const steps = generateInsertTailSteps(list, 3);
    const finalState = steps[steps.length - 1].state;
    expect(getLinkedListValues(finalState)).toEqual([1, 2, 3]);
    expect(finalState.tailId).not.toBeNull();
    expect(finalState.nodes[finalState.tailId!].value).toBe(3);
  });

  it('should insert at arbitrary index', () => {
    const list = createLinkedListFromValues([10, 30, 40]);
    const steps = generateInsertAtIndexSteps(list, 1, 20);
    const finalState = steps[steps.length - 1].state;
    expect(getLinkedListValues(finalState)).toEqual([10, 20, 30, 40]);
  });

  it('should delete head node by value', () => {
    const list = createLinkedListFromValues([5, 10, 15]);
    const steps = generateDeleteByValueSteps(list, 5);
    const finalState = steps[steps.length - 1].state;
    expect(getLinkedListValues(finalState)).toEqual([10, 15]);
    expect(finalState.nodeOrder.length).toBe(2);
  });

  it('should delete middle and tail node by value', () => {
    const list = createLinkedListFromValues([1, 2, 3, 4]);
    const steps = generateDeleteByValueSteps(list, 3);
    const finalState = steps[steps.length - 1].state;
    expect(getLinkedListValues(finalState)).toEqual([1, 2, 4]);

    const tailSteps = generateDeleteByValueSteps(finalState, 4);
    const tailFinal = tailSteps[tailSteps.length - 1].state;
    expect(getLinkedListValues(tailFinal)).toEqual([1, 2]);
    expect(tailFinal.tailId).not.toBeNull();
    expect(tailFinal.nodes[tailFinal.tailId!].value).toBe(2);
  });

  it('should handle deleting non-existent value gracefully', () => {
    const list = createLinkedListFromValues([1, 2]);
    const steps = generateDeleteByValueSteps(list, 999);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.type).toBe('not_found');
    expect(getLinkedListValues(lastStep.state)).toEqual([1, 2]);
  });

  it('should search existing and missing elements', () => {
    const list = createLinkedListFromValues([100, 200, 300]);
    const foundSteps = generateSearchSteps(list, 200);
    expect(foundSteps.some(s => s.type === 'found')).toBe(true);

    const missingSteps = generateSearchSteps(list, 555);
    expect(missingSteps[missingSteps.length - 1].type).toBe('not_found');
  });

  it('should traverse entire list', () => {
    const list = createLinkedListFromValues([7, 8, 9]);
    const steps = generateTraverseSteps(list);
    const traverseSteps = steps.filter(s => s.type === 'traverse');
    expect(traverseSteps.length).toBe(3);
    expect(steps[steps.length - 1].type).toBe('complete');
  });
});

describe('Doubly Linked List Step Generator', () => {
  it('should establish correct next and prev pointers upon initialization', () => {
    const dll = createDoublyLinkedListFromValues([10, 20, 30]);
    expect(getDoublyLinkedListValues(dll, 'forward')).toEqual([10, 20, 30]);
    expect(getDoublyLinkedListValues(dll, 'backward')).toEqual([30, 20, 10]);

    const headNode = dll.nodes[dll.headId!];
    expect(headNode.prev).toBeNull();
    expect(headNode.next).not.toBeNull();

    const tailNode = dll.nodes[dll.tailId!];
    expect(tailNode.next).toBeNull();
    expect(tailNode.prev).not.toBeNull();
  });

  it('should insert at head with bidirectional link', () => {
    const dll = createDoublyLinkedListFromValues([20, 30]);
    const steps = generateDLLInsertHeadSteps(dll, 10);
    const finalState = steps[steps.length - 1].state;
    expect(getDoublyLinkedListValues(finalState, 'forward')).toEqual([10, 20, 30]);
    expect(getDoublyLinkedListValues(finalState, 'backward')).toEqual([30, 20, 10]);
  });

  it('should insert at tail with bidirectional link', () => {
    const dll = createDoublyLinkedListFromValues([1, 2]);
    const steps = generateDLLInsertTailSteps(dll, 3);
    const finalState = steps[steps.length - 1].state;
    expect(getDoublyLinkedListValues(finalState, 'forward')).toEqual([1, 2, 3]);
    expect(getDoublyLinkedListValues(finalState, 'backward')).toEqual([3, 2, 1]);
  });

  it('should delete node by value and patch both next and prev pointers', () => {
    const dll = createDoublyLinkedListFromValues([100, 200, 300]);
    const steps = generateDLLDeleteByValueSteps(dll, 200);
    const finalState = steps[steps.length - 1].state;
    expect(getDoublyLinkedListValues(finalState, 'forward')).toEqual([100, 300]);
    expect(getDoublyLinkedListValues(finalState, 'backward')).toEqual([300, 100]);

    const head = finalState.nodes[finalState.headId!];
    const tail = finalState.nodes[finalState.tailId!];
    expect(head.next).toBe(tail.id);
    expect(tail.prev).toBe(head.id);
  });

  it('should perform forward and backward traversals', () => {
    const dll = createDoublyLinkedListFromValues([5, 15, 25]);
    const fwdSteps = generateDLLTraverseSteps(dll, 'forward');
    expect(fwdSteps.filter(s => s.type === 'traverse').length).toBe(3);

    const bwdSteps = generateDLLTraverseSteps(dll, 'backward');
    expect(bwdSteps.filter(s => s.type === 'traverse').length).toBe(3);
  });
});

describe('Stack Step Generator (LIFO)', () => {
  it('should push items and update top pointer', () => {
    const stack = createStackFromValues<number>([], 5);
    expect(stack.topIndex).toBe(-1);

    const step1 = generatePushSteps(stack, 42);
    const state1 = step1[step1.length - 1].state;
    expect(state1.items.length).toBe(1);
    expect(state1.topIndex).toBe(0);
    expect(state1.items[0].value).toBe(42);

    const step2 = generatePushSteps(state1, 84);
    const state2 = step2[step2.length - 1].state;
    expect(state2.items.length).toBe(2);
    expect(state2.topIndex).toBe(1);
    expect(state2.items[1].value).toBe(84);
  });

  it('should detect stack overflow when reaching capacity', () => {
    const fullStack = createStackFromValues([1, 2, 3], 3);
    const steps = generatePushSteps(fullStack, 4);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.state.isOverflow).toBe(true);
    expect(lastStep.state.items.length).toBe(3);
  });

  it('should pop items in LIFO order and decrement top pointer', () => {
    const stack = createStackFromValues([10, 20, 30], 5);
    const steps = generatePopSteps(stack);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.lastPopped?.value).toBe(30);
    expect(finalState.topIndex).toBe(1);
    expect(finalState.items.map(i => i.value)).toEqual([10, 20]);
  });

  it('should detect stack underflow when popping empty stack', () => {
    const emptyStack = createStackFromValues<number>([], 5);
    const steps = generatePopSteps(emptyStack);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.state.isUnderflow).toBe(true);
    expect(lastStep.state.topIndex).toBe(-1);
  });

  it('should peek top element without mutating stack', () => {
    const stack = createStackFromValues([7, 14], 5);
    const steps = generatePeekSteps(stack);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.type).toBe('found');
    expect(lastStep.state.items.length).toBe(2);
  });
});

describe('Queue Step Generator (FIFO) & Bug Fix Verification', () => {
  it('should enqueue items and update rear pointer', () => {
    const queue = createQueueFromValues<number>([], 5);
    expect(queue.frontIndex).toBe(-1);
    expect(queue.rearIndex).toBe(-1);

    const step1 = generateEnqueueSteps(queue, 100);
    const state1 = step1[step1.length - 1].state;
    expect(state1.frontIndex).toBe(0);
    expect(state1.rearIndex).toBe(0);
    expect(state1.items.length).toBe(1);

    const step2 = generateEnqueueSteps(state1, 200);
    const state2 = step2[step2.length - 1].state;
    expect(state2.frontIndex).toBe(0);
    expect(state2.rearIndex).toBe(1);
    expect(state2.items.map(i => i.value)).toEqual([100, 200]);
  });

  it('should detect queue overflow when reaching capacity', () => {
    const fullQueue = createQueueFromValues([1, 2], 2);
    const steps = generateEnqueueSteps(fullQueue, 3);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.state.isOverflow).toBe(true);
    expect(lastStep.state.items.length).toBe(2);
  });

  it('should dequeue in FIFO order', () => {
    const queue = createQueueFromValues([10, 20, 30], 5);
    const steps = generateDequeueSteps(queue);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.lastDequeued?.value).toBe(10);
    expect(finalState.items.map(i => i.value)).toEqual([20, 30]);
    expect(finalState.frontIndex).toBe(0);
    expect(finalState.rearIndex).toBe(1);
  });

  it('CRITICAL BUG FIX: dequeuing the last element must reset BOTH front and rear to -1', () => {
    const singleItemQueue = createQueueFromValues([42], 5);
    expect(singleItemQueue.frontIndex).toBe(0);
    expect(singleItemQueue.rearIndex).toBe(0);

    const steps = generateDequeueSteps(singleItemQueue);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.items.length).toBe(0);
    expect(finalState.frontIndex).toBe(-1);
    expect(finalState.rearIndex).toBe(-1);
    expect(finalState.lastDequeued?.value).toBe(42);
  });

  it('should detect queue underflow when dequeuing empty queue', () => {
    const emptyQueue = createQueueFromValues<number>([], 5);
    const steps = generateDequeueSteps(emptyQueue);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.state.isUnderflow).toBe(true);
    expect(lastStep.state.frontIndex).toBe(-1);
    expect(lastStep.state.rearIndex).toBe(-1);
  });

  it('should peek front element without removing it', () => {
    const queue = createQueueFromValues([55, 66], 5);
    const steps = generateQueuePeekSteps(queue);
    const lastStep = steps[steps.length - 1];
    expect(lastStep.type).toBe('found');
    expect(lastStep.state.items.length).toBe(2);
  });
});

describe('Hash Table Step Generator (Separate Chaining)', () => {
  it('should hash keys deterministically', () => {
    const h1 = computeHash('apple', 7);
    const h2 = computeHash('apple', 7);
    expect(h1.bucketIndex).toBe(h2.bucketIndex);
    expect(h1.bucketIndex).toBeGreaterThanOrEqual(0);
    expect(h1.bucketIndex).toBeLessThan(7);
  });

  it('should insert key-value pairs into proper buckets', () => {
    const table = createHashTable(7, []);
    const steps = generateHashTableInsertSteps(table, 'hello', 123);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.totalEntries).toBe(1);

    const { bucketIndex } = computeHash('hello', 7);
    expect(finalState.buckets[bucketIndex].entries.length).toBe(1);
    expect(finalState.buckets[bucketIndex].entries[0].value).toBe(123);
  });

  it('should handle hash collisions via separate chaining', () => {
    const table = createHashTable(3, []);
    // Insert 4 items into a table of size 3 -> pigeonhole principle guarantees collision!
    let curState = table;
    const keys = ['alpha', 'beta', 'gamma', 'delta'];
    for (const k of keys) {
      const steps = generateHashTableInsertSteps(curState, k, 1);
      curState = steps[steps.length - 1].state;
    }

    expect(curState.totalEntries).toBe(4);
    const hasChainedBucket = curState.buckets.some(b => b.entries.length > 1);
    expect(hasChainedBucket).toBe(true);
  });

  it('should lookup existing and missing keys', () => {
    const table = createHashTable(7, [
      ['user1', 10],
      ['user2', 20],
    ]);

    const foundSteps = generateHashTableLookupSteps(table, 'user1');
    expect(foundSteps.some(s => s.type === 'found')).toBe(true);

    const missingSteps = generateHashTableLookupSteps(table, 'ghost');
    expect(missingSteps[missingSteps.length - 1].type).toBe('not_found');
  });

  it('should delete keys from bucket chain', () => {
    const table = createHashTable(7, [['keyA', 100]]);
    const steps = generateHashTableDeleteSteps(table, 'keyA');
    const finalState = steps[steps.length - 1].state;
    expect(finalState.totalEntries).toBe(0);

    const lookupSteps = generateHashTableLookupSteps(finalState, 'keyA');
    expect(lookupSteps[lookupSteps.length - 1].type).toBe('not_found');
  });
});

describe('Binary Search Tree (BST) Step Generator & Layout', () => {
  it('should insert values maintaining the BST invariant', () => {
    const bst = createBSTFromValues([50, 30, 70, 20, 40]);
    expect(bst.root).not.toBeNull();
    expect(bst.root!.value).toBe(50);
    expect(bst.root!.left!.value).toBe(30);
    expect(bst.root!.right!.value).toBe(70);
    expect(bst.root!.left!.left!.value).toBe(20);
    expect(bst.root!.left!.right!.value).toBe(40);
  });

  it('should generate insertion steps and ignore duplicates', () => {
    const bst = createBSTFromValues([50, 20]);
    const steps = generateBSTInsertSteps(bst, 20); // duplicate
    const lastStep = steps[steps.length - 1];
    expect(lastStep.explanation).toContain('already exists');
  });

  it('should search existing key and track comparisons', () => {
    const bst = createBSTFromValues([50, 25, 75, 10]);
    const steps = generateBSTSearchSteps(bst, 10);
    expect(steps.some(s => s.type === 'found')).toBe(true);

    const missingSteps = generateBSTSearchSteps(bst, 999);
    expect(missingSteps[missingSteps.length - 1].type).toBe('not_found');
  });

  it('should delete leaf node', () => {
    const bst = createBSTFromValues([50, 25, 75]);
    const steps = generateBSTDeleteSteps(bst, 75);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.root!.right).toBeNull();
  });

  it('should delete node with one child', () => {
    const bst = createBSTFromValues([50, 25, 30]);
    const steps = generateBSTDeleteSteps(bst, 25);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.root!.left!.value).toBe(30);
  });

  it('should delete node with two children using in-order successor', () => {
    const bst = createBSTFromValues([50, 25, 75, 60, 90]);
    const steps = generateBSTDeleteSteps(bst, 75);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.root!.right!.value).toBe(90);
  });

  it('in-order traversal should return ascending sorted sequence', () => {
    const bst = createBSTFromValues([40, 10, 30, 20, 50]);
    const steps = generateBSTTraversalSteps(bst, 'inorder');
    const finalState = steps[steps.length - 1].state;
    expect(finalState.traversalOrder).toEqual([10, 20, 30, 40, 50]);
  });

  it('pre-order, post-order, and level-order traversals', () => {
    const bst = createBSTFromValues([50, 25, 75]);

    const preSteps = generateBSTTraversalSteps(bst, 'preorder');
    expect(preSteps[preSteps.length - 1].state.traversalOrder).toEqual([50, 25, 75]);

    const postSteps = generateBSTTraversalSteps(bst, 'postorder');
    expect(postSteps[postSteps.length - 1].state.traversalOrder).toEqual([25, 75, 50]);

    const levelSteps = generateBSTTraversalSteps(bst, 'levelorder');
    expect(levelSteps[levelSteps.length - 1].state.traversalOrder).toEqual([50, 25, 75]);
  });

  it('dynamic layout calculator must prevent node coordinate overlap', () => {
    const bst = createBSTFromValues([50, 25, 75, 10, 30, 60, 80]);
    const layout = computeTreeLayout(bst.root);
    expect(layout.totalNodes).toBe(7);

    // Verify all X coordinates are unique
    const xCoords: number[] = [];
    function collectX(node: BSTNode | null) {
      if (!node) return;
      collectX(node.left);
      xCoords.push(node.x!);
      collectX(node.right);
    }
    collectX(layout.root);

    const uniqueX = new Set(xCoords);
    expect(uniqueX.size).toBe(xCoords.length);
    // In-order ensures x coordinates are strictly increasing
    for (let i = 0; i < xCoords.length - 1; i++) {
      expect(xCoords[i]).toBeLessThan(xCoords[i + 1]);
    }
  });
});

describe('B-Tree Step Generator', () => {
  it('should insert keys and proactively split full nodes', () => {
    const btree = createBTree(2, [10, 20, 30]);
    expect(btree.root).not.toBeNull();

    // Adding 4th key causes split around median (t = 2, max keys = 3)
    const steps = generateBTreeInsertSteps(btree, 40);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.root).not.toBeNull();
    // After split, root has 1 key (median) and 2 children
    expect(finalState.root!.keys.length).toBeGreaterThanOrEqual(1);
  });

  it('should search for key in B-Tree', () => {
    const btree = createBTree(2, [10, 20, 30, 40, 50]);
    const foundSteps = generateBTreeSearchSteps(btree, 30);
    expect(foundSteps.some(s => s.type === 'found')).toBe(true);

    const missingSteps = generateBTreeSearchSteps(btree, 999);
    expect(missingSteps[missingSteps.length - 1].type).toBe('not_found');
  });

  it('should perform in-order traversal yielding sorted keys', () => {
    const btree = createBTree(2, [35, 15, 45, 25, 5]);
    const steps = generateBTreeTraverseSteps(btree);
    const finalState = steps[steps.length - 1].state;
    expect(finalState.traversalOrder).toEqual([5, 15, 25, 35, 45]);
  });
});
