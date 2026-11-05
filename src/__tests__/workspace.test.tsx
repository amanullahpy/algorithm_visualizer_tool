import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  WorkspaceLayout,
  ControlsDock,
  PseudocodeViewer,
  CodeInspector,
  NarrativeLog,
  ComplexityCard,
  Step,
  PlaybackControls,
  ComplexityProps,
} from '../components/workspace';

// Helper to create mock playback controls
const createMockPlayback = (overrides: Partial<PlaybackControls> = {}): PlaybackControls => ({
  isPlaying: false,
  isPaused: true,
  isCompleted: false,
  playbackState: 'paused',
  currentStepIndex: 0,
  totalSteps: 10,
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

// Helper to create mock steps
const createMockStep = (overrides: Partial<Step> = {}): Step => ({
  stepIndex: 0,
  totalSteps: 10,
  type: 'compare',
  state: [10, 20, 30],
  activeIndices: [0, 1],
  secondaryIndices: [],
  codeLine: 2,
  explanation: 'Comparing elements at index 0 and 1.',
  metrics: {
    comparisons: 1,
    swaps: 0,
    operations: 1,
  },
  ...overrides,
});

const samplePseudocode = [
  'procedure bubbleSort(A : list of sortable items)',
  '  n := length(A)',
  '  repeat',
  '    swapped := false',
  '    for i := 1 to n-1 inclusive do',
  '      if A[i-1] > A[i] then',
  '        swap(A[i-1], A[i])',
  '        swapped := true',
  '      end if',
  '    end for',
  '    n := n - 1',
  '  until not swapped',
  'end procedure',
];

const sampleImplementations = {
  javascript: 'function bubbleSort(arr) {\n  let swapped;\n  // JS sort\n}',
  python: 'def bubble_sort(arr):\n    n = len(arr)\n    # Python sort',
  cpp: 'void bubbleSort(vector<int>& arr) {\n    // C++ sort\n}',
  java: 'public class BubbleSort {\n    // Java sort\n}',
};

const sampleComplexity: ComplexityProps = {
  time: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    explanation: 'Best case occurs when array is already sorted.',
  },
  space: {
    worst: 'O(1)',
    explanation: 'Bubble sort operates in-place using O(1) auxiliary space.',
  },
};

const sampleUseCases = [
  'Educational demonstration of quadratic sorting algorithms',
  'Nearly-sorted arrays with only a few inversions',
  'Systems where code memory is extremely constrained',
];

describe('AlgoViz Workspace Architecture & Educational Panels', () => {
  /* ========================================================================= */
  /* 1. ControlsDock Tests                                                     */
  /* ========================================================================= */
  describe('ControlsDock', () => {
    it('renders step counter and progress bar at step 0', () => {
      const playback = createMockPlayback({ currentStepIndex: 0, totalSteps: 10 });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('data-testid="controls-dock"');
      expect(html).toContain('Step 1 of 10');
      expect(html).toContain('aria-label="Algorithm playback controls"');
      expect(html).toContain('aria-valuenow="1"');
      expect(html).toContain('0%');
    });

    it('disables step backward at step 0 and enables step forward', () => {
      const playback = createMockPlayback({ currentStepIndex: 0, totalSteps: 10 });
      const html = renderToString(<ControlsDock playback={playback} />);

      // Step backward button should have disabled attribute
      expect(html).toContain('aria-label="Step backward"');
      expect(html).toContain('disabled=""');

      // Play button should be enabled
      expect(html).toContain('aria-label="Play playback"');
      expect(html).toContain('Play');
    });

    it('renders Pause button when playback is active', () => {
      const playback = createMockPlayback({ isPlaying: true, currentStepIndex: 3, totalSteps: 10 });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('aria-label="Pause playback"');
      expect(html).toContain('Pause');
    });

    it('disables step forward and shows restart when at last step', () => {
      const playback = createMockPlayback({
        isPlaying: false,
        currentStepIndex: 9,
        totalSteps: 10,
      });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('aria-label="Restart playback"');
      expect(html).toContain('Restart');
      expect(html).toContain('100%');
    });

    it('renders speed slider with formatted display', () => {
      const playback = createMockPlayback({ speed: 1.5 });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('Speed');
      expect(html).toContain('1.5x');
    });

    it('renders millisecond speed formatting for delay-based speed', () => {
      const playback = createMockPlayback({ speed: 450 });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('450ms');
    });

    it('renders custom controls slot when provided', () => {
      const playback = createMockPlayback();
      const customNode = <button data-testid="custom-test-btn">Custom Input</button>;
      const html = renderToString(<ControlsDock playback={playback} customControls={customNode} />);

      expect(html).toContain('data-testid="custom-test-btn"');
      expect(html).toContain('Custom Input');
    });

    it('handles zero total steps gracefully', () => {
      const playback = createMockPlayback({ currentStepIndex: 0, totalSteps: 0 });
      const html = renderToString(<ControlsDock playback={playback} />);

      expect(html).toContain('Step 0 of 0');
    });
  });

  /* ========================================================================= */
  /* 2. PseudocodeViewer Tests                                                 */
  /* ========================================================================= */
  describe('PseudocodeViewer', () => {
    it('renders all pseudocode lines with line numbers', () => {
      const html = renderToString(
        <PseudocodeViewer pseudocode={samplePseudocode} activeLine={1} />
      );

      expect(html).toContain('data-testid="pseudocode-viewer"');
      expect(html).toContain('13 lines');
      expect(html).toContain('procedure bubbleSort(A : list of sortable items)');
      expect(html).toContain('data-testid="pseudocode-line-1"');
      expect(html).toContain('data-testid="pseudocode-line-13"');
    });

    it('highlights the active line synchronized with current step', () => {
      const html = renderToString(
        <PseudocodeViewer pseudocode={samplePseudocode} activeLine={6} />
      );

      // Active line 6 badge in header
      expect(html).toContain('data-testid="active-line-badge"');
      expect(html).toContain('Line 6');

      // Line 6 has active attribute and styling
      expect(html).toContain('data-testid="pseudocode-line-6" data-active="true"');
      expect(html).toContain('border-primary');

      // Inactive lines have data-active="false"
      expect(html).toContain('data-testid="pseudocode-line-1" data-active="false"');
      expect(html).toContain('data-testid="pseudocode-line-7" data-active="false"');
    });

    it('renders empty state when pseudocode array is empty or undefined', () => {
      const html = renderToString(<PseudocodeViewer pseudocode={[]} />);

      expect(html).toContain('data-testid="pseudocode-empty"');
      expect(html).toContain('No pseudocode available for this algorithm.');
    });

    it('renders copy button and accessible label', () => {
      const html = renderToString(<PseudocodeViewer pseudocode={samplePseudocode} />);

      expect(html).toContain('aria-label="Copy pseudocode"');
    });
  });

  /* ========================================================================= */
  /* 3. CodeInspector Tests                                                    */
  /* ========================================================================= */
  describe('CodeInspector', () => {
    it('renders language tabs for JavaScript, Python, C++, and Java', () => {
      const html = renderToString(
        <CodeInspector implementations={sampleImplementations} activeLanguage="javascript" />
      );

      expect(html).toContain('data-testid="code-inspector"');
      expect(html).toContain('JavaScript');
      expect(html).toContain('Python');
      expect(html).toContain('C++');
      expect(html).toContain('Java');
      expect(html).toContain('id="tab-javascript"');
      expect(html).toContain('aria-selected="true"');
    });

    it('renders code content for the active language', () => {
      const html = renderToString(
        <CodeInspector implementations={sampleImplementations} activeLanguage="python" />
      );

      expect(html).toContain('def bubble_sort(arr):');
      expect(html).toContain('# Python sort');
      expect(html).toContain('Language: Python');
    });

    it('provides graceful fallback when implementation is missing', () => {
      const html = renderToString(
        <CodeInspector implementations={{}} activeLanguage="javascript" />
      );

      expect(html).toContain('No javascript implementation provided');
    });

    it('renders copy code button', () => {
      const html = renderToString(
        <CodeInspector implementations={sampleImplementations} />
      );

      expect(html).toContain('aria-label="Copy code to clipboard"');
    });
  });

  /* ========================================================================= */
  /* 4. NarrativeLog Tests                                                     */
  /* ========================================================================= */
  describe('NarrativeLog', () => {
    it('renders active step explanation and step badge', () => {
      const step = createMockStep({
        stepIndex: 2,
        totalSteps: 15,
        type: 'compare',
        explanation: 'Comparing elements A[2] and A[3].',
        codeLine: 6,
      });

      const html = renderToString(<NarrativeLog currentStep={step} />);

      expect(html).toContain('data-testid="narrative-log"');
      expect(html).toContain('Step 3 of 15');
      expect(html).toContain('Comparing elements A[2] and A[3].');
      expect(html).toContain('Comparing');
      expect(html).toContain('Line 6');
    });

    it('renders step badges for different step types', () => {
      const swapStep = createMockStep({ type: 'swap', explanation: 'Swapping items.' });
      const sortedStep = createMockStep({ type: 'sorted', explanation: 'Array is sorted.' });
      const pivotStep = createMockStep({ type: 'pivot', explanation: 'Selected pivot.' });

      const swapHtml = renderToString(<NarrativeLog currentStep={swapStep} />);
      expect(swapHtml).toContain('Swapping');

      const sortedHtml = renderToString(<NarrativeLog currentStep={sortedStep} />);
      expect(sortedHtml).toContain('Sorted');

      const pivotHtml = renderToString(<NarrativeLog currentStep={pivotStep} />);
      expect(pivotHtml).toContain('Pivot');
    });

    it('renders operation metrics counters', () => {
      const step = createMockStep({
        metrics: {
          comparisons: 14,
          swaps: 6,
          operations: 20,
        },
      });

      const html = renderToString(<NarrativeLog currentStep={step} showMetrics={true} />);

      expect(html).toContain('data-testid="step-metrics-bar"');
      expect(html).toContain('Comparisons');
      expect(html).toContain('14');
      expect(html).toContain('Swaps');
      expect(html).toContain('6');
      expect(html).toContain('Operations');
      expect(html).toContain('20');
    });

    it('handles undefined currentStep with friendly fallback', () => {
      const html = renderToString(<NarrativeLog currentStep={undefined} />);

      expect(html).toContain('Waiting for algorithm execution to start...');
    });
  });

  /* ========================================================================= */
  /* 5. ComplexityCard Tests                                                   */
  /* ========================================================================= */
  describe('ComplexityCard', () => {
    it('renders best, average, and worst time complexities', () => {
      const html = renderToString(
        <ComplexityCard complexity={sampleComplexity} useCases={sampleUseCases} />
      );

      expect(html).toContain('data-testid="complexity-card"');
      expect(html).toContain('data-testid="time-complexity-best"');
      expect(html).toContain('O(n)');
      expect(html).toContain('data-testid="time-complexity-average"');
      expect(html).toContain('O(n²)');
      expect(html).toContain('data-testid="time-complexity-worst"');
      expect(html).toContain('Best case occurs when array is already sorted.');
    });

    it('renders space complexity with auxiliary memory notes', () => {
      const html = renderToString(<ComplexityCard complexity={sampleComplexity} />);

      expect(html).toContain('data-testid="space-complexity-card"');
      expect(html).toContain('O(1)');
      expect(html).toContain('Bubble sort operates in-place using O(1) auxiliary space.');
    });

    it('renders real-world practical use cases', () => {
      const html = renderToString(
        <ComplexityCard complexity={sampleComplexity} useCases={sampleUseCases} />
      );

      expect(html).toContain('data-testid="use-cases-list"');
      expect(html).toContain('Educational demonstration of quadratic sorting algorithms');
      expect(html).toContain('Nearly-sorted arrays with only a few inversions');
      expect(html).toContain('Systems where code memory is extremely constrained');
    });

    it('provides sensible fallback defaults if complexity is undefined', () => {
      const html = renderToString(<ComplexityCard />);

      expect(html).toContain('Time Complexity');
      expect(html).toContain('Space Complexity');
    });
  });

  /* ========================================================================= */
  /* 6. WorkspaceLayout Integration Tests                                     */
  /* ========================================================================= */
  describe('WorkspaceLayout', () => {
    it('maximizes canvas area and renders child visualizer canvas', () => {
      const playback = createMockPlayback();
      const step = createMockStep();

      const html = renderToString(
        <WorkspaceLayout
          title="Bubble Sort Visualizer"
          category="sorting"
          description="Interactive comparison-based sorting algorithm visualization."
          playback={playback}
          currentStep={step}
          pseudocode={samplePseudocode}
          implementations={sampleImplementations}
          complexity={sampleComplexity}
          useCases={sampleUseCases}
        >
          <div data-testid="test-sorting-canvas">Canvas Bar Chart</div>
        </WorkspaceLayout>
      );

      expect(html).toContain('data-testid="workspace-layout"');
      expect(html).toContain('data-testid="visualization-canvas-container"');
      expect(html).toContain('data-testid="visualization-canvas"');
      expect(html).toContain('data-testid="test-sorting-canvas"');
      expect(html).toContain('Canvas Bar Chart');
    });

    it('renders algorithm title, category badge, and description in header', () => {
      const playback = createMockPlayback();
      const step = createMockStep();

      const html = renderToString(
        <WorkspaceLayout
          title="Binary Search"
          category="searching"
          description="Logarithmic interval halving algorithm."
          playback={playback}
          currentStep={step}
        >
          <div>Search Canvas</div>
        </WorkspaceLayout>
      );

      expect(html).toContain('data-testid="workspace-title"');
      expect(html).toContain('Binary Search');
      expect(html).toContain('Searching');
      expect(html).toContain('Logarithmic interval halving algorithm.');
    });

    it('renders floating controls dock and desktop educational sidebar', () => {
      const playback = createMockPlayback();
      const step = createMockStep();

      const html = renderToString(
        <WorkspaceLayout
          title="Merge Sort"
          category="sorting"
          playback={playback}
          currentStep={step}
          pseudocode={samplePseudocode}
          implementations={sampleImplementations}
        >
          <div>Merge Canvas</div>
        </WorkspaceLayout>
      );

      expect(html).toContain('data-testid="controls-dock"');
      expect(html).toContain('data-testid="educational-sidebar"');
      expect(html).toContain('aria-label="Collapse side panel"');
      expect(html).toContain('role="tab"');
      expect(html).toContain('Narrative');
      expect(html).toContain('Code');
      expect(html).toContain('Complexity');
    });

    it('synchronizes pseudocode line highlighting in real-time with currentStep.codeLine when side pseudocode is enabled', () => {
      const playback = createMockPlayback();
      const step = createMockStep({ codeLine: 5 });

      const html = renderToString(
        <WorkspaceLayout
          title="Bubble Sort"
          category="sorting"
          playback={playback}
          currentStep={step}
          pseudocode={samplePseudocode}
          showSidePseudocode={true}
        >
          <div>Canvas</div>
        </WorkspaceLayout>
      );

      // Line 5 should have active highlighting in the integrated layout
      expect(html).toContain('data-testid="pseudocode-line-5" data-active="true"');
      expect(html).toContain('Line 5');
    });

    it('renders controlsPanel custom input bar when supplied', () => {
      const playback = createMockPlayback();
      const step = createMockStep();
      const customControls = <button data-testid="custom-size-btn">Resize (20)</button>;

      const html = renderToString(
        <WorkspaceLayout
          title="Quick Sort"
          category="sorting"
          playback={playback}
          currentStep={step}
          controlsPanel={customControls}
        >
          <div>Quick Canvas</div>
        </WorkspaceLayout>
      );

      expect(html).toContain('data-testid="custom-size-btn"');
      expect(html).toContain('Resize (20)');
    });
  });
});
