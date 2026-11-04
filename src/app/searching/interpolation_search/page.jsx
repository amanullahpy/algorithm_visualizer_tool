import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Interpolation Search Visualizer',
  description: 'Interactive Interpolation Search visualizer. Watch probe position estimation using linear numerical interpolation formula for uniformly distributed arrays.',
};

export default function InterpolationSearchPage() {
  return <SearchingPageTemplate algoKey="interpolation_search" />;
}