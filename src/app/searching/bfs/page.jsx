import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Breadth-First Search (BFS) Visualizer',
  description: 'Interactive Breadth-First Search visualizer. Follow level-order queue-based traversal visiting equidistant neighbor vertices and finding shortest unweighted paths.',
};

export default function BfsSearchPage() {
  return <SearchingPageTemplate algoKey="bfs" />;
}