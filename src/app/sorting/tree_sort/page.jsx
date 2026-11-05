import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Tree Sort Visualizer | AlgoViz',
  description: 'Interactive Tree Sort visualizer displaying dual array and SVG Binary Search Tree layout, node insertion, and in-order traversal.',
};

export default function TreeSortPage() {
  return <SortingPageTemplate algoKey="tree_sort" />;
}
