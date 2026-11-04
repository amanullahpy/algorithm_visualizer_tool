"use client";

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Logo } from '@/components/brand';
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
  Sparkles,
  Github,
  BookOpen,
  CheckCircle2,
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
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden border-b border-border">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border text-xs font-medium text-text-secondary mb-8 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Interactive Algorithmic Workbench</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-sorted" />
          </div>

          {/* Exact Required Headline */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.1] mb-6">
            Understand Algorithms. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-compare">
              See How They Work.
            </span>
          </h1>

          {/* Compelling Educational Description */}
          <p className="text-base sm:text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
            Step forward, backward, and inspect algorithms with deterministic state execution. Explore real-time synchronized pseudocode, Big-O complexity profiles, and interactive graph and tree manipulation.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
            <Link
              href="/sorting"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition-all shadow-sm hover:shadow"
            >
              <span>Explore Visualizers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/basic_dsa/graph_list_matrix"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-surface hover:bg-surface-hover border border-border text-text-primary font-semibold text-sm transition-all shadow-sm"
            >
              <Network className="w-4 h-4 text-primary" />
              <span>Interactive Workspace</span>
            </Link>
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
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary mb-4">
            Five Core Algorithmic Domains
          </h2>
          <p className="text-sm sm:text-base text-text-secondary">
            Explore 27+ fully interactive visualizations designed specifically for computer science education.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 1. Sorting */}
          <Link
            href="/sorting"
            className="group relative p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center justify-between">
                <span>Sorting Algorithms</span>
                <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
                Watch comparison and non-comparison sorting algorithms sort datasets in real time. Inspect comparisons, swaps, pivots, and auxiliary memory.
              </p>
            </div>
            <div className="pt-4 border-t border-border flex flex-wrap gap-1.5 text-[11px] text-text-muted font-medium">
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Bubble</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Quick</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Merge</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Heap</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Radix</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">+4 more</span>
            </div>
          </Link>

          {/* 2. Searching */}
          <Link
            href="/searching"
            className="group relative p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-accent-compare/10 text-accent-compare flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center justify-between">
                <span>Searching Algorithms</span>
                <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
                Trace sequential and interval halving lookups. Visualize pointer shifts, search region eliminations, and golden ratio bounds.
              </p>
            </div>
            <div className="pt-4 border-t border-border flex flex-wrap gap-1.5 text-[11px] text-text-muted font-medium">
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Binary</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Linear</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Jump</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Interpolation</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Exponential</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">+4 more</span>
            </div>
          </Link>

          {/* 3. Data Structures */}
          <Link
            href="/basic_dsa"
            className="group relative p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-accent-sorted/10 text-accent-sorted flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center justify-between">
                <span>Data Structures</span>
                <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
                Inspect contiguous arrays, node-pointer chains, and hash table buckets. Observe push, pop, enqueue, dequeue, and collision resolution.
              </p>
            </div>
            <div className="pt-4 border-t border-border flex flex-wrap gap-1.5 text-[11px] text-text-muted font-medium">
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Linked List</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Stack</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Queue</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Hash Table</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Doubly Linked</span>
            </div>
          </Link>

          {/* 4. Graph Algorithms */}
          <Link
            href="/basic_dsa/graph_list_matrix"
            className="group relative p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-accent-pivot/10 text-accent-pivot flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <Network className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center justify-between">
                <span>Graph Algorithms</span>
                <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
                Interactive node placement and dragging, weighted edges, BFS, DFS, and Dijkstra shortest path with real-time relaxation tables.
              </p>
            </div>
            <div className="pt-4 border-t border-border flex flex-wrap gap-1.5 text-[11px] text-text-muted font-medium">
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Dijkstra Shortest Path</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">BFS</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">DFS</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Interactive Drag</span>
            </div>
          </Link>

          {/* 5. Tree Structures */}
          <Link
            href="/basic_dsa/binary_tree"
            className="group relative p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between md:col-span-2 lg:col-span-2"
          >
            <div>
              <div className="w-12 h-12 rounded-lg bg-accent-swap/10 text-accent-swap flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                <GitBranch className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-text-primary mb-2 flex items-center justify-between">
                <span>Hierarchical Tree Structures</span>
                <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-4">
                Dynamic SVG coordinate layout mathematically guaranteeing zero subtree overlap. Experience interactive insertion, deletion with in-order successors, and multi-way balanced B-Trees.
              </p>
            </div>
            <div className="pt-4 border-t border-border flex flex-wrap gap-1.5 text-[11px] text-text-muted font-medium">
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Binary Search Tree (BST)</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">B-Tree (Multi-way Balanced)</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">In-Order</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Pre-Order</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Post-Order</span>
              <span className="px-2 py-0.5 rounded bg-surface border border-border">Level-Order</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Educational Learning Features Highlight */}
      <section className="py-20 bg-surface/50 border-t border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary mb-4">
              Engineered for Deep Conceptual Learning
            </h2>
            <p className="text-sm sm:text-base text-text-secondary">
              AlgoViz is not just an animation tool. It is an educational runtime that bridges visual intuition with code execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col p-6 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Deterministic Step Scrubbing</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Step backwards and forwards seamlessly. Pure step snapshot architecture ensures no state race conditions or timer desynchronization.
              </p>
            </div>

            <div className="flex flex-col p-6 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-lg bg-accent-compare/10 text-accent-compare flex items-center justify-center mb-4">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Synchronized Pseudocode</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Every visualization step illuminates the exact corresponding line in pseudocode, showing variables and branches in action.
              </p>
            </div>

            <div className="flex flex-col p-6 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-lg bg-accent-sorted/10 text-accent-sorted flex items-center justify-center mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Multi-Language Code</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Compare verified, production implementations side-by-side in JavaScript, Python, C++, and Java with syntax highlighting.
              </p>
            </div>

            <div className="flex flex-col p-6 rounded-xl bg-card border border-border">
              <div className="w-10 h-10 rounded-lg bg-accent-pivot/10 text-accent-pivot flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">Big-O & Use Cases</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Analyze best, average, and worst-case time complexities and space bounds alongside practical industry applications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Comprehensive Modern Footer */}
      <footer className="bg-card text-text-secondary border-t border-border mt-auto pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
            {/* Brand column */}
            <div className="col-span-2">
              <div className="mb-4">
                <Logo
                  variant="secondary"
                  size="md"
                  href="/"
                  withSubtitle={true}
                  subtitle="Algorithm Visualization Lab"
                />
              </div>
              <p className="text-xs text-text-muted leading-relaxed max-w-sm mb-4">
                An open-source interactive algorithm visualization platform built with Next.js, TypeScript, Tailwind CSS, and Vitest. Designed for engineers and students worldwide.
              </p>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sorted" />
                <span>Deterministic Step Engine 2.0</span>
              </div>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4">
                Categories
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/sorting" className="hover:text-primary transition-colors">
                    Sorting Algorithms
                  </Link>
                </li>
                <li>
                  <Link href="/searching" className="hover:text-primary transition-colors">
                    Searching Algorithms
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa" className="hover:text-primary transition-colors">
                    Data Structures
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa/graph_list_matrix" className="hover:text-primary transition-colors">
                    Graph Algorithms
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa/binary_tree" className="hover:text-primary transition-colors">
                    Tree Structures
                  </Link>
                </li>
              </ul>
            </div>

            {/* Popular Visualizers */}
            <div>
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4">
                Popular Visualizers
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/sorting/quicksort" className="hover:text-primary transition-colors">
                    Quicksort
                  </Link>
                </li>
                <li>
                  <Link href="/sorting/merge_sort" className="hover:text-primary transition-colors">
                    Merge Sort
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa/graph_list_matrix" className="hover:text-primary transition-colors">
                    Dijkstra Algorithm
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa/binary_tree" className="hover:text-primary transition-colors">
                    Binary Search Tree
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa/hash_table" className="hover:text-primary transition-colors">
                    Hash Table
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4">
                Resources
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary transition-colors inline-flex items-center gap-1.5"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>Source Code</span>
                  </a>
                </li>
                <li>
                  <Link href="/sorting" className="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Complexity Charts</span>
                  </Link>
                </li>
                <li>
                  <Link href="/basic_dsa/graph_list_matrix" className="hover:text-primary transition-colors">
                    Interactive Graphs
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright bar */}
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
            <p>&copy; {new Date().getFullYear()} AlgoViz Platform. Open source developer tool.</p>
            <p>Built with Next.js 14, TypeScript & Tailwind CSS.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}