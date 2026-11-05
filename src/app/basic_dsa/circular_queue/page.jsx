"use client";

import React, { useState, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { CircularQueueVisualizer } from '@/components/visualizers/dataStructures/CircularQueueVisualizer';
import {
  generateCircularEnqueueSteps,
  generateCircularDequeueSteps,
} from '@/engine/algorithms/dataStructures/circularQueue';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, RotateCcw } from 'lucide-react';

const CQ_PSEUDOCODE = [
  '// Circular Queue (Ring Buffer)',
  'operation enqueue(value):',
  '  if isFull(): return error "Overflow"',
  '  if front == -1: front = 0',
  '  rear = (rear + 1) % capacity  // Modulo wrap-around',
  '  buffer[rear] = value',
  '  count = count + 1',
  '',
  'operation dequeue():',
  '  if isEmpty(): return error "Underflow"',
  '  val = buffer[front]',
  '  buffer[front] = null',
  '  if count == 1: front = -1, rear = -1',
  '  else: front = (front + 1) % capacity',
  '  count = count - 1',
  '  return val',
];

const CQ_IMPLEMENTATIONS = {
  javascript: `// JavaScript Circular Queue (Ring Buffer)
class CircularQueue {
  constructor(capacity = 8) {
    this.capacity = capacity;
    this.buffer = new Array(capacity).fill(null);
    this.front = -1;
    this.rear = -1;
    this.count = 0;
  }

  isFull() { return this.count === this.capacity; }
  isEmpty() { return this.count === 0; }

  // O(1) Enqueue with modulo wrap-around
  enqueue(value) {
    if (this.isFull()) throw new Error("Queue Overflow");
    if (this.isEmpty()) this.front = 0;
    this.rear = (this.rear + 1) % this.capacity;
    this.buffer[this.rear] = value;
    this.count++;
  }

  // O(1) Dequeue with modulo advance
  dequeue() {
    if (this.isEmpty()) throw new Error("Queue Underflow");
    const val = this.buffer[this.front];
    this.buffer[this.front] = null;
    if (this.count === 1) {
      this.front = -1;
      this.rear = -1;
    } else {
      this.front = (this.front + 1) % this.capacity;
    }
    this.count--;
    return val;
  }
}`,

  python: `# Python Circular Queue (Ring Buffer)
class CircularQueue:
    def __init__(self, capacity=8):
        self.capacity = capacity
        self.buffer = [None] * capacity
        self.front = -1
        self.rear = -1
        self.count = 0

    def is_full(self): return self.count == self.capacity
    def is_empty(self): return self.count == 0

    def enqueue(self, val):
        if self.is_full(): raise OverflowError("Queue is full")
        if self.is_empty(): self.front = 0
        self.rear = (self.rear + 1) % self.capacity
        self.buffer[self.rear] = val
        self.count += 1

    def dequeue(self):
        if self.is_empty(): raise IndexError("Queue is empty")
        val = self.buffer[self.front]
        self.buffer[self.front] = None
        if self.count == 1:
            self.front = -1
            self.rear = -1
        else:
            self.front = (self.front + 1) % self.capacity
        self.count -= 1
        return val`,

  cpp: `// C++ Circular Queue Implementation
#include <vector>
#include <stdexcept>

template <typename T>
class CircularQueue {
    std::vector<T> buffer;
    int capacity;
    int front;
    int rear;
    int count;

public:
    CircularQueue(int cap = 8) : capacity(cap), buffer(cap), front(-1), rear(-1), count(0) {}

    bool isFull() const { return count == capacity; }
    bool isEmpty() const { return count == 0; }

    void enqueue(T val) {
        if (isFull()) throw std::overflow_error("Queue Overflow");
        if (isEmpty()) front = 0;
        rear = (rear + 1) % capacity;
        buffer[rear] = val;
        count++;
    }

    T dequeue() {
        if (isEmpty()) throw std::underflow_error("Queue Underflow");
        T val = buffer[front];
        if (count == 1) {
            front = -1;
            rear = -1;
        } else {
            front = (front + 1) % capacity;
        }
        count--;
        return val;
    }
};`,

  java: `// Java Circular Queue Implementation
public class CircularQueue<T> {
    private Object[] buffer;
    private int capacity;
    private int front = -1;
    private int rear = -1;
    private int count = 0;

    public CircularQueue(int capacity) {
        this.capacity = capacity;
        this.buffer = new Object[capacity];
    }

    public boolean isFull() { return count == capacity; }
    public boolean isEmpty() { return count == 0; }

    public void enqueue(T value) {
        if (isFull()) throw new IllegalStateException("Queue is full");
        if (isEmpty()) front = 0;
        rear = (rear + 1) % capacity;
        buffer[rear] = value;
        count++;
    }

    @SuppressWarnings("unchecked")
    public T dequeue() {
        if (isEmpty()) throw new IllegalStateException("Queue is empty");
        T val = (T) buffer[front];
        buffer[front] = null;
        if (count == 1) {
            front = -1;
            rear = -1;
        } else {
            front = (front + 1) % capacity;
        }
        count--;
        return val;
    }
}`,
};

