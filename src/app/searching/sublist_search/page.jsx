import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Sublist Search (Pattern Matching) Visualizer',
  description: 'Interactive Sublist Search visualizer. Search for a pattern sublist/subarray within a main list with dual arrays, prefix matching, and mismatch backtracking.',
};

export default function SublistSearchPage() {
  return <SearchingPageTemplate algoKey="sublist_search" />;
}
