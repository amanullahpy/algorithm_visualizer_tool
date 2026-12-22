export const metadata = {
  title: 'Interactive Graph Visualizer: BFS, DFS, Dijkstra, Bellman-Ford, Topo Sort, Prim & Kruskal MST',
  description:
    'Interactive 2D graph workspace. Drag nodes, create directed/undirected weighted edges, and run step-by-step BFS, DFS, Dijkstra, Bellman-Ford shortest path (negative weights & cycle detection), Kahn\'s Topological Sort, and Prim\'s/Kruskal\'s Minimum Spanning Tree with live adjacency matrix/list views.',
};

export default function GraphListMatrixLayout({ children }) {
  return children;
}
