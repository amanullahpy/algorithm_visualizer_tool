"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const DsuVisualizer = dynamic(
  () => import('@/components/visualizers/dataStructures/DsuVisualizer').then((m) => m.DsuVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} showControls={false} />,
    ssr: false,
  }
);

import {
  generateDsuFindSteps,
  generateDsuUnionSteps,
  createDsu,
} from '@/engine/algorithms/dataStructures/disjointSetUnion';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Search, Link, RotateCcw, Dices } from 'lucide-react';

const DSU_PSEUDOCODE = [
  '// Disjoint Set Union (DSU / Union-Find)',
  '// Path Compression & Union by Rank',
  '',
  'operation find(x):',
  '  if parent[x] != x:',
  '    parent[x] = find(parent[x]) // Path Compression',
  '  return parent[x]',
  '',
  'operation union(x, y):',
  '  rootX = find(x); rootY = find(y)',
  '  if rootX == rootY: return // Already united',
  '',
  '  // Union by Rank',
  '  if rank[rootX] < rank[rootY]: parent[rootX] = rootY',
  '  else if rank[rootX] > rank[rootY]: parent[rootY] = rootX',
  '  else:',
  '    parent[rootY] = rootX',
  '    rank[rootX] += 1',
];

const DSU_IMPLEMENTATIONS = {
  javascript: `// JavaScript Disjoint Set Union (DSU) Implementation
class DisjointSetUnion {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
    this.numSets = n;
  }

  find(x) {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]); // Path compression
    }
    return this.parent[x];
  }

  union(x, y) {
    const rootX = this.find(x);
    const rootY = this.find(y);
    if (rootX === rootY) return false;

    // Union by rank
    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }
    this.numSets--;
    return true;
  }

  connected(x, y) {
    return this.find(x) === this.find(y);
  }
}`,

  python: `# Python Disjoint Set Union (DSU / Union-Find) Implementation
class DisjointSetUnion:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n
        self.num_sets = n

    def find(self, x: int) -> int:
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])  # Path compression
        return self.parent[x]

    def union(self, x: int, y: int) -> bool:
        root_x = self.find(x)
        root_y = self.find(y)
        if root_x == root_y:
            return False

        # Union by rank
        if self.rank[root_x] < self.rank[root_y]:
            self.parent[root_x] = root_y
        elif self.rank[root_x] > self.rank[root_y]:
            self.parent[root_y] = root_x
        else:
            self.parent[root_y] = root_x
            self.rank[root_x] += 1

        self.num_sets -= 1
        return True

    def connected(self, x: int, y: int) -> bool:
        return self.find(x) == self.find(y)`,

  cpp: `// C++ Disjoint Set Union (DSU) Implementation
#include <vector>
#include <numeric>

class DisjointSetUnion {
    std::vector<int> parent;
    std::vector<int> rank;
    int numSets;
public:
    DisjointSetUnion(int n) : parent(n), rank(n, 0), numSets(n) {
        std::iota(parent.begin(), parent.end(), 0);
    }

    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]); // Path compression
        }
        return parent[x];
    }

    bool unite(int x, int y) {
        int rootX = find(x);
        int rootY = find(y);
        if (rootX == rootY) return false;

        if (rank[rootX] < rank[rootY]) {
            parent[rootX] = rootY;
        } else if (rank[rootX] > rank[rootY]) {
            parent[rootY] = rootX;
        } else {
            parent[rootY] = rootX;
            rank[rootX]++;
        }
        numSets--;
        return true;
    }

    bool connected(int x, int y) {
        return find(x) == find(y);
    }
};`,

  java: `// Java Disjoint Set Union (DSU) Implementation
public class DisjointSetUnion {
    private final int[] parent;
    private final int[] rank;
    private int numSets;

    public DisjointSetUnion(int n) {
        this.parent = new int[n];
        this.rank = new int[n];
        this.numSets = n;
        for (int i = 0; i < n; i++) parent[i] = i;
    }

    public int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]); // Path compression
        }
        return parent[x];
    }

    public boolean union(int x, int y) {
        int rootX = find(x);
        int rootY = find(y);
        if (rootX == rootY) return false;

        if (rank[rootX] < rank[rootY]) {
            parent[rootX] = rootY;
        } else if (rank[rootX] > rank[rootY]) {
            parent[rootY] = rootX;
        } else {
            parent[rootY] = rootX;
            rank[rootX]++;
        }
        numSets--;
        return true;
    }

    public boolean connected(int x, int y) {
        return find(x) == find(y);
    }
}`,
};

const DSU_COMPLEXITY = {
  time: {
    best: 'O(1) amortized',
    average: 'O(alpha(n)) near constant',
    worst: 'O(alpha(n)) where alpha is inverse Ackermann function',
    explanation: 'Combining path compression with union by rank guarantees nearly flat trees where alpha(n) < 5 for all practical universe sizes.',
  },
  space: {
    worst: 'O(n)',
    explanation: 'Requires exactly two integer arrays: parent pointers and ranks.',
  },
};

