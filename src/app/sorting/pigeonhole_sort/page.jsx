import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Pigeonhole Sort Visualizer | AlgoViz',
  description: 'Interactive Pigeonhole Sort visualizer showing discrete pigeonhole range slots, item distribution, and linear sweep collection.',
};

export default function PigeonholeSortPage() {
  return <SortingPageTemplate algoKey="pigeonhole_sort" />;
}
