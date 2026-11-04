import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { useEffect } from 'react';
import { renderToString } from 'react-dom/server';
import { PlaybackController, usePlaybackEngine } from '../engine/playback';
import type { Step } from '../engine/types';

// Helper to generate deterministic test steps with state snapshots
function createTestSteps(count: number): Step<{ array: number[] }>[] {
  return Array.from({ length: count }, (_, i) => ({
    stepIndex: i,
    totalSteps: count,
    type: i === 0 ? 'start' : i === count - 1 ? 'complete' : 'compare',
    state: { array: [10 + i, 20 + i, 30 + i] },
    activeIndices: [i, i + 1],
    codeLine: i + 1,
    explanation: `Step ${i} explanation`,
    metrics: {
      comparisons: i,
      swaps: 0,
      operations: i * 2,
    },
  }));
}

describe('PlaybackController (Deterministic Engine Core)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Initialization and Edge Cases', () => {
    it('initializes cleanly with empty steps without crashing', () => {
      const controller = new PlaybackController([]);
      const snapshot = controller.getSnapshot();

      expect(snapshot.totalSteps).toBe(0);
      expect(snapshot.currentStepIndex).toBe(0);
      expect(snapshot.currentStep).toBeNull();
      expect(snapshot.playbackState).toBe('idle');
      expect(snapshot.isPlaying).toBe(false);
      expect(snapshot.isPaused).toBe(false);
      expect(snapshot.isCompleted).toBe(false);
      expect(snapshot.progress).toBe(0);
      expect(snapshot.speed).toBe(1);

      // Stepping on empty steps does not throw
      controller.stepForward();
      expect(controller.getCurrentStepIndex()).toBe(0);
      controller.stepBackward();
      expect(controller.getCurrentStepIndex()).toBe(0);
      controller.play();
      expect(controller.getPlaybackState()).toBe('idle');
    });

    it('handles single-step sequences correctly', () => {
      const singleStep = createTestSteps(1);
      const controller = new PlaybackController(singleStep);

      expect(controller.getTotalSteps()).toBe(1);
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getProgress()).toBe(1);
      expect(controller.getCurrentStep()?.explanation).toBe('Step 0 explanation');

      controller.play();
      expect(controller.getPlaybackState()).toBe('completed');
    });

    it('initializes with multiple steps and idle state', () => {
      const steps = createTestSteps(5);
      const controller = new PlaybackController(steps, { initialSpeed: 2 });

      expect(controller.getTotalSteps()).toBe(5);
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getPlaybackState()).toBe('idle');
      expect(controller.getSpeed()).toBe(2);
      expect(controller.getProgress()).toBe(0);
      expect(controller.getCurrentStep()?.state.array).toEqual([10, 20, 30]);
    });
  });

  describe('Step Forward and Step Backward (Exact State Snapshot Restoration)', () => {
    it('stepForward increments index and accurately updates currentStep snapshot', () => {
      const steps = createTestSteps(4);
      const controller = new PlaybackController(steps);

      controller.stepForward();
      expect(controller.getCurrentStepIndex()).toBe(1);
      expect(controller.getPlaybackState()).toBe('paused');
      expect(controller.getCurrentStep()?.state.array).toEqual([11, 21, 31]);
      expect(controller.getCurrentStep()?.metrics.comparisons).toBe(1);

      controller.stepForward();
      expect(controller.getCurrentStepIndex()).toBe(2);
      expect(controller.getCurrentStep()?.state.array).toEqual([12, 22, 32]);

      controller.stepForward();
      expect(controller.getCurrentStepIndex()).toBe(3);
      expect(controller.getPlaybackState()).toBe('completed');
      expect(controller.getSnapshot().isCompleted).toBe(true);

      // Clamping at last step
      controller.stepForward();
      expect(controller.getCurrentStepIndex()).toBe(3);
    });

    it('stepBackward restores exact prior state snapshot without race conditions', () => {
      const steps = createTestSteps(5);
      const controller = new PlaybackController(steps);

      // Advance to step 3
      controller.goToStep(3);
      expect(controller.getCurrentStepIndex()).toBe(3);
      expect(controller.getCurrentStep()?.state.array).toEqual([13, 23, 33]);

      // Step backward to step 2
      controller.stepBackward();
      expect(controller.getCurrentStepIndex()).toBe(2);
      expect(controller.getPlaybackState()).toBe('paused');
      expect(controller.getCurrentStep()?.state.array).toEqual([12, 22, 32]);
      expect(controller.getCurrentStep()?.explanation).toBe('Step 2 explanation');

      // Step backward to step 1
      controller.stepBackward();
      expect(controller.getCurrentStepIndex()).toBe(1);
      expect(controller.getCurrentStep()?.state.array).toEqual([11, 21, 31]);

      // Step backward to step 0
      controller.stepBackward();
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getCurrentStep()?.state.array).toEqual([10, 20, 30]);

      // Clamping at 0
      controller.stepBackward();
      expect(controller.getCurrentStepIndex()).toBe(0);
    });
  });

  describe('Reset and State Integrity', () => {
    it('reset restores initial input state without overwriting user data', () => {
      const customInitialArray = [99, 44, 12];
      const steps: Step<{ array: number[] }>[] = [
        {
          stepIndex: 0,
          totalSteps: 3,
          type: 'start',
          state: { array: customInitialArray },
          explanation: 'Initial array snapshot',
          metrics: { comparisons: 0, operations: 0 },
        },
        {
          stepIndex: 1,
          totalSteps: 3,
          type: 'compare',
          state: { array: [44, 99, 12] },
          explanation: 'Comparing and swapping',
          metrics: { comparisons: 1, operations: 1 },
        },
        {
          stepIndex: 2,
          totalSteps: 3,
          type: 'complete',
          state: { array: [12, 44, 99] },
          explanation: 'Sorted',
          metrics: { comparisons: 2, operations: 2 },
        },
      ];

      const onResetMock = vi.fn();
      const controller = new PlaybackController(steps, { onReset: onResetMock });

      // Advance to end
      controller.goToStep(2);
      expect(controller.getCurrentStepIndex()).toBe(2);
      expect(controller.getCurrentStep()?.state.array).toEqual([12, 44, 99]);

      // Reset
      controller.reset();
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getPlaybackState()).toBe('idle');
      expect(onResetMock).toHaveBeenCalledTimes(1);

      // Verify exact initial custom array is restored
      expect(controller.getCurrentStep()?.state.array).toEqual(customInitialArray);
    });
  });

  describe('Playback Timing: Play, Pause, Resume, Auto-Complete', () => {
    it('plays and advances steps over time with delta timing', () => {
      const steps = createTestSteps(4);
      const onCompleteMock = vi.fn();
      const controller = new PlaybackController(steps, {
        baseDelayMs: 200,
        initialSpeed: 1,
        onComplete: onCompleteMock,
      });

      controller.play();
      expect(controller.getPlaybackState()).toBe('playing');
      expect(controller.getCurrentStepIndex()).toBe(0);

      // Advance 200ms -> step 1
      vi.advanceTimersByTime(200);
      expect(controller.getCurrentStepIndex()).toBe(1);

      // Advance 200ms -> step 2
      vi.advanceTimersByTime(200);
      expect(controller.getCurrentStepIndex()).toBe(2);

      // Advance 200ms -> step 3 (last step)
      vi.advanceTimersByTime(200);
      expect(controller.getCurrentStepIndex()).toBe(3);
      expect(controller.getPlaybackState()).toBe('completed');
      expect(onCompleteMock).toHaveBeenCalledTimes(1);
    });

    it('pauses immediately without timer leaks and resumes cleanly', () => {
      const steps = createTestSteps(5);
      const controller = new PlaybackController(steps, { baseDelayMs: 100 });

      controller.play();
      vi.advanceTimersByTime(100);
      expect(controller.getCurrentStepIndex()).toBe(1);

      // Pause at step 1
      controller.pause();
      expect(controller.getPlaybackState()).toBe('paused');

      // Advancing time should NOT change step while paused
      vi.advanceTimersByTime(500);
      expect(controller.getCurrentStepIndex()).toBe(1);

      // Resume continues from step 1
      controller.resume();
      expect(controller.getPlaybackState()).toBe('playing');
      vi.advanceTimersByTime(100);
      expect(controller.getCurrentStepIndex()).toBe(2);
    });

    it('restart rewinds to step 0 and automatically plays', () => {
      const steps = createTestSteps(4);
      const controller = new PlaybackController(steps, { baseDelayMs: 100 });

      controller.goToStep(3);
      expect(controller.getPlaybackState()).toBe('completed');

      controller.restart();
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getPlaybackState()).toBe('playing');

      vi.advanceTimersByTime(100);
      expect(controller.getCurrentStepIndex()).toBe(1);
    });
  });

  describe('Speed Adjustment Without State Corruption', () => {
    it('adjusts speed dynamically during playback without corrupting step index or array state', () => {
      const steps = createTestSteps(10);
      const controller = new PlaybackController(steps, {
        baseDelayMs: 400,
        initialSpeed: 1, // 400ms per step
      });

      controller.play();
      vi.advanceTimersByTime(400);
      expect(controller.getCurrentStepIndex()).toBe(1);

      // Change speed to 2x (should now take 200ms per step)
      controller.setSpeed(2);
      expect(controller.getSpeed()).toBe(2);
      expect(controller.getCurrentStepIndex()).toBe(1); // Unchanged
      expect(controller.getCurrentStep()?.state.array).toEqual([11, 21, 31]); // Uncorrupted

      // Advance by new interval (200ms)
      vi.advanceTimersByTime(200);
      expect(controller.getCurrentStepIndex()).toBe(2);

      // Advance another 200ms
      vi.advanceTimersByTime(200);
      expect(controller.getCurrentStepIndex()).toBe(3);
    });

    it('clamps speed to sensible minimum and maximum values', () => {
      const controller = new PlaybackController([]);
      controller.setSpeed(0);
      expect(controller.getSpeed()).toBeGreaterThanOrEqual(0.05);

      controller.setSpeed(-5);
      expect(controller.getSpeed()).toBeGreaterThanOrEqual(0.05);

      controller.setSpeed(150);
      expect(controller.getSpeed()).toBeLessThanOrEqual(100);
    });
  });

  describe('Scrubbing with goToStep', () => {
    it('scrubs directly to any valid step index', () => {
      const steps = createTestSteps(10);
      const controller = new PlaybackController(steps);

      controller.goToStep(5);
      expect(controller.getCurrentStepIndex()).toBe(5);
      expect(controller.getProgress()).toBe(5 / 9);
      expect(controller.getCurrentStep()?.state.array).toEqual([15, 25, 35]);

      controller.goToStep(0);
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getProgress()).toBe(0);

      controller.goToStep(9);
      expect(controller.getCurrentStepIndex()).toBe(9);
      expect(controller.getPlaybackState()).toBe('completed');
    });

    it('clamps out-of-bounds target step indices', () => {
      const steps = createTestSteps(6);
      const controller = new PlaybackController(steps);

      controller.goToStep(-10);
      expect(controller.getCurrentStepIndex()).toBe(0);

      controller.goToStep(100);
      expect(controller.getCurrentStepIndex()).toBe(5);
    });
  });

  describe('Step Updates and Listener Subscriptions', () => {
    it('notifies subscribers on state changes and cleans up on unsubscribe', () => {
      const steps = createTestSteps(3);
      const controller = new PlaybackController(steps);
      const listener = vi.fn();

      const unsubscribe = controller.subscribe(listener);
      controller.stepForward();
      expect(listener).toHaveBeenCalledTimes(1);

      controller.stepBackward();
      expect(listener).toHaveBeenCalledTimes(2);

      unsubscribe();
      controller.stepForward();
      expect(listener).toHaveBeenCalledTimes(2); // No new calls
    });

    it('updates steps collection and resets state gracefully', () => {
      const stepsA = createTestSteps(3);
      const stepsB = createTestSteps(6);
      const controller = new PlaybackController(stepsA);

      controller.goToStep(2);
      expect(controller.getCurrentStepIndex()).toBe(2);

      controller.updateSteps(stepsB);
      expect(controller.getTotalSteps()).toBe(6);
      expect(controller.getCurrentStepIndex()).toBe(0);
      expect(controller.getPlaybackState()).toBe('idle');
    });
  });
});

describe('usePlaybackEngine Hook (Integration)', () => {
  it('renders correctly and exposes required PlaybackControls API', () => {
    const steps = createTestSteps(5);
    let capturedControls: any = null;

    const TestHarness: React.FC = () => {
      const controls = usePlaybackEngine(steps, { initialSpeed: 1 });
      useEffect(() => {
        capturedControls = controls;
      }, [controls]);

      return React.createElement(
        'div',
        { 'data-testid': 'controls' },
        React.createElement('span', { 'data-testid': 'step' }, controls.currentStepIndex),
        React.createElement('span', { 'data-testid': 'total' }, controls.totalSteps),
        React.createElement('span', { 'data-testid': 'state' }, controls.playbackState)
      );
    };

    const html = renderToString(React.createElement(TestHarness));
    expect(html).toContain('0</span>');
    expect(html).toContain('5</span>');
    expect(html).toContain('idle</span>');
  });
});
