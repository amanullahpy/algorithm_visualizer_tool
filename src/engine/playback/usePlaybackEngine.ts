"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import type {
  Step,
  PlaybackState,
  PlaybackControls,
  PlaybackEngineOptions,
} from '../types';

/**
 * Pure, deterministic playback controller class.
 * Manages playback state, step indices, timers, and step snapshot retrieval
 * completely decoupled from React DOM and timers.
 */
export class PlaybackController<TState = any> {
  private steps: Step<TState>[] = [];
  private currentStepIndex: number = 0;
  private playbackState: PlaybackState = 'idle';
  private speed: number = 1;
  private baseDelayMs: number = 500;
  private autoPlay: boolean = false;
  private loop: boolean = false;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private listeners: Set<() => void> = new Set();

  private onStepChange?: (index: number, step: Step<TState> | null) => void;
  private onComplete?: () => void;
  private onReset?: () => void;

  constructor(
    initialSteps: Step<TState>[] = [],
    options: PlaybackEngineOptions<TState> = {}
  ) {
    this.steps = initialSteps || [];
    this.speed = Math.max(0.05, options.initialSpeed ?? 1);
    this.baseDelayMs = Math.max(10, options.baseDelayMs ?? 500);
    this.autoPlay = Boolean(options.autoPlay);
    this.loop = Boolean(options.loop);
    this.onStepChange = options.onStepChange;
    this.onComplete = options.onComplete;
    this.onReset = options.onReset;

    if (this.autoPlay && this.steps.length > 1) {
      this.play();
    }
  }

  public updateOptions(options: PlaybackEngineOptions<TState> = {}): void {
    if (options.initialSpeed !== undefined && this.speed === 1) {
      this.speed = Math.max(0.05, options.initialSpeed);
    }
    if (options.baseDelayMs !== undefined) {
      this.baseDelayMs = Math.max(10, options.baseDelayMs);
    }
    if (options.loop !== undefined) {
      this.loop = options.loop;
    }
    if (options.autoPlay !== undefined) {
      this.autoPlay = Boolean(options.autoPlay);
    }
    this.onStepChange = options.onStepChange;
    this.onComplete = options.onComplete;
    this.onReset = options.onReset;
  }

  public updateSteps(newSteps: Step<TState>[] = []): void {
    if (this.steps === newSteps) return;

    this.clearTimer();
    this.steps = newSteps || [];
    this.currentStepIndex = 0;

    if (this.autoPlay && this.steps.length > 1) {
      this.playbackState = 'playing';
      this.scheduleNextTick();
    } else {
      this.playbackState = 'idle';
    }

    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const currentStep = this.getCurrentStep();
    this.onStepChange?.(this.currentStepIndex, currentStep);
    this.listeners.forEach((listener) => {
      listener();
    });
  }

  private clearTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private getStepDelay(): number {
    return Math.max(16, Math.round(this.baseDelayMs / Math.max(0.01, this.speed)));
  }

  private scheduleNextTick(): void {
    this.clearTimer();
    if (this.playbackState !== 'playing' || this.steps.length <= 1) return;

    const delay = this.getStepDelay();
    this.timerId = setTimeout(() => {
      this.tick();
    }, delay);
  }

  private tick(): void {
    if (this.playbackState !== 'playing') return;

    if (this.currentStepIndex < this.steps.length - 1) {
      this.currentStepIndex += 1;
      this.notify();

      if (this.currentStepIndex >= this.steps.length - 1) {
        if (this.loop) {
          this.scheduleNextTick();
        } else {
          this.playbackState = 'completed';
          this.clearTimer();
          this.onComplete?.();
          this.notify();
        }
      } else {
        this.scheduleNextTick();
      }
    } else {
      if (this.loop) {
        this.currentStepIndex = 0;
        this.notify();
        this.scheduleNextTick();
      } else {
        this.playbackState = 'completed';
        this.clearTimer();
        this.onComplete?.();
        this.notify();
      }
    }
  }

  public play = (): void => {
    if (this.steps.length <= 1) {
      if (this.steps.length === 1) {
        this.playbackState = 'completed';
        this.notify();
      }
      return;
    }

    // If already at or past the end, rewind to start and play
    if (this.currentStepIndex >= this.steps.length - 1) {
      this.currentStepIndex = 0;
    }

    this.playbackState = 'playing';
    this.scheduleNextTick();
    this.notify();
  };

  public pause = (): void => {
    this.clearTimer();
    if (this.playbackState === 'playing') {
      this.playbackState = 'paused';
      this.notify();
    }
  };

  public resume = (): void => {
    if (this.playbackState === 'playing') return;
    if (this.steps.length <= 1) return;

    if (this.currentStepIndex >= this.steps.length - 1) {
      this.currentStepIndex = 0;
    }

    this.playbackState = 'playing';
    this.scheduleNextTick();
    this.notify();
  };

  public stepForward = (): void => {
    this.clearTimer();
    if (this.steps.length === 0) return;

    if (this.currentStepIndex < this.steps.length - 1) {
      this.currentStepIndex += 1;
      if (this.currentStepIndex === this.steps.length - 1) {
        this.playbackState = 'completed';
        this.onComplete?.();
      } else {
        this.playbackState = 'paused';
      }
      this.notify();
    }
  };

  public stepBackward = (): void => {
    this.clearTimer();
    if (this.steps.length === 0) return;

    if (this.currentStepIndex > 0) {
      this.currentStepIndex -= 1;
      this.playbackState = 'paused';
      this.notify();
    }
  };

