import { describe, it, expect } from 'vitest';
import {
  generateArrayInsertSteps,
  generateArrayDeleteSteps,
  generateArrayUpdateSteps,
  generateArraySearchSteps,
  generateArrayTraverseSteps,
} from '@/engine/algorithms/dataStructures/array';

describe('Array Step Generator Engine', () => {
  describe('generateArrayInsertSteps', () => {
    it('inserts an element in the middle and shifts subsequent elements right', () => {
      const initial = [10, 20, 30, 40];
      const steps = generateArrayInsertSteps(initial, 2, 99);

      expect(steps.length).toBeGreaterThan(3);
      expect(steps[0].type).toBe('start');
      expect(steps[0].explanation).toContain('[1/3 What]');
      expect(steps[0].explanation).toContain('[2/3 Why]');
      expect(steps[0].explanation).toContain('[3/3 Next]');

      // Should have move steps for shifting
      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(2); // shifting index 3 and index 2

      // Should have insert step
      const insertStep = steps.find((s) => s.type === 'insert');
      expect(insertStep).toBeDefined();
      expect(insertStep?.activeIndices).toEqual([2]);

      // Final complete step should have the new array
      const lastStep = steps[steps.length - 1];
      expect(lastStep.type).toBe('complete');
      expect(lastStep.state.array).toEqual([10, 20, 99, 30, 40]);
    });

    it('inserts at the start (index 0) shifting all elements right', () => {
      const initial = [1, 2, 3];
      const steps = generateArrayInsertSteps(initial, 0, 100);

      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(3); // all 3 elements shift

      const lastStep = steps[steps.length - 1];
      expect(lastStep.state.array).toEqual([100, 1, 2, 3]);
    });

    it('inserts at the end with zero shifts', () => {
      const initial = [5, 10];
      const steps = generateArrayInsertSteps(initial, 2, 15);

      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(0);

      const lastStep = steps[steps.length - 1];
      expect(lastStep.state.array).toEqual([5, 10, 15]);
    });

    it('handles inserting into an empty array', () => {
      const steps = generateArrayInsertSteps([], 0, 42);
      const lastStep = steps[steps.length - 1];
      expect(lastStep.state.array).toEqual([42]);
    });
  });

  describe('generateArrayDeleteSteps', () => {
    it('deletes from middle and shifts subsequent elements left to close gap', () => {
      const initial = [10, 20, 30, 40, 50];
      const steps = generateArrayDeleteSteps(initial, 1);

      expect(steps[0].type).toBe('delete');
      expect(steps[0].explanation).toContain('[1/3 What]');

      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(3); // elements at 2, 3, 4 shift left

      const lastStep = steps[steps.length - 1];
      expect(lastStep.type).toBe('complete');
      expect(lastStep.state.array).toEqual([10, 30, 40, 50]);
    });

    it('deletes from end with zero shifts', () => {
      const initial = [7, 14, 21];
      const steps = generateArrayDeleteSteps(initial, 2);

      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(0);

      const lastStep = steps[steps.length - 1];
      expect(lastStep.state.array).toEqual([7, 14]);
    });

    it('handles deletion from empty array gracefully', () => {
      const steps = generateArrayDeleteSteps([], 0);
      expect(steps.length).toBe(1);
      expect(steps[0].explanation).toContain('Cannot delete from an empty array');
    });
  });

  describe('generateArrayUpdateSteps', () => {
    it('updates element value at index', () => {
      const initial = [100, 200, 300];
      const steps = generateArrayUpdateSteps(initial, 1, 999);

      expect(steps.length).toBe(3);
      expect(steps[1].type).toBe('insert');
      expect(steps[2].state.array).toEqual([100, 999, 300]);
    });

    it('handles out-of-bounds update index', () => {
      const steps = generateArrayUpdateSteps([1, 2], 5, 99);
      expect(steps[0].explanation).toContain('outside array bounds');
    });
  });

  describe('generateArraySearchSteps', () => {
    it('finds existing element with found step and correct index', () => {
      const initial = [10, 25, 40, 55, 70];
      const steps = generateArraySearchSteps(initial, 40);

      const foundStep = steps.find((s) => s.type === 'found');
      expect(foundStep).toBeDefined();
      expect(foundStep?.activeIndices).toEqual([2]);
      expect(foundStep?.explanation).toContain('MATCH FOUND');
    });

    it('generates not_found step when element is missing', () => {
      const initial = [10, 20, 30];
      const steps = generateArraySearchSteps(initial, 999);

      const notFoundStep = steps.find((s) => s.type === 'not_found');
      expect(notFoundStep).toBeDefined();
      expect(notFoundStep?.explanation).toContain('was not found');
    });
  });

  describe('generateArrayTraverseSteps', () => {
    it('traverses all elements in order', () => {
      const initial = [5, 10, 15];
      const steps = generateArrayTraverseSteps(initial);

      const traverseSteps = steps.filter((s) => s.type === 'traverse');
      expect(traverseSteps.length).toBe(3);
      expect(traverseSteps.map((s) => s.activeIndices?.[0])).toEqual([0, 1, 2]);
    });
  });
});
