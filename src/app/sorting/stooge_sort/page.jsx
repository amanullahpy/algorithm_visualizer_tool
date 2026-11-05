import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Stooge Sort Visualizer | AlgoViz',
  description: 'Interactive Stooge Sort visualizer demonstrating recursive overlapping 2/3 brackets, depth tracking, and endpoint comparisons.',
};

export default function StoogeSortPage() {
  return <SortingPageTemplate algoKey="stooge_sort" />;
}
