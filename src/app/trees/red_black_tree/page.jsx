"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const RedBlackTreeVisualizer = dynamic(
  () => import('@/components/visualizers/trees/RedBlackTreeVisualizer').then((m) => m.RedBlackTreeVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} showControls={false} />,
    ssr: false,
  }
);

import {
  generateRBInsertSteps,
  generateRBDeleteSteps,
  createRBTreeFromValues,
} from '@/engine/algorithms/dataStructures/redBlackTree';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, RotateCcw, Dices } from 'lucide-react';

const RB_PSEUDOCODE = [
  '// Red-Black Tree (CLRS Invariants)',
  'operation rbInsert(T, z):',
  '  bstInsert(T, z); z.color = RED',
  '  while z != T.root and z.parent.color == RED:',
  '    if z.parent == z.parent.parent.left:',
  '      y = z.parent.parent.right // uncle',
  '      if y.color == RED:        // Case 1: Red uncle',
  '        z.parent.color = BLACK; y.color = BLACK',
  '        z.parent.parent.color = RED; z = z.parent.parent',
  '      else:                     // Black uncle',
  '        if z == z.parent.right: // Case 2: Triangle',
  '          z = z.parent; leftRotate(T, z)',
  '        // Case 3: Line',
  '        z.parent.color = BLACK; z.parent.parent.color = RED',
  '        rightRotate(T, z.parent.parent)',
  '    else: /* mirror right side */',
  '  T.root.color = BLACK',
];

