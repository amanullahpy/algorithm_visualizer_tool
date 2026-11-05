"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const FenwickTreeVisualizer = dynamic(
  () => import('@/components/visualizers/dataStructures/FenwickTreeVisualizer').then((m) => m.FenwickTreeVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} showControls={false} />,
    ssr: false,
  }
);

import {
  generateFenwickBuildSteps,
  generateFenwickPrefixSumSteps,
  generateFenwickUpdateSteps,
  createFenwickFromArray,
} from '@/engine/algorithms/dataStructures/fenwickTree';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Search, Plus, RotateCcw, Dices } from 'lucide-react';

const FENWICK_PSEUDOCODE = [
  '// Fenwick Tree / Binary Indexed Tree (BIT)',
  '// Isolated LSB: i & (-i)',
  '',
  'operation query(idx):',
  '  sum = 0',
  '  while idx > 0:',
  '    sum += tree[idx]',
  '    idx -= idx & (-idx) // Strip LSB',
  '  return sum',
  '',
  'operation update(idx, delta):',
  '  while idx <= n:',
  '    tree[idx] += delta',
  '    idx += idx & (-idx) // Add LSB',
  '',
  'operation rangeQuery(l, r):',
  '  return query(r) - query(l - 1)',
];

const FENWICK_IMPLEMENTATIONS = {
  javascript: `// JavaScript Fenwick Tree (Binary Indexed Tree) Implementation
class FenwickTree {
  constructor(n) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  // 1-based index update: add delta
  update(idx, delta) {
    while (idx <= this.n) {
      this.tree[idx] += delta;
      idx += idx & (-idx); // LSB jump
    }
  }

  // 1-based prefix sum query: [1..idx]
  query(idx) {
    let sum = 0;
    while (idx > 0) {
      sum += this.tree[idx];
      idx -= idx & (-idx); // LSB peel
    }
    return sum;
  }

  rangeQuery(l, r) {
    return this.query(r) - this.query(l - 1);
  }
}`,

  python: `# Python Fenwick Tree (Binary Indexed Tree) Implementation
class FenwickTree:
    def __init__(self, n: int):
        self.n = n
        self.tree = [0] * (n + 1)

    def update(self, idx: int, delta: int) -> None:
        """Adds delta at 1-based index idx."""
        while idx <= self.n:
            self.tree[idx] += delta
            idx += idx & (-idx)

    def query(self, idx: int) -> int:
        """Returns prefix sum [1..idx]."""
        total = 0
        while idx > 0:
            total += self.tree[idx]
            idx -= idx & (-idx)
        return total

    def range_query(self, l: int, r: int) -> int:
        return self.query(r) - self.query(l - 1)`,

  cpp: `// C++ Fenwick Tree (Binary Indexed Tree) Implementation
#include <vector>

class FenwickTree {
    int n;
    std::vector<int> tree;
public:
    FenwickTree(int n) : n(n), tree(n + 1, 0) {}

    void update(int idx, int delta) {
        for (; idx <= n; idx += idx & (-idx)) {
            tree[idx] += delta;
        }
    }

    int query(int idx) {
        int sum = 0;
        for (; idx > 0; idx -= idx & (-idx)) {
            sum += tree[idx];
        }
        return sum;
    }

    int rangeQuery(int l, int r) {
        return query(r) - query(l - 1);
    }
};`,

  java: `// Java Fenwick Tree (Binary Indexed Tree) Implementation
public class FenwickTree {
    private final int n;
    private final int[] tree;

    public FenwickTree(int n) {
        this.n = n;
        this.tree = new int[n + 1];
    }

    public void update(int idx, int delta) {
        for (; idx <= n; idx += idx & (-idx)) {
            tree[idx] += delta;
        }
    }

    public int query(int idx) {
        int sum = 0;
        for (; idx > 0; idx -= idx & (-idx)) {
            sum += tree[idx];
        }
        return sum;
    }

    public int rangeQuery(int l, int r) {
        return query(r) - query(l - 1);
    }
}`,
};

