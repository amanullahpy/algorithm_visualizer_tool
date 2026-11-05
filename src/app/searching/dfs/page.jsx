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

export default function DfsSearchPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <GraphVisualizer initialAlgorithm="dfs" />
        <EducationalArticle
          title="Depth-First Search (DFS)"
          category="searching"
          algorithmKey="dfs"
          description="Interactive Depth-First Search visualizer. Explore deep branching traversal with recursive/stack-based vertex discovery, backtracking, and topological orderings."
          complexity={{
            time: {
              best: 'O(V + E)',
              average: 'O(V + E)',
              worst: 'O(V + E)',
              explanation: 'Traverses each vertex and edge once in the connected component.',
            },
            space: {
              worst: 'O(V)',
              explanation: 'Call stack and recursion memory bounded by maximum depth of graph tree branches.',
            },
          }}
          pseudocode={[
            'procedure DFS(graph, vertex):',
            '  mark vertex as visited',
            '  for neighbor in graph.adjacent(vertex):',
            '    if neighbor is not visited:',
            '      DFS(graph, neighbor)',
          ]}
          useCases={[
            'Topological Sorting: Ordering tasks with build and dependency prerequisites.',
            'Cycle Detection: Identifying circular references in graphs and transaction graphs.',
            'Maze & Puzzle Solving: Pathfinding through labyrinths with backtracking.',
          ]}
        />
      </main>
    </div>
  );
}