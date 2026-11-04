import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Bubble Sort Visualizer',
  description: 'Interactive Bubble Sort visualizer with comparison bars, swap counters, synchronized pseudocode, and Big-O complexity analysis.',
};

export default function BubbleSortPage() {
  return <SortingPageTemplate algoKey="bubble_sort" />;
}