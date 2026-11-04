import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Linear Search Visualizer',
  description: 'Interactive Linear Search visualizer. Follow sequential element inspections, active comparison pointers, and target discovery or not-found terminations.',
};

export default function LinearSearchPage() {
  return <SearchingPageTemplate algoKey="linear_search" />;
}