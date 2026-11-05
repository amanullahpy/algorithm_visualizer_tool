import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Hash-Based Search Visualizer',
  description: 'Interactive Hash-Based Search visualizer. Direct access search with modulo hash formula hash(x) = x % m, collision chain inspection, and average constant-time O(1) detection.',
};

export default function HashSearchPage() {
  return <SearchingPageTemplate algoKey="hash_search" />;
}
