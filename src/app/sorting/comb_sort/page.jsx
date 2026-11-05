import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Comb Sort Visualizer | AlgoViz',
  description: 'Interactive Comb Sort visualizer featuring shrink factor 1.3 gap progression, rule 11 turtle elimination, and stride swaps.',
};

export default function CombSortPage() {
  return <SortingPageTemplate algoKey="comb_sort" />;
}
