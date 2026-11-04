import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Binary Search Visualizer',
  description: 'Interactive Binary Search visualizer. Visualize low, mid, and high pointers, interval halving, search space elimination, and logarithmic search complexity.',
};

export default function BinarySearchPage() {
  return <SearchingPageTemplate algoKey="binary_search" />;
}