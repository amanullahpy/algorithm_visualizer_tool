import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { WorkspaceLayout } from '../components/workspace/WorkspaceLayout';
import { Tabs, TabItem } from '../components/ui/Tabs';
import { ControlsDock } from '../components/workspace/ControlsDock';
import { EducationalArticle } from '../components/workspace/EducationalArticle';
import { KNOWLEDGE_BASE } from '../components/workspace/educationalKnowledge';
import { PlaybackControls, Step } from '../components/workspace/types';
import { PriorityQueueVisualizer } from '../components/visualizers/dataStructures/PriorityQueueVisualizer';
import { CircularQueueVisualizer } from '../components/visualizers/dataStructures/CircularQueueVisualizer';
import { ArrayVisualizer } from '../components/visualizers/dataStructures/ArrayVisualizer';
import { generateArrayInsertSteps, generateArrayDeleteSteps } from '../engine/algorithms/dataStructures/array';
import { generatePQInsertSteps, generatePQExtractSteps } from '../engine/algorithms/dataStructures/priorityQueue';
import { generateCircularEnqueueSteps, generateCircularDequeueSteps } from '../engine/algorithms/dataStructures/circularQueue';

const createMockPlayback = (overrides: Partial<PlaybackControls> = {}): PlaybackControls => ({
  isPlaying: false,
  isPaused: true,
  isCompleted: false,
  playbackState: 'paused',
  currentStepIndex: 0,
  totalSteps: 5,
  currentStep: null,
  speed: 1,
  progress: 0,
  play: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  stepForward: vi.fn(),
  stepBackward: vi.fn(),
  restart: vi.fn(),
  reset: vi.fn(),
  setSpeed: vi.fn(),
  goToStep: vi.fn(),
  ...overrides,
});

