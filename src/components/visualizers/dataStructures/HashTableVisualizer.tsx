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
  Search,
  Hash,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  createHashTable,
  generateHashTableInsertSteps,
  generateHashTableLookupSteps,
  generateHashTableDeleteSteps,
  HashTableState,
} from '@/engine/algorithms/dataStructures/hashTable';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export interface HashTableVisualizerProps {
  initialSize?: number;
  initialEntries?: Array<[string, number]>;
}

export const HashTableVisualizer: React.FC<HashTableVisualizerProps> = ({
  initialSize = 7,
  initialEntries = [
    ['apple', 10],
    ['banana', 25],
    ['orange', 30],
  ],
}) => {
  const [inputKey, setInputKey] = useState<string>('grape');
  const [inputValue, setInputValue] = useState<string>('45');

  const [tableState, setTableState] = useState<HashTableState<string, number>>(() =>
    createHashTable(initialSize, initialEntries)
  );
  const [steps, setSteps] = useState<Step<HashTableState<string, number>>[]>(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 600,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const currentState = activeStep?.state ?? tableState;

  const parsedVal = parseInt(inputValue, 10);
  const isValidVal = !isNaN(parsedVal);
  const hasKey = inputKey.trim().length > 0;

  const handleInsert = () => {
    if (!hasKey || !isValidVal) return;
    const generated = generateHashTableInsertSteps(tableState, inputKey.trim(), parsedVal);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setTableState(finalState);
  };

  const handleLookup = () => {
    if (!hasKey) return;
    const generated = generateHashTableLookupSteps(tableState, inputKey.trim());
    setSteps(generated);
  };

  const handleDelete = () => {
    if (!hasKey) return;
    const generated = generateHashTableDeleteSteps(tableState, inputKey.trim());
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setTableState(finalState);
  };

  const handleReset = () => {
    playback.reset();
    const resetState = createHashTable(initialSize, initialEntries);
    setTableState(resetState);
    setSteps([]);
  };

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Hash Table (Separate Chaining)</h2>
            <p className="text-xs text-text-secondary">
              Polynomial ASCII hash modulo table size with dynamic collision chaining
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-text-secondary">
            Size: <strong className="text-text-primary">{currentState.size} buckets</strong>
          </span>
          <span className="text-text-secondary">
            Entries: <strong className="text-primary">{currentState.totalEntries}</strong>
          </span>
          <span className="text-text-secondary">
            Load Factor: <strong className="text-accent-sorted">{(currentState.totalEntries / currentState.size).toFixed(2)}</strong>
          </span>
        </div>
      </div>

      {/* Collision Alert Banner */}
      {currentState.collisionDetected && (
        <div className="flex items-center gap-2 p-2.5 my-2 rounded-lg bg-accent-compare/15 border border-accent-compare text-accent-compare text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Hash Collision Detected: Multiple keys mapped to Bucket [{currentState.activeBucketIndex}]. Chained via linked list.</span>
        </div>
      )}

      {/* Control Actions Form */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 p-3 bg-surface rounded-lg border border-border text-xs">
        <div className="flex flex-col gap-1">
          <label className="text-text-secondary font-medium">Key (String)</label>
          <input
            type="text"
            value={inputKey}
            onChange={e => setInputKey(e.target.value)}
            className="px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. cherry"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-text-secondary font-medium">Value (Number)</label>
          <input
            type="number"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. 50"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={handleInsert}
            disabled={!hasKey || !isValidVal}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            Insert
          </button>
          <button
            type="button"
            onClick={handleLookup}
            disabled={!hasKey}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition disabled:opacity-40"
          >
            <Search className="w-3.5 h-3.5" />
            Lookup
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={!hasKey}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-accent-swap text-white hover:opacity-90 font-medium transition disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Buckets and Chains Canvas */}
      <div className="flex-1 min-h-[320px] overflow-x-auto p-4 bg-surface/40 rounded-lg border border-border/70 my-2">
        <div className="flex flex-col gap-2.5 min-w-[500px]">
          {currentState.buckets.map(bucket => {
            const isActiveBucket = currentState.activeBucketIndex === bucket.index;
            const hasCollision = bucket.entries.length > 1;

            return (
              <div
                key={bucket.index}
                className={`flex items-center gap-3 p-2 rounded-lg border transition-all duration-300 ${
                  isActiveBucket
                    ? 'bg-primary/10 border-primary ring-1 ring-primary/40'
                    : 'bg-surface/70 border-border/60 hover:border-border'
                }`}
              >
                {/* Bucket Index Indicator Box */}
                <div className="flex items-center justify-between w-28 px-3 py-2 rounded bg-background border border-border shrink-0">
                  <span className="font-mono text-xs font-bold text-primary">
                    [{bucket.index}]
                  </span>
                  {hasCollision && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-accent-compare/20 text-accent-compare font-semibold">
                      col: {bucket.entries.length}
                    </span>
                  )}
                </div>

                <ArrowRight className="w-4 h-4 text-text-secondary shrink-0" />

                {/* Chained Linked List of Entries */}
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {bucket.entries.length === 0 ? (
                    <span className="text-[11px] font-mono text-text-secondary italic">
                      empty
                    </span>
                  ) : (
                    bucket.entries.map((entry, entryIdx) => {
                      const isEntryActive =
                        currentState.activeKey === entry.key && isActiveBucket;

                      return (
                        <div key={entry.id} className="flex items-center gap-2">
                          <div
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all shadow-xs ${
                              isEntryActive
                                ? 'bg-primary text-primary-foreground border-primary font-bold shadow-sm'
                                : 'bg-background border-border text-text-primary'
                            }`}
                          >
                            <span className="font-mono text-primary font-bold">
                              &quot;{entry.key}&quot;:
                            </span>
                            <span>{entry.value}</span>
                          </div>

                          {entryIdx < bucket.entries.length - 1 && (
                            <ArrowRight className="w-3.5 h-3.5 text-text-secondary" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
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

export default HashTableVisualizer;
