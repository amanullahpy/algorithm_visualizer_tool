import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Heap Sort Visualizer',
  description: 'Interactive Heap Sort visualizer. Watch max-heap construction via sift-down heapify, root extraction, and in-place sorted array accumulation.',
};

export default function HeapSortPage() {
  return <SortingPageTemplate algoKey="heap_sort" />;
}