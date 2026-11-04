import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Selection Sort Visualizer',
  description: 'Interactive Selection Sort visualizer. Track the minimum element scan, comparison pointers, element swaps, and sorted subarray boundaries.',
};

export default function SelectionSortPage() {
  return <SortingPageTemplate algoKey="selection_sort" />;
}