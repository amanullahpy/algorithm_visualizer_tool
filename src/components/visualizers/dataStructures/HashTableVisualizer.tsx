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
import {
  createHashTableProbing,
  generateHashTableProbingInsertSteps,
  generateHashTableProbingLookupSteps,
  generateHashTableProbingDeleteSteps,
  HashTableProbingState,
  ProbingMode,
} from '@/engine/algorithms/dataStructures/hashTableProbing';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export interface HashTableVisualizerProps {
  initialSize?: number;
  initialEntries?: Array<[string, number]>;
}

export type CollisionMode = 'chaining' | 'linear_probing' | 'quadratic_probing';

export const HashTableVisualizer: React.FC<HashTableVisualizerProps> = ({
  initialSize = 7,
  initialEntries = [
    ['apple', 10],
    ['banana', 25],
    ['orange', 30],
  ],
}) => {
  const [collisionMode, setCollisionMode] = useState<CollisionMode>('chaining');
  const [inputKey, setInputKey] = useState<string>('grape');
  const [inputValue, setInputValue] = useState<string>('45');

  // Separate Chaining state
  const [tableState, setTableState] = useState<HashTableState<string, number>>(() =>
    createHashTable(initialSize, initialEntries)
  );
  // Probing state
  const [probingState, setProbingState] = useState<HashTableProbingState<string, number>>(() =>
    createHashTableProbing(initialSize, 'linear', initialEntries)
  );

  const [steps, setSteps] = useState<Step<any>[]>(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 600,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const isChaining = collisionMode === 'chaining';

  const currentChainState = (isChaining && activeStep?.state?.buckets ? activeStep.state : tableState) as HashTableState<string, number>;
  const currentProbingState = (!isChaining && activeStep?.state?.slots ? activeStep.state : probingState) as HashTableProbingState<string, number>;

  const parsedVal = parseInt(inputValue, 10);
  const isValidVal = !isNaN(parsedVal);
  const hasKey = inputKey.trim().length > 0;

  const handleModeChange = (newMode: CollisionMode) => {
    playback.reset();
    setCollisionMode(newMode);
    setSteps([]);
    if (newMode === 'chaining') {
      setTableState(createHashTable(initialSize, initialEntries));
    } else {
      const pMode: ProbingMode = newMode === 'quadratic_probing' ? 'quadratic' : 'linear';
      setProbingState(createHashTableProbing(initialSize, pMode, initialEntries));
    }
  };

  const handleInsert = () => {
    if (!hasKey || !isValidVal) return;
    const cleanKey = inputKey.trim();

    if (isChaining) {
      const generated = generateHashTableInsertSteps(tableState, cleanKey, parsedVal);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setTableState(finalState);
    } else {
      const generated = generateHashTableProbingInsertSteps(probingState, cleanKey, parsedVal);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setProbingState(finalState);
    }
  };

  const handleLookup = () => {
    if (!hasKey) return;
    const cleanKey = inputKey.trim();

    if (isChaining) {
      const generated = generateHashTableLookupSteps(tableState, cleanKey);
      setSteps(generated);
    } else {
      const generated = generateHashTableProbingLookupSteps(probingState, cleanKey);
      setSteps(generated);
    }
  };

  const handleDelete = () => {
    if (!hasKey) return;
    const cleanKey = inputKey.trim();

    if (isChaining) {
      const generated = generateHashTableDeleteSteps(tableState, cleanKey);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setTableState(finalState);
    } else {
      const generated = generateHashTableProbingDeleteSteps(probingState, cleanKey);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setProbingState(finalState);
    }
  };

  const handleReset = () => {
    playback.reset();
    if (isChaining) {
      setTableState(createHashTable(initialSize, initialEntries));
    } else {
      const pMode: ProbingMode = collisionMode === 'quadratic_probing' ? 'quadratic' : 'linear';
      setProbingState(createHashTableProbing(initialSize, pMode, initialEntries));
    }
    setSteps([]);
  };

  const totalEntries = isChaining ? currentChainState.totalEntries : currentProbingState.totalEntries;
  const loadFactor = (totalEntries / initialSize).toFixed(2);
  const collisionDetected = isChaining ? currentChainState.collisionDetected : currentProbingState.collisionDetected;

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              Hash Table ({isChaining ? 'Separate Chaining' : collisionMode === 'linear_probing' ? 'Linear Probing' : 'Quadratic Probing'})
            </h2>
            <p className="text-xs text-text-secondary">
              Polynomial ASCII hash modulo table size with selectable collision resolution
            </p>
          </div>
        </div>

        {/* Collision Strategy Switcher */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-surface border border-border text-xs">
          <button
            type="button"
            onClick={() => handleModeChange('chaining')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              collisionMode === 'chaining'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Chaining
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('linear_probing')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              collisionMode === 'linear_probing'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Linear Probing
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('quadratic_probing')}
            className={`px-2.5 py-1 rounded font-medium transition ${
              collisionMode === 'quadratic_probing'
                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Quadratic Probing
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-text-secondary">
            Size: <strong className="text-text-primary">{initialSize} slots</strong>
          </span>
          <span className="text-text-secondary">
            Entries: <strong className="text-primary">{totalEntries}</strong>
          </span>
          <span className="text-text-secondary">
            Load Factor: <strong className="text-accent-sorted">{loadFactor}</strong>
          </span>
        </div>
      </div>

      {/* Collision Alert Banner */}
      {collisionDetected && (
        <div className="flex items-center gap-2 p-2.5 my-2 rounded-lg bg-accent-compare/15 border border-accent-compare text-accent-compare text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {isChaining
              ? `Hash Collision Detected: Multiple keys mapped to Bucket [${currentChainState.activeBucketIndex}]. Chained via linked list.`
              : `Collision Resolved via ${collisionMode === 'linear_probing' ? 'Linear' : 'Quadratic'} Probing sequence.`}
          </span>
        </div>
      )}

      {/* Control Actions Form */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4 p-3 bg-surface rounded-lg border border-border text-xs">
        <div className="flex flex-col gap-1">
          <label className="text-text-secondary font-medium">Key (String)</label>
          <input
            type="text"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            className="px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. cherry"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-text-secondary font-medium">Value (Number)</label>
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. 50"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={handleInsert}
            disabled={!hasKey || !isValidVal}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary-hover disabled:opacity-50 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Insert
          </button>
          <button
            type="button"
            onClick={handleLookup}
            disabled={!hasKey}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface border border-border hover:bg-surface-hover text-text-primary font-semibold disabled:opacity-50 transition"
          >
            <Search className="w-3.5 h-3.5" />
            Find
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={!hasKey}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-600/90 text-white font-semibold hover:bg-red-600 disabled:opacity-50 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* VISUALIZER PRESENTATION */}
      {isChaining ? (
        /* SEPARATE CHAINING VIEW */
        <div className="flex-1 flex flex-col gap-2 my-2 overflow-y-auto max-h-[460px] p-2 bg-canvas rounded-lg border border-border">
          <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-1">
            Bucket Buckets &amp; Chained Linked Lists
          </span>
          <div className="flex flex-col gap-2">
            {currentChainState.buckets.map((bucket) => {
              const isActiveBucket = currentChainState.activeBucketIndex === bucket.index;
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

                  <div className="flex items-center gap-2 overflow-x-auto py-1">
                    {bucket.entries.length === 0 ? (
                      <span className="text-[11px] font-mono text-text-secondary italic">
                        empty
                      </span>
                    ) : (
                      bucket.entries.map((entry, entryIdx) => {
                        const isEntryActive =
                          currentChainState.activeKey === entry.key && isActiveBucket;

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
      ) : (
        /* OPEN ADDRESSING (LINEAR / QUADRATIC PROBING) VIEW */
        <div className="flex-1 flex flex-col gap-2 my-2 overflow-y-auto max-h-[460px] p-2 bg-canvas rounded-lg border border-border">
          <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-1">
            Open Addressing Slots ({collisionMode === 'linear_probing' ? 'Linear: (h + i) % M' : 'Quadratic: (h + i + i²) % M'})
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {currentProbingState.slots.map((slot) => {
              const isActive = currentProbingState.activeSlotIndex === slot.index;
              const isProbed = currentProbingState.probedIndices.includes(slot.index);
              const probeSeq = currentProbingState.probedIndices.indexOf(slot.index) + 1;

              return (
                <div
                  key={slot.index}
                  className={`flex flex-col p-3 rounded-lg border transition-all ${
                    isActive
                      ? 'bg-primary/15 border-primary ring-2 ring-primary ring-offset-1 shadow-md'
                      : isProbed
                      ? 'bg-accent-compare/15 border-accent-compare'
                      : 'bg-surface border-border'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-primary">
                      Slot [{slot.index}]
                    </span>
                    {isProbed && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-accent-compare text-white">
                        Probe #{probeSeq}
                      </span>
                    )}
                  </div>

                  {slot.isDeleted ? (
                    <div className="py-2 flex items-center justify-center rounded bg-red-950/20 border border-red-500/30 text-red-500 font-mono text-xs font-bold">
                      [DELETED]
                    </div>
                  ) : slot.isOccupied ? (
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary font-medium">Key:</span>
                        <span className="font-mono font-bold text-text-primary">
                          &quot;{slot.key}&quot;
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-text-secondary font-medium">Value:</span>
                        <span className="font-mono font-bold text-primary">
                          {slot.value}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-text-muted mt-1 pt-1 border-t border-border/50">
                        <span>Hash:</span>
                        <span className="font-mono">{slot.hash}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 text-center text-xs text-text-muted font-mono italic">
                      Empty Slot
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Narrative Explanation Banner */}
      <div className="my-2 p-3 bg-surface rounded-lg border border-border">
        <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-1">
          <span>Step {playback.currentStepIndex + 1} of {playback.totalSteps || 1}</span>
          <span>Action: {activeStep?.type ?? 'idle'}</span>
        </div>
        <p className="text-xs sm:text-sm text-text-primary font-medium">
          {activeStep?.explanation ??
            (isChaining ? currentChainState.message : currentProbingState.message) ??
            'Ready.'}
        </p>
      </div>

      {/* Playback Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playback.stepBackward}
            disabled={playback.currentStepIndex <= 0 || steps.length === 0}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Step Backward"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={playback.isPlaying ? playback.pause : playback.play}
            disabled={steps.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary-hover disabled:opacity-40 transition text-xs"
          >
            {playback.isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" /> Play
              </>
            )}
          </button>

          <button
            type="button"
            onClick={playback.stepForward}
            disabled={playback.currentStepIndex >= steps.length - 1 || steps.length === 0}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Step Forward"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover text-text-secondary transition ml-1"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Speed Slider */}
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <span>Speed:</span>
          <input
            type="range"
            min="0.25"
            max="3"
            step="0.25"
            value={playback.speed}
            onChange={(e) => playback.setSpeed(parseFloat(e.target.value))}
            className="w-24 accent-primary"
          />
          <span className="font-mono w-8">{playback.speed}x</span>
        </div>
      </div>
    </div>
  );
};

export default HashTableVisualizer;
