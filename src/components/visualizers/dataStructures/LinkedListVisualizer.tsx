"use client";

import React, { useState, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Search,
  ArrowRight,
  ArrowLeft,
  List,
} from 'lucide-react';
import {
  createLinkedListFromValues,
  generateInsertHeadSteps,
  generateInsertTailSteps,
  generateInsertAtIndexSteps,
  generateDeleteByValueSteps,
  generateSearchSteps,
  generateTraverseSteps,
  SinglyLinkedListState,
} from '@/engine/algorithms/dataStructures/linkedList';
import {
  createDoublyLinkedListFromValues,
  generateDLLInsertHeadSteps,
  generateDLLInsertTailSteps,
  generateDLLDeleteByValueSteps,
  generateDLLTraverseSteps,
  DoublyLinkedListState,
} from '@/engine/algorithms/dataStructures/doublyLinkedList';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export interface LinkedListVisualizerProps {
  initialValues?: number[];
  initialMode?: 'singly' | 'doubly';
}

export const LinkedListVisualizer: React.FC<LinkedListVisualizerProps> = ({
  initialValues = [12, 45, 8, 27],
  initialMode = 'singly',
}) => {
  const [mode, setMode] = useState<'singly' | 'doubly'>(initialMode);
  const [inputValue, setInputValue] = useState<string>('33');
  const [inputIndex, setInputIndex] = useState<string>('1');

  // Underlying data states
  const [singlyState, setSinglyState] = useState<SinglyLinkedListState<number>>(() =>
    createLinkedListFromValues(initialValues)
  );
  const [doublyState, setDoublyState] = useState<DoublyLinkedListState<number>>(() =>
    createDoublyLinkedListFromValues(initialValues)
  );

  // Active steps sequence
  const [steps, setSteps] = useState<Step<any>[]>(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 600,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const currentState: SinglyLinkedListState<number> | DoublyLinkedListState<number> =
    activeStep?.state ?? (mode === 'singly' ? singlyState : doublyState);

  const parsedValue = parseInt(inputValue, 10);
  const parsedIndex = parseInt(inputIndex, 10);
  const isValidValue = !isNaN(parsedValue);
  const isValidIndex = !isNaN(parsedIndex);

  // Handlers for Singly Linked List
  const handleInsertHead = () => {
    if (!isValidValue) return;
    if (mode === 'singly') {
      const generated = generateInsertHeadSteps(singlyState, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setSinglyState(finalState);
    } else {
      const generated = generateDLLInsertHeadSteps(doublyState, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setDoublyState(finalState);
    }
  };

  const handleInsertTail = () => {
    if (!isValidValue) return;
    if (mode === 'singly') {
      const generated = generateInsertTailSteps(singlyState, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setSinglyState(finalState);
    } else {
      const generated = generateDLLInsertTailSteps(doublyState, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setDoublyState(finalState);
    }
  };

  const handleInsertAtIndex = () => {
    if (!isValidValue || !isValidIndex) return;
    if (mode === 'singly') {
      const generated = generateInsertAtIndexSteps(singlyState, parsedIndex, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setSinglyState(finalState);
    }
  };

  const handleDeleteValue = () => {
    if (!isValidValue) return;
    if (mode === 'singly') {
      const generated = generateDeleteByValueSteps(singlyState, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setSinglyState(finalState);
    } else {
      const generated = generateDLLDeleteByValueSteps(doublyState, parsedValue);
      setSteps(generated);
      const finalState = generated[generated.length - 1].state;
      setDoublyState(finalState);
    }
  };

  const handleSearch = () => {
    if (!isValidValue) return;
    if (mode === 'singly') {
      const generated = generateSearchSteps(singlyState, parsedValue);
      setSteps(generated);
    }
  };

  const handleTraverse = (direction: 'forward' | 'backward' = 'forward') => {
    if (mode === 'singly') {
      const generated = generateTraverseSteps(singlyState);
      setSteps(generated);
    } else {
      const generated = generateDLLTraverseSteps(doublyState, direction);
      setSteps(generated);
    }
  };

  const handleReset = () => {
    playback.reset();
    const resetSingly = createLinkedListFromValues(initialValues);
    const resetDoubly = createDoublyLinkedListFromValues(initialValues);
    setSinglyState(resetSingly);
    setDoublyState(resetDoubly);
    setSteps(generateTraverseSteps(resetSingly));
  };

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Visualizer Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <List className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              {mode === 'singly' ? 'Singly Linked List' : 'Doubly Linked List'}
            </h2>
            <p className="text-xs text-text-secondary">
              Deterministic node pointer links and sequential address transitions
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center bg-surface border border-border rounded-lg p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('singly')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              mode === 'singly' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Singly Linked
          </button>
          <button
            type="button"
            onClick={() => setMode('doubly')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              mode === 'doubly' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Doubly Linked
          </button>
        </div>
      </div>

      {/* Control Action Form */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 my-4 p-3 bg-surface rounded-lg border border-border text-xs">
        <div className="flex flex-col gap-1">
          <label className="text-text-secondary font-medium">Value (Number)</label>
          <input
            type="number"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. 42"
          />
        </div>

        {mode === 'singly' && (
          <div className="flex flex-col gap-1">
            <label className="text-text-secondary font-medium">Index</label>
            <input
              type="number"
              value={inputIndex}
              onChange={e => setInputIndex(e.target.value)}
              className="px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
              placeholder="e.g. 0"
            />
          </div>
        )}

        <div className="sm:col-span-2 flex flex-wrap items-end gap-2">
          <button
            type="button"
            onClick={handleInsertHead}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Insert Head
          </button>
          <button
            type="button"
            onClick={handleInsertTail}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Insert Tail
          </button>
          {mode === 'singly' && (
            <button
              type="button"
              onClick={handleInsertAtIndex}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition"
            >
              Insert At Index
            </button>
          )}
          <button
            type="button"
            onClick={handleDeleteValue}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent-swap text-white hover:opacity-90 font-medium transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Value
          </button>
          <button
            type="button"
            onClick={handleSearch}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
          >
            <Search className="w-3.5 h-3.5" />
            Search
          </button>
          <button
            type="button"
            onClick={() => handleTraverse('forward')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
          >
            Traverse
          </button>
        </div>
      </div>

      {/* Main Canvas Visualization Area */}
      <div className="flex-1 min-h-[260px] flex items-center justify-start overflow-x-auto p-6 bg-surface/50 rounded-lg border border-border/70 my-2">
        {currentState.nodeOrder.length === 0 ? (
          <div className="flex flex-col items-center justify-center w-full py-12 text-center text-text-secondary">
            <span className="text-sm font-semibold">Linked List is Empty</span>
            <span className="text-xs mt-1">Use the controls above to insert head or tail nodes.</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-4 py-4 min-w-max">
            {currentState.nodeOrder.map((nodeId, idx) => {
              const node = currentState.nodes[nodeId];
              if (!node) return null;

              const isHead = currentState.headId === nodeId;
              const isTail = currentState.tailId === nodeId;
              const isActive = currentState.activeId === nodeId;
              const isCompared = 'comparingId' in currentState && currentState.comparingId === nodeId;

              let nodeBorder = 'border-border';
              let nodeBg = 'bg-surface';
              let nodeText = 'text-text-primary';

              if (isActive) {
                nodeBorder = 'border-primary ring-2 ring-primary/40';
                nodeBg = 'bg-primary/10';
                nodeText = 'text-primary';
              } else if (isCompared) {
                nodeBorder = 'border-accent-compare ring-2 ring-accent-compare/40';
                nodeBg = 'bg-accent-compare/10';
                nodeText = 'text-accent-compare';
              }

              return (
                <div key={node.id} className="flex items-center gap-2 sm:gap-4">
                  {/* Node Component Block */}
                  <div className="flex flex-col items-center gap-1.5">
                    {/* Head / Tail Indicator Badges */}
                    <div className="flex items-center gap-1 h-5 text-[10px] font-bold uppercase tracking-wider">
                      {isHead && (
                        <span className="px-1.5 py-0.5 rounded bg-primary text-primary-foreground shadow-xs">
                          HEAD
                        </span>
                      )}
                      {isTail && (
                        <span className="px-1.5 py-0.5 rounded bg-accent-sorted text-white shadow-xs">
                          TAIL
                        </span>
                      )}
                    </div>

                    {/* Node Data & Pointer Box */}
                    <div
                      className={`flex flex-col justify-center items-center w-20 sm:w-24 h-20 rounded-xl border-2 transition-all duration-300 shadow-md ${nodeBorder} ${nodeBg}`}
                    >
                      <span className={`text-base sm:text-lg font-black tracking-tight ${nodeText}`}>
                        {node.value}
                      </span>
                      <span className="text-[10px] text-text-secondary mt-0.5 font-mono">
                        idx: {idx}
                      </span>
                    </div>

                    <span className="text-[9px] text-text-secondary/80 font-mono truncate max-w-[80px]">
                      {node.id.split('-').slice(0, 2).join('-')}
                    </span>
                  </div>

                  {/* Pointer Arrow Connections */}
                  <div className="flex flex-col items-center justify-center px-1">
                    {mode === 'singly' ? (
                      <div className="flex items-center text-text-secondary">
                        <ArrowRight className="w-5 h-5 text-primary stroke-[2.5]" />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-text-secondary">
                        <div className="flex items-center text-primary text-[10px] font-mono">
                          <span className="mr-0.5 text-[8px]">next</span>
                          <ArrowRight className="w-4 h-4 stroke-[2]" />
                        </div>
                        <div className="flex items-center text-accent-swap text-[10px] font-mono">
                          <ArrowLeft className="w-4 h-4 stroke-[2]" />
                          <span className="ml-0.5 text-[8px]">prev</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Terminal Null Indicator */}
            <div className="flex flex-col items-center justify-center pl-1">
              <div className="h-5" />
              <div className="flex items-center justify-center w-12 h-20 rounded-lg border border-dashed border-border text-[11px] font-mono text-text-secondary bg-surface/30">
                NULL
              </div>
              <span className="text-[9px] text-transparent mt-1">null</span>
            </div>
          </div>
        )}
      </div>

      {/* Narrative Explanation Banner */}
      <div className="my-2 p-3 bg-surface rounded-lg border border-border flex items-start gap-3">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-1">
            <span>Step {playback.currentStepIndex + 1} of {playback.totalSteps || 1}</span>
            <span>Type: {activeStep?.type ?? 'idle'}</span>
          </div>
          <p className="text-xs sm:text-sm text-text-primary font-medium">
            {activeStep?.explanation ?? currentState.message ?? 'Ready.'}
          </p>
        </div>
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
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition"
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

        {/* Speed Slider */}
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

export default LinkedListVisualizer;
