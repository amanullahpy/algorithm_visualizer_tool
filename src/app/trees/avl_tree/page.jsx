"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const AvlTreeVisualizer = dynamic(
  () => import('@/components/visualizers/trees/AvlTreeVisualizer').then((m) => m.AvlTreeVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} showControls={false} />,
    ssr: false,
  }
);
import {
  generateAVLInsertSteps,
  generateAVLDeleteSteps,
  createAVLFromValues,
} from '@/engine/algorithms/dataStructures/avlTree';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, RotateCcw, Dices, RefreshCw } from 'lucide-react';

const AVL_PSEUDOCODE = [
  '// AVL Tree (Self-Balancing BST)',
  'operation insert(node, key):',
  '  if node == null: return new Node(key)',
  '  if key < node.key: node.left = insert(node.left, key)',
  '  else: node.right = insert(node.right, key)',
  '',
  '  // Update height and compute Balance Factor (BF)',
  '  node.height = 1 + max(height(node.left), height(node.right))',
  '  bf = height(node.left) - height(node.right)',
  '',
  '  // Rebalance if |bf| > 1 via Rotations',
  '  if bf > 1 and key < node.left.key:   return rightRotate(node)       // LL',
  '  if bf > 1 and key > node.left.key:   node.left = leftRotate(node.left)',
  '                                       return rightRotate(node)       // LR',
  '  if bf < -1 and key > node.right.key: return leftRotate(node)        // RR',
  '  if bf < -1 and key < node.right.key: node.right = rightRotate(node.right)',
  '                                       return leftRotate(node)        // RL',
  '  return node',
];

