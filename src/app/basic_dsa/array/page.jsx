"use client";

import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const ArrayVisualizer = dynamic(
  () => import('@/components/visualizers/dataStructures/ArrayVisualizer').then((m) => m.ArrayVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
import {
  generateArrayInsertSteps,
  generateArrayDeleteSteps,
  generateArrayUpdateSteps,
  generateArraySearchSteps,
  generateArrayTraverseSteps,
} from '@/engine/algorithms/dataStructures/array';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import {
  Plus,
  Trash2,
  RefreshCw,
  Search,
  ArrowRight,
  Dices,
  Edit3,
  X,
  Check,
} from 'lucide-react';

const ARRAY_PSEUDOCODE = [
  '// Array Primitive Operations',
  'operation insert(index, value):',
  '  for i = length - 1 down to index:  // Shift elements right',
  '    arr[i + 1] = arr[i]',
  '  arr[index] = value                 // Write into created slot',
  '  length = length + 1',
  '',
  'operation delete(index):',
  '  for i = index to length - 2:       // Shift elements left',
  '    arr[i] = arr[i + 1]',
  '  length = length - 1',
  '',
  'operation access(index):',
  '  return memory[base + index * size] // Direct O(1) calculation',
];

const ARRAY_IMPLEMENTATIONS = {
  javascript: `// JavaScript Array Dynamic Implementation
class DynamicArray {
  constructor(capacity = 8) {
    this.capacity = capacity;
    this.length = 0;
    this.data = new Array(capacity);
  }

  // O(1) Random Access
  get(index) {
    if (index < 0 || index >= this.length) throw new RangeError("Index out of bounds");
    return this.data[index];
  }

  // O(n) Insertion at index with right-shifting
  insert(index, value) {
    if (index < 0 || index > this.length) throw new RangeError("Index out of bounds");
    if (this.length === this.capacity) this._resize(this.capacity * 2);

    for (let i = this.length - 1; i >= index; i--) {
      this.data[i + 1] = this.data[i]; // Shift right
    }
    this.data[index] = value;
    this.length++;
  }

  // O(n) Deletion at index with left-shifting
  delete(index) {
    if (index < 0 || index >= this.length) throw new RangeError("Index out of bounds");
    const removed = this.data[index];

    for (let i = index; i < this.length - 1; i++) {
      this.data[i] = this.data[i + 1]; // Shift left
    }
    this.data[this.length - 1] = undefined;
    this.length--;
    return removed;
  }

  _resize(newCap) {
    const next = new Array(newCap);
    for (let i = 0; i < this.length; i++) next[i] = this.data[i];
    this.data = next;
    this.capacity = newCap;
  }
}`,

  python: `# Python Array / List Implementation
class DynamicArray:
    def __init__(self, capacity=8):
        self.capacity = capacity
        self.length = 0
        self.data = [None] * capacity

    def __getitem__(self, index):
        if not 0 <= index < self.length:
            raise IndexError("Index out of bounds")
        return self.data[index]

    def insert(self, index, value):
        if not 0 <= index <= self.length:
            raise IndexError("Index out of bounds")
        if self.length == self.capacity:
            self._resize(self.capacity * 2)

        # Shift elements right
        for i in range(self.length - 1, index - 1, -1):
            self.data[i + 1] = self.data[i]

        self.data[index] = value
        self.length += 1

    def delete(self, index):
        if not 0 <= index < self.length:
            raise IndexError("Index out of bounds")
        removed = self.data[index]

        # Shift elements left
        for i in range(index, self.length - 1):
            self.data[i] = self.data[i + 1]

        self.data[self.length - 1] = None
        self.length -= 1
        return removed

    def _resize(self, new_cap):
        new_data = [None] * new_cap
        for i in range(self.length):
            new_data[i] = self.data[i]
        self.data = new_data
        self.capacity = new_cap`,

  cpp: `// C++ Array Implementation
#include <iostream>
#include <stdexcept>

template <typename T>
class DynamicArray {
private:
    T* data;
    size_t length;
    size_t capacity;

    void resize(size_t newCap) {
        T* next = new T[newCap];
        for (size_t i = 0; i < length; ++i) next[i] = data[i];
        delete[] data;
        data = next;
        capacity = newCap;
    }

public:
    DynamicArray(size_t cap = 8) : length(0), capacity(cap) {
        data = new T[capacity];
    }
    ~DynamicArray() { delete[] data; }

    T& operator[](size_t index) {
        if (index >= length) throw std::out_of_range("Index out of bounds");
        return data[index];
    }

    void insert(size_t index, const T& val) {
        if (index > length) throw std::out_of_range("Index out of bounds");
        if (length == capacity) resize(capacity * 2);

        for (size_t i = length; i > index; --i) {
            data[i] = data[i - 1]; // Shift right
        }
        data[index] = val;
        ++length;
    }

    T remove(size_t index) {
        if (index >= length) throw std::out_of_range("Index out of bounds");
        T removed = data[index];
        for (size_t i = index; i < length - 1; ++i) {
            data[i] = data[i + 1]; // Shift left
        }
        --length;
        return removed;
    }

    size_t size() const { return length; }
};`,

  java: `// Java Dynamic Array Implementation
public class DynamicArray<T> {
    private Object[] data;
    private int length;
    private int capacity;

    public DynamicArray(int capacity) {
        this.capacity = capacity;
        this.length = 0;
        this.data = new Object[capacity];
    }

    @SuppressWarnings("unchecked")
    public T get(int index) {
        if (index < 0 || index >= length) throw new IndexOutOfBoundsException();
        return (T) data[index];
    }

    public void insert(int index, T value) {
        if (index < 0 || index > length) throw new IndexOutOfBoundsException();
        if (length == capacity) resize(capacity * 2);

        // Shift elements right
        for (int i = length - 1; i >= index; i--) {
            data[i + 1] = data[i];
        }
        data[index] = value;
        length++;
    }

    @SuppressWarnings("unchecked")
    public T delete(int index) {
        if (index < 0 || index >= length) throw new IndexOutOfBoundsException();
        T removed = (T) data[index];

        // Shift elements left
        for (int i = index; i < length - 1; i++) {
            data[i] = data[i + 1];
        }
        data[length - 1] = null;
        length--;
        return removed;
    }

    private void resize(int newCap) {
        Object[] next = new Object[newCap];
        System.arraycopy(data, 0, next, 0, length);
        data = next;
        capacity = newCap;
    }
}`,
};

const ARRAY_COMPLEXITY = {
  time: {
    best: 'O(1) access',
    average: 'O(n) insert/delete',
    worst: 'O(n) full shift',
    explanation: 'Random access by index is direct O(1). Insert and delete require O(n) element shifts.',
  },
  space: {
    worst: 'O(n)',
    explanation: 'Stores n elements in a contiguous memory block without pointer overhead.',
  },
};

export default function ArrayPage() {
  const [array, setArray] = useState([15, 28, 42, 57, 69, 83, 94]);

  // Operation inputs
  const [insertVal, setInsertVal] = useState('50');
  const [insertIdx, setInsertIdx] = useState('3');
  const [deleteIdx, setDeleteIdx] = useState('2');
  const [searchVal, setSearchVal] = useState('57');

  // Custom modal state
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customInputText, setCustomInputText] = useState('10, 20, 30, 40, 50, 60, 70');
  const [customError, setCustomError] = useState('');

  // Active steps
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 600,
    autoPlay: true,
  });

  // Operation Handlers
  const handleInsert = useCallback(() => {
    const val = Number(insertVal) || insertVal;
    const idx = Math.max(0, Math.min(Number(insertIdx) || 0, array.length));
    const generated = generateArrayInsertSteps(array, idx, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.array) {
      setArray(finalState.array.filter((x) => x !== ''));
    }
  }, [array, insertVal, insertIdx]);

  const handleDelete = useCallback(() => {
    if (array.length === 0) return;
    const idx = Math.max(0, Math.min(Number(deleteIdx) || 0, array.length - 1));
    const generated = generateArrayDeleteSteps(array, idx);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.array) {
      setArray(finalState.array.filter((x) => x !== ''));
    }
  }, [array, deleteIdx]);

  const handleSearch = useCallback(() => {
    if (array.length === 0) return;
    const val = Number(searchVal) || searchVal;
    const generated = generateArraySearchSteps(array, val);
    setSteps(generated);
  }, [array, searchVal]);

  const handleTraverse = useCallback(() => {
    if (array.length === 0) return;
    const generated = generateArrayTraverseSteps(array);
    setSteps(generated);
  }, [array]);

  const handleRandomize = useCallback(() => {
    const size = Math.floor(Math.random() * 5) + 6; // 6 to 10 elements
    const newArr = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
    setArray(newArr);
    setSteps([]);
  }, []);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    setCustomError('');
    try {
      const parsed = customInputText
        .split(/[,;\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const num = Number(s);
          if (isNaN(num)) throw new Error(`"${s}" is not a valid number`);
          return Math.round(num);
        });

      if (parsed.length === 0) throw new Error('Please enter at least 1 number');
      if (parsed.length > 20) throw new Error('Maximum 20 elements allowed for clear visualization');

      setArray(parsed);
      setSteps([]);
      setIsCustomModalOpen(false);
    } catch (err) {
      setCustomError(err.message || 'Invalid format');
    }
  };

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Insert Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Insert:</span>
        <input
          type="text"
          value={insertVal}
          onChange={(e) => setInsertVal(e.target.value)}
          placeholder="Val"
          className="w-10 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Value to insert"
        />
        <span className="text-text-muted">at</span>
        <input
          type="number"
          min="0"
          max={array.length}
          value={insertIdx}
          onChange={(e) => setInsertIdx(e.target.value)}
          className="w-8 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Index to insert at"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleInsert}
          title="Insert with rightward element shifting"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Plus className="h-3 w-3" />
          <span>Insert</span>
        </Button>
      </div>

      {/* Delete Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Del [idx]:</span>
        <input
          type="number"
          min="0"
          max={Math.max(0, array.length - 1)}
          value={deleteIdx}
          onChange={(e) => setDeleteIdx(e.target.value)}
          className="w-8 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Index to delete"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleDelete}
          disabled={array.length === 0}
          title="Delete with leftward element shifting"
          className="h-6 px-2 text-[11px] text-accent-swap hover:bg-accent-swap/10 border-accent-swap/30 gap-1"
        >
          <Trash2 className="h-3 w-3 text-accent-swap" />
          <span>Delete</span>
        </Button>
      </div>

      {/* Search Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder="Val"
          className="w-12 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Value to search"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleSearch}
          disabled={array.length === 0}
          title="Linear search"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Search className="h-3 w-3 text-primary" />
          <span>Find</span>
        </Button>
      </div>

      {/* Traverse Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleTraverse}
        disabled={array.length === 0}
        title="Sequentially traverse array"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <ArrowRight className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="whitespace-nowrap">Traverse</span>
      </Button>

      {/* Randomize Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random array"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <Dices className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="whitespace-nowrap">Randomize</span>
      </Button>

      {/* Custom Array Input Modal Trigger */}
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsCustomModalOpen(true)}
        title="Custom array input"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <Edit3 className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="whitespace-nowrap">Custom</span>
      </Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title="Array Visualizer"
          category="data-structures"
          algorithmKey="array"
          playback={playback}
          currentStep={currentStep || {
            stepIndex: 0,
            totalSteps: 1,
            type: 'complete',
            state: { array, phase: 'complete' },
            explanation: 'Array is initialized. Choose an operation above to execute.',
            metrics: { comparisons: 0, operations: 0, elementCount: array.length },
          }}
          pseudocode={ARRAY_PSEUDOCODE}
          implementations={ARRAY_IMPLEMENTATIONS}
          complexity={ARRAY_COMPLEXITY}
          description="Contiguous linear block of memory providing O(1) random index access and animated shifting on insertion and deletion."
          useCases={[
            'CPU Cache Line Optimization: Sequential RAM storage maximizing hardware memory prefetch buffers.',
            'Vector & Matrix Computing: Underlying multidimensional tensor data in high-performance computing.',
            'Buffer Implementations: High-throughput ring buffers and operating system disk block tables.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <ArrayVisualizer
              currentStep={currentStep}
              initialArray={array}
              className="w-full max-w-5xl"
            />
          </div>
        </WorkspaceLayout>
      </div>

      {/* Custom Array Input Modal */}
      {isCustomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-primary" />
                Custom Array Input
              </h3>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="text-text-muted hover:text-text-primary p-1 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Enter comma-separated numbers or values (e.g. 10, 25, 42, 60, 88):
                </label>
                <input
                  type="text"
                  value={customInputText}
                  onChange={(e) => setCustomInputText(e.target.value)}
                  placeholder="e.g. 15, 30, 45, 60, 75"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  autoFocus
                />
                {customError && (
                  <p className="text-accent-swap text-xs mt-1.5 font-medium">{customError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCustomModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" className="gap-1.5">
                  <Check className="h-3.5 w-3.5" />
                  Load Array
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}