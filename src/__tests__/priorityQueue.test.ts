import { describe, it, expect } from 'vitest';
import {
  generatePQInsertSteps,
  generatePQExtractSteps,
  generatePQBuildHeapSteps,
  PriorityQueueItem,
} from '@/engine/algorithms/dataStructures/priorityQueue';

describe('Priority Queue (Binary Heap) Step Engine', () => {
  describe('generatePQInsertSteps', () => {
    it('inserts into empty heap and makes element the root', () => {
      const steps = generatePQInsertSteps([], { value: 50, priority: 50 }, 'max');
      expect(steps.length).toBeGreaterThan(1);
      const last = steps[steps.length - 1];
      expect(last.state.heap).toHaveLength(1);
      expect(last.state.heap[0].value).toBe(50);
      expect(last.explanation).toContain('[1/3 What]');
      expect(last.explanation).toContain('[2/3 Why]');
      expect(last.explanation).toContain('[3/3 Next]');
    });

    it('sifts up higher priority element to root in Max-Heap', () => {
      const initial: PriorityQueueItem[] = [
        { value: 50, priority: 50 },
        { value: 30, priority: 30 },
        { value: 40, priority: 40 },
      ];
      // Insert element with priority 99 (higher than root)
      const steps = generatePQInsertSteps(initial, { value: 99, priority: 99 }, 'max');

      // Should have compare and swap steps
      const swapSteps = steps.filter((s) => s.type === 'swap');
      expect(swapSteps.length).toBeGreaterThan(0);

      const last = steps[steps.length - 1];
      expect(last.state.heap[0].value).toBe(99); // 99 rose to root
    });

    it('sifts up in Min-Heap mode correctly', () => {
      const initial: PriorityQueueItem[] = [
        { value: 20, priority: 20 },
        { value: 30, priority: 30 },
        { value: 40, priority: 40 },
      ];
      // In min-heap, smaller priority is dominant
      const steps = generatePQInsertSteps(initial, { value: 5, priority: 5 }, 'min');
      const last = steps[steps.length - 1];
      expect(last.state.heap[0].value).toBe(5);
    });
  });

  describe('generatePQExtractSteps', () => {
    it('extracts root and rebalances heap using sift-down', () => {
      const initial: PriorityQueueItem[] = [
        { value: 90, priority: 90 },
        { value: 70, priority: 70 },
        { value: 80, priority: 80 },
        { value: 30, priority: 30 },
        { value: 40, priority: 40 },
      ];
      const steps = generatePQExtractSteps(initial, 'max');

      expect(steps[0].type).toBe('delete');
      expect(steps[0].explanation).toContain('Extracting root element');

      const last = steps[steps.length - 1];
      expect(last.state.heap).toHaveLength(4);
      // New root should be 80
      expect(last.state.heap[0].value).toBe(80);
    });

    it('handles underflow on empty heap', () => {
      const steps = generatePQExtractSteps([], 'max');
      expect(steps[0].state.operationName).toContain('Underflow');
    });

    it('handles single-element heap extraction', () => {
      const steps = generatePQExtractSteps([{ value: 42, priority: 42 }], 'max');
      const last = steps[steps.length - 1];
      expect(last.state.heap).toHaveLength(0);
    });
  });

  describe('generatePQBuildHeapSteps', () => {
    it('builds a valid max-heap from an unsorted array of numbers', () => {
      const values = [15, 80, 25, 95, 40, 60];
      const steps = generatePQBuildHeapSteps(values, 'max');

      const last = steps[steps.length - 1];
      const heap = last.state.heap;
      expect(heap).toHaveLength(6);
      expect(heap[0].value).toBe(95); // max element at root

      // Verify max-heap invariant for all nodes
      for (let i = 0; i < heap.length; i++) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < heap.length) {
          expect(heap[i].priority).toBeGreaterThanOrEqual(heap[left].priority);
        }
        if (right < heap.length) {
          expect(heap[i].priority).toBeGreaterThanOrEqual(heap[right].priority);
        }
      }
    });
  });
});
