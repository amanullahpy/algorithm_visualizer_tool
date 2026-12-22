import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = {
  title: 'Graph Algorithms & Interactive Workbench',
  description:
    'Interactive 2D graph workspace featuring dynamic node dragging, weighted edge configuration, BFS, DFS, Dijkstra and Bellman-Ford shortest paths, topological sort, and Prim\'s/Kruskal\'s minimum spanning tree with live edge relaxation.',
  openGraph: {
    title: 'Graph Algorithms & Interactive Workbench | AlgoViz',
    description:
      'Interactive 2D graph workspace featuring dynamic node dragging, BFS, DFS, Dijkstra, Bellman-Ford, topological sort, Prim MST, and Kruskal MST.',
  },
};

export default function GraphsLayout({ children }) {
  return (
    <>
      <JsonLd
        type="breadcrumb"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Graph Algorithms', url: '/graphs' },
        ]}
      />
      {children}
    </>
  );
}