describe('Milestone M12: Responsive Workspace Layout, Tabs & Educational Article Audit', () => {
  /* ========================================================================= */
  /* 1. Tab Bar Header Fix & Equal-Width Grid Distribution                      */
  /* ========================================================================= */
  describe('Tab Bar Header Fix & Equal-Width Grid Distribution', () => {
    const tabs: TabItem[] = [
      { id: 'pseudocode', label: 'Pseudocode', shortLabel: 'Pseudo', badge: 'L2' },
      { id: 'code', label: 'Code', shortLabel: 'Code' },
      { id: 'narrative', label: 'Narrative', shortLabel: 'Narrative' },
      { id: 'complexity', label: 'Complexity', shortLabel: 'Complexity' },
    ];

    it('renders tabs in equal-width grid distribution with fullWidth and no horizontal scroll', () => {
      const html = renderToString(
        <Tabs
          tabs={tabs}
          activeTab="pseudocode"
          onChange={() => {}}
          variant="boxed"
          size="sm"
          className="w-full"
        />
      );

      // Must be styled with grid distribution and overflow-hidden to eliminate scrollbars
      expect(html).toContain('grid');
      expect(html).toContain('overflow-hidden');
      expect(html).toContain('grid-template-columns:repeat(4, minmax(0, 1fr))');

      // Labels and tooltips
      expect(html).toContain('Pseudocode');
      expect(html).toContain('Pseudo');
      expect(html).toContain('Code');
      expect(html).toContain('Narrative');
      expect(html).toContain('Complexity');
      expect(html).toContain('title="Complexity"');
      expect(html).toContain('title="Pseudocode"');
      expect(html).toContain('L2');
    });

    it('ensures each tab item has flex-1 and min-w-0 to prevent text blowout or clipping', () => {
      const html = renderToString(
        <Tabs
          tabs={tabs}
          activeTab="complexity"
          onChange={() => {}}
          variant="boxed"
          className="w-full"
        />
      );

      expect(html).toContain('min-w-0');
      expect(html).toContain('flex-1');
      expect(html).toContain('truncate');
    });
  });

  /* ========================================================================= */
  /* 2. WorkspaceLayout Responsive Action Toolbar Redesign                      */
  /* ========================================================================= */
  describe('WorkspaceLayout Responsive Action Toolbar', () => {
    it('renders controlsPanel in a dedicated canvas action toolbar rather than cramming into the header', () => {
      const playback = createMockPlayback();
      const customControls = (
        <div data-testid="test-controls-group" className="flex items-center gap-2">
          <button data-testid="mode-btn">Max-Heap</button>
          <button data-testid="insert-btn">+ Insert</button>
          <button data-testid="extract-btn">Extract Max</button>
        </div>
      );

      const mockStep: Step<any> = {
        stepIndex: 0,
        totalSteps: 5,
        type: 'start',
        state: {},
        explanation: 'Ready',
        metrics: { comparisons: 0, operations: 0 },
      };

      const html = renderToString(
        <WorkspaceLayout
          title="Priority Queue (Binary Heap)"
          category="data-structures"
          algorithmKey="priority_queue"
          playback={playback}
          currentStep={mockStep}
          controlsPanel={customControls}
        >
          <div data-testid="canvas-body">Canvas Content</div>
        </WorkspaceLayout>
      );

      // Must render inside dedicated canvas controls toolbar
      expect(html).toContain('data-testid="canvas-controls-toolbar"');
      expect(html).toContain('data-testid="test-controls-group"');
      expect(html).toContain('Max-Heap');
      expect(html).toContain('+ Insert');
      expect(html).toContain('Extract Max');

      // Header remains clean with title and toggles
      expect(html).toContain('data-testid="workspace-header"');
      expect(html).toContain('data-testid="workspace-title"');
      expect(html).toContain('Priority Queue (Binary Heap)');
      expect(html).toContain('aria-label="Canvas fullscreen"');
      expect(html).toContain('aria-label="Collapse side panel"');
    });

    it('renders educational sidebar with responsive width and boxed equal-width tabs', () => {
      const playback = createMockPlayback();
      const mockStep: Step<any> = {
        stepIndex: 0,
        totalSteps: 5,
        type: 'start',
        state: {},
        explanation: 'Ready',
        metrics: { comparisons: 0, operations: 0 },
      };

      const html = renderToString(
        <WorkspaceLayout
          title="Circular Queue"
          category="data-structures"
          algorithmKey="circular_queue"
          playback={playback}
          currentStep={mockStep}
        >
          <div>Canvas</div>
        </WorkspaceLayout>
      );

      expect(html).toContain('data-testid="educational-sidebar"');
      expect(html).toContain('w-[360px]');
      expect(html).toContain('lg:w-[380px]');
      expect(html).toContain('xl:w-[420px]');
      expect(html).toContain('grid-template-columns:repeat(4, minmax(0, 1fr))');
    });
  });

  /* ========================================================================= */
  /* 3. ControlsDock Responsive Wrapping                                       */
  /* ========================================================================= */
  describe('ControlsDock Responsive Wrapping', () => {
    it('renders responsive pill rows for mobile and desktop viewports', () => {
      const playback = createMockPlayback({ currentStepIndex: 2, totalSteps: 8, speed: 2 });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('data-testid="controls-dock"');
      expect(html).toContain('flex flex-wrap items-center justify-between');
      expect(html).toContain('w-full sm:w-auto');
      expect(html).toContain('Step 3 of 8');
      expect(html).toContain('2x');
    });
  });

  /* ========================================================================= */
  /* 4. Comprehensive Educational Article Section Below Every Tool              */
  /* ========================================================================= */
  describe('EducationalArticle Knowledge Base & Sections', () => {
    it('verifies KNOWLEDGE_BASE contains rich didactic data for all core data structures and algorithms', () => {
      const requiredKeys = [
        'array',
        'priority_queue',
        'circular_queue',
        'stack',
        'queue',
        'linked_list',
        'doubly_linked_list',
        'hash_table',
        'binary_tree',
        'avl_tree',
        'b_tree',
        'graph',
        'bubble_sort',
        'selection_sort',
        'insertion_sort',
        'merge_sort',
        'quick_sort',
        'heap_sort',
        'counting_sort',
        'radix_sort',
        'bucket_sort',
        'linear_search',
        'binary_search',
        'jump_search',
        'interpolation_search',
        'exponential_search',
        'ternary_search',
        'fibonacci_search',
        'bfs',
        'dfs',
      ];

      for (const key of requiredKeys) {
        const item = KNOWLEDGE_BASE[key];
        expect(item, `Missing knowledge entry for "${key}"`).toBeDefined();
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
      }
    });

    it('renders all required educational sections on page below the visualization', () => {
      const html = renderToString(
        <EducationalArticle
          title="Priority Queue (Binary Heap)"
          category="data-structures"
          algorithmKey="priority_queue"
          description="Binary complete tree priority queue rebalancing via sift-up and sift-down."
          complexity={{
            time: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
            space: { worst: 'O(n)' },
          }}
          pseudocode={['operation insert(val): heap.append(val); siftUp()']}
        />
      );

      expect(html).toContain('data-testid="educational-article"');
      expect(html).toContain('Overview &amp; Concept');
      expect(html).toContain('How It Works');
      expect(html).toContain('Step-by-Step Execution');
      expect(html).toContain('Asymptotic Complexity Analysis');
      expect(html).toContain('Pseudocode &amp; Invariants');
      expect(html).toContain('Advantages &amp; Disadvantages');
      expect(html).toContain('Real-World Applications');
      expect(html).toContain('Decision Guide: When to Use');
      expect(html).toContain('Explore Related Algorithms');
      expect(html).toContain('O(log n)');
      expect(html).toContain('Dijkstra&#x27;s Shortest Path &amp; Prim&#x27;s MST');
    });

    it('renders specialized educational content for Arrays', () => {
      const html = renderToString(
        <EducationalArticle
          title="Array Visualizer"
          category="data-structures"
          algorithmKey="array"
        />
      );

      expect(html).toContain('contiguous block of memory');
      expect(html).toContain('base_address + index × element_size');
      expect(html).toContain('CPU Cache Lines &amp; Hardware Buffers');
      expect(html).toContain('Matrix Math &amp; Scientific Computing');
    });
  });

  /* ========================================================================= */
  /* 5. Arrays Page Interactive Verification                                    */
  /* ========================================================================= */
  describe('Arrays Page Operations & Shifting Animations', () => {
    it('generates genuine rightward shifting steps on insert with 3-part narrative explanations', () => {
      const initial = [10, 20, 30, 40];
      const steps = generateArrayInsertSteps(initial, 1, 99);

      expect(steps.length).toBeGreaterThan(3);
      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(3); // shifting index 3, 2, 1
      expect(moveSteps[0].explanation).toContain('[1/3 What]');
      expect(moveSteps[0].explanation).toContain('[2/3 Why]');
      expect(moveSteps[0].explanation).toContain('[3/3 Next]');

      // Final step preserves state
      const finalState = steps[steps.length - 1].state;
      expect(finalState.array).toEqual([10, 99, 20, 30, 40]);
    });

    it('generates genuine leftward shifting steps on delete', () => {
      const initial = [10, 20, 30, 40];
      const steps = generateArrayDeleteSteps(initial, 1);

      const moveSteps = steps.filter((s) => s.type === 'move');
      expect(moveSteps.length).toBe(2); // shifting index 2, 3 left
      const finalState = steps[steps.length - 1].state;
      expect(finalState.array).toEqual([10, 30, 40]);
    });

    it('renders ArrayVisualizer element boxes, memory offsets, and status badges', () => {
      const step: Step<any> = {
        stepIndex: 1,
        totalSteps: 5,
        type: 'move',
        state: {
          array: [10, '', 20, 30],
          highlightIndices: [2],
          shiftedIndices: [1],
          targetIndex: 1,
          operationName: 'Shift [1] → [2]',
        },
        activeIndices: [2],
        secondaryIndices: [1],
        explanation: 'Shifting element 20 rightward.',
        metrics: { comparisons: 0, operations: 1, shifts: 1 },
      };

      const html = renderToString(
        <ArrayVisualizer currentStep={step} initialArray={[10, '', 20, 30]} />
      );

      expect(html).toContain('data-testid="array-visualizer"');
      expect(html).toContain('data-testid="array-cells-container"');
      expect(html).toContain('VACANT');
      expect(html).toContain('+0B');
      expect(html).toContain('+4B');
      expect(html).toContain('Shift [1] → [2]');
    });
  });

  /* ========================================================================= */
  /* 6. Priority Queue & Circular Queue Verification                            */
  /* ========================================================================= */
  describe('Priority Queue & Circular Queue Verification', () => {
    it('generates genuine sift-up steps on priority queue insertion', () => {
      const initialHeap = [
        { value: 90, priority: 90 },
        { value: 50, priority: 50 },
        { value: 70, priority: 70 },
      ];
      const newItem = { value: 95, priority: 95 };
      const steps = generatePQInsertSteps(initialHeap, newItem, 'max');

      expect(steps.length).toBeGreaterThan(1);
      const finalHeap = steps[steps.length - 1].state.heap;
      // 95 should be at root in max-heap
      expect(finalHeap[0].value).toBe(95);
    });

    it('generates genuine sift-down steps on priority queue extraction', () => {
      const initialHeap = [
        { value: 90, priority: 90 },
        { value: 50, priority: 50 },
        { value: 70, priority: 70 },
      ];
      const steps = generatePQExtractSteps(initialHeap, 'max');

      expect(steps.length).toBeGreaterThan(1);
      const finalHeap = steps[steps.length - 1].state.heap;
      expect(finalHeap.length).toBe(2);
      expect(finalHeap[0].value).toBe(70);
    });

    it('renders PriorityQueueVisualizer dual binary tree SVG and linear array representation', () => {
      const html = renderToString(
        <PriorityQueueVisualizer />
      );

      expect(html).toContain('data-testid="priority-queue-visualizer"');
      expect(html).toContain('Hierarchical Binary Heap Tree Representation');
      expect(html).toContain('data-testid="pq-array-container"');
      expect(html).toContain('Underlying Contiguous Array Buffer');
    });

    it('generates genuine circular queue enqueue and dequeue with modulo pointer wrapping', () => {
      const buffer = [10, 20, 30, null, null];
      const capacity = 5;
      const front = 0;
      const rear = 2;
      const count = 3;

      const enqueueSteps = generateCircularEnqueueSteps(buffer, capacity, front, rear, count, 40);
      const finalState = enqueueSteps[enqueueSteps.length - 1].state;

      expect(finalState.rear).toBe(3);
      expect(finalState.count).toBe(4);
      expect(finalState.buffer[3]).toBe(40);

      const dequeueSteps = generateCircularDequeueSteps(finalState.buffer, capacity, finalState.front, finalState.rear, finalState.count);
      const dequeuedFinalState = dequeueSteps[dequeueSteps.length - 1].state;

      expect(dequeuedFinalState.front).toBe(1);
      expect(dequeuedFinalState.count).toBe(3);
    });

    it('renders CircularQueueVisualizer radial ring SVG and occupancy badge', () => {
      const html = renderToString(
        <CircularQueueVisualizer />
      );

      expect(html).toContain('data-testid="circular-queue-visualizer"');
      expect(html).toContain('Radial Ring Buffer Architecture');
      expect(html).toContain('data-testid="cq-occupancy-badge"');
      expect(html).toContain('Slots');
    });
  });
});
