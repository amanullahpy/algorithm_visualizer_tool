"use client";

import React, { useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { PriorityQueueVisualizer } from '@/components/visualizers/dataStructures/PriorityQueueVisualizer';
import {
  generatePQInsertSteps,
  generatePQExtractSteps,
  generatePQBuildHeapSteps,
} from '@/engine/algorithms/dataStructures/priorityQueue';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Plus, ArrowDown, Dices, RefreshCw, Layers } from 'lucide-react';

const PQ_PSEUDOCODE = [
  '// Priority Queue (Binary Heap)',
  'operation insert(value, priority):',
  '  heap.append({value, priority})',
  '  i = heap.length - 1',
  '  while i > 0 and heap[i] > heap[parent(i)]:',
  '    swap(heap[i], heap[parent(i)])',
  '    i = parent(i)',
  '',
  'operation extract():',
  '  if heap.isEmpty(): return error',
  '  root = heap[0]',
  '  heap[0] = heap.pop()',
  '  siftDown(0)',
  '  return root',
];

const PQ_IMPLEMENTATIONS = {
  javascript: `// JavaScript Max-Priority Queue (Binary Heap)
class PriorityQueue {
  constructor() {
    this.heap = [];
  }

  parent(i) { return Math.floor((i - 1) / 2); }
  left(i) { return 2 * i + 1; }
  right(i) { return 2 * i + 2; }

  // O(log n) Insert with Sift-Up
  insert(value, priority = value) {
    this.heap.push({ value, priority });
    this._siftUp(this.heap.length - 1);
  }

  // O(log n) Extract Max with Sift-Down
  extractMax() {
    if (this.heap.length === 0) return null;
    const max = this.heap[0];
    const end = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = end;
      this._siftDown(0);
    }
    return max;
  }

  _siftUp(i) {
    while (i > 0 && this.heap[i].priority > this.heap[this.parent(i)].priority) {
      [this.heap[i], this.heap[this.parent(i)]] = [this.heap[this.parent(i)], this.heap[i]];
      i = this.parent(i);
    }
  }

  _siftDown(i) {
    let dominant = i;
    const l = this.left(i), r = this.right(i), n = this.heap.length;
    if (l < n && this.heap[l].priority > this.heap[dominant].priority) dominant = l;
    if (r < n && this.heap[r].priority > this.heap[dominant].priority) dominant = r;
    if (dominant !== i) {
      [this.heap[i], this.heap[dominant]] = [this.heap[dominant], this.heap[i]];
      this._siftDown(dominant);
    }
  }
}`,

  python: `# Python Priority Queue (Max Binary Heap)
class PriorityQueue:
    def __init__(self):
        self.heap = []

    def parent(self, i): return (i - 1) // 2
    def left(self, i): return 2 * i + 1
    def right(self, i): return 2 * i + 2

    def insert(self, value, priority=None):
        if priority is None: priority = value
        self.heap.append({'val': value, 'prio': priority})
        self._sift_up(len(self.heap) - 1)

    def extract_max(self):
        if not self.heap: return None
        max_item = self.heap[0]
        end = self.heap.pop()
        if self.heap:
            self.heap[0] = end
            self._sift_down(0)
        return max_item

    def _sift_up(self, i):
        while i > 0 and self.heap[i]['prio'] > self.heap[self.parent(i)]['prio']:
            self.heap[i], self.heap[self.parent(i)] = self.heap[self.parent(i)], self.heap[i]
            i = self.parent(i)

    def _sift_down(self, i):
        dominant = i
        l, r, n = self.left(i), self.right(i), len(self.heap)
        if l < n and self.heap[l]['prio'] > self.heap[dominant]['prio']: dominant = l
        if r < n and self.heap[r]['prio'] > self.heap[dominant]['prio']: dominant = r
        if dominant != i:
            self.heap[i], self.heap[dominant] = self.heap[dominant], self.heap[i]
            self._sift_down(dominant)`,

  cpp: `// C++ Binary Max-Heap Priority Queue
#include <vector>
#include <stdexcept>

struct PQNode { int val; int prio; };

class PriorityQueue {
    std::vector<PQNode> heap;
    int parent(int i) { return (i - 1) / 2; }
    int left(int i) { return 2 * i + 1; }
    int right(int i) { return 2 * i + 2; }

    void siftUp(int i) {
        while (i > 0 && heap[i].prio > heap[parent(i)].prio) {
            std::swap(heap[i], heap[parent(i)]);
            i = parent(i);
        }
    }

    void siftDown(int i) {
        int dom = i, l = left(i), r = right(i), n = heap.size();
        if (l < n && heap[l].prio > heap[dom].prio) dom = l;
        if (r < n && heap[r].prio > heap[dom].prio) dom = r;
        if (dom != i) {
            std::swap(heap[i], heap[dom]);
            siftDown(dom);
        }
    }

public:
    void insert(int val, int prio) {
        heap.push_back({val, prio});
        siftUp(heap.size() - 1);
    }

    PQNode extractMax() {
        if (heap.empty()) throw std::runtime_error("Empty");
        PQNode maxItem = heap[0];
        heap[0] = heap.back();
        heap.pop_back();
        if (!heap.empty()) siftDown(0);
        return maxItem;
    }
};`,

  java: `// Java Priority Queue Implementation
import java.util.ArrayList;

class Node {
    int val, prio;
    Node(int v, int p) { val = v; prio = p; }
}

public class PriorityQueue {
    private ArrayList<Node> heap = new ArrayList<>();

    public void insert(int val, int prio) {
        heap.add(new Node(val, prio));
        int i = heap.size() - 1;
        while (i > 0 && heap.get(i).prio > heap.get((i - 1) / 2).prio) {
            Node temp = heap.get(i);
            heap.set(i, heap.get((i - 1) / 2));
            heap.set((i - 1) / 2, temp);
            i = (i - 1) / 2;
        }
    }

    public Node extractMax() {
        if (heap.isEmpty()) return null;
        Node max = heap.get(0);
        Node last = heap.remove(heap.size() - 1);
        if (!heap.isEmpty()) {
            heap.set(0, last);
            siftDown(0);
        }
        return max;
    }

    private void siftDown(int i) {
        int dom = i, l = 2 * i + 1, r = 2 * i + 2, n = heap.size();
        if (l < n && heap.get(l).prio > heap.get(dom).prio) dom = l;
        if (r < n && heap.get(r).prio > heap.get(dom).prio) dom = r;
        if (dom != i) {
            Node temp = heap.get(i);
            heap.set(i, heap.get(dom));
            heap.set(dom, temp);
            siftDown(dom);
        }
    }
}`,
};