const FENWICK_COMPLEXITY = {
  time: {
    best: 'O(log n) queries and updates',
    average: 'O(log n)',
    worst: 'O(log n) bounded by number of set bits',
    explanation: 'Operations strip or add the least significant bit (LSB), requiring at most log₂(n) bitwise hops.',
  },
  space: {
    worst: 'O(n) exact compact buffer',
    explanation: 'Uses a flat array of size n + 1 with zero pointer overhead.',
  },
};

const DEFAULT_ARRAY = [3, 2, -1, 6, 5, 4, -3, 3];

export default function FenwickTreePage() {
  const [treeState, setTreeState] = useState(() => createFenwickFromArray(DEFAULT_ARRAY));
  const [queryIdx, setQueryIdx] = useState('6');
  const [updateIdx, setUpdateIdx] = useState('4');
  const [updateDelta, setUpdateDelta] = useState('2');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 650,
    autoPlay: true,
  });

  const handleQuery = useCallback(() => {
    const idx = parseInt(queryIdx, 10) || 1;
    const generated = generateFenwickPrefixSumSteps(treeState, idx);
    setSteps(generated);
  }, [treeState, queryIdx]);

  const handleUpdate = useCallback(() => {
    const idx = parseInt(updateIdx, 10) || 1;
    const delta = parseInt(updateDelta, 10) || 0;
    const generated = generateFenwickUpdateSteps(treeState, idx, delta);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setTreeState(finalState);
  }, [treeState, updateIdx, updateDelta]);

  const handleRandomize = useCallback(() => {
    const count = 8;
    const vals = Array.from({ length: count }, () => Math.floor(Math.random() * 12) + 1);
    const newTree = createFenwickFromArray(vals);
    setTreeState(newTree);
    setSteps([]);
  }, []);

  const handleReset = useCallback(() => {
    const newTree = createFenwickFromArray(DEFAULT_ARRAY);
    setTreeState(newTree);
    setSteps([]);
  }, []);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Prefix Sum Query */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Prefix (1..k):</span>
        <input
          type="number"
          value={queryIdx}
          onChange={(e) => setQueryIdx(e.target.value)}
          className="w-12 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="1-based target index"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleQuery}
          title="Calculate Prefix Sum"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Search className="h-3 w-3" />
          <span>Sum</span>
        </Button>
      </div>

      {/* Point Update */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Add to idx:</span>
        <input
          type="number"
          value={updateIdx}
          onChange={(e) => setUpdateIdx(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="1-based index"
        />
        <span className="text-text-muted">Δ:</span>
        <input
          type="number"
          value={updateDelta}
          onChange={(e) => setUpdateDelta(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Delta value"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleUpdate}
          title="Add delta"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Plus className="h-3 w-3 text-accent-swap" />
          <span>Add</span>
        </Button>
      </div>

      {/* Randomize Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random array"
        className="h-8 px-2.5 text-xs gap-1"
      >
        <Dices className="h-3.5 w-3.5 text-primary" />
        <span className="hidden sm:inline">Randomize</span>
      </Button>

      {/* Reset Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleReset}
        title="Reset to default array"
        className="h-8 px-2.5 text-xs gap-1"
      >
        <RotateCcw className="h-3.5 w-3.5 text-text-muted" />
        <span className="hidden sm:inline">Reset</span>
      </Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title="Fenwick Tree (Binary Indexed Tree / BIT)"
          category="basic_dsa"
          algorithmKey="fenwick_tree"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: treeState,
              explanation:
                'Fenwick Tree ready. Execute Prefix Sum queries (i -= i & -i) or Point Updates (i += i & -i).',
              metrics: { comparisons: 0, operations: 0 },
            }
          }
          pseudocode={FENWICK_PSEUDOCODE}
          implementations={FENWICK_IMPLEMENTATIONS}
          complexity={FENWICK_COMPLEXITY}
          description="Ultra-compact prefix sum and point update data structure based on binary Least Significant Bit (LSB) indexing, achieving O(log n) time with zero tree pointer overhead."
          useCases={[
            'Running Frequency Tallies: Dynamic ranking and frequency counters in real-time gaming leaderboards.',
            'Inversion Counting: O(n log n) calculation of inversions in permutation and sorting analysis.',
            'Continuous Cumulative Probability: Sampling from dynamic discrete probability distributions.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <FenwickTreeVisualizer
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
