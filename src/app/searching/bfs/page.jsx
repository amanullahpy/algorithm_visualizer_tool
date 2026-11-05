"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { VisualizerSkeleton } from '@/components/ui';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

const GraphVisualizer = dynamic(
  () => import('@/components/visualizers/graphs').then((m) => m.GraphVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="graph" height={520} />,
    ssr: false,
  }
);

export default function BfsSearchPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <GraphVisualizer initialAlgorithm="bfs" />
        <EducationalArticle
          title="Breadth-First Search (BFS)"
          category="searching"
          algorithmKey="bfs"
          description="Interactive Breadth-First Search visualizer. Follow level-order queue-based traversal visiting equidistant neighbor vertices and finding shortest unweighted paths."
          complexity={{
            time: {
              best: 'O(V + E)',
              average: 'O(V + E)',
              worst: 'O(V + E)',
              explanation: 'Visits every vertex and explores every outgoing edge once on adjacency list representation.',
            },
            space: {
              worst: 'O(V)',
              explanation: 'Queue holds frontier vertices at current depth; visited set tracks up to V vertices.',
            },
          }}
          pseudocode={[
            'procedure BFS(graph, startVertex):',
            '  create queue Q',
            '  mark startVertex as visited',
            '  Q.enqueue(startVertex)',
            '  while Q is not empty:',
            '    current = Q.dequeue()',
            '    for neighbor in graph.adjacent(current):',
            '      if neighbor is not visited:',
            '        mark neighbor as visited',
            '        parent[neighbor] = current',
            '        Q.enqueue(neighbor)',
          ]}
          useCases={[
            'Shortest Path in Unweighted Networks: Routing packets across minimal hops.',
            'Social Network Degrees of Separation: Computing mutual connections and friend recommendations.',
            'Web Crawlers: Crawling websites level-by-level outward from seed domains.',
          ]}
        />
      </main>
    </div>
  );
}