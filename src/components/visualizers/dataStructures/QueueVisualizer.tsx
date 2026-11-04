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
  ArrowRight,
  ArrowDown,
  AlertTriangle,
} from 'lucide-react';
import {
  createQueueFromValues,
  generateEnqueueSteps,
  generateDequeueSteps,
  generateQueuePeekSteps,
  QueueState,
} from '@/engine/algorithms/dataStructures/queue';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export interface QueueVisualizerProps {
  initialValues?: number[];
  capacity?: number;
}

export const QueueVisualizer: React.FC<QueueVisualizerProps> = ({
  initialValues = [10, 20, 30, 40],
  capacity = 8,
}) => {
  const [inputValue, setInputValue] = useState<string>('50');
  const [queueState, setQueueState] = useState<QueueState<number>>(() =>
    createQueueFromValues(initialValues, capacity)
  );
  const [steps, setSteps] = useState<Step<QueueState<number>>[]>(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 500,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const currentState = activeStep?.state ?? queueState;

  const parsedVal = parseInt(inputValue, 10);
  const isValidVal = !isNaN(parsedVal);

  const handleEnqueue = () => {
    if (!isValidVal) return;
    const generated = generateEnqueueSteps(queueState, parsedVal);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setQueueState(finalState);
  };

  const handleDequeue = () => {
    const generated = generateDequeueSteps(queueState);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setQueueState(finalState);
  };

  const handlePeek = () => {
    const generated = generateQueuePeekSteps(queueState);
    setSteps(generated);
  };

  const handleReset = () => {
    playback.reset();
    const resetState = createQueueFromValues(initialValues, capacity);
    setQueueState(resetState);
    setSteps([]);
  };

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <ArrowRight className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Queue (FIFO)</h2>
            <p className="text-xs text-text-secondary">
              First-In, First-Out sequence with front & rear boundary indicators
            </p>
          </div>
        </div>

        {/* Capacity Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-medium">
          <span className="text-text-secondary">Capacity:</span>
          <span className="font-bold text-primary">
            {currentState.items.length} / {currentState.capacity}
          </span>
        </div>
      </div>

      {/* Overflow & Underflow Alerts */}
      {currentState.isOverflow && (
        <div className="flex items-center gap-2 p-3 my-2 rounded-lg bg-accent-swap/15 border border-accent-swap text-accent-swap text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>QUEUE OVERFLOW: Maximum capacity reached. Cannot enqueue element.</span>
        </div>
      )}
      {currentState.isUnderflow && (
        <div className="flex items-center gap-2 p-3 my-2 rounded-lg bg-accent-compare/15 border border-accent-compare text-accent-compare text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>QUEUE UNDERFLOW: Queue is empty. Front and Rear pointers reset to -1.</span>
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
          onClick={handleEnqueue}
          disabled={currentState.items.length >= currentState.capacity}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" />
          Enqueue (Rear)
        </button>

        <button
          type="button"
          onClick={handleDequeue}
          disabled={currentState.items.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-accent-swap text-white hover:opacity-90 font-medium transition disabled:opacity-40"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Dequeue (Front)
        </button>

        <button
          type="button"
          onClick={handlePeek}
          disabled={currentState.items.length === 0}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition disabled:opacity-40"
        >
          <Eye className="w-3.5 h-3.5" />
          Peek Front
        </button>
      </div>

      {/* Horizontal Queue Canvas */}
      <div className="flex-1 min-h-[260px] flex items-center justify-start sm:justify-center overflow-x-auto p-6 bg-surface/40 rounded-lg border border-border/70 my-2">
        {currentState.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center text-text-secondary">
            <span className="text-sm font-semibold">Queue is Empty</span>
            <span className="text-xs mt-1">front = -1, rear = -1. Use Enqueue to add elements.</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3 py-6 min-w-max">
            {currentState.items.map((item, idx) => {
              const isFront = idx === currentState.frontIndex;
              const isRear = idx === currentState.rearIndex;
              const isActive = currentState.activeId === item.id;

              let itemBorder = 'border-border';
              let itemBg = 'bg-surface';
              let itemText = 'text-text-primary';

              if (isActive) {
                itemBorder = 'border-accent-compare ring-2 ring-accent-compare/40';
                itemBg = 'bg-accent-compare/10';
                itemText = 'text-accent-compare';
              } else if (isFront) {
                itemBorder = 'border-primary ring-2 ring-primary/40';
                itemBg = 'bg-primary/10';
                itemText = 'text-primary';
              } else if (isRear) {
                itemBorder = 'border-accent-sorted ring-2 ring-accent-sorted/40';
                itemBg = 'bg-accent-sorted/10';
                itemText = 'text-accent-sorted';
              }

              return (
                <div key={item.id} className="flex flex-col items-center gap-2">
                  {/* Pointer Badges (Front / Rear) */}
                  <div className="flex items-center gap-1 h-6">
                    {isFront && (
                      <div className="flex flex-col items-center text-primary text-[10px] font-bold">
                        <span>FRONT ({idx})</span>
                        <ArrowDown className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {isRear && !isFront && (
                      <div className="flex flex-col items-center text-accent-sorted text-[10px] font-bold">
                        <span>REAR ({idx})</span>
                        <ArrowDown className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {isFront && isRear && (
                      <div className="flex flex-col items-center text-primary text-[10px] font-bold">
                        <span>FRONT & REAR</span>
                        <ArrowDown className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  {/* Queue Node Block */}
                  <div
                    className={`flex flex-col items-center justify-center w-16 sm:w-20 h-20 rounded-xl border-2 transition-all duration-300 shadow-sm ${itemBorder} ${itemBg}`}
                  >
                    <span className={`text-base sm:text-lg font-black tracking-tight ${itemText}`}>
                      {item.value}
                    </span>
                    <span className="text-[10px] font-mono text-text-secondary mt-0.5">
                      idx: {idx}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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

export default QueueVisualizer;