const CQ_COMPLEXITY = {
  time: {
    best: 'O(1) enqueue',
    average: 'O(1) all operations',
    worst: 'O(1) deterministic',
    explanation: 'Both enqueue and dequeue perform strictly constant-time arithmetic pointer updates.',
  },
  space: {
    worst: 'O(capacity)',
    explanation: 'Bounded buffer of fixed capacity N with zero dynamic allocations.',
  },
};

export default function CircularQueuePage() {
  const capacity = 8;
  const [buffer, setBuffer] = useState([
    10, 20, 30, null, null, null, null, null,
  ]);
  const [front, setFront] = useState(0);
  const [rear, setRear] = useState(2);
  const [count, setCount] = useState(3);

  const [inputVal, setInputVal] = useState('45');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 650,
    autoPlay: true,
  });

  const handleEnqueue = useCallback(() => {
    const val = Number(inputVal) || inputVal || 50;
    const generated = generateCircularEnqueueSteps(buffer, capacity, front, rear, count, val);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.buffer) {
      setBuffer(finalState.buffer);
      setFront(finalState.front);
      setRear(finalState.rear);
      setCount(finalState.count);
    }
    // Increment default next input value
    const num = Number(inputVal);
    if (!isNaN(num)) setInputVal(String(num + 10));
  }, [buffer, capacity, front, rear, count, inputVal]);

  const handleDequeue = useCallback(() => {
    const generated = generateCircularDequeueSteps(buffer, capacity, front, rear, count);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState && finalState.buffer) {
      setBuffer(finalState.buffer);
      setFront(finalState.front);
      setRear(finalState.rear);
      setCount(finalState.count);
    }
  }, [buffer, capacity, front, rear, count]);

  const handleReset = useCallback(() => {
    setBuffer(new Array(capacity).fill(null));
    setFront(-1);
    setRear(-1);
    setCount(0);
    setSteps([]);
  }, [capacity]);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Enqueue Control */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Val:</span>
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          className="w-12 px-1 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          title="Value to enqueue"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleEnqueue}
          disabled={count >= capacity}
          title="Enqueue element into ring buffer"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Plus className="h-3 w-3" />
          <span>Enqueue</span>
        </Button>
      </div>

      {/* Dequeue Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleDequeue}
        disabled={count <= 0}
        title="Dequeue oldest element from front"
        className="h-8 px-2.5 text-xs text-accent-swap hover:bg-accent-swap/10 border-accent-swap/30 gap-1.5 shrink-0 whitespace-nowrap"
      >
        <Trash2 className="h-3.5 w-3.5 text-accent-swap shrink-0" />
        <span className="whitespace-nowrap">Dequeue</span>
      </Button>

      {/* Reset Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleReset}
        title="Clear circular queue"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <RotateCcw className="h-3.5 w-3.5 text-text-muted shrink-0" />
        <span className="whitespace-nowrap">Clear</span>
      </Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title="Circular Queue (Ring Buffer)"
          category="data-structures"
          algorithmKey="circular_queue"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: { buffer, capacity, front, rear, count, phase: 'complete' },
              explanation: `Circular Queue ready. ${count}/${capacity} slots occupied. Modulo arithmetic wraps rear & front pointers.`,
              metrics: { comparisons: 0, operations: 0, count, capacity },
            }
          }
          pseudocode={CQ_PSEUDOCODE}
          implementations={CQ_IMPLEMENTATIONS}
          complexity={CQ_COMPLEXITY}
          description="Fixed-capacity circular FIFO buffer where front and rear pointers wrap modulo capacity, eliminating memory gaps."
          useCases={[
            'Audio & Video Streaming: Hardware playback ring buffers smoothing network latency and jitter.',
            'Producer-Consumer Pipelines: High-frequency lock-free communication queues in financial engines.',
            'Operating System Interrupt Buffers: Keyboard type-ahead buffers capturing fast user keystrokes.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <CircularQueueVisualizer
              currentStep={currentStep}
              initialCapacity={capacity}
              initialBuffer={buffer}
              initialFront={front}
              initialRear={rear}
              initialCount={count}
              className="w-full max-w-5xl"
            />
          </div>
        </WorkspaceLayout>
      </div>
    </>
  );
}