  public restart = (): void => {
    this.clearTimer();
    this.currentStepIndex = 0;
    if (this.steps.length > 1) {
      this.playbackState = 'playing';
      this.scheduleNextTick();
    } else {
      this.playbackState = this.steps.length === 1 ? 'completed' : 'idle';
    }
    this.notify();
  };

  public reset = (): void => {
    this.clearTimer();
    this.currentStepIndex = 0;
    this.playbackState = 'idle';
    this.onReset?.();
    this.notify();
  };

  public setSpeed = (newSpeed: number): void => {
    const validSpeed = Math.max(0.05, Math.min(100, Number(newSpeed) || 1));
    this.speed = validSpeed;

    // If currently playing, adapt to new speed for next tick immediately
    if (this.playbackState === 'playing') {
      this.scheduleNextTick();
    }
    this.notify();
  };

  public goToStep = (stepIndex: number): void => {
    if (this.steps.length === 0) return;

    const clamped = Math.max(0, Math.min(this.steps.length - 1, Math.round(stepIndex)));
    this.currentStepIndex = clamped;

    if (clamped === this.steps.length - 1) {
      this.playbackState = 'completed';
      this.clearTimer();
      this.onComplete?.();
    } else if (this.playbackState === 'completed') {
      this.playbackState = 'paused';
    } else if (this.playbackState === 'playing') {
      this.scheduleNextTick();
    }

    this.notify();
  };

  public getCurrentStep(): Step<TState> | null {
    if (this.steps.length === 0) return null;
    return this.steps[this.currentStepIndex] || null;
  }

  public getCurrentStepIndex(): number {
    return this.currentStepIndex;
  }

  public getTotalSteps(): number {
    return this.steps.length;
  }

  public getPlaybackState(): PlaybackState {
    return this.playbackState;
  }

  public getSpeed(): number {
    return this.speed;
  }

  public getProgress(): number {
    if (this.steps.length <= 1) {
      return this.steps.length === 1 ? 1 : 0;
    }
    return this.currentStepIndex / (this.steps.length - 1);
  }

  public getSnapshot(): {
    isPlaying: boolean;
    isPaused: boolean;
    isCompleted: boolean;
    playbackState: PlaybackState;
    currentStepIndex: number;
    totalSteps: number;
    currentStep: Step<TState> | null;
    speed: number;
    progress: number;
  } {
    return {
      isPlaying: this.playbackState === 'playing',
      isPaused: this.playbackState === 'paused',
      isCompleted: this.playbackState === 'completed',
      playbackState: this.playbackState,
      currentStepIndex: this.currentStepIndex,
      totalSteps: this.steps.length,
      currentStep: this.getCurrentStep(),
      speed: this.speed,
      progress: this.getProgress(),
    };
  }

  public destroy(): void {
    this.clearTimer();
    this.listeners.clear();
  }
}

/**
 * Centralized deterministic Playback Engine React Hook.
 * Controls visualization execution, timing, step transitions, and state restoration.
 */
export function usePlaybackEngine<TState = any>(
  steps: Step<TState>[] = [],
  options: PlaybackEngineOptions<TState> = {}
): PlaybackControls<TState> {
  // Stable controller instance held in ref
  const controllerRef = useRef<PlaybackController<TState> | null>(null);

  if (controllerRef.current === null) {
    controllerRef.current = new PlaybackController<TState>(steps, options);
  }

  const controller = controllerRef.current;

  // React state tracking snapshot
  const [snapshot, setSnapshot] = useState(() => controller.getSnapshot());

  // Subscribe to controller changes
  useEffect(() => {
    const unsubscribe = controller.subscribe(() => {
      setSnapshot(controller.getSnapshot());
    });
    return () => {
      unsubscribe();
    };
  }, [controller]);

  // Synchronize options updates
  useEffect(() => {
    controller.updateOptions(options);
  }, [controller, options]);

  // Synchronize steps updates
  useEffect(() => {
    controller.updateSteps(steps);
  }, [controller, steps]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      controller.destroy();
    };
  }, [controller]);

  const play = useCallback(() => controller.play(), [controller]);
  const pause = useCallback(() => controller.pause(), [controller]);
  const resume = useCallback(() => controller.resume(), [controller]);
  const stepForward = useCallback(() => controller.stepForward(), [controller]);
  const stepBackward = useCallback(() => controller.stepBackward(), [controller]);
  const restart = useCallback(() => controller.restart(), [controller]);
  const reset = useCallback(() => controller.reset(), [controller]);
  const setSpeed = useCallback((s: number) => controller.setSpeed(s), [controller]);
  const goToStep = useCallback((idx: number) => controller.goToStep(idx), [controller]);

  return useMemo<PlaybackControls<TState>>(() => ({
    isPlaying: snapshot.isPlaying,
    isPaused: snapshot.isPaused,
    isCompleted: snapshot.isCompleted,
    playbackState: snapshot.playbackState,
    currentStepIndex: snapshot.currentStepIndex,
    totalSteps: snapshot.totalSteps,
    currentStep: snapshot.currentStep,
    speed: snapshot.speed,
    progress: snapshot.progress,
    play,
    pause,
    resume,
    stepForward,
    stepBackward,
    restart,
    reset,
    setSpeed,
    goToStep,
  }), [
    snapshot.isPlaying,
    snapshot.isPaused,
    snapshot.isCompleted,
    snapshot.playbackState,
    snapshot.currentStepIndex,
    snapshot.totalSteps,
    snapshot.currentStep,
    snapshot.speed,
    snapshot.progress,
    play,
    pause,
    resume,
    stepForward,
    stepBackward,
    restart,
    reset,
    setSpeed,
    goToStep,
  ]);
}

export default usePlaybackEngine;
