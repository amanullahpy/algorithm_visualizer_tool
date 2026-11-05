"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/common/Footer';
import {
  Layers,
  Network,
  GitBranch,
  Binary,
  List,
  Hash,
  Database,
  Table,
  ArrowRight,
  Eye,
  Code2,
  Clock,
  Sparkles,
  ArrowUpDown,
  Cpu,
  BookmarkCheck,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function DSAContentPage() {
  const [activeTab, setActiveTab] = useState('data_structures');

  const dataStructures = [
    {
      name: 'Linked List',
      path: '/basic_dsa/linked_list',
      tag: 'Linear',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <List className="w-5 h-5 text-primary" />,
      description: 'Dynamic linear node chain linked via forward pointers. Enables O(1) insertions and deletions at known positions.',
      useCase: 'Dynamic memory allocation, stacks, queues, and undo buffers.',
      complexity: { access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)' },
    },
    {
      name: 'Doubly Linked List',
      path: '/basic_dsa/doubly_linked_list',
      tag: 'Bidirectional',
      tagColor: 'text-accent-compare text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
      icon: <ArrowUpDown className="w-5 h-5 text-violet-500" />,
      description: 'Bidirectional linear structure with next and previous pointers enabling efficient forward and backward traversal.',
      useCase: 'Browser history, audio playlist navigation, and LRU cache eviction.',
      complexity: { access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)' },
    },
    {
      name: 'Stack (LIFO)',
      path: '/basic_dsa/stack',
      tag: 'LIFO',
      tagColor: 'text-accent-swap text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20',
      icon: <Layers className="w-5 h-5 text-rose-500" />,
      description: 'Last-In, First-Out abstract structure. Push adds to top and pop removes from top with strict boundary validation.',
      useCase: 'Function call call-stacks, expression parsing, recursion, and undo/redo.',
      complexity: { access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)' },
    },
    {
      name: 'Queue (FIFO)',
      path: '/basic_dsa/queue',
      tag: 'FIFO',
      tagColor: 'text-accent-sorted text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      icon: <ArrowRight className="w-5 h-5 text-emerald-500" />,
      description: 'First-In, First-Out sequential structure. Enqueue appends at rear while dequeue extracts from front.',
      useCase: 'Task scheduling, event loops, print queues, and BFS graph traversal.',
      complexity: { access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)' },
    },
    {
      name: 'Circular Queue',
      path: '/basic_dsa/circular_queue',
      tag: 'Ring Buffer',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <RefreshCw className="w-5 h-5 text-primary" />,
      description: 'Fixed-capacity ring buffer where front and rear pointers wrap modulo capacity, eliminating memory gaps.',
      useCase: 'Audio and video streaming buffers, lock-free queues, and interrupt handlers.',
      complexity: { access: 'O(1)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)' },
    },
    {
      name: 'Priority Queue',
      path: '/basic_dsa/priority_queue',
      tag: 'Heap-Backed',
      tagColor: 'text-accent-pivot text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      icon: <Layers className="w-5 h-5 text-amber-500" />,
      description: 'Binary max/min heap serving elements by priority rank with logarithmic sift-up and sift-down rebalancing.',
      useCase: "Dijkstra's shortest path, OS thread scheduling, and Huffman coding trees.",
      complexity: { access: 'O(1)', search: 'O(n)', insert: 'O(log n)', delete: 'O(log n)' },
    },
    {
      name: 'Binary Search Tree',
      path: '/basic_dsa/binary_tree',
      tag: 'Hierarchical',
      tagColor: 'text-accent-pivot text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      icon: <GitBranch className="w-5 h-5 text-amber-500" />,
      description: 'Hierarchical tree where every left child is smaller and right child is larger than the parent node.',
      useCase: 'Fast logarithmic lookups, dynamic ordered sets, and priority hierarchies.',
      complexity: { access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)' },
    },
    {
      name: 'B-Tree',
      path: '/basic_dsa/b_tree',
      tag: 'Self-Balancing',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Binary className="w-5 h-5 text-primary" />,
      description: 'Self-balancing multi-way search tree optimized for disk block reads and massive storage indices.',
      useCase: 'Relational database indexing (PostgreSQL, MySQL InnoDB), and filesystem directories.',
      complexity: { access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)' },
    },
    {
      name: 'Graph (Matrix & List)',
      path: '/basic_dsa/graph_list_matrix',
      tag: 'Non-Linear',
      tagColor: 'text-accent-compare text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
      icon: <Network className="w-5 h-5 text-violet-500" />,
      description: 'Set of vertices interconnected by directed or undirected weighted edges. Dual representation via matrix or adjacency lists.',
      useCase: 'Social networks, road network routing, dependency resolution, and web spiders.',
      complexity: { access: 'O(V+E)', search: 'O(V+E)', insert: 'O(1)', delete: 'O(V+E)' },
    },
    {
      name: 'Hash Table',
      path: '/basic_dsa/hash_table',
      tag: 'Associative',
      tagColor: 'text-accent-sorted text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      icon: <Hash className="w-5 h-5 text-emerald-500" />,
      description: 'Associative key-value map computing hash indices with dynamic separate-chaining collision handling.',
      useCase: 'In-memory caching, symbol tables, dictionary lookups, and fast deduplication.',
      complexity: { access: 'O(1)', search: 'O(1)', insert: 'O(1)', delete: 'O(1)' },
    },
    {
      name: 'Array',
      path: '/basic_dsa/array',
      tag: 'Contiguous',
      tagColor: 'text-text-muted bg-surface border-border',
      icon: <Table className="w-5 h-5 text-text-muted" />,
      description: 'Contiguous sequential memory block with O(1) random index access and fixed element stride.',
      useCase: 'Buffer storage, mathematical vectors/matrices, lookup tables, and audio/video samples.',
      complexity: { access: 'O(1)', search: 'O(n)', insert: 'O(n)', delete: 'O(n)' },
    },
    {
      name: 'Red-Black Tree',
      path: '/trees/red_black_tree',
      tag: 'Self-Balancing',
      tagColor: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      icon: <GitBranch className="w-5 h-5 text-rose-500" />,
      description: 'CLRS self-balancing binary search tree with node color bits, sentinel leaves, and O(log n) fixup rotations.',
      useCase: 'C++ std::map, Linux process scheduling trees (CFS), and Java TreeMap associative containers.',
      complexity: { access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)' },
    },
    {
      name: 'Trie (Prefix Tree)',
      path: '/basic_dsa/trie',
      tag: 'Prefix Tree',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Network className="w-5 h-5 text-primary" />,
      description: 'Character-based prefix tree where strings share common prefix branches, enabling O(L) autocomplete and search.',
      useCase: 'Search engine autocomplete suggestions, spell checkers, and IP router longest prefix matching.',
      complexity: { access: 'O(L)', search: 'O(L)', insert: 'O(L)', delete: 'O(L)' },
    },
    {
      name: 'Segment Tree',
      path: '/basic_dsa/segment_tree',
      tag: 'Interval Tree',
      tagColor: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      icon: <Binary className="w-5 h-5 text-amber-500" />,
      description: 'Hierarchical interval tree enabling O(log n) associative range queries (sum, min, max) and point updates.',
      useCase: 'GIS geographic window bounding boxes, computational geometry, and financial sliding statistics.',
      complexity: { access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)' },
    },
    {
      name: 'Fenwick Tree (BIT)',
      path: '/basic_dsa/fenwick_tree',
      tag: 'Binary Indexed',
      tagColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      icon: <Cpu className="w-5 h-5 text-emerald-500" />,
      description: 'Ultra-compact prefix sum and point update tree operating via Least Significant Bit (LSB) integer arithmetic.',
      useCase: 'Dynamic cumulative frequency tables, inversion counting in permutations, and competitive gaming scores.',
      complexity: { access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)' },
    },
    {
      name: 'Disjoint Set Union (DSU)',
      path: '/basic_dsa/dsu',
      tag: 'Union-Find',
      tagColor: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
      icon: <Layers className="w-5 h-5 text-violet-500" />,
      description: 'Equivalence class partitioning structure with near-constant O(alpha(n)) find with path compression and union by rank.',
      useCase: "Kruskal's Minimum Spanning Tree cycle detection, connected components, and image flood fill segmentation.",
      complexity: { access: 'O(α(n))', search: 'O(α(n))', insert: 'O(α(n))', delete: 'N/A' },
    },
  ];

  const applications = [
    {
      name: 'Linked List',
      application: 'Dynamic Memory Management',
      description: 'OS free-list allocators use linked lists to track available memory blocks of varying sizes.',
      icon: <List className="w-5 h-5 text-primary" />,
      category: 'Operating Systems',
    },
    {
      name: 'Doubly Linked List',
      application: 'LRU Cache & Navigation',
      description: 'Powers constant-time item promotion in LRU caches and bidirectional browser history navigation.',
      icon: <ArrowUpDown className="w-5 h-5 text-violet-500" />,
      category: 'Web Architecture',
    },
    {
      name: 'Stack',
      application: 'Call Stack & Syntax Evaluation',
      description: 'Tracks execution frames, manages recursion depth, and parses compiler abstract syntax trees.',
      icon: <Layers className="w-5 h-5 text-rose-500" />,
      category: 'Compilers & Runtimes',
    },
    {
      name: 'Queue',
      application: 'Task Scheduling & Event Loops',
      description: 'Manages message queues (Kafka, RabbitMQ) and browser microtask execution queues.',
      icon: <ArrowRight className="w-5 h-5 text-emerald-500" />,
      category: 'Distributed Systems',
    },
    {
      name: 'Binary Search Tree',
      application: 'Ordered Symbol Tables',
      description: 'Maintains sorted key order for range queries and nearest-neighbor lookups in time O(log n).',
      icon: <GitBranch className="w-5 h-5 text-amber-500" />,
      category: 'Database Engines',
    },
    {
      name: 'B-Tree',
      application: 'High-Volume Database Indexing',
      description: 'Minimizes disk seeks for multi-gigabyte indexes in production databases and filesystems.',
      icon: <Binary className="w-5 h-5 text-primary" />,
      category: 'Storage Engines',
    },
    {
      name: 'Graph',
      application: 'Network Topology & Shortest Paths',
      description: 'Computes GPS navigation routes, maps social networks, and resolves complex dependency DAGs.',
      icon: <Network className="w-5 h-5 text-violet-500" />,
      category: 'Network Science',
    },
    {
      name: 'Hash Table',
      application: 'Distributed Key-Value Caching',
      description: 'Delivers O(1) average lookup latency in Redis, Memcached, and runtime symbol registries.',
      icon: <Hash className="w-5 h-5 text-emerald-500" />,
      category: 'High Performance Computing',
    },
  ];

  const complexityData = [
    { name: 'Array', access: 'O(1)', search: 'O(n)', insert: 'O(n)', delete: 'O(n)', space: 'O(n)' },
    { name: 'Linked List', access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
    { name: 'Doubly Linked List', access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
    { name: 'Stack', access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
    { name: 'Queue', access: 'O(n)', search: 'O(n)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
    { name: 'Hash Table', access: 'O(1)', search: 'O(1)', insert: 'O(1)', delete: 'O(1)', space: 'O(n)' },
    { name: 'Binary Search Tree', access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
    { name: 'B-Tree', access: 'O(log n)', search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
    { name: 'Graph (Adj List)', access: 'O(V+E)', search: 'O(V+E)', insert: 'O(1)', delete: 'O(V+E)', space: 'O(V+E)' },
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
            <span>Interactive Data Structures Workbench</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-sorted" />
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.15] mb-5">
            Understand Data Structures.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-compare">
              See How Memory Operates.
            </span>
          </h1>

          {/* Educational Description */}
          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
            Explore linear chains, hierarchical trees, dynamic associative tables, and non-linear graph topologies with deterministic execution and interactive controls.
          </p>

          {/* CTA Buttons */}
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
        <div className="flex items-center justify-center gap-2 mb-10 p-1 bg-surface border border-border rounded-xl max-w-md mx-auto shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('data_structures')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'data_structures'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Data Structures</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'applications'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Applications</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('complexity')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'complexity'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Complexity</span>
          </button>
        </div>

        {/* Data Structures Grid Tab */}
        {activeTab === 'data_structures' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Choose a Data Structure to Inspect
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Launch an interactive visualization with step-by-step memory pointer inspection.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {dataStructures.map((ds) => (
                <Link
                  key={ds.name}
                  href={ds.path}
                  className="group relative flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all duration-200"
                >
                  <div>
                    {/* Header: Icon, Name & Tag */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-surface border border-border group-hover:border-primary/30 group-hover:scale-105 transition-all">
                          {ds.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-base text-text-primary group-hover:text-primary transition-colors">
                            {ds.name}
                          </h3>
                          <span
                            className={`inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-md border mt-0.5 ${ds.tagColor}`}
                          >
                            {ds.tag}
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:text-primary group-hover:border-primary/30 transition-all shrink-0">
                        <Eye className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-text-secondary leading-relaxed mb-4 line-clamp-3">
                      {ds.description}
                    </p>
                  </div>

                  {/* Footer / Complexity Snapshot */}
                  <div className="pt-3 border-t border-border mt-auto">
                    <div className="flex items-center justify-between text-[11px] font-mono text-text-muted mb-2">
                      <span>Search: <strong className="text-text-primary">{ds.complexity.search}</strong></span>
                      <span>Insert: <strong className="text-primary">{ds.complexity.insert}</strong></span>
                      <span>Delete: <strong className="text-primary">{ds.complexity.delete}</strong></span>
                    </div>

                    <div className="text-[11px] text-text-secondary truncate">
                      <span className="font-semibold text-text-primary">Best for: </span>
                      {ds.useCase}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Practical Applications Tab */}
        {activeTab === 'applications' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Production System Applications
              </h2>
              <p className="text-sm text-text-muted mt-2">
                How fundamental data structures power modern databases, compilers, and operating systems.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {applications.map((app) => (
                <div
                  key={app.name}
                  className="flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:shadow-sm transition-all"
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
                      {app.application}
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

        {/* Complexity Analysis Tab */}
        {activeTab === 'complexity' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Asymptotic Complexity Matrix
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Compare time and space trade-offs across common data structure operations.
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-surface border-b border-border text-text-secondary font-semibold">
                      <th className="p-3.5 sm:p-4">Data Structure</th>
                      <th className="p-3.5 sm:p-4">Access</th>
                      <th className="p-3.5 sm:p-4">Search</th>
                      <th className="p-3.5 sm:p-4">Insertion</th>
                      <th className="p-3.5 sm:p-4">Deletion</th>
                      <th className="p-3.5 sm:p-4">Space</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {complexityData.map((item) => (
                      <tr
                        key={item.name}
                        className="hover:bg-surface-hover/50 transition-colors"
                      >
                        <td className="p-3.5 sm:p-4 font-semibold text-text-primary">
                          {item.name}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-text-secondary">
                          {item.access}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-text-secondary">
                          {item.search}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-primary font-semibold">
                          {item.insert}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-primary font-semibold">
                          {item.delete}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-text-muted">
                          {item.space}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}