"use client";

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/common/Footer';
import { SortingVisualizer } from '@/components/visualizers/sorting';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { generateBubbleSortSteps } from '@/engine/algorithms/sorting/bubbleSort';
import { generateQuickSortSteps } from '@/engine/algorithms/sorting/quickSort';
import {
  ArrowRight,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Dices,
  BarChart3,
  Search,
  Layers,
  Network,
  GitBranch,
  Code2,
  Cpu,
  History,
  TrendingUp,
} from 'lucide-react';

const INITIAL_PREVIEW_ARRAY = [48, 15, 82, 33, 91, 24, 67, 56, 12, 74];

export default function HomePage() {
  // Interactive Preview State
  const [previewAlgo, setPreviewAlgo] = useState('bubble');
  const [previewArray, setPreviewArray] = useState(INITIAL_PREVIEW_ARRAY);

  const steps = useMemo(() => {
    if (previewAlgo === 'quick') {
      return generateQuickSortSteps(previewArray);
    }
    return generateBubbleSortSteps(previewArray);
  }, [previewAlgo, previewArray]);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 550,
  });

  const handleRandomizePreview = useCallback(() => {
    const nextArr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 88) + 12);
    setPreviewArray(nextArr);
  }, []);

  const activeStep = playback.currentStep || steps[0];
  const stepIndex = playback.currentStepIndex;
  const totalSteps = playback.totalSteps;

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans selection:bg-primary/20">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 border-b border-border overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
            {/* Copy */}
            <div>
              <h1 className="text-4xl sm:text-5xl md:text-[3.4rem] font-extrabold tracking-tight text-text-primary leading-[1.08] mb-6">
                Watch an algorithm think, one step at a time.
              </h1>
              <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-8 max-w-xl">
                AlgoViz runs each algorithm as a deterministic sequence of steps rather than a timed animation. Scrub forward, rewind, and read the exact line of pseudocode a step executes — nothing is re-simulated, so replaying is instant.
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
                <Link
                  href="/sorting"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm transition-colors shadow-sm"
                >
                  <span>Start with sorting</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/basic_dsa/graph_list_matrix"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-surface hover:bg-surface-hover border border-border text-text-primary font-semibold text-sm transition-colors"
                >
                  <Network className="w-4 h-4 text-primary" />
                  <span>Build a graph</span>
                </Link>
              </div>
            </div>

            {/* A real trace, not a decorative graphic */}
            <div className="bg-surface rounded-xl border border-border shadow-xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-card">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                <span className="ml-2 font-mono text-xs text-text-muted">trace · bubble_sort.step</span>
              </div>
              <div className="p-5 font-mono text-[13px] leading-[1.9]">
                <p className="text-text-muted">&gt; bubbleSort([48, 15, 82, 33, 91, 24])</p>
                <p className="text-text-secondary">
                  <span className="text-text-muted">step 1</span> compare 48, 15{' '}
                  <span className="text-accent-swap font-semibold">swap</span>
                </p>
                <p className="text-text-secondary">
                  <span className="text-text-muted">step 2</span> compare 48, 82 hold
                </p>
                <p className="text-text-secondary">
                  <span className="text-text-muted">step 3</span> compare 82, 33{' '}
                  <span className="text-accent-swap font-semibold">swap</span>
                </p>
                <p className="text-text-secondary">
                  <span className="text-text-muted">step 4</span> compare 82, 91 hold
                </p>
                <p className="text-text-muted">...</p>
                <p className="text-accent-sorted font-semibold pt-1">sorted — 14 comparisons, 6 swaps</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Playable Preview Section */}
      <section className="py-16 md:py-24 bg-card/40 border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary mb-2">
              Try It Live Right Here
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Every step is deterministic. Scrub forward, rewind backward, or change speed on the fly.
            </p>
          </div>

          {/* Interactive Visualizer Card */}
          <div className="bg-surface rounded-xl border border-border shadow-xl overflow-hidden">
            {/* Top Preview Chrome Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-card border-b border-border text-xs">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 mr-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <span className="font-mono text-text-muted hidden sm:inline">algo_preview.ts</span>
              </div>

              {/* Algorithm Switcher */}
              <div className="flex items-center bg-background border border-border rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewAlgo('bubble')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    previewAlgo === 'bubble'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  Bubble Sort
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewAlgo('quick')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    previewAlgo === 'quick'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  Quick Sort
                </button>
              </div>

              {/* Metrics counter */}
              <div className="flex items-center gap-3 text-text-muted font-mono">
                <span>Comparisons: <strong className="text-text-primary">{activeStep?.metrics?.comparisons ?? 0}</strong></span>
                <span>Swaps: <strong className="text-text-primary">{activeStep?.metrics?.swaps ?? 0}</strong></span>
              </div>
            </div>

            {/* Canvas Area */}
            <div className="p-4 sm:p-6 min-h-[320px] flex items-center justify-center bg-background/50">
              <SortingVisualizer
                currentStep={activeStep}
                initialArray={previewArray}
                showMetrics={false}
                showExplanation={false}
                variant="embedded"
                className="w-full max-w-3xl"
              />
            </div>

            {/* Live Explanation Banner */}
            <div
              className="px-4 py-2.5 bg-surface-hover/50 border-t border-border flex items-center justify-between text-xs"
              data-testid="step-explanation"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-primary shrink-0">Step {stepIndex + 1}/{totalSteps || 1}:</span>
                <span className="text-text-secondary truncate">{activeStep?.explanation || 'Ready.'}</span>
              </div>
              <span className="text-text-muted font-mono uppercase text-[11px] shrink-0 ml-2">
                Action: {activeStep?.type || 'idle'}
              </span>
            </div>

            {/* Interactive Playback Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 bg-card border-t border-border">
              {/* Playback Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={playback.stepBackward}
                  disabled={stepIndex <= 0}
                  className="p-2 rounded-lg bg-surface border border-border text-text-primary hover:bg-surface-hover disabled:opacity-30 transition"
                  title="Step Backward"
                  aria-label="Previous step"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {playback.isPlaying ? (
                  <button
                    type="button"
                    onClick={playback.pause}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={playback.play}
                    disabled={totalSteps <= 1}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-semibold text-xs shadow-sm hover:bg-primary/90 transition disabled:opacity-40"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Play</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={playback.stepForward}
                  disabled={stepIndex >= totalSteps - 1}
                  className="p-2 rounded-lg bg-surface border border-border text-text-primary hover:bg-surface-hover disabled:opacity-30 transition"
                  title="Step Forward"
                  aria-label="Next step"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={playback.restart}
                  className="p-2 rounded-lg bg-surface border border-border text-text-primary hover:bg-surface-hover transition"
                  title="Restart"
                  aria-label="Restart execution"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleRandomizePreview}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-text-primary hover:bg-surface-hover text-xs transition"
                  title="Randomize dataset"
                >
                  <Dices className="w-3.5 h-3.5 text-primary" />
                  <span className="hidden sm:inline">Randomize</span>
                </button>
              </div>

              {/* Speed Controller */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-text-muted">Speed: {playback.speed}x</span>
                <input
                  type="range"
                  min="0.25"
                  max="3"
                  step="0.25"
                  value={playback.speed}
                  onChange={(e) => playback.setSpeed(parseFloat(e.target.value))}
                  className="w-20 sm:w-28 accent-primary cursor-pointer"
                  aria-label="Playback speed"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Distinctive Algorithm Categories Section */}
      <section id="categories" className="py-20 md:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary mb-4">
            Five domains, fifty-plus algorithms
          </h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            Every one of them runs through the same step engine, so moving from a sort to a graph search never means learning a new interface.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 border-t border-l border-border">
          {/* 1. Sorting */}
          <Link href="/sorting" className="group border-b border-r border-border p-7 flex flex-col justify-between hover:bg-surface-hover/60 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <BarChart3 className="w-4 h-4 text-primary" />
                <h3 className="text-lg font-bold text-text-primary">Sorting</h3>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed mb-5">
                Comparison and non-comparison sorts, in real time. Inspect comparisons, swaps, pivots, and auxiliary memory as they happen.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
              <p className="font-mono text-[11px] text-text-muted truncate">bubble, quick, merge, heap, radix +4</p>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </Link>

          {/* 2. Searching */}
          <Link href="/searching" className="group border-b border-r border-border p-7 flex flex-col justify-between hover:bg-surface-hover/60 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <Search className="w-4 h-4 text-accent-compare" />
                <h3 className="text-lg font-bold text-text-primary">Searching</h3>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed mb-5">
                Sequential and interval-halving lookups. Watch pointer shifts, region eliminations, and golden-ratio bounds narrow in on a target.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
              <p className="font-mono text-[11px] text-text-muted truncate">binary, linear, jump, interpolation +4</p>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </Link>

          {/* 3. Data Structures */}
          <Link href="/basic_dsa" className="group border-b border-r border-border p-7 flex flex-col justify-between hover:bg-surface-hover/60 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <Layers className="w-4 h-4 text-accent-sorted" />
                <h3 className="text-lg font-bold text-text-primary">Data structures</h3>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed mb-5">
                Contiguous arrays, node-pointer chains, and hash buckets. Observe push, pop, enqueue, dequeue, and collision resolution directly.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
              <p className="font-mono text-[11px] text-text-muted truncate">linked list, stack, queue, hash table</p>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </Link>

          {/* 4. Graph Algorithms */}
          <Link href="/basic_dsa/graph_list_matrix" className="group border-b border-r border-border p-7 flex flex-col justify-between hover:bg-surface-hover/60 transition-colors">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <Network className="w-4 h-4 text-accent-pivot" />
                <h3 className="text-lg font-bold text-text-primary">Graphs</h3>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed mb-5">
                Drag nodes, draw weighted edges, and run BFS, DFS, Dijkstra, Bellman-Ford, Prim and Kruskal with live relaxation tables.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
              <p className="font-mono text-[11px] text-text-muted truncate">bfs, dfs, dijkstra, bellman-ford +3</p>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </Link>

          {/* 5. Tree Structures */}
          <Link href="/basic_dsa/binary_tree" className="group border-b border-r border-border p-7 flex flex-col justify-between hover:bg-surface-hover/60 transition-colors lg:col-span-2">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <GitBranch className="w-4 h-4 text-accent-swap" />
                <h3 className="text-lg font-bold text-text-primary">Trees</h3>
              </div>
              <p className="text-sm text-text-secondary leading-relaxed mb-5">
                A coordinate layout that guarantees zero subtree overlap. Insert, delete with in-order successors, and balance multi-way B-Trees.
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
              <p className="font-mono text-[11px] text-text-muted truncate">bst, avl, red-black, b-tree, in/pre/post-order</p>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </div>
          </Link>
        </div>
      </section>

      {/* Educational Learning Features Highlight */}
      <section className="py-20 bg-surface/50 border-t border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary mb-4">
              Built to be inspected, not just watched
            </h2>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
              AlgoViz treats each visualization as a runtime, not an animation — every frame on screen is a real, replayable program state.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
            <div className="flex items-start gap-4 p-7 border-b border-r border-border">
              <History className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1.5">Deterministic step scrubbing</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Step backward and forward freely. A pure step-snapshot architecture rules out state races or timer drift.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-7 border-b border-r border-border">
              <Code2 className="w-5 h-5 text-accent-compare shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1.5">Synchronized pseudocode</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Every step lights up the exact line of pseudocode driving it, with the variables and branches it touches.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-7 border-b border-r border-border">
              <Cpu className="w-5 h-5 text-accent-sorted shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1.5">Multi-language code</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Compare verified implementations side by side in JavaScript, Python, C++, and Java, with real syntax highlighting.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-7 border-b border-r border-border">
              <TrendingUp className="w-5 h-5 text-accent-pivot shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1.5">Big-O and use cases</h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Best, average, and worst-case time and space bounds, next to the real-world problems each algorithm solves.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}