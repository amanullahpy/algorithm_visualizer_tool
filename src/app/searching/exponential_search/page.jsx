import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Exponential Search Visualizer',
  description: 'Interactive Exponential Search visualizer. Trace exponential power-of-two range bounding followed by binary search in the bounded interval.',
};

export default function ExponentialSearchPage() {
  return <SearchingPageTemplate algoKey="exponential_search" />;
}