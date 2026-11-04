import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Fibonacci Search Visualizer',
  description: 'Interactive Fibonacci Search visualizer. Observe array partitioning using Fibonacci numbers with pure addition and subtraction instead of division.',
};

export default function FibonacciSearchPage() {
  return <SearchingPageTemplate algoKey="fibonacci_search" />;
}