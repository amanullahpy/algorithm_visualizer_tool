import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Pancake Sort Visualizer | AlgoViz',
  description: 'Interactive Pancake Sort visualizer featuring spatula prefix flips, flip counter <= 2n-3, and prefix reversal arcs.',
};

export default function PancakeSortPage() {
  return <SortingPageTemplate algoKey="pancake_sort" />;
}
