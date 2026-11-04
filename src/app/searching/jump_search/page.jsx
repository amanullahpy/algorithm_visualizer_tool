import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Jump Search Visualizer',
  description: 'Interactive Jump Search visualizer. Observe block jumping with step size sqrt(n), boundary overshoot detection, and linear backward walk.',
};

export default function JumpSearchPage() {
  return <SearchingPageTemplate algoKey="jump_search" />;
}