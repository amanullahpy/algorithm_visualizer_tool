import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Merge Sort Visualizer',
  description: 'Interactive Merge Sort visualizer. Visualize recursive divide-and-conquer array splitting, auxiliary buffer merging, and logarithmic recursion tree execution.',
};

export default function MergeSortPage() {
  return <SortingPageTemplate algoKey="merge_sort" />;
}