"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/common/Footer';
import {
  Search,
  Binary,
  Compass,
  TrendingDown,
  Layers,
  Network,
  GitBranch,
  ArrowRight,
  Eye,
  Clock,
  Sparkles,
  CheckCircle2,
  BookmarkCheck,
  Target,
  Cpu,
  Zap,
  Activity,
} from 'lucide-react';

export default function SearchingAlgorithmsPage() {
  const [activeTab, setActiveTab] = useState('algorithms');
  const [activeFilter, setActiveFilter] = useState('all');

  const algorithms = [
    {
      name: 'Linear Search',
      path: '/searching/linear_search',
      category: 'Sequential',
      tag: 'Sequential',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Search className="w-5 h-5 text-primary" />,
      description: 'Sequentially checks each element from start to finish until the target is found or the collection is exhausted.',
      useCase: 'Unsorted arrays, linked lists, and small collections (n < 16) where sorting overhead is unjustified.',
      complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
      precondition: 'None (works on unsorted or sorted data)',
      filters: ['all', 'sequential'],
    },
    {
      name: 'Binary Search',
      path: '/searching/binary_search',
      category: 'Interval',
      tag: 'Divide & Conquer',
      tagColor: 'text-accent-sorted bg-accent-sorted/10 border-accent-sorted/20',
      icon: <Binary className="w-5 h-5 text-accent-sorted" />,
      description: 'Repeatedly divides a sorted search interval in half by comparing the median element to the target key.',
      useCase: 'Sorted arrays, relational database index lookups, and root-finding in monotonic math functions.',
      complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
      precondition: 'Sorted array with O(1) random index access',
      filters: ['all', 'interval', 'logarithmic'],
    },
    {
      name: 'Jump Search',
      path: '/searching/jump_search',
      category: 'Interval',
      tag: 'Block-Stepping',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <TrendingDown className="w-5 h-5 text-accent-compare" />,
      description: 'Steps forward by fixed blocks of size √n to locate the enclosing interval, then executes a backward linear search.',
      useCase: 'Systems where backward jumping is significantly cheaper than repeated random binary jumps.',
      complexity: { best: 'O(1)', average: 'O(√n)', worst: 'O(√n)', space: 'O(1)' },
      precondition: 'Sorted array',
      filters: ['all', 'interval'],
    },
    {
      name: 'Interpolation Search',
      path: '/searching/interpolation_search',
      category: 'Interval',
      tag: 'Heuristic',
      tagColor: 'text-accent-pivot bg-accent-pivot/10 border-accent-pivot/20',
      icon: <Compass className="w-5 h-5 text-accent-pivot" />,
      description: 'Estimates probable item position using linear interpolation based on numerical value distribution in sorted data.',
      useCase: 'Large datasets with uniformly distributed numerical values (e.g. phonebooks, timestamps).',
      complexity: { best: 'O(1)', average: 'O(log log n)', worst: 'O(n)', space: 'O(1)' },
      precondition: 'Sorted array with uniform value distribution',
      filters: ['all', 'interval'],
    },
    {
      name: 'Exponential Search',
      path: '/searching/exponential_search',
      category: 'Interval',
      tag: 'Unbounded',
      tagColor: 'text-accent-active bg-accent-active/10 border-accent-active/20',
      icon: <Zap className="w-5 h-5 text-accent-active" />,
      description: 'Finds range containing key by exponentially increasing index bounds (1, 2, 4, 8...), then applies binary search.',
      useCase: 'Unbounded or infinite sorted streams where the total array size is unknown in advance.',
      complexity: { best: 'O(1)', average: 'O(log i)', worst: 'O(log n)', space: 'O(1)' },
      precondition: 'Sorted array',
      filters: ['all', 'interval', 'logarithmic'],
    },
    {
      name: 'Ternary Search',
      path: '/searching/ternary_search',
      category: 'Interval',
      tag: 'Tri-Section',
      tagColor: 'text-accent-swap bg-accent-swap/10 border-accent-swap/20',
      icon: <Target className="w-5 h-5 text-accent-swap" />,
      description: 'Divides the search interval into three equal parts using two midpoints to eliminate two-thirds of candidates.',
      useCase: 'Finding unimodal function extrema (local peaks or valleys) in computational geometry and optimization.',
      complexity: { best: 'O(1)', average: 'O(log₃ n)', worst: 'O(log₃ n)', space: 'O(1)' },
      precondition: 'Sorted array or unimodal mathematical function',
      filters: ['all', 'interval', 'logarithmic'],
    },
    {
      name: 'Fibonacci Search',
      path: '/searching/fibonacci_search',
      category: 'Interval',
      tag: 'Addition-Based',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Activity className="w-5 h-5 text-primary" />,
      description: 'Uses Fibonacci numbers to partition search spaces without requiring hardware division or multiplication.',
      useCase: 'Low-power embedded CPU architectures where division instructions consume excessive cycles.',
      complexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)' },
      precondition: 'Sorted array with random index access',
      filters: ['all', 'interval', 'logarithmic'],
    },
    {
      name: 'Depth-First Search (DFS)',
      path: '/searching/dfs',
      category: 'Graph & Tree',
      tag: 'Graph Traversal',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <GitBranch className="w-5 h-5 text-accent-compare" />,
      description: 'Explores deeply along each branch before backtracking using a LIFO stack or recursive execution frames.',
      useCase: 'Cycle detection, maze solving, topological sorting of build dependencies, and connected components.',
      complexity: { best: 'O(1)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
      precondition: 'Graph or tree topology (adjacency list/matrix)',
      filters: ['all', 'graph_tree'],
    },
    {
      name: 'Breadth-First Search (BFS)',
      path: '/searching/bfs',
      category: 'Graph & Tree',
      tag: 'Graph Traversal',
      tagColor: 'text-accent-sorted bg-accent-sorted/10 border-accent-sorted/20',
      icon: <Network className="w-5 h-5 text-accent-sorted" />,
      description: 'Explores all neighboring vertices at present depth before proceeding to nodes at next depth level using a FIFO queue.',
      useCase: 'Shortest path on unweighted graphs, peer-to-peer network discovery, and web crawler level traversals.',
      complexity: { best: 'O(1)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)' },
      precondition: 'Graph or tree topology (adjacency list/matrix)',
      filters: ['all', 'graph_tree'],
    },
    {
      name: 'Sublist Search',
      path: '/searching/sublist_search',
      category: 'Sequential',
      tag: 'Pattern Matching',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Layers className="w-5 h-5 text-primary" />,
      description: 'Searches for a contiguous pattern sublist or subarray within a main list with dual arrays and mismatch backtracking.',
      useCase: 'Substring lookups, network packet payload signatures, and genomic promoter sequence identification.',
      complexity: { best: 'O(m)', average: 'O(n · m)', worst: 'O(n · m)', space: 'O(1)' },
      precondition: 'None (works on generic lists and arrays)',
      filters: ['all', 'sequential'],
    },
    {
      name: 'Binary Search on Answer',
      path: '/searching/binary_search_on_answer',
      category: 'Interval',
      tag: 'Monotonic Optimization',
      tagColor: 'text-accent-sorted bg-accent-sorted/10 border-accent-sorted/20',
      icon: <Binary className="w-5 h-5 text-accent-sorted" />,
      description: 'Applies binary search over a continuous or discrete answer domain to identify the optimal threshold satisfying a monotonic predicate.',
      useCase: 'Workload partitioning, painter partition, package shipping capacity, and mathematical minimax thresholds.',
      complexity: { best: 'O(n)', average: 'O(n · log range)', worst: 'O(n · log range)', space: 'O(1)' },
      precondition: 'Monotonic feasibility predicate over bounded answer space',
      filters: ['all', 'interval', 'logarithmic'],
    },
    {
      name: 'Two Pointers Search',
      path: '/searching/two_pointers',
      category: 'Sequential',
      tag: 'Two Pointers',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <Compass className="w-5 h-5 text-accent-compare" />,
      description: 'Finds a pair of elements that sum to a target value using converging left and right pointers in linear time.',
      useCase: 'Sorted Two-Sum, Container with Most Water, and memory-constrained pair searches.',
      complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
      precondition: 'Sorted array with random index access',
      filters: ['all', 'sequential'],
    },
    {
      name: 'Sliding Window Search',
      path: '/searching/sliding_window',
      category: 'Sequential',
      tag: 'Sliding Window',
      tagColor: 'text-accent-active bg-accent-active/10 border-accent-active/20',
      icon: <Target className="w-5 h-5 text-accent-active" />,
      description: 'Locates a contiguous subarray matching a target sum or constraint with dynamic expanding and contracting window boundaries.',
      useCase: 'Subarray target sums, maximum rolling subsegment metrics, and network packet throughput rate limiting.',
      complexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)' },
      precondition: 'Array with non-negative values for monotonic window expansion',
      filters: ['all', 'sequential'],
    },
    {
      name: 'Hash-Based Search',
      path: '/searching/hash_search',
      category: 'Direct Access',
      tag: 'Direct Hashing',
      tagColor: 'text-accent-pivot bg-accent-pivot/10 border-accent-pivot/20',
      icon: <Zap className="w-5 h-5 text-accent-pivot" />,
      description: 'Directly computes bucket slot indices using modulo hash arithmetic to achieve average constant-time O(1) detection.',
      useCase: 'Compiler symbol tables, database indexing, and constant-time set membership verification.',
      complexity: { best: 'O(1)', average: 'O(1)', worst: 'O(n)', space: 'O(n)' },
      precondition: 'Hash table with bucket storage and collision resolution',
      filters: ['all', 'sequential'],
    },
  ];

  const filterOptions = [
    { id: 'all', label: 'All Algorithms', count: algorithms.length },
    { id: 'sequential', label: 'Linear & Sequential', count: algorithms.filter(a => a.filters.includes('sequential')).length },
    { id: 'interval', label: 'Interval & Halving', count: algorithms.filter(a => a.filters.includes('interval')).length },
    { id: 'logarithmic', label: 'Logarithmic O(log n)', count: algorithms.filter(a => a.filters.includes('logarithmic')).length },
    { id: 'graph_tree', label: 'Graph & Tree', count: algorithms.filter(a => a.filters.includes('graph_tree')).length },
  ];

  const filteredAlgorithms = algorithms.filter((algo) =>
    activeFilter === 'all' ? true : algo.filters.includes(activeFilter)
  );

  const complexityData = [
    { name: 'Linear Search', best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)', dataStructure: 'Any Array or List', sortedRequired: 'No' },
    { name: 'Binary Search', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)', dataStructure: 'Sorted Array', sortedRequired: 'Yes' },
    { name: 'Jump Search', best: 'O(1)', average: 'O(√n)', worst: 'O(√n)', space: 'O(1)', dataStructure: 'Sorted Array', sortedRequired: 'Yes' },
    { name: 'Interpolation Search', best: 'O(1)', average: 'O(log log n)', worst: 'O(n)', space: 'O(1)', dataStructure: 'Uniform Sorted Array', sortedRequired: 'Yes' },
    { name: 'Exponential Search', best: 'O(1)', average: 'O(log i)', worst: 'O(log n)', space: 'O(1)', dataStructure: 'Unbounded Sorted Array', sortedRequired: 'Yes' },
    { name: 'Ternary Search', best: 'O(1)', average: 'O(log₃ n)', worst: 'O(log₃ n)', space: 'O(1)', dataStructure: 'Sorted Array / Function', sortedRequired: 'Yes' },
    { name: 'Fibonacci Search', best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)', dataStructure: 'Sorted Array', sortedRequired: 'Yes' },
    { name: 'Depth-First Search (DFS)', best: 'O(1)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)', dataStructure: 'Graph or Tree', sortedRequired: 'No' },
    { name: 'Breadth-First Search (BFS)', best: 'O(1)', average: 'O(V + E)', worst: 'O(V + E)', space: 'O(V)', dataStructure: 'Graph or Tree', sortedRequired: 'No' },
    { name: 'Sublist Search', best: 'O(m)', average: 'O(n · m)', worst: 'O(n · m)', space: 'O(1)', dataStructure: 'Any Array or List', sortedRequired: 'No' },
    { name: 'Binary Search on Answer', best: 'O(n)', average: 'O(n · log range)', worst: 'O(n · log range)', space: 'O(1)', dataStructure: 'Monotonic Answer Domain', sortedRequired: 'No' },
    { name: 'Two Pointers Search', best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)', dataStructure: 'Sorted Array', sortedRequired: 'Yes' },
    { name: 'Sliding Window Search', best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)', dataStructure: 'Any Array or List', sortedRequired: 'No' },
    { name: 'Hash-Based Search', best: 'O(1)', average: 'O(1)', worst: 'O(n)', space: 'O(n)', dataStructure: 'Hash Table with Buckets', sortedRequired: 'No' },
  ];

  const strategyData = [
    {
      name: 'Linear Search',
      domain: 'Arbitrary Collections',
      access: 'Sequential Streaming',
      tradeoff: 'Zero setup cost; scans every element until match. Optimal for tiny arrays where sorting is wasteful.',
    },
    {
      name: 'Binary Search',
      domain: 'Strictly Sorted Arrays',
      access: 'Random Access (O(1))',
      tradeoff: 'Requires presorted contiguous storage. Discards 50% of the active search range on every comparison.',
    },
    {
      name: 'Jump Search',
      domain: 'Sorted Linear Arrays',
      access: 'Forward Block Jumps',
      tradeoff: 'Jumps √n blocks. Ideal when forward seeks are cheap but backward seeks are costly or constrained.',
    },
    {
      name: 'Interpolation Search',
      domain: 'Uniformly Distributed Values',
      access: 'Direct Arithmetic Estimation',
      tradeoff: 'Reaches O(log log n) speed on uniform keys, but degrades to O(n) on exponential or clustered data.',
    },
    {
      name: 'Exponential Search',
      domain: 'Unbounded & Streaming Arrays',
      access: 'Exponential Probing',
      tradeoff: 'Bound query is O(log i) where i is the actual index of the element, perfect when array size is unbounded.',
    },
    {
      name: 'Ternary Search',
      domain: 'Sorted & Unimodal Extrema',
      access: 'Tri-Section Evaluation',
      tradeoff: 'Performs 2 comparisons per step. Optimal for finding maximums or minimums of unimodal mathematical functions.',
    },
    {
      name: 'Fibonacci Search',
      domain: 'Hardware Without Division',
      access: 'Fibonacci Index Offsets',
      tradeoff: 'Uses purely addition and subtraction operations, avoiding slow CPU integer division units.',
    },
    {
      name: 'DFS vs BFS',
      domain: 'Non-Linear Graph Topologies',
      access: 'LIFO Stack vs FIFO Queue',
      tradeoff: 'DFS excels at deep branch path exploration and cycle discovery; BFS guarantees shortest path on unweighted graphs.',
    },
  ];

  const applications = [
    {
      name: 'Binary Search',
      title: 'Git Bisect & Version Regression',
      description: 'Locates the exact commit that introduced a bug across thousands of commit hashes in O(log n) build tests.',
      icon: <Binary className="w-5 h-5 text-accent-sorted" />,
      category: 'Developer Tooling',
    },
    {
      name: 'Database Engine B+ Trees',
      title: 'In-Page Binary & Interpolation',
      description: 'Production database engines (SQLite, PostgreSQL, MySQL) perform binary search on keys loaded into 4KB/16KB disk cache pages.',
      icon: <Compass className="w-5 h-5 text-accent-pivot" />,
      category: 'Database Engines',
    },
    {
      name: 'Linear Search',
      title: 'Micro-Cache & L1 Line Probing',
      description: 'CPUs scan tiny 4-8 element associative lookaside buffers linearly because hardware pipelining beats branch-prediction overhead.',
      icon: <Search className="w-5 h-5 text-primary" />,
      category: 'Hardware Architecture',
    },
    {
      name: 'Breadth-First Search',
      title: 'Shortest Route & Social Graph Distance',
      description: 'Calculates degrees of separation in LinkedIn/Facebook connection networks and unweighted hops in IP routers.',
      icon: <Network className="w-5 h-5 text-accent-sorted" />,
      category: 'Distributed Systems',
    },
    {
      name: 'Depth-First Search',
      title: 'Build Dependency DAG Resolution',
      description: 'Detects circular dependencies and produces topological compilation orders in npm, cargo, and bazel.',
      icon: <GitBranch className="w-5 h-5 text-accent-compare" />,
      category: 'Compilers & Build Systems',
    },
    {
      name: 'Ternary Search',
      title: 'Signal Peak & Audio Envelope Finding',
      description: 'Locates peak resonance frequencies and audio inflection points in discrete digital signal processing pipelines.',
      icon: <Target className="w-5 h-5 text-accent-swap" />,
      category: 'Digital Signal Processing',
    },
  ];

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans selection:bg-primary/20">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden border-b border-border">
        {/* Subtle radial background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[320px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border text-xs font-medium text-text-secondary mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Interactive Searching Workbench</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-sorted" />
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.15] mb-5">
            Understand Searching Algorithms.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-compare">
              Locate Data Instantly.
            </span>
          </h1>

          {/* Educational Description */}
          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
            Experience sequential traversal, interval halving, numerical interpolation, and graph traversals with real-time pointer inspection and animated search region elimination.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="#explore"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm transition-all shadow-sm"
            >
              <span>Explore Visualizers</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/sorting"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-surface hover:bg-surface-hover border border-border text-text-primary font-medium text-sm transition-all"
            >
              <span>Sorting Algorithms</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main id="explore" className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-7xl flex-1">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-center gap-2 mb-10 p-1 bg-surface border border-border rounded-xl max-w-lg mx-auto shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('algorithms')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'algorithms'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Algorithms</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('complexity')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'complexity'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Complexity</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('strategy')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'strategy'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Strategy</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'applications'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Applications</span>
          </button>
        </div>

        {/* 1. Algorithms Tab */}
        {activeTab === 'algorithms' && (
          <div className="space-y-8">
            <div className="text-center max-w-xl mx-auto mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Choose a Search Algorithm to Visualize
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Launch interactive workspace with instant target seeking, pointer indicators, and step explanation.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto mb-8">
              {filterOptions.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    activeFilter === f.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                      : 'bg-surface hover:bg-surface-hover border-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                      activeFilter === f.id
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-surface-hover text-text-muted'
                    }`}
                  >
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Algorithm Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAlgorithms.map((algo) => (
                <Link
                  key={algo.name}
                  href={algo.path}
                  className="group relative flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all duration-200"
                >
                  <div>
                    {/* Header: Icon, Name & Tag */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-surface border border-border group-hover:border-primary/30 group-hover:scale-105 transition-all">
                          {algo.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-base text-text-primary group-hover:text-primary transition-colors">
                            {algo.name}
                          </h3>
                          <span
                            className={`inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-md border mt-0.5 ${algo.tagColor}`}
                          >
                            {algo.tag}
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:text-primary group-hover:border-primary/30 transition-all shrink-0">
                        <Eye className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-text-secondary leading-relaxed mb-4 line-clamp-3">
                      {algo.description}
                    </p>
                  </div>

                  {/* Footer / Complexity Snapshot */}
                  <div className="pt-3 border-t border-border mt-auto">
                    <div className="flex items-center justify-between text-[11px] font-mono text-text-muted mb-2">
                      <span>Worst: <strong className="text-text-primary">{algo.complexity.worst}</strong></span>
                      <span>Avg: <strong className="text-text-secondary">{algo.complexity.average}</strong></span>
                      <span>Space: <strong className="text-primary">{algo.complexity.space}</strong></span>
                    </div>

                    <div className="text-[11px] text-text-secondary truncate">
                      <span className="font-semibold text-text-primary">Best for: </span>
                      {algo.useCase}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 2. Complexity Tab */}
        {activeTab === 'complexity' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Asymptotic Search Complexity Matrix
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Compare theoretical runtime performance and data structure preconditions.
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-surface border-b border-border text-text-secondary font-semibold">
                      <th className="p-3.5 sm:p-4">Algorithm</th>
                      <th className="p-3.5 sm:p-4">Best Case</th>
                      <th className="p-3.5 sm:p-4">Average Case</th>
                      <th className="p-3.5 sm:p-4">Worst Case</th>
                      <th className="p-3.5 sm:p-4">Auxiliary Space</th>
                      <th className="p-3.5 sm:p-4">Target Structure</th>
                      <th className="p-3.5 sm:p-4">Requires Sorted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {complexityData.map((item) => (
                      <tr
                        key={item.name}
                        className="hover:bg-surface-hover/50 transition-colors"
                      >
                        <td className="p-3.5 sm:p-4 font-semibold text-text-primary">
                          <Link href={`/searching/${item.name.toLowerCase().replace(/[\s()-]+/g, '_').replace(/_+$/, '')}`} className="hover:text-primary transition-colors">
                            {item.name}
                          </Link>
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono font-medium text-accent-sorted">
                          {item.best}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-text-secondary">
                          {item.average}
                        </td>
                        <td className={`p-3.5 sm:p-4 font-mono font-medium ${item.worst === 'O(n)' ? 'text-accent-swap' : 'text-accent-sorted'}`}>
                          {item.worst}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-primary font-semibold">
                          {item.space}
                        </td>
                        <td className="p-3.5 sm:p-4 text-text-secondary">
                          {item.dataStructure}
                        </td>
                        <td className="p-3.5 sm:p-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                              item.sortedRequired === 'Yes'
                                ? 'bg-primary/10 text-primary border-primary/20'
                                : 'bg-surface text-text-muted border-border'
                            }`}
                          >
                            {item.sortedRequired}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. Strategy Tab */}
        {activeTab === 'strategy' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Search Strategies & Mechanical Tradeoffs
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Evaluate which algorithm fits your memory access patterns and data distribution.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
              {strategyData.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:shadow-xs transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-base text-text-primary">
                        {item.name}
                      </h3>
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface border border-border text-primary font-semibold">
                        {item.access}
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-text-secondary mb-2">
                      Domain: <span className="text-text-primary font-normal">{item.domain}</span>
                    </div>

                    <p className="text-xs text-text-secondary leading-relaxed">
                      {item.tradeoff}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border mt-4">
                    <Link
                      href={`/searching/${item.name.toLowerCase().replace(/[\s()-]+/g, '_').replace(/_+$/, '')}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                    >
                      <span>Launch Visualizer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Applications Tab */}
        {activeTab === 'applications' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Production System Applications
              </h2>
              <p className="text-sm text-text-muted mt-2">
                How modern databases, version control engines, and networking stacks locate data.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {applications.map((app) => (
                <div
                  key={app.name}
                  className="flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:shadow-xs transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface border border-border text-text-muted">
                        {app.category}
                      </span>
                      <div className="p-2 rounded-lg bg-surface border border-border">
                        {app.icon}
                      </div>
                    </div>

                    <h3 className="font-bold text-sm text-text-primary mb-1">
                      {app.name}
                    </h3>
                    <h4 className="text-xs font-semibold text-primary mb-2">
                      {app.title}
                    </h4>

                    <p className="text-xs text-text-secondary leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}