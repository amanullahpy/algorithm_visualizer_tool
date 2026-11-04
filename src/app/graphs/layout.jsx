import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = {
  title: 'Graph Algorithms & Interactive Workbench',
  description:
    'Interactive 2D graph workspace featuring dynamic node dragging, weighted edge configuration, BFS, DFS, and Dijkstra shortest path algorithm with live edge relaxation.',
  openGraph: {
    title: 'Graph Algorithms & Interactive Workbench | AlgoViz',
    description:
      'Interactive 2D graph workspace featuring dynamic node dragging, BFS, DFS, and Dijkstra shortest path algorithm.',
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
