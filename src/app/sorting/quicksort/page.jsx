import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Quicksort Visualizer',
  description: 'Interactive Quicksort visualizer. Observe pivot selection, Lomuto/Hoare two-pointer partitioning, element swaps, and recursive sub-array sorting.',
};

export default function QuickSortPage() {
  return <SortingPageTemplate algoKey="quicksort" />;
}