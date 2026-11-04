import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Ternary Search Visualizer',
  description: 'Interactive Ternary Search visualizer. Follow tri-section array division with mid1 and mid2 pointers, eliminating two-thirds or one-third of the search interval.',
};

export default function TernarySearchPage() {
  return <SearchingPageTemplate algoKey="ternary_search" />;
}