const AVL_IMPLEMENTATIONS = {
  javascript: `// JavaScript AVL Tree Implementation
class AVLNode {
  constructor(key) {
    this.key = key;
    this.height = 1;
    this.left = null;
    this.right = null;
  }
}

class AVLTree {
  height(n) { return n ? n.height : 0; }
  getBalance(n) { return n ? this.height(n.left) - this.height(n.right) : 0; }

  rightRotate(y) {
    const x = y.left;
    const T2 = x.right;
    x.right = y;
    y.left = T2;
    y.height = Math.max(this.height(y.left), this.height(y.right)) + 1;
    x.height = Math.max(this.height(x.left), this.height(x.right)) + 1;
    return x;
  }

  leftRotate(x) {
    const y = x.right;
    const T2 = y.left;
    y.left = x;
    x.right = T2;
    x.height = Math.max(this.height(x.left), this.height(x.right)) + 1;
    y.height = Math.max(this.height(y.left), this.height(y.right)) + 1;
    return y;
  }

  insert(node, key) {
    if (!node) return new AVLNode(key);
    if (key < node.key) node.left = this.insert(node.left, key);
    else if (key > node.key) node.right = this.insert(node.right, key);
    else return node; // Duplicate

    node.height = 1 + Math.max(this.height(node.left), this.height(node.right));
    const bf = this.getBalance(node);

    // LL Case
    if (bf > 1 && key < node.left.key) return this.rightRotate(node);
    // RR Case
    if (bf < -1 && key > node.right.key) return this.leftRotate(node);
    // LR Case
    if (bf > 1 && key > node.left.key) {
      node.left = this.leftRotate(node.left);
      return this.rightRotate(node);
    }
    // RL Case
    if (bf < -1 && key < node.right.key) {
      node.right = this.rightRotate(node.right);
      return this.leftRotate(node);
    }

    return node;
  }
}`,

  python: `# Python AVL Tree Implementation
class Node:
    def __init__(self, key):
        self.key = key
        self.height = 1
        self.left = None
        self.right = None

class AVLTree:
    def get_height(self, node):
        return node.height if node else 0

    def get_balance(self, node):
        return self.get_height(node.left) - self.get_height(node.right) if node else 0

    def right_rotate(self, y):
        x = y.left
        T2 = x.right
        x.right = y
        y.left = T2
        y.height = 1 + max(self.get_height(y.left), self.get_height(y.right))
        x.height = 1 + max(self.get_height(x.left), self.get_height(x.right))
        return x

    def left_rotate(self, x):
        y = x.right
        T2 = y.left
        y.left = x
        x.right = T2
        x.height = 1 + max(self.get_height(x.left), self.get_height(x.right))
        y.height = 1 + max(self.get_height(y.left), self.get_height(y.right))
        return y

    def insert(self, root, key):
        if not root: return Node(key)
        if key < root.key: root.left = self.insert(root.left, key)
        elif key > root.key: root.right = self.insert(root.right, key)
        else: return root

        root.height = 1 + max(self.get_height(root.left), self.get_height(root.right))
        bf = self.get_balance(root)

        # LL
        if bf > 1 and key < root.left.key: return self.right_rotate(root)
        # RR
        if bf < -1 and key > root.right.key: return self.left_rotate(root)
        # LR
        if bf > 1 and key > root.left.key:
            root.left = self.left_rotate(root.left)
            return self.right_rotate(root)
        # RL
        if bf < -1 and key < root.right.key:
            root.right = self.right_rotate(root.right)
            return self.left_rotate(root)
        return root`,

  cpp: `// C++ AVL Tree Implementation
#include <iostream>
#include <algorithm>

struct AVLNode {
    int key;
    int height;
    AVLNode* left;
    AVLNode* right;
    AVLNode(int k) : key(k), height(1), left(nullptr), right(nullptr) {}
};

class AVLTree {
    int height(AVLNode* n) { return n ? n->height : 0; }
    int getBalance(AVLNode* n) { return n ? height(n->left) - height(n->right) : 0; }

    AVLNode* rightRotate(AVLNode* y) {
        AVLNode* x = y->left;
        AVLNode* T2 = x->right;
        x->right = y;
        y->left = T2;
        y->height = std::max(height(y->left), height(y->right)) + 1;
        x->height = std::max(height(x->left), height(x->right)) + 1;
        return x;
    }

    AVLNode* leftRotate(AVLNode* x) {
        AVLNode* y = x->right;
        AVLNode* T2 = y->left;
        y->left = x;
        x->right = T2;
        x->height = std::max(height(x->left), height(x->right)) + 1;
        y->height = std::max(height(y->left), height(y->right)) + 1;
        return y;
    }

public:
    AVLNode* insert(AVLNode* node, int key) {
        if (!node) return new AVLNode(key);
        if (key < node->key) node->left = insert(node->left, key);
        else if (key > node->key) node->right = insert(node->right, key);
        else return node;

        node->height = 1 + std::max(height(node->left), height(node->right));
        int bf = getBalance(node);

        if (bf > 1 && key < node->left->key) return rightRotate(node);
        if (bf < -1 && key > node->right->key) return leftRotate(node);
        if (bf > 1 && key > node->left->key) {
            node->left = leftRotate(node->left);
            return rightRotate(node);
        }
        if (bf < -1 && key < node->right->key) {
            node->right = rightRotate(node->right);
            return leftRotate(node);
        }
        return node;
    }
};`,

  java: `// Java AVL Tree Implementation
class AVLNode {
    int key, height;
    AVLNode left, right;
    AVLNode(int d) { key = d; height = 1; }
}

public class AVLTree {
    int height(AVLNode n) { return n == null ? 0 : n.height; }
    int getBalance(AVLNode n) { return n == null ? 0 : height(n.left) - height(n.right); }

    AVLNode rightRotate(AVLNode y) {
        AVLNode x = y.left;
        AVLNode T2 = x.right;
        x.right = y;
        y.left = T2;
        y.height = Math.max(height(y.left), height(y.right)) + 1;
        x.height = Math.max(height(x.left), height(x.right)) + 1;
        return x;
    }

    AVLNode leftRotate(AVLNode x) {
        AVLNode y = x.right;
        AVLNode T2 = y.left;
        y.left = x;
        x.right = T2;
        x.height = Math.max(height(x.left), height(x.right)) + 1;
        y.height = Math.max(height(y.left), height(y.right)) + 1;
        return y;
    }

    AVLNode insert(AVLNode node, int key) {
        if (node == null) return new AVLNode(key);
        if (key < node.key) node.left = insert(node.left, key);
        else if (key > node.key) node.right = insert(node.right, key);
        else return node;

        node.height = 1 + Math.max(height(node.left), height(node.right));
        int bf = getBalance(node);

        if (bf > 1 && key < node.left.key) return rightRotate(node);
        if (bf < -1 && key > node.right.key) return leftRotate(node);
        if (bf > 1 && key > node.left.key) {
            node.left = leftRotate(node.left);
            return rightRotate(node);
        }
        if (bf < -1 && key < node.right.key) {
            node.right = rightRotate(node.right);
            return leftRotate(node);
        }
        return node;
    }
}`,
};

