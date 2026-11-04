import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Insertion Sort Visualizer',
  description: 'Interactive Insertion Sort visualizer. Watch element shifting, key comparisons, and incremental construction of the sorted subarray in real time.',
};

export default function InsertionSortPage() {
  return <SortingPageTemplate algoKey="insertion_sort" />;
}