export default function DsuPage() {
  const [dsuState, setDsuState] = useState(() => createDsu(8));
  const [findX, setFindX] = useState('3');
  const [unionX, setUnionX] = useState('1');
  const [unionY, setUnionY] = useState('2');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 650,
    autoPlay: true,
  });

  const handleFind = useCallback(() => {
    const x = parseInt(findX, 10) || 0;
    const generated = generateDsuFindSteps(dsuState, x);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setDsuState(finalState);
  }, [dsuState, findX]);

  const handleUnion = useCallback(() => {
    const x = parseInt(unionX, 10) || 0;
    const y = parseInt(unionY, 10) || 0;
    const generated = generateDsuUnionSteps(dsuState, x, y);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setDsuState(finalState);
  }, [dsuState, unionX, unionY]);

  const handleReset = useCallback(() => {
    const reset = createDsu(8);
    setDsuState(reset);
    setSteps([]);
  }, []);

  const handlePresetScenario = useCallback((scenario) => {
    let base = createDsu(8);
    if (scenario === 'chain') {
      // Build linear chain: 0-1, 1-2, 2-3
      const u1 = generateDsuUnionSteps(base, 0, 1);
      base = u1[u1.length - 1].state;
      const u2 = generateDsuUnionSteps(base, 1, 2);
      base = u2[u2.length - 1].state;
      const u3 = generateDsuUnionSteps(base, 2, 3);
      base = u3[u3.length - 1].state;
      // Now find(0) will compress the chain!
      const findSteps = generateDsuFindSteps(base, 0);
      setDsuState(findSteps[findSteps.length - 1].state);
      setSteps(findSteps);
      return;
    } else if (scenario === 'components') {
      // Create 2 clusters: {0, 1, 2, 3} and {4, 5, 6, 7}
      const u1 = generateDsuUnionSteps(base, 0, 1);
      base = u1[u1.length - 1].state;
      const u2 = generateDsuUnionSteps(base, 2, 3);
      base = u2[u2.length - 1].state;
      const u3 = generateDsuUnionSteps(base, 0, 2);
      base = u3[u3.length - 1].state;

      const u4 = generateDsuUnionSteps(base, 4, 5);
      base = u4[u4.length - 1].state;
      const u5 = generateDsuUnionSteps(base, 6, 7);
      base = u5[u5.length - 1].state;
      const u6 = generateDsuUnionSteps(base, 4, 6);
      base = u6[u6.length - 1].state;

      setDsuState(base);
      setSteps(u6);
    }
  }, []);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Find Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Find:</span>
        <input
          type="number"
          value={findX}
          onChange={(e) => setFindX(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Element index"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleFind}
          title="Find root with path compression"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Search className="h-3 w-3" />
          <span>Find</span>
        </Button>
      </div>

      {/* Union Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Union:</span>
        <input
          type="number"
          value={unionX}
          onChange={(e) => setUnionX(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Element x"
        />
        <span className="text-text-muted">+</span>
        <input
          type="number"
          value={unionY}
          onChange={(e) => setUnionY(e.target.value)}
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Element y"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleUnion}
          title="Union by rank"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Link className="h-3 w-3 text-accent-swap" />
          <span>Union</span>
        </Button>
      </div>

      {/* Preset Scenarios */}
      <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-surface border border-border rounded-lg text-[11px]">
        <span className="text-text-muted font-medium px-1">Presets:</span>
        <button
          type="button"
          onClick={() => handlePresetScenario('chain')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="Chain compression demo"
        >
          Chain Compress
        </button>
        <button
          type="button"
          onClick={() => handlePresetScenario('components')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
          title="2 Separate Components demo"
        >
          2 Clusters
        </button>
      </div>

      {/* Reset Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleReset}
        title="Reset DSU"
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
          title="Disjoint Set Union (DSU / Union-Find)"
          category="basic_dsa"
          algorithmKey="dsu"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: dsuState,
              explanation:
                'Disjoint Set Union ready. Perform find(x) with Path Compression or union(x, y) by Rank.',
              metrics: { comparisons: 0, operations: 0 },
            }
          }
          pseudocode={DSU_PSEUDOCODE}
          implementations={DSU_IMPLEMENTATIONS}
          complexity={DSU_COMPLEXITY}
          description="Disjoint-set data structure tracking partitioned elements into dynamic equivalence sets with amortized near-constant time O(alpha(n)) via path compression and union by rank."
          useCases={[
            'Kruskal Minimum Spanning Tree: Cycle detection across sorted graph edges in O(E alpha(V)) time.',
            'Connected Components & Network Percolation: Tracking dynamic cluster formations in physical materials or social networks.',
            'Image Segmentation & Flood Fill: Equivalence label unification during 2D/3D connected component labeling.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <DsuVisualizer
              currentStep={currentStep}
              initialState={dsuState}
              className="w-full max-w-5xl"
            />
          </div>
        </WorkspaceLayout>
      </div>
    </>
  );
}