const AVL_COMPLEXITY = {
  time: {
    best: 'O(log n) guaranteed',
    average: 'O(log n) search/insert',
    worst: 'O(log n) strictly bounded',
    explanation: 'Tree height is strictly bounded by 1.44 log₂(n), guaranteeing sub-microsecond logarithmic operations.',
  },
  space: {
    worst: 'O(n)',
    explanation: 'Stores n nodes with height or balance factor integer metadata.',
  },
};

export default function AvlTreePage() {
  const [treeState, setTreeState] = useState(() =>
    createAVLFromValues([50, 25, 75, 15, 35, 60, 85])
  );

  const [inputVal, setInputVal] = useState('10');
  const [deleteVal, setDeleteVal] = useState('25');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 700,
    autoPlay: true,
  });

  const handleInsert = useCallback(() => {
    const val = Number(inputVal) || 20;
    const generated = generateAVLInsertSteps(treeState, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) {
      setTreeState(finalState);
    }
  }, [treeState, inputVal]);

  const handleDelete = useCallback(() => {
    const val = Number(deleteVal) || 25;
    const generated = generateAVLDeleteSteps(treeState, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) {
      setTreeState(finalState);
    }
  }, [treeState, deleteVal]);

  const handleRandomize = useCallback(() => {
    const count = 7;
    const vals = [];
    while (vals.length < count) {
      const r = Math.floor(Math.random() * 85) + 10;
      if (!vals.includes(r)) vals.push(r);
    }
    const newTree = createAVLFromValues(vals);
    setTreeState(newTree);
    setSteps([]);
  }, []);

  const handleReset = useCallback(() => {
    setTreeState({ nodes: {}, rootId: null });
    setSteps([]);
  }, []);

  // Pre-configured Imbalance Scenarios
  const triggerScenario = useCallback((scenario) => {
    let vals = [];
    if (scenario === 'LL') vals = [30, 20, 10]; // Triggers Right Rotate on 30
    if (scenario === 'RR') vals = [10, 20, 30]; // Triggers Left Rotate on 10
    if (scenario === 'LR') vals = [30, 10, 20]; // Triggers Left Rotate on 10 then Right Rotate on 30
    if (scenario === 'RL') vals = [10, 30, 20]; // Triggers Right Rotate on 30 then Left Rotate on 10

    // Deletion Scenarios triggering rotations:
    if (scenario === 'Del-LL') {
      // Build tree [50, 25, 75, 15, 35], delete 75 -> Left-heavy on 50 with left child BF >= 0 -> LL rotation
      vals = [50, 25, 75, 15, 35];
      let st = createAVLFromValues(vals);
      const delSteps = generateAVLDeleteSteps(st, 75);
      setTreeState(delSteps[delSteps.length - 1].state);
      setSteps(delSteps);
      return;
    }
    if (scenario === 'Del-RR') {
      // Build tree [50, 25, 75, 60, 85], delete 25 -> Right-heavy on 50 with right child BF <= 0 -> RR rotation
      vals = [50, 25, 75, 60, 85];
      let st = createAVLFromValues(vals);
      const delSteps = generateAVLDeleteSteps(st, 25);
      setTreeState(delSteps[delSteps.length - 1].state);
      setSteps(delSteps);
      return;
    }
    if (scenario === 'Del-LR') {
      // Build tree [50, 25, 75, 35], delete 75 -> Left-heavy on 50, left child 25 is right-heavy -> LR rotation
      vals = [50, 25, 75, 35];
      let st = createAVLFromValues(vals);
      const delSteps = generateAVLDeleteSteps(st, 75);
      setTreeState(delSteps[delSteps.length - 1].state);
      setSteps(delSteps);
      return;
    }
    if (scenario === 'Del-RL') {
      // Build tree [50, 25, 75, 60], delete 25 -> Right-heavy on 50, right child 75 is left-heavy -> RL rotation
      vals = [50, 25, 75, 60];
      let st = createAVLFromValues(vals);
      const delSteps = generateAVLDeleteSteps(st, 25);
      setTreeState(delSteps[delSteps.length - 1].state);
      setSteps(delSteps);
      return;
    }

    let st = { nodes: {}, rootId: null };
    const allSteps = [];
    for (const v of vals) {
      const s = generateAVLInsertSteps(st, v);
      st = s[s.length - 1].state;
      allSteps.push(...s);
    }
    allSteps.forEach((s, idx) => {
      s.stepIndex = idx;
      s.totalSteps = allSteps.length;
    });

    setTreeState(st);
    setSteps(allSteps);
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
          title="Insert node with auto-rebalancing"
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
          title="Delete node with auto-rebalancing"
          className="h-6 px-2 text-[11px] gap-1 bg-red-600/90 hover:bg-red-600 text-white"
        >
          <Trash2 className="h-3 w-3" />
          <span>Delete</span>
        </Button>
      </div>

      {/* Preset Rotation Scenarios */}
      <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-surface border border-border rounded-lg text-[11px]">
        <span className="text-text-muted font-medium px-1">Ins:</span>
        <button
          type="button"
          onClick={() => triggerScenario('LL')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Left-Left (Right Rotation)"
        >
          LL
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('RR')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Right-Right (Left Rotation)"
        >
          RR
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('LR')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Left-Right (Double Rotation)"
        >
          LR
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('RL')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Right-Left (Double Rotation)"
        >
          RL
        </button>
        <span className="text-border mx-0.5">|</span>
        <span className="text-text-muted font-medium px-0.5">Del:</span>
        <button
          type="button"
          onClick={() => triggerScenario('Del-LL')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Deletion LL Rebalancing"
        >
          LL
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('Del-RR')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Deletion RR Rebalancing"
        >
          RR
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('Del-LR')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Deletion LR Rebalancing"
        >
          LR
        </button>
        <button
          type="button"
          onClick={() => triggerScenario('Del-RL')}
          className="px-1 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Trigger Deletion RL Rebalancing"
        >
          RL
        </button>
      </div>

      {/* Randomize Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random balanced AVL tree"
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
          title="AVL Tree (Self-Balancing BST)"
          category="trees"
          algorithmKey="avl_tree"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: treeState,
              explanation:
                'AVL Tree ready. For every node, balance factor |BF| = |height(left) - height(right)| <= 1.',
              metrics: { comparisons: 0, operations: 0 },
            }
          }
          pseudocode={AVL_PSEUDOCODE}
          implementations={AVL_IMPLEMENTATIONS}
          complexity={AVL_COMPLEXITY}
          description="Strictly height-balanced BST guaranteeing O(log n) search, insert, and delete via LL, RR, LR, and RL rotations."
          useCases={[
            'Database In-Memory Indexing: High read-to-write ratio transaction indexes where guaranteed search depth prevents worst-case spikes.',
            'Network Routing Prefix Tables: Sub-microsecond deterministic IP address lookup in router hardware forwarding tables.',
            'Compiler Symbol Tables: Rapid identifier lookup and lexical scope resolution during syntax tree verification.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <AvlTreeVisualizer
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
