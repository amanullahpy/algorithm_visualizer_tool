"use client";

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/common/Footer';
import {
  Network,
  Share2,
  GitFork,
  ArrowRight,
  Eye,
  Sparkles,
  Layers,
  Clock,
  Compass,
} from 'lucide-react';

export default function GraphsCategoryPage() {
  const graphAlgorithms = [
    {
      name: 'Interactive Graph Workbench (BFS, DFS, Dijkstra, Bellman-Ford, Topo Sort, Prim & Kruskal MST)',
      path: '/basic_dsa/graph_list_matrix',
      tag: 'Interactive 2D',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      description: 'Fully interactive graph workspace supporting node creation, drag-and-drop coordinate positioning, directed/undirected weighted edges, adjacency matrix/list inspection, and step-by-step BFS, DFS, Dijkstra, Bellman-Ford shortest path (negative weights & cycle detection), Kahn\'s Topological Sort, and Prim\'s/Kruskal\'s Minimum Spanning Tree.',
      useCase: 'Shortest path routing, build-order scheduling, network design, and social graph modeling.',
      complexity: { bfs: 'O(V + E)', dfs: 'O(V + E)', dijkstra: 'O((V + E) log V)', bellmanFord: 'O(V * E)', topo: 'O(V + E)', prim: 'O(E log V)', kruskal: 'O(E log E)', space: 'O(V + E)' },
    },
    {
      name: 'Breadth-First Search (BFS)',
      path: '/searching/bfs',
      tag: 'Traversal',
      tagColor: 'text-accent-sorted text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      description: 'Level-by-level queue-based traversal discovering all equidistant neighbors before moving deeper. Guarantees the shortest path on unweighted graphs.',
      useCase: 'Peer-to-peer networks, crawling web spiders, and finding connected components.',
      complexity: { time: 'O(V + E)', space: 'O(V)' },
    },
    {
      name: 'Depth-First Search (DFS)',
      path: '/searching/dfs',
      tag: 'Traversal',
      tagColor: 'text-accent-compare text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
      description: 'Recursive or stack-based traversal that advances along a branch as far as possible before backtracking. Essential for cycle detection and topological sorting.',
      useCase: 'Maze solving, topological ordering in build systems, and strongly connected components.',
      complexity: { time: 'O(V + E)', space: 'O(V)' },
    },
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
            <span>Graph Algorithms Hub</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-sorted" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.15] mb-5">
            Graph Algorithms &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-compare">
              Network Topologies
            </span>
          </h1>

          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
            Interact with dynamic node positioning, weighted edge relaxation, Dijkstra and Bellman-Ford shortest-path calculations, Kahn&apos;s topological ordering, Prim&apos;s and Kruskal&apos;s minimum spanning trees, and animated BFS/DFS graph traversals.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="#explore"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm transition-all shadow-sm"
            >
              <span>Explore Graph Visualizers</span>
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
              Graph Visualizers & Traversal Algorithms
            </h2>
            <p className="text-sm text-text-muted mt-2">
              Launch interactive graph workbenches with draggable nodes, edge weights, and live shortest-path metrics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {graphAlgorithms.map((graph) => (
              <Link
                key={graph.name}
                href={graph.path}
                className="group relative flex flex-col justify-between p-6 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-lg bg-surface border border-border group-hover:border-primary/30 transition-all">
                        <Network className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-text-primary group-hover:text-primary transition-colors">
                          {graph.name}
                        </h3>
                        <span className={`inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-md border mt-0.5 ${graph.tagColor}`}>
                          {graph.tag}
                        </span>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:text-primary transition-all shrink-0">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>

                  <p className="text-xs text-text-secondary leading-relaxed mb-4">
                    {graph.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-border mt-auto">
                  <div className="text-xs text-text-secondary">
                    <span className="font-semibold text-text-primary">Best for: </span>
                    {graph.useCase}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
