import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Strand Sort Visualizer | AlgoViz',
  description: 'Interactive Strand Sort visualizer with 3-tier layout: unsorted pool, active extracted strand, and accumulated sorted output merge.',
};

export default function StrandSortPage() {
  return <SortingPageTemplate algoKey="strand_sort" />;
}
