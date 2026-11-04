import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = {
  title: 'Tree Hierarchies & AVL Balancing Visualizer',
  description:
    'Visualize non-overlapping dynamic coordinate tree layouts, Binary Search Tree traversals, AVL Tree self-balancing rotations (LL, RR, LR, RL), and B-Tree multi-way splits.',
  openGraph: {
    title: 'Tree Hierarchies & AVL Balancing Visualizer | AlgoViz',
    description:
      'Visualize non-overlapping dynamic coordinate tree layouts, BST traversals, and AVL Tree self-balancing rotations.',
  },
};

export default function TreesLayout({ children }) {
  return (
    <>
      <JsonLd
        type="breadcrumb"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Tree Hierarchies', url: '/trees' },
        ]}
      />
      {children}
    </>
  );
}
