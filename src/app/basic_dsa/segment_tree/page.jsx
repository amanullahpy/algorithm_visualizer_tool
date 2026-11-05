"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const SegmentTreeVisualizer = dynamic(
  () => import('@/components/visualizers/dataStructures/SegmentTreeVisualizer').then((m) => m.SegmentTreeVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} showControls={false} />,
    ssr: false,
  }
);

import {
  generateSegmentTreeBuildSteps,
  generateSegmentTreeQuerySteps,
  generateSegmentTreeUpdateSteps,
  createSegmentTreeFromArray,
} from '@/engine/algorithms/dataStructures/segmentTree';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Search, Edit3, RotateCcw, Dices } from 'lucide-react';

const SEG_PSEUDOCODE = [
  '// Segment Tree (Range Sum Query & Point Update)',
  'operation build(node, l, r):',
  '  if l == r: tree[node] = arr[l]; return',
  '  mid = (l + r) / 2',
  '  build(2*node, l, mid); build(2*node+1, mid+1, r)',
  '  tree[node] = tree[2*node] + tree[2*node+1]',
  '',
  'operation query(node, l, r, ql, qr):',
  '  if r < ql or l > qr: return 0 // Disjoint',
  '  if ql <= l and r <= qr: return tree[node] // Total overlap',
  '  mid = (l + r) / 2',
  '  return query(2*node, l, mid, ql, qr) + query(2*node+1, mid+1, r, ql, qr)',
  '',
  'operation update(node, l, r, idx, val):',
  '  if l == r: tree[node] = val; arr[idx] = val; return',
  '  mid = (l + r) / 2',
  '  if idx <= mid: update(2*node, l, mid, idx, val)',
  '  else: update(2*node+1, mid+1, r, idx, val)',
  '  tree[node] = tree[2*node] + tree[2*node+1]',
];

const SEG_IMPLEMENTATIONS = {
  javascript: `// JavaScript Segment Tree Implementation
class SegmentTree {
  constructor(arr) {
    this.n = arr.length;
    this.arr = [...arr];
    this.tree = new Array(4 * this.n).fill(0);
    this.build(1, 0, this.n - 1);
  }

  build(node, l, r) {
    if (l === r) {
      this.tree[node] = this.arr[l];
      return;
    }
    const mid = Math.floor((l + r) / 2);
    this.build(2 * node, l, mid);
    this.build(2 * node + 1, mid + 1, r);
    this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
  }

  query(ql, qr, node = 1, l = 0, r = this.n - 1) {
    if (r < ql || l > qr) return 0;
    if (ql <= l && r <= qr) return this.tree[node];
    const mid = Math.floor((l + r) / 2);
    return this.query(ql, qr, 2 * node, l, mid) +
           this.query(ql, qr, 2 * node + 1, mid + 1, r);
  }

  update(idx, val, node = 1, l = 0, r = this.n - 1) {
    if (l === r) {
      this.arr[idx] = val;
      this.tree[node] = val;
      return;
    }
    const mid = Math.floor((l + r) / 2);
    if (idx <= mid) this.update(idx, val, 2 * node, l, mid);
    else this.update(idx, val, 2 * node + 1, mid + 1, r);
    this.tree[node] = this.tree[2 * node] + this.tree[2 * node + 1];
  }
}`,

  python: `# Python Segment Tree Implementation
class SegmentTree:
    def __init__(self, arr):
        self.n = len(arr)
        self.arr = list(arr)
        self.tree = [0] * (4 * self.n)
        self._build(1, 0, self.n - 1)

    def _build(self, node, l, r):
        if l == r:
            self.tree[node] = self.arr[l]
            return
        mid = (l + r) // 2
        self._build(2 * node, l, mid)
        self._build(2 * node + 1, mid + 1, r)
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]

    def query(self, ql, qr, node=1, l=0, r=None):
        if r is None: r = self.n - 1
        if r < ql or l > qr: return 0
        if ql <= l and r <= qr: return self.tree[node]
        mid = (l + r) // 2
        return (self.query(ql, qr, 2 * node, l, mid) +
                self.query(ql, qr, 2 * node + 1, mid + 1, r))

    def update(self, idx, val, node=1, l=0, r=None):
        if r is None: r = self.n - 1
        if l == r:
            self.arr[idx] = val
            self.tree[node] = val
            return
        mid = (l + r) // 2
        if idx <= mid: self.update(idx, val, 2 * node, l, mid)
        else: self.update(idx, val, 2 * node + 1, mid + 1, r)
        self.tree[node] = self.tree[2 * node] + self.tree[2 * node + 1]`,

  cpp: `// C++ Segment Tree Implementation
#include <vector>

class SegmentTree {
    int n;
    std::vector<int> arr;
    std::vector<int> tree;

    void build(int node, int l, int r) {
        if (l == r) { tree[node] = arr[l]; return; }
        int mid = (l + r) / 2;
        build(2 * node, l, mid);
        build(2 * node + 1, mid + 1, r);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

public:
    SegmentTree(const std::vector<int>& input) : arr(input), n(input.size()) {
        tree.assign(4 * n, 0);
        build(1, 0, n - 1);
    }

    int query(int ql, int qr, int node, int l, int r) {
        if (r < ql || l > qr) return 0;
        if (ql <= l && r <= qr) return tree[node];
        int mid = (l + r) / 2;
        return query(ql, qr, 2 * node, l, mid) + query(ql, qr, 2 * node + 1, mid + 1, r);
    }

    void update(int idx, int val, int node, int l, int r) {
        if (l == r) { arr[idx] = val; tree[node] = val; return; }
        int mid = (l + r) / 2;
        if (idx <= mid) update(idx, val, 2 * node, l, mid);
        else update(idx, val, 2 * node + 1, mid + 1, r);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }
};`,

  java: `// Java Segment Tree Implementation
public class SegmentTree {
    private final int n;
    private final int[] arr;
    private final int[] tree;

    public SegmentTree(int[] input) {
        this.n = input.length;
        this.arr = input.clone();
        this.tree = new int[4 * n];
        build(1, 0, n - 1);
    }

    private void build(int node, int l, int r) {
        if (l == r) { tree[node] = arr[l]; return; }
        int mid = (l + r) / 2;
        build(2 * node, l, mid);
        build(2 * node + 1, mid + 1, r);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

    public int query(int ql, int qr, int node, int l, int r) {
        if (r < ql || l > qr) return 0;
        if (ql <= l && r <= qr) return tree[node];
        int mid = (l + r) / 2;
        return query(ql, qr, 2 * node, l, mid) + query(ql, qr, 2 * node + 1, mid + 1, r);
    }

    public void update(int idx, int val, int node, int l, int r) {
        if (l == r) { arr[idx] = val; tree[node] = val; return; }
        int mid = (l + r) / 2;
        if (idx <= mid) update(idx, val, 2 * node, l, mid);
        else update(idx, val, 2 * node + 1, mid + 1, r);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }
}`,
};

