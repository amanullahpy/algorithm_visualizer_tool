import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Binary Search on Answer Visualizer',
  description: 'Interactive Binary Search on Answer visualizer. Classical monotonic predicate search over an answer range [low, high] for optimal resource allocation and capacity partitioning.',
};

export default function BinarySearchOnAnswerPage() {
  return <SearchingPageTemplate algoKey="binary_search_on_answer" />;
}
