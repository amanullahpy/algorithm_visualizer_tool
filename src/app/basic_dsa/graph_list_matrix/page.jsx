"use client";

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { VisualizerSkeleton } from '@/components/ui';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';
import { SAMPLE_GRAPH } from '@/components/visualizers/graphs/GraphVisualizer';
import { GraphAdjacencyVisualizer } from '@/components/visualizers/graphs/GraphAdjacencyVisualizer';

const GraphVisualizer = dynamic(
  () => import('@/components/visualizers/graphs').then((m) => m.GraphVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="graph" height={520} />,
    ssr: false,
  }
);

export default function GraphPage() {
  const [graph] = useState(SAMPLE_GRAPH);

  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <GraphVisualizer initialAlgorithm="dijkstra" />

        {/* Live Adjacency Matrix and Adjacency List Inspection Panels */}
        <GraphAdjacencyVisualizer graph={graph} />

        <EducationalArticle
          title="Interactive Graph Workbench"
          category="graphs"
          algorithmKey="graph_list_matrix"
          description="Interactive network visualization demonstrating Adjacency Matrix and Adjacency List representations alongside BFS, DFS, and Dijkstra shortest path calculations."
          complexity={{
            time: { best: 'O(V + E) BFS/DFS', average: 'O((V + E) log V) Dijkstra', worst: 'O(V²) dense matrix', explanation: 'Adjacency list algorithms scale with total vertices plus edges; priority queue optimizes Dijkstra.' },
            space: { worst: 'O(V + E) list / O(V²) matrix', explanation: 'Adjacency list is compact for sparse networks; matrix requires quadratic space.' }
          }}
          pseudocode={[
            '// Dijkstra Shortest Path Algorithm',
            'operation dijkstra(graph, source):',
            '  dist[source] = 0',
            '  pq.push({node: source, dist: 0})',
            '  while not pq.isEmpty():',
            '    {u, d} = pq.pop()',
            '    if d > dist[u]: continue',
            '    for {v, weight} in graph.adj[u]:',
            '      if dist[u] + weight < dist[v]:',
            '        dist[v] = dist[u] + weight',
            '        parent[v] = u',
            '        pq.push({node: v, dist: dist[v]})'
          ]}
          useCases={[
            'GPS Route Optimization: Turn-by-turn road network shortest path calculation.',
            'Telecommunications Routing: OSPF routing finding minimal latency packet paths.',
            'Social Graph Friend Suggestions: Degrees of separation and mutual connection clusters.'
          ]}
        />
      </main>
    </div>
  );
}