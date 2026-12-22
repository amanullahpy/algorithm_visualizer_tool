"use client";

import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Eye,
  Layers,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import {
  createStackFromValues,
  generatePushSteps,
  generatePopSteps,
  generatePeekSteps,
  StackState,
} from '@/engine/algorithms/dataStructures/stack';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export interface StackVisualizerProps {
  initialValues?: number[];
  capacity?: number;
}

export const StackVisualizer: React.FC<StackVisualizerProps> = ({
  initialValues = [15, 28, 42, 9],
  capacity = 7,
}) => {
  const [inputValue, setInputValue] = useState<string>('99');
  const [stackState, setStackState] = useState<StackState<number>>(() =>
    createStackFromValues(initialValues, capacity)
  );
  const [steps, setSteps] = useState<Step<StackState<number>>[]>(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 500,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const currentState = activeStep?.state ?? stackState;

  const parsedVal = parseInt(inputValue, 10);
  const isValidVal = !isNaN(parsedVal);

  const handlePush = () => {
    if (!isValidVal) return;
    const generated = generatePushSteps(stackState, parsedVal);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setStackState(finalState);
  };

  const handlePop = () => {
    const generated = generatePopSteps(stackState);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setStackState(finalState);
  };

  const handlePeek = () => {
    const generated = generatePeekSteps(stackState);
    setSteps(generated);
  };

  const handleReset = () => {
    playback.reset();
    const resetState = createStackFromValues(initialValues, capacity);
    setStackState(resetState);
    setSteps([]);
  };

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Stack (LIFO)</h2>
            <p className="text-xs text-text-secondary">
              Last-In, First-Out abstract data structure with pointer bounds tracking
            </p>
          </div>
        </div>

        {/* Capacity Counter */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-medium">
          <span className="text-text-secondary">Capacity:</span>
          <span className="font-bold text-primary">
            {currentState.items.length} / {currentState.capacity}
          </span>
        </div>
      </div>

      {/* Overflow & Underflow Warnings */}
      {currentState.isOverflow && (
        <div className="flex items-center gap-2 p-3 my-2 rounded-lg bg-accent-swap/15 border border-accent-swap text-accent-swap text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>STACK OVERFLOW: Maximum capacity reached. Cannot push new element.</span>
        </div>
      )}
      {currentState.isUnderflow && (
        <div className="flex items-center gap-2 p-3 my-2 rounded-lg bg-accent-compare/15 border border-accent-compare text-accent-compare text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>STACK UNDERFLOW: Stack is empty. Cannot pop element.</span>
        </div>
      )}

      {/* Control Actions Form */}
      <div className="flex flex-wrap items-center gap-3 my-4 p-3 bg-surface rounded-lg border border-border text-xs">
        <div className="flex items-center gap-2">
          <label className="text-text-secondary font-medium">Value:</label>
          <input
            type="number"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="w-24 px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. 50"
          />
        </div>

        <button
          type="button"
          onClick={handlePush}
          disabled={currentState.items.length >= currentState.capacity}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" />
          Push
        </button>

        <button
          type="button"
          onClick={handlePop}
          disabled={currentState.items.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-accent-swap text-white hover:opacity-90 font-medium transition disabled:opacity-40"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Pop
        </button>

        <button
          type="button"
          onClick={handlePeek}
          disabled={currentState.items.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition disabled:opacity-40"
        >
          <Eye className="w-3.5 h-3.5" />
          Peek
        </button>
      </div>

      {/* Vertical Stack Canvas */}
      <div className="flex-1 min-h-[300px] flex items-center justify-center p-6 bg-surface/40 rounded-lg border border-border/70 my-2">
        <div className="flex flex-col items-center w-full max-w-sm">
          {/* Stack Container Frame */}
          <div className="relative flex flex-col-reverse items-center w-48 sm:w-56 min-h-[240px] p-2 bg-surface/80 border-x-4 border-b-4 border-primary/50 rounded-b-2xl shadow-inner gap-1.5">
            {currentState.items.length === 0 ? (
              <div className="flex items-center justify-center w-full h-36 text-center text-xs text-text-secondary">
                Stack is Empty
              </div>
            ) : (
              currentState.items.map((item, idx) => {
                const isTop = idx === currentState.topIndex;
                const isActive = currentState.activeId === item.id;

                let itemStyle = 'bg-surface border-border text-text-primary';
                if (isActive) {
                  itemStyle = 'bg-accent-compare/20 border-accent-compare text-accent-compare ring-2 ring-accent-compare/40';
                } else if (isTop) {
                  itemStyle = 'bg-primary/20 border-primary text-primary font-bold shadow-md';
                }

                return (
                  <div
                    key={item.id}
                    className={`relative flex items-center justify-between w-full h-10 px-4 rounded-lg border-2 transition-all duration-300 ${itemStyle}`}
                  >
                    <span className="font-mono text-xs text-text-secondary">[{idx}]</span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base font-black tracking-tight">{item.value}</span>

                      {/* Top Pointer Indicator (inline so it never overflows the viewport) */}
                      {isTop && (
                        <span className="flex items-center gap-1 text-primary text-[10px] sm:text-xs font-bold whitespace-nowrap shrink-0 animate-pulse">
                          <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                          TOP
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className="mt-2 text-[11px] font-mono text-text-secondary tracking-widest uppercase">
            Stack Base ───
          </div>
        </div>
      </div>

      {/* Narrative Explanation Banner */}
      <div className="my-2 p-3 bg-surface rounded-lg border border-border">
        <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-1">
          <span>Step {playback.currentStepIndex + 1} of {playback.totalSteps || 1}</span>
          <span>Action: {activeStep?.type ?? 'idle'}</span>
        </div>
        <p className="text-xs sm:text-sm text-text-primary font-medium">
          {activeStep?.explanation ?? currentState.message ?? 'Ready.'}
        </p>
      </div>

      {/* Playback Controls Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playback.stepBackward}
            disabled={playback.currentStepIndex <= 0}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Previous Step"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {playback.isPlaying ? (
            <button
              type="button"
              onClick={playback.pause}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={playback.play}
              disabled={playback.totalSteps <= 1}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition disabled:opacity-40"
            >
              <Play className="w-4 h-4" />
              Play
            </button>
          )}

          <button
            type="button"
            onClick={playback.stepForward}
            disabled={playback.currentStepIndex >= playback.totalSteps - 1}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Next Step"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover transition"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-text-secondary font-medium">Speed: {playback.speed}x</span>
          <input
            type="range"
            min="0.25"
            max="3"
            step="0.25"
            value={playback.speed}
            onChange={e => playback.setSpeed(parseFloat(e.target.value))}
            className="w-24 sm:w-32 accent-primary cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

export default StackVisualizer;
