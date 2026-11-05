import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Sliding Window Search Visualizer',
  description: 'Interactive Sliding Window Search visualizer. Locate a contiguous subarray matching a target sum with dynamic expanding and contracting window boundaries in amortized O(n) time.',
};

export default function SlidingWindowPage() {
  return <SearchingPageTemplate algoKey="sliding_window" />;
}