const PQ_COMPLEXITY = {
  time: {
    best: 'O(1) peek',
    average: 'O(log n) insert/extract',
    worst: 'O(log n) tree depth',
    explanation: 'Sift-up and sift-down traverse at most the height of the complete binary tree: ⌊log₂ n⌋.',
  },
  space: {
    worst: 'O(n)',
    explanation: 'Stored in a compact contiguous array without node pointers.',
  },
};

export default function PriorityQueuePage() {
  const [heap, setHeap] = useState([
    { value: 85, priority: 85 },
    { value: 65, priority: 65 },
    { value: 70, priority: 70 },
    { value: 30, priority: 30 },
    { value: 45, priority: 45 },
    { value: 50, priority: 50 },
    { value: 60, priority: 60 },
  ]);

  const [mode, setMode] = useState('max');
  const [insertVal, setInsertVal] = useState('75');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 650,
    autoPlay: true,
  });

  const handleInsert = useCallback(() => {
    const val = Number(insertVal) || 50;
    const item = { value: val, priority: val };
    const generated = generatePQInsertSteps(heap, item, mode);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.heap) {
      setHeap(finalState.heap);
    }
  }, [heap, insertVal, mode]);

  const handleExtract = useCallback(() => {
    if (heap.length === 0) return;
    const generated = generatePQExtractSteps(heap, mode);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.heap) {
      setHeap(finalState.heap);
    }
  }, [heap, mode]);

  const handleRandomize = useCallback(() => {
    const count = Math.floor(Math.random() * 4) + 6; // 6 to 9
    const vals = Array.from({ length: count }, () => Math.floor(Math.random() * 89) + 10);
    const generated = generatePQBuildHeapSteps(vals, mode);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.heap) {
      setHeap(finalState.heap);
    }
  }, [mode]);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Mode Toggle (Max / Min) */}
      <div className="flex items-center bg-surface border border-border rounded-lg p-0.5 text-xs">
        <button
          type="button"
          onClick={() => setMode('max')}
          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
            mode === 'max'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Max-Heap
        </button>
        <button
          type="button"
          onClick={() => setMode('min')}
          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
            mode === 'min'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Min-Heap
        </button>
      </div>

      {/* Insert Value Input */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Val:</span>
        <input
          type="number"
          value={insertVal}
          onChange={(e) => setInsertVal(e.target.value)}
          className="w-12 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Number to insert"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleInsert}
          title="Insert and sift up"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Plus className="h-3 w-3" />
          <span>Insert</span>
        </Button>
      </div>

      {/* Extract Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleExtract}
        disabled={heap.length === 0}
        title={`Extract ${mode === 'max' ? 'maximum' : 'minimum'} element`}
        className="h-8 px-2.5 text-xs text-accent-swap hover:bg-accent-swap/10 border-accent-swap/30 gap-1.5 shrink-0 whitespace-nowrap"
      >
        <ArrowDown className="h-3.5 w-3.5 text-accent-swap shrink-0" />
        <span className="whitespace-nowrap">{`Extract ${mode === 'max' ? 'Max' : 'Min'}`}</span>
      </Button>

      {/* Randomize / Heapify Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random binary heap"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <Dices className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="whitespace-nowrap">Randomize</span>
      </Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title="Priority Queue (Binary Heap)"
          category="data-structures"
          algorithmKey="priority_queue"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: { heap, mode, phase: 'complete' },
              explanation: `Binary ${mode}-Heap ready. Insert or extract root element above.`,
              metrics: { comparisons: 0, swaps: 0, operations: 0, heapSize: heap.length },
            }
          }
          pseudocode={PQ_PSEUDOCODE}
          implementations={PQ_IMPLEMENTATIONS}
          complexity={PQ_COMPLEXITY}
          description="Heap-backed priority queue serving elements by priority rank using binary complete tree sift-up and sift-down rebalancing."
          useCases={[
            "Dijkstra's Shortest Path & Prim's MST: Greedy algorithms extracting the unvisited node with minimum tentative distance.",
            'OS Process Scheduling: Operating system CPU schedulers selecting highest priority runnable threads.',
            'Bandwidth Management: Quality of Service (QoS) network routers prioritizing real-time latency packets.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <PriorityQueueVisualizer
              currentStep={currentStep}
              initialHeap={heap}
              className="w-full max-w-5xl"
            />
          </div>
        </WorkspaceLayout>
      </div>
    </>
  );
}
