import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Two Pointers Search Visualizer',
  description: 'Interactive Two Pointers Search visualizer. Search for a target pair sum in a sorted array with converging left and right pointers in O(n) linear time.',
};

export default function TwoPointersPage() {
  return <SearchingPageTemplate algoKey="two_pointers" />;
}