const SEG_COMPLEXITY = {
  time: {
    best: 'O(log n) queries & updates',
    average: 'O(log n)',
    worst: 'O(log n) bounded by 4 log n node visits',
    explanation: 'Interval subdivision ensures at most 4 nodes are expanded per depth level during range queries.',
  },
  space: {
    worst: 'O(n) bounded by 4n buffer',
    explanation: 'Complete binary tree over n elements requires at most 4n linear array storage.',
  },
};

const DEFAULT_ARRAY = [2, 1, 5, 3, 4, 7, 2, 6];

export default function SegmentTreePage() {
  const [treeState, setTreeState] = useState(() => createSegmentTreeFromArray(DEFAULT_ARRAY));
  const [queryL, setQueryL] = useState('1');
  const [queryR, setQueryR] = useState('5');
  const [updateIdx, setUpdateIdx] = useState('3');
  const [updateVal, setUpdateVal] = useState('9');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 600,
    autoPlay: true,
  });

  const handleQuery = useCallback(() => {
    const l = Math.max(0, parseInt(queryL, 10) || 0);
    const r = Math.max(l, parseInt(queryR, 10) || l);
    const generated = generateSegmentTreeQuerySteps(treeState, l, r);
    setSteps(generated);
  }, [treeState, queryL, queryR]);

  const handleUpdate = useCallback(() => {
    const idx = parseInt(updateIdx, 10) || 0;
    const val = parseInt(updateVal, 10) || 0;
    const generated = generateSegmentTreeUpdateSteps(treeState, idx, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setTreeState(finalState);
  }, [treeState, updateIdx, updateVal]);

  const handleRandomize = useCallback(() => {
    const count = 8;
    const vals = Array.from({ length: count }, () => Math.floor(Math.random() * 15) + 1);
    const newTree = createSegmentTreeFromArray(vals);
    setTreeState(newTree);
    setSteps([]);
  }, []);

  const handleReset = useCallback(() => {
    const newTree = createSegmentTreeFromArray(DEFAULT_ARRAY);
    setTreeState(newTree);
    setSteps([]);
  }, []);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Range Query Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Range:</span>
        <input
          type="number"
          value={queryL}
          onChange={(e) => setQueryL(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Query L index"
        />
        <span className="text-text-muted">..</span>
        <input
          type="number"
          value={queryR}
          onChange={(e) => setQueryR(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Query R index"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleQuery}
          title="Execute Range Sum Query"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Search className="h-3 w-3" />
          <span>Query</span>
        </Button>
      </div>

      {/* Point Update Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Set:</span>
        <input
          type="number"
          value={updateIdx}
          onChange={(e) => setUpdateIdx(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Array Index"
        />
        <span className="text-text-muted">=</span>
        <input
          type="number"
          value={updateVal}
          onChange={(e) => setUpdateVal(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="New Value"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleUpdate}
          title="Point Update"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Edit3 className="h-3 w-3 text-accent-swap" />
          <span>Update</span>
        </Button>
      </div>

      {/* Randomize Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random array and rebuild tree"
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
          title="Segment Tree (Interval Range Query & Point Update)"
          category="basic_dsa"
          algorithmKey="segment_tree"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: treeState,
              explanation:
                'Segment Tree ready. Run Range Sum Queries [L..R] or Point Updates array[idx] = val in O(log n).',
              metrics: { comparisons: 0, operations: 0 },
            }
          }
          pseudocode={SEG_PSEUDOCODE}
          implementations={SEG_IMPLEMENTATIONS}
          complexity={SEG_COMPLEXITY}
          description="Binary tree structure over contiguous array intervals providing O(log n) range queries and point updates via canonical interval decomposition."
          useCases={[
            'Geographic Information Systems (GIS): Range bounding box queries and real-time point telemetry aggregations.',
            'Competitive Programming & Graphics: Sub-microsecond dynamic prefix tallies, Range Minimum Queries (RMQ), and interval geometry.',
            'Financial Tick Stream Analysis: Continuous calculation of sliding window price volatility and running volume sums.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <SegmentTreeVisualizer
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
