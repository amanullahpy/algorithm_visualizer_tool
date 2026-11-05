import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Cycle Sort Visualizer | AlgoViz',
  description: 'Interactive Cycle Sort visualizer featuring theoretical minimal write count tracking, item in hand register, and cyclic permutation paths.',
};

export default function CycleSortPage() {
  return <SortingPageTemplate algoKey="cycle_sort" />;
}