const RB_IMPLEMENTATIONS = {
  javascript: `// JavaScript Red-Black Tree Implementation
const RED = 'RED';
const BLACK = 'BLACK';

class RBNode {
  constructor(key, color = RED) {
    this.key = key;
    this.color = color;
    this.left = null;
    this.right = null;
    this.parent = null;
  }
}

class RedBlackTree {
  constructor() {
    this.NIL = new RBNode(null, BLACK);
    this.root = this.NIL;
  }

  leftRotate(x) {
    const y = x.right;
    x.right = y.left;
    if (y.left !== this.NIL) y.left.parent = x;
    y.parent = x.parent;
    if (x.parent === null) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    y.left = x;
    x.parent = y;
  }

  rightRotate(y) {
    const x = y.left;
    y.left = x.right;
    if (x.right !== this.NIL) x.right.parent = y;
    x.parent = y.parent;
    if (y.parent === null) this.root = x;
    else if (y === y.parent.right) y.parent.right = x;
    else y.parent.left = x;
    x.right = y;
    y.parent = x;
  }

  insert(key) {
    const node = new RBNode(key, RED);
    node.left = this.NIL;
    node.right = this.NIL;

    let y = null;
    let x = this.root;
    while (x !== this.NIL) {
      y = x;
      if (node.key < x.key) x = x.left;
      else if (node.key > x.key) x = x.right;
      else return; // Duplicate
    }

    node.parent = y;
    if (y === null) this.root = node;
    else if (node.key < y.key) y.left = node;
    else y.right = node;

    this.insertFixup(node);
  }

  insertFixup(z) {
    while (z.parent && z.parent.color === RED) {
      if (z.parent === z.parent.parent.left) {
        const y = z.parent.parent.right;
        if (y.color === RED) {
          z.parent.color = BLACK;
          y.color = BLACK;
          z.parent.parent.color = RED;
          z = z.parent.parent;
        } else {
          if (z === z.parent.right) {
            z = z.parent;
            this.leftRotate(z);
          }
          z.parent.color = BLACK;
          z.parent.parent.color = RED;
          this.rightRotate(z.parent.parent);
        }
      } else {
        const y = z.parent.parent.left;
        if (y.color === RED) {
          z.parent.color = BLACK;
          y.color = BLACK;
          z.parent.parent.color = RED;
          z = z.parent.parent;
        } else {
          if (z === z.parent.left) {
            z = z.parent;
            this.rightRotate(z);
          }
          z.parent.color = BLACK;
          z.parent.parent.color = RED;
          this.leftRotate(z.parent.parent);
        }
      }
    }
    this.root.color = BLACK;
  }
}`,

  python: `# Python Red-Black Tree Implementation
RED = True
BLACK = False

class RBNode:
    def __init__(self, key, color=RED):
        self.key = key
        self.color = color
        self.left = None
        self.right = None
        self.parent = None

class RedBlackTree:
    def __init__(self):
        self.NIL = RBNode(None, BLACK)
        self.root = self.NIL

    def left_rotate(self, x):
        y = x.right
        x.right = y.left
        if y.left != self.NIL: y.left.parent = x
        y.parent = x.parent
        if x.parent is None: self.root = y
        elif x == x.parent.left: x.parent.left = y
        else: x.parent.right = y
        y.left = x
        x.parent = y

    def right_rotate(self, y):
        x = y.left
        y.left = x.right
        if x.right != self.NIL: x.right.parent = y
        x.parent = y.parent
        if y.parent is None: self.root = x
        elif y == y.parent.right: y.parent.right = x
        else: y.parent.left = x
        x.right = y
        y.parent = x

    def insert(self, key):
        node = RBNode(key, RED)
        node.left = self.NIL
        node.right = self.NIL
        y = None
        x = self.root
        while x != self.NIL:
            y = x
            if node.key < x.key: x = x.left
            elif node.key > x.key: x = x.right
            else: return
        node.parent = y
        if y is None: self.root = node
        elif node.key < y.key: y.left = node
        else: y.right = node
        self._insert_fixup(node)

    def _insert_fixup(self, z):
        while z.parent and z.parent.color == RED:
            if z.parent == z.parent.parent.left:
                y = z.parent.parent.right
                if y.color == RED:
                    z.parent.color = BLACK
                    y.color = BLACK
                    z.parent.parent.color = RED
                    z = z.parent.parent
                else:
                    if z == z.parent.right:
                        z = z.parent
                        self.left_rotate(z)
                    z.parent.color = BLACK
                    z.parent.parent.color = RED
                    self.right_rotate(z.parent.parent)
            else:
                y = z.parent.parent.left
                if y.color == RED:
                    z.parent.color = BLACK
                    y.color = BLACK
                    z.parent.parent.color = RED
                    z = z.parent.parent
                else:
                    if z == z.parent.left:
                        z = z.parent
                        self.right_rotate(z)
                    z.parent.color = BLACK
                    z.parent.parent.color = RED
                    self.left_rotate(z.parent.parent)
        self.root.color = BLACK`,

  cpp: `// C++ Red-Black Tree Implementation
#include <iostream>

enum Color { RED, BLACK };

struct RBNode {
    int key;
    Color color;
    RBNode *left, *right, *parent;
    RBNode(int k) : key(k), color(RED), left(nullptr), right(nullptr), parent(nullptr) {}
};

class RedBlackTree {
    RBNode* root;
    RBNode* NIL;

    void leftRotate(RBNode* x) {
        RBNode* y = x->right;
        x->right = y->left;
        if (y->left != NIL) y->left->parent = x;
        y->parent = x->parent;
        if (x->parent == nullptr) root = y;
        else if (x == x->parent->left) x->parent->left = y;
        else x->parent->right = y;
        y->left = x;
        x->parent = y;
    }

    void rightRotate(RBNode* y) {
        RBNode* x = y->left;
        y->left = x->right;
        if (x->right != NIL) x->right->parent = y;
        x->parent = y->parent;
        if (y->parent == nullptr) root = x;
        else if (y == y->parent->right) y->parent->right = x;
        else y->parent->left = x;
        x->right = y;
        y->parent = x;
    }

public:
    RedBlackTree() {
        NIL = new RBNode(0);
        NIL->color = BLACK;
        root = NIL;
    }

    void insert(int key) {
        RBNode* z = new RBNode(key);
        z->left = NIL; z->right = NIL;
        RBNode* y = nullptr;
        RBNode* x = root;
        while (x != NIL) {
            y = x;
            if (z->key < x->key) x = x->left;
            else if (z->key > x->key) x = x->right;
            else { delete z; return; }
        }
        z->parent = y;
        if (y == nullptr) root = z;
        else if (z->key < y->key) y->left = z;
        else y->right = z;
        insertFixup(z);
    }

    void insertFixup(RBNode* z) {
        while (z->parent && z->parent->color == RED) {
            if (z->parent == z->parent->parent->left) {
                RBNode* y = z->parent->parent->right;
                if (y->color == RED) {
                    z->parent->color = BLACK;
                    y->color = BLACK;
                    z->parent->parent->color = RED;
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->right) { z = z->parent; leftRotate(z); }
                    z->parent->color = BLACK;
                    z->parent->parent->color = RED;
                    rightRotate(z->parent->parent);
                }
            } else {
                RBNode* y = z->parent->parent->left;
                if (y->color == RED) {
                    z->parent->color = BLACK;
                    y->color = BLACK;
                    z->parent->parent->color = RED;
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->left) { z = z->parent; rightRotate(z); }
                    z->parent->color = BLACK;
                    z->parent->parent->color = RED;
                    leftRotate(z->parent->parent);
                }
            }
        }
        root->color = BLACK;
    }
};`,

  java: `// Java Red-Black Tree Implementation
public class RedBlackTree {
    private static final boolean RED = true;
    private static final boolean BLACK = false;

    static class Node {
        int key;
        boolean color = RED;
        Node left, right, parent;
        Node(int key) { this.key = key; }
    }

    private final Node NIL = new Node(0);
    private Node root;

    public RedBlackTree() {
        NIL.color = BLACK;
        root = NIL;
    }

    private void leftRotate(Node x) {
        Node y = x.right;
        x.right = y.left;
        if (y.left != NIL) y.left.parent = x;
        y.parent = x.parent;
        if (x.parent == null) root = y;
        else if (x == x.parent.left) x.parent.left = y;
        else x.parent.right = y;
        y.left = x;
        x.parent = y;
    }

    private void rightRotate(Node y) {
        Node x = y.left;
        y.left = x.right;
        if (x.right != NIL) x.right.parent = y;
        x.parent = y.parent;
        if (y.parent == null) root = x;
        else if (y == y.parent.right) y.parent.right = x;
        else y.parent.left = x;
        x.right = y;
        y.parent = x;
    }

    public void insert(int key) {
        Node z = new Node(key);
        z.left = NIL; z.right = NIL;
        Node y = null, x = root;
        while (x != NIL) {
            y = x;
            if (z.key < x.key) x = x.left;
            else if (z.key > x.key) x = x.right;
            else return;
        }
        z.parent = y;
        if (y == null) root = z;
        else if (z.key < y.key) y.left = z;
        else y.right = z;
        insertFixup(z);
    }

    private void insertFixup(Node z) {
        while (z.parent != null && z.parent.color == RED) {
            if (z.parent == z.parent.parent.left) {
                Node y = z.parent.parent.right;
                if (y.color == RED) {
                    z.parent.color = BLACK;
                    y.color = BLACK;
                    z.parent.parent.color = RED;
                    z = z.parent.parent;
                } else {
                    if (z == z.parent.right) { z = z.parent; leftRotate(z); }
                    z.parent.color = BLACK;
                    z.parent.parent.color = RED;
                    rightRotate(z.parent.parent);
                }
            } else {
                Node y = z.parent.parent.left;
                if (y.color == RED) {
                    z.parent.color = BLACK;
                    y.color = BLACK;
                    z.parent.parent.color = RED;
                    z = z.parent.parent;
                } else {
                    if (z == z.parent.left) { z = z.parent; rightRotate(z); }
                    z.parent.color = BLACK;
                    z.parent.parent.color = RED;
                    leftRotate(z.parent.parent);
                }
            }
        }
        root.color = BLACK;
    }
}`,
};

const RB_COMPLEXITY = {
  time: {
    best: 'O(log n)',
    average: 'O(log n)',
    worst: 'O(log n) bounded by 2 log₂(n + 1)',
    explanation: 'Strict 5-invariant balancing guarantees height never exceeds twice the optimal binary tree depth.',
  },
  space: {
    worst: 'O(n)',
    explanation: 'Stores 1-bit color flag per node plus left, right, parent pointers.',
  },
};

export default function RedBlackTreePage() {
  const [treeState, setTreeState] = useState(() =>
    createRBTreeFromValues([40, 20, 60, 10, 30, 50, 70])
  );

  const [inputVal, setInputVal] = useState('25');
  const [deleteVal, setDeleteVal] = useState('20');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 700,
    autoPlay: true,
  });

  const handleInsert = useCallback(() => {
    const val = Number(inputVal) || 25;
    const generated = generateRBInsertSteps(treeState, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setTreeState(finalState);
  }, [treeState, inputVal]);

  const handleDelete = useCallback(() => {
    const val = Number(deleteVal) || 20;
    const generated = generateRBDeleteSteps(treeState, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setTreeState(finalState);
  }, [treeState, deleteVal]);

  const handleRandomize = useCallback(() => {
    const count = 7;
    const vals = [];
    while (vals.length < count) {
      const r = Math.floor(Math.random() * 85) + 10;
      if (!vals.includes(r)) vals.push(r);
    }
    const newTree = createRBTreeFromValues(vals);
    setTreeState(newTree);
    setSteps([]);
  }, []);

  const handleReset = useCallback(() => {
    setTreeState({ nodes: {}, rootId: null });
    setSteps([]);
  }, []);

  // Preset Invariant Scenarios
  const triggerScenario = useCallback((scenario) => {
    if (scenario === 'Case1') {
      // Uncle is RED: [20, 10, 30, 5] -> insert 15 triggers Case 1 recoloring
      const base = createRBTreeFromValues([20, 10, 30, 5]);
      const gen = generateRBInsertSteps(base, 15);
      setTreeState(gen[gen.length - 1].state);
      setSteps(gen);
    } else if (scenario === 'Case2') {
      // Triangle shape: [30, 10] -> insert 20 triggers left-rotation to form line
      const base = createRBTreeFromValues([30, 10]);
      const gen = generateRBInsertSteps(base, 20);
      setTreeState(gen[gen.length - 1].state);
      setSteps(gen);
    } else if (scenario === 'Case3') {
      // Line shape: [30, 20] -> insert 10 triggers straight right-rotation on grandparent
      const base = createRBTreeFromValues([30, 20]);
      const gen = generateRBInsertSteps(base, 10);
      setTreeState(gen[gen.length - 1].state);
      setSteps(gen);
    } else if (scenario === 'DelFix') {
      // Delete black node causing double-black fixup:
      const base = createRBTreeFromValues([50, 25, 75, 10, 35, 65, 90]);
      const gen = generateRBDeleteSteps(base, 10);
      setTreeState(gen[gen.length - 1].state);
      setSteps(gen);
    }
  }, []);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Insert Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Ins:</span>
        <input
          type="number"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="w-12 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Node value to insert"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleInsert}
          title="Insert node with RB balancing"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Plus className="h-3 w-3" />
          <span>Insert</span>
        </Button>
      </div>

      {/* Delete Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Del:</span>
        <input
          type="number"
          value={deleteVal}
          onChange={(e) => setDeleteVal(e.target.value)}
          className="w-12 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-red-500"
          title="Node value to delete"
        />
        <Button
          variant="danger"
          size="sm"
          onClick={handleDelete}
          title="Delete node with double-black fixup"
          className="h-6 px-2 text-[11px] gap-1 bg-red-600/90 hover:bg-red-600 text-white"
        >
          <Trash2 className="h-3 w-3" />
          <span>Delete</span>
        </Button>
      </div>

      {/* Preset Scenarios */}
      <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-surface border border-border rounded-lg text-[11px]">
        <span className="text-text-muted font-medium px-1">Preset:</span>
        <button
          type="button"
          onClick={() => triggerScenario('Case1')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Case 1: Red Uncle Recoloring"
        >
          Case 1 (Uncle RED)
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('Case2')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Case 2: Triangle Rotation"
        >
          Case 2 (Triangle)
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('Case3')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Case 3: Line Rotation"
        >
          Case 3 (Line)
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('DelFix')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-red-400 hover:bg-surface-hover font-mono"
          title="Double-Black Deletion Fixup"
        >
          Del Fixup
        </button>
      </div>

      {/* Randomize Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random balanced Red-Black tree"
        className="h-8 px-2.5 text-xs gap-1"
      >
        <Dices className="h-3.5 w-3.5 text-primary" />
        <span className="hidden sm:inline">Randomize</span>
      </Button>

      {/* Clear Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleReset}
        title="Clear tree"
        className="h-8 px-2.5 text-xs gap-1"
      >
        <RotateCcw className="h-3.5 w-3.5 text-text-muted" />
        <span className="hidden sm:inline">Clear</span>
      </Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title="Red-Black Tree (CLRS Self-Balancing BST)"
          category="trees"
          algorithmKey="red_black_tree"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: treeState,
              explanation:
                'Red-Black Tree initialized. Invariants guaranteed: root is black, NIL sentinels are black, no consecutive reds, equal black-height.',
              metrics: { comparisons: 0, operations: 0 },
            }
          }
          pseudocode={RB_PSEUDOCODE}
          implementations={RB_IMPLEMENTATIONS}
          complexity={RB_COMPLEXITY}
          description="CLRS self-balancing binary search tree using node color bits (Red/Black) and fix-up rotations to guarantee O(log n) performance with relaxed balance factor constraints."
          useCases={[
            'C++ STL std::map and std::set: Standard library balanced search tree engines rely on Red-Black trees for predictable worst-case insertions and lookups.',
            'Linux Kernel CFS (Completely Fair Scheduler): Process runtime virtual scheduling trees prioritize runnable tasks indexed in an RB tree.',
            'Java java.util.TreeMap & TreeSet: Robust associative maps and navigables backed by CLRS Red-Black tree algorithms.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <RedBlackTreeVisualizer
              currentStep={currentStep}
              initialState={treeState}
              className="w-full max-w-5xl"
            />
          </div>
        </WorkspaceLayout>
      </div>
    </>
  );
}
