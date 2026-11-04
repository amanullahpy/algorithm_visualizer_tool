import { describe, it, expect } from 'vitest';
import {
  generateCircularEnqueueSteps,
  generateCircularDequeueSteps,
} from '@/engine/algorithms/dataStructures/circularQueue';

describe('Circular Queue (Ring Buffer) Step Engine', () => {
  describe('generateCircularEnqueueSteps', () => {
    it('enqueues into an empty queue and sets front and rear to 0', () => {
      const buffer = [null, null, null, null];
      const steps = generateCircularEnqueueSteps(buffer, 4, -1, -1, 0, 10);

      expect(steps.length).toBeGreaterThan(1);
      const last = steps[steps.length - 1];
      expect(last.state.buffer[0]).toBe(10);
      expect(last.state.front).toBe(0);
      expect(last.state.rear).toBe(0);
      expect(last.state.count).toBe(1);
      expect(last.explanation).toContain('[1/3 What]');
      expect(last.explanation).toContain('[2/3 Why]');
      expect(last.explanation).toContain('[3/3 Next]');
    });

    it('enqueues with modulo wrap-around when rear reaches capacity - 1', () => {
      // Buffer of capacity 4: slots 0, 1 are null, slots 2, 3 have data
      const buffer = [null, null, 30, 40];
      const capacity = 4;
      const front = 2;
      const rear = 3;
      const count = 2;

      // Next enqueue should wrap rear to index 0
      const steps = generateCircularEnqueueSteps(buffer, capacity, front, rear, count, 50);

      // Verify wrap step was recorded
      const wrapStep = steps.find((s) => s.state.phase === 'wrap');
      expect(wrapStep).toBeDefined();

      const last = steps[steps.length - 1];
      expect(last.state.buffer[0]).toBe(50);
      expect(last.state.rear).toBe(0);
      expect(last.state.front).toBe(2);
      expect(last.state.count).toBe(3);
    });

    it('rejects enqueue when queue is full (overflow protection)', () => {
      const buffer = [10, 20, 30, 40];
      const steps = generateCircularEnqueueSteps(buffer, 4, 0, 3, 4, 99);

      expect(steps[0].state.operationName).toContain('Overflow');
      expect(steps[0].explanation).toContain('Circular Queue is full');
    });
  });

  describe('generateCircularDequeueSteps', () => {
    it('dequeues from front and advances front pointer modulo capacity', () => {
      const buffer = [10, 20, 30, null];
      const steps = generateCircularDequeueSteps(buffer, 4, 0, 2, 3);

      expect(steps[0].type).toBe('delete');
      const last = steps[steps.length - 1];
      expect(last.state.buffer[0]).toBeNull();
      expect(last.state.front).toBe(1);
      expect(last.state.count).toBe(2);
    });

    it('wraps front pointer when dequeuing from last slot', () => {
      const buffer = [null, null, null, 40];
      const steps = generateCircularDequeueSteps(buffer, 4, 3, 3, 1);

      const last = steps[steps.length - 1];
      expect(last.state.buffer[3]).toBeNull();
      expect(last.state.count).toBe(0);
      expect(last.state.front).toBe(-1);
      expect(last.state.rear).toBe(-1);
    });

    it('handles underflow on empty queue', () => {
      const buffer = [null, null, null, null];
      const steps = generateCircularDequeueSteps(buffer, 4, -1, -1, 0);

      expect(steps[0].state.operationName).toContain('Underflow');
    });
  });
});
