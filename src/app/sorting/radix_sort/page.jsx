import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Radix Sort Visualizer',
  description: 'Interactive Radix Sort visualizer. Inspect least-significant digit (LSD) pass-by-pass bucket partitioning and stable linear-time array sorting.',
};

export default function RadixSortPage() {
  return <SortingPageTemplate algoKey="radix_sort" />;
}