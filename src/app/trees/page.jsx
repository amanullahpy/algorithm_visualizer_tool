"use client";

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/common/Footer';
import {
  GitBranch,
  Binary,
  ArrowRight,
  Eye,
  Sparkles,
  Layers,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export default function TreesCategoryPage() {
  const treeStructures = [
    {
      name: 'Binary Search Tree (BST)',
      path: '/basic_dsa/binary_tree',
      tag: 'Hierarchical',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      description: 'Ordered binary tree where left descendants are strictly less than and right descendants are greater than the node. Features dynamic SVG non-overlapping layout, search, insertion, deletion, and inorder/preorder/postorder/level-order traversals.',
      useCase: 'Dynamic sorted sets, range queries, symbol tables, and priority search.',
      complexity: { search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
    },
    {
      name: 'AVL Tree (Self-Balancing BST)',
      path: '/trees/avl_tree',
      tag: 'Self-Balancing',
      tagColor: 'text-accent-sorted text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      description: 'Strictly height-balanced BST guaranteeing O(log n) operations. Calculates balance factors and executes single (LL, RR) or double (LR, RL) rotations when imbalance exceeds ±1.',
      useCase: 'Read-intensive database in-memory indexes, IP lookup routing tables, and compiler symbol tables.',
      complexity: { search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
    },
    {
      name: 'Red-Black Tree',
      path: '/trees/red_black_tree',
      tag: 'Self-Balancing',
      tagColor: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      description: 'CLRS self-balancing binary search tree using node color bits (red/black), NIL sentinels, recoloring, and rotation fixups guaranteeing O(log n) worst-case height.',
      useCase: 'Standard associative maps (C++ std::map, Java TreeMap), Linux kernel Completely Fair Scheduler (CFS).',
      complexity: { search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
    },
    {
      name: 'B-Tree',
      path: '/basic_dsa/b_tree',
      tag: 'Multi-Way',
      tagColor: 'text-accent-pivot text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      description: 'Self-balancing multi-way tree data structure with order m. Nodes maintain between ceil(m/2)-1 and m-1 keys, executing proactive node splits to minimize block read operations.',
      useCase: 'Database index engines (PostgreSQL, SQLite, MySQL InnoDB) and large disk-backed filesystems.',
      complexity: { search: 'O(log n)', insert: 'O(log n)', delete: 'O(log n)', space: 'O(n)' },
    },
  ];

  const traversals = [
    { name: 'In-Order Traversal', order: 'Left → Root → Right', property: 'Visits nodes in strictly ascending numerical order in a BST.' },
    { name: 'Pre-Order Traversal', order: 'Root → Left → Right', property: 'Useful for cloning or serializing the exact tree structure.' },
    { name: 'Post-Order Traversal', order: 'Left → Right → Root', property: 'Essential for bottom-up deletions, subtree sizing, and expression tree evaluation.' },
    { name: 'Level-Order Traversal (BFS)', order: 'Breadth-first top-to-bottom', property: 'Visits nodes depth by depth using a FIFO queue.' },
  ];

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans selection:bg-primary/20">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden border-b border-border">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[320px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border text-xs font-medium text-text-secondary mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Hierarchical Structures Hub</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-sorted" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.15] mb-5">
            Tree Structures &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-compare">
              Hierarchies
            </span>
          </h1>

          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
            Visualize non-overlapping dynamic coordinate node layouts, animated recursive traversals, and self-balancing B-Tree index splits.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="#explore"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm transition-all shadow-sm"
            >
              <span>Explore Tree Visualizers</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/basic_dsa"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-surface hover:bg-surface-hover border border-border text-text-primary font-medium text-sm transition-all"
            >
              <span>All Data Structures</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main id="explore" className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-7xl flex-1 space-y-12">
        <div>
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
              Interactive Tree Visualizers
            </h2>
            <p className="text-sm text-text-muted mt-2">
              Select an algorithm to inspect real-time pointer manipulation and coordinate layout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {treeStructures.map((tree) => (
              <Link
                key={tree.name}
                href={tree.path}
                className="group relative flex flex-col justify-between p-6 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-surface border border-border group-hover:border-primary/30 transition-all">
                        <GitBranch className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-text-primary group-hover:text-primary transition-colors">
                          {tree.name}
                        </h3>
                        <span className={`inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-md border mt-0.5 ${tree.tagColor}`}>
                          {tree.tag}
                        </span>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:text-primary transition-all">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>

                  <p className="text-xs text-text-secondary leading-relaxed mb-4">
                    {tree.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-border mt-auto">
                  <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-2">
                    <span>Search: <strong className="text-text-primary">{tree.complexity.search}</strong></span>
                    <span>Insert: <strong className="text-primary">{tree.complexity.insert}</strong></span>
                    <span>Delete: <strong className="text-primary">{tree.complexity.delete}</strong></span>
                  </div>
                  <div className="text-xs text-text-secondary">
                    <span className="font-semibold text-text-primary">Best for: </span>
                    {tree.useCase}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Traversal Properties */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-xl font-bold tracking-tight text-text-primary text-center mb-6">
            Tree Traversal Strategies
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {traversals.map((t) => (
              <div key={t.name} className="p-4 rounded-xl bg-card border border-border shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-sm text-text-primary">{t.name}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-primary font-semibold">
                    {t.order}
                  </span>
                </div>
                <p className="text-xs text-text-secondary">{t.property}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
