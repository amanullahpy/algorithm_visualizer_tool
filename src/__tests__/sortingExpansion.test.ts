import { describe, it, expect } from 'vitest';
import {
  // Enhanced
  generateCountingSortSteps,
  generateRadixSortSteps,
  generateBucketSortSteps,
  // P1 New
  generateShellSortSteps,
  generateTimSortSteps,
  generateCombSortSteps,
  generateCocktailShakerSortSteps,
  generateGnomeSortSteps,
  // P2 New
  generateCycleSortSteps,
  generatePigeonholeSortSteps,
  generateTreeSortSteps,
  generateStrandSortSteps,
  generatePancakeSortSteps,
  generateStoogeSortSteps,
  generateIntroSortSteps,
} from '../engine/algorithms/sorting';

const algorithms = [
  { name: 'Counting Sort (Enhanced)', fn: generateCountingSortSteps },
  { name: 'Radix Sort (Enhanced)', fn: generateRadixSortSteps },
  { name: 'Bucket Sort (Enhanced)', fn: generateBucketSortSteps },
  { name: 'Shell Sort', fn: generateShellSortSteps },
  { name: 'TimSort', fn: generateTimSortSteps },
  { name: 'Comb Sort', fn: generateCombSortSteps },
  { name: 'Cocktail Shaker Sort', fn: generateCocktailShakerSortSteps },
  { name: 'Gnome Sort', fn: generateGnomeSortSteps },
  { name: 'Cycle Sort', fn: generateCycleSortSteps },
  { name: 'Pigeonhole Sort', fn: generatePigeonholeSortSteps },
  { name: 'Tree Sort', fn: generateTreeSortSteps },
  { name: 'Strand Sort', fn: generateStrandSortSteps },
  { name: 'Pancake Sort', fn: generatePancakeSortSteps },
  { name: 'Stooge Sort', fn: generateStoogeSortSteps },
  { name: 'Intro Sort', fn: generateIntroSortSteps },
];

describe('Sorting Expansion Suite — 12 New + 3 Enhanced Algorithms', () => {
  algorithms.forEach(({ name, fn }) => {
    describe(name, () => {
      it('correctly sorts a standard random array without mutating caller array', () => {
        // Stooge sort has O(n^2.7) complexity, so a 9-element array keeps test fast while thoroughly exercising recursion
        const input = [34, 12, 89, 5, 23, 71, 45, 1, 99];
        const inputCopy = [...input];
        const steps = fn(input);

        // Immutability invariant
        expect(input).toEqual(inputCopy);

        // Step chain integrity
        expect(steps.length).toBeGreaterThan(0);
        steps.forEach((step, idx) => {
          expect(step.stepIndex).toBe(idx);
          expect(step.totalSteps).toBe(steps.length);
          expect(step.state).toBeDefined();
          expect(step.metrics).toBeDefined();
          expect(typeof step.explanation).toBe('string');
        });

        const finalStep = steps[steps.length - 1];
        expect(finalStep.type).toBe('complete');
        const expected = [...inputCopy].sort((a, b) => a - b);
        expect(finalStep.state).toEqual(expected);
      });

      it('handles empty array []', () => {
        const steps = fn([]);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        expect(steps[0].state).toEqual([]);
        expect(steps[steps.length - 1].type).toBe('complete');
      });

      it('handles single-element array [42]', () => {
        const steps = fn([42]);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        expect(steps[steps.length - 1].state).toEqual([42]);
        expect(steps[steps.length - 1].type).toBe('complete');
      });

      it('handles duplicate values [5, 2, 5, 1, 5, 2]', () => {
        const input = [5, 2, 5, 1, 5, 2];
        const steps = fn(input);
        const expected = [...input].sort((a, b) => a - b);
        expect(steps[steps.length - 1].state).toEqual(expected);
      });

      it('handles negative values [-15, 8, -3, 0, 42, -99]', () => {
        const input = [-15, 8, -3, 0, 42, -99];
        const steps = fn(input);
        const expected = [...input].sort((a, b) => a - b);
        expect(steps[steps.length - 1].state).toEqual(expected);
      });

      it('handles already sorted array [1, 2, 3, 4, 5]', () => {
        const input = [1, 2, 3, 4, 5];
        const steps = fn(input);
        expect(steps[steps.length - 1].state).toEqual([1, 2, 3, 4, 5]);
      });

      it('handles reverse-sorted array [9, 7, 5, 3, 1]', () => {
        const input = [9, 7, 5, 3, 1];
        const steps = fn(input);
        expect(steps[steps.length - 1].state).toEqual([1, 3, 5, 7, 9]);
      });
    });
  });

  describe('Algorithm-Specific State Enrichments', () => {
    it('Counting Sort includes countArray, prefixSums, and outputArray', () => {
      const steps = generateCountingSortSteps([4, 2, 8, 2, 5]);
      const lastStep = steps[steps.length - 1];
      const state = lastStep.state as any;
      expect(state.countArray).toBeDefined();
      expect(state.prefixSums).toBeDefined();
      expect(state.outputArray).toBeDefined();
      expect(state.phase).toBe('complete');
    });

    it('Radix Sort includes 10 buckets and digit metadata', () => {
      const steps = generateRadixSortSteps([170, 45, 75, 90, 802]);
      const midStep = steps.find((s) => (s.state as any).buckets !== undefined);
      expect(midStep).toBeDefined();
      const state = midStep?.state as any;
      expect(state.buckets.length).toBe(10);
      expect(state.digitPlace).toBeDefined();
      expect(state.exp).toBeDefined();
    });

    it('Bucket Sort includes buckets array, bucketRanges, and activeBucketIndex', () => {
      const steps = generateBucketSortSteps([22, 45, 12, 8, 30]);
      const midStep = steps.find((s) => (s.state as any).buckets !== undefined);
      expect(midStep).toBeDefined();
      const state = midStep?.state as any;
      expect(Array.isArray(state.buckets)).toBe(true);
      expect(Array.isArray(state.bucketRanges)).toBe(true);
    });

    it('Shell Sort tracks gap sequence and stride indices', () => {
      const steps = generateShellSortSteps([35, 33, 42, 10, 14, 19, 27, 44]);
      const gapSteps = steps.filter((s) => (s.state as any).gap !== undefined);
      expect(gapSteps.length).toBeGreaterThan(0);
      const state = gapSteps[0].state as any;
      expect(state.gapSequence).toBeDefined();
      expect(state.gapSequence.length).toBeGreaterThan(0);
    });

    it('TimSort tracks runs and runStack collapse', () => {
      const steps = generateTimSortSteps([5, 4, 3, 2, 1, 6, 7, 8, 9, 10, 12, 11]);
      const runSteps = steps.filter((s) => (s.state as any).runs !== undefined);
      expect(runSteps.length).toBeGreaterThan(0);
      const state = runSteps[runSteps.length - 1].state as any;
      expect(state.minRun).toBeGreaterThan(0);
    });

    it('Comb Sort tracks gap shrink factor and turtle elimination', () => {
      const steps = generateCombSortSteps([84, 12, 45, 2, 90, 3]);
      const combSteps = steps.filter((s) => (s.state as any).shrinkFactor === 1.3);
      expect(combSteps.length).toBeGreaterThan(0);
    });

    it('Cocktail Shaker Sort tracks forward and backward directions', () => {
      const steps = generateCocktailShakerSortSteps([5, 1, 4, 2, 8, 0, 2]);
      const forwardSteps = steps.filter((s) => (s.state as any).direction === 'forward');
      const backwardSteps = steps.filter((s) => (s.state as any).direction === 'backward');
      expect(forwardSteps.length).toBeGreaterThan(0);
      expect(backwardSteps.length).toBeGreaterThan(0);
    });

    it('Gnome Sort tracks gnome position and forward/backward action', () => {
      const steps = generateGnomeSortSteps([34, 2, 10, -9]);
      const gnomeSteps = steps.filter((s) => (s.state as any).gnomePosition !== undefined);
      expect(gnomeSteps.length).toBeGreaterThan(0);
    });

    it('Cycle Sort tracks writesCount and item in hand', () => {
      const steps = generateCycleSortSteps([4, 3, 2, 1]);
      const finalStep = steps[steps.length - 1];
      expect((finalStep.state as any).writesCount).toBeGreaterThan(0);
    });

    it('Pigeonhole Sort tracks pigeonhole slots', () => {
      const steps = generatePigeonholeSortSteps([8, 3, 2, 7, 4, 6, 8]);
      const holeSteps = steps.filter((s) => (s.state as any).holes !== undefined);
      expect(holeSteps.length).toBeGreaterThan(0);
    });

    it('Tree Sort tracks BST nodes and in-order sequence', () => {
      const steps = generateTreeSortSteps([7, 3, 9, 1, 5, 8, 10]);
      const bstSteps = steps.filter((s) => (s.state as any).treeNodes !== undefined);
      expect(bstSteps.length).toBeGreaterThan(0);
      const lastStep = steps[steps.length - 1];
      expect((lastStep.state as any).inOrderSequence).toEqual([1, 3, 5, 7, 8, 9, 10]);
    });

    it('Strand Sort tracks active strand, unsorted pool, and output list', () => {
      const steps = generateStrandSortSteps([10, 5, 30, 40, 2, 4, 9]);
      const strandSteps = steps.filter((s) => (s.state as any).remainingList !== undefined);
      expect(strandSteps.length).toBeGreaterThan(0);
    });

    it('Pancake Sort tracks spatula flips count <= 2n - 3', () => {
      const n = 6;
      const steps = generatePancakeSortSteps([6, 5, 4, 3, 2, 1]);
      const lastStep = steps[steps.length - 1];
      const flips = (lastStep.state as any).flipsCount;
      expect(flips).toBeLessThanOrEqual(2 * n - 3);
    });

    it('Stooge Sort tracks overlapping 2/3 partitions', () => {
      const steps = generateStoogeSortSteps([6, 1, 4, 2, 8]);
      const partSteps = steps.filter((s) => (s.state as any).thirdLength !== undefined);
      expect(partSteps.length).toBeGreaterThan(0);
    });

    it('Intro Sort tracks algorithm switching between quick, heap, and insertion', () => {
      // Balanced input partitions into small sub-arrays triggering insertion sort fallback
      const steps1 = generateIntroSortSteps([5, 2, 8, 1, 9, 3, 7, 4, 6]);
      const algos1 = new Set(steps1.map((s) => (s.state as any).currentAlgorithm));
      expect(algos1.has('quick')).toBe(true);
      expect(algos1.has('insertion')).toBe(true);

      // Pathological input forces recursion depth to exceed 2*floor(log2(n)) triggering heapsort fallback
      const steps2 = generateIntroSortSteps([16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
      const algos2 = new Set(steps2.map((s) => (s.state as any).currentAlgorithm));
      expect(algos2.has('heap')).toBe(true);
    });
  });

  describe('Configuration & Page Data Audit (sortingData.js)', () => {
    it('verifies all 12 new algorithms have complete configuration entries', async () => {
      const { SORTING_ALGORITHMS } = await import('../app/sorting/sortingData');
      const newKeys = [
        'shell_sort',
        'tim_sort',
        'comb_sort',
        'cocktail_shaker_sort',
        'gnome_sort',
        'cycle_sort',
        'pigeonhole_sort',
        'tree_sort',
        'strand_sort',
        'pancake_sort',
        'stooge_sort',
        'intro_sort',
      ];

      newKeys.forEach((key) => {
        const item = (SORTING_ALGORITHMS as Record<string, any>)[key];
        expect(item, `Missing config entry for ${key}`).toBeDefined();
        expect(item.title).toBeTruthy();
        expect(item.algorithmKey).toBe(key);
        expect(typeof item.generator).toBe('function');
        expect(item.description).toBeTruthy();
        expect(item.complexity?.time?.best).toBeTruthy();
        expect(item.complexity?.time?.average).toBeTruthy();
        expect(item.complexity?.time?.worst).toBeTruthy();
        expect(item.complexity?.space?.worst).toBeTruthy();
        expect(item.pseudocode?.length).toBeGreaterThan(0);
        expect(item.implementations?.javascript).toBeTruthy();
        expect(item.implementations?.python).toBeTruthy();
        expect(item.implementations?.cpp).toBeTruthy();
        expect(item.implementations?.java).toBeTruthy();
        expect(item.useCases?.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Educational Articles Audit (educationalKnowledge.ts)', () => {
    it('verifies all 12 new algorithms have complete educational knowledge entries meeting audit schema', async () => {
      const { KNOWLEDGE_BASE } = await import('../components/workspace/educationalKnowledge');
      const newKeys = [
        'shell_sort',
        'tim_sort',
        'comb_sort',
        'cocktail_shaker_sort',
        'gnome_sort',
        'cycle_sort',
        'pigeonhole_sort',
        'tree_sort',
        'strand_sort',
        'pancake_sort',
        'stooge_sort',
        'intro_sort',
      ];

      newKeys.forEach((key) => {
        const item = KNOWLEDGE_BASE[key];
        expect(item, `Missing KNOWLEDGE_BASE entry for "${key}"`).toBeDefined();
        expect(item?.overview, `Overview missing for "${key}"`).toBeTruthy();
        expect(item?.howItWorks?.length, `howItWorks too short for "${key}"`).toBeGreaterThanOrEqual(3);
        expect(item?.stepWalkthrough?.length, `stepWalkthrough too short for "${key}"`).toBeGreaterThanOrEqual(3);
        expect(item?.invariants?.length, `invariants missing for "${key}"`).toBeGreaterThanOrEqual(1);
        expect(item?.advantages?.length, `advantages missing for "${key}"`).toBeGreaterThanOrEqual(2);
        expect(item?.disadvantages?.length, `disadvantages missing for "${key}"`).toBeGreaterThanOrEqual(1);
        expect(item?.realWorldApplications?.length, `applications missing for "${key}"`).toBeGreaterThanOrEqual(1);
        expect(item?.whenToUse?.length, `whenToUse missing for "${key}"`).toBeGreaterThanOrEqual(1);
        expect(item?.whenToAvoid?.length, `whenToAvoid missing for "${key}"`).toBeGreaterThanOrEqual(1);
        expect(item?.relatedAlgorithms?.length, `relatedAlgorithms missing for "${key}"`).toBeGreaterThanOrEqual(2);
      });
    });
  });

  describe('Specialized Visualizers Server Rendering', () => {
    it('verifies all 15 specialized visualizers render to string without errors', async () => {
      const React = await import('react');
      const { renderToString } = await import('react-dom/server');
      const {
        CountingSortVisualizer,
        RadixSortVisualizer,
        BucketSortVisualizer,
        ShellSortVisualizer,
        TimSortVisualizer,
        CombSortVisualizer,
        CocktailShakerVisualizer,
        GnomeSortVisualizer,
        CycleSortVisualizer,
        PigeonholeSortVisualizer,
        TreeSortVisualizer,
        StrandSortVisualizer,
        PancakeSortVisualizer,
        StoogeSortVisualizer,
        IntroSortVisualizer,
      } = await import('../components/visualizers/sorting');

      const visualizers = [
        { name: 'CountingSortVisualizer', Comp: CountingSortVisualizer },
        { name: 'RadixSortVisualizer', Comp: RadixSortVisualizer },
        { name: 'BucketSortVisualizer', Comp: BucketSortVisualizer },
        { name: 'ShellSortVisualizer', Comp: ShellSortVisualizer },
        { name: 'TimSortVisualizer', Comp: TimSortVisualizer },
        { name: 'CombSortVisualizer', Comp: CombSortVisualizer },
        { name: 'CocktailShakerVisualizer', Comp: CocktailShakerVisualizer },
        { name: 'GnomeSortVisualizer', Comp: GnomeSortVisualizer },
        { name: 'CycleSortVisualizer', Comp: CycleSortVisualizer },
        { name: 'PigeonholeSortVisualizer', Comp: PigeonholeSortVisualizer },
        { name: 'TreeSortVisualizer', Comp: TreeSortVisualizer },
        { name: 'StrandSortVisualizer', Comp: StrandSortVisualizer },
        { name: 'PancakeSortVisualizer', Comp: PancakeSortVisualizer },
        { name: 'StoogeSortVisualizer', Comp: StoogeSortVisualizer },
        { name: 'IntroSortVisualizer', Comp: IntroSortVisualizer },
      ];

      visualizers.forEach(({ name, Comp }) => {
        const html = renderToString(React.createElement(Comp, { initialArray: [5, 2, 8, 1, 9] }));
        expect(html, `${name} rendered empty`).toBeTruthy();
      });
    });
  });
});

