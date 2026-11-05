import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'TimSort Visualizer | AlgoViz',
  description: 'Interactive TimSort visualizer demonstrating minRun calculation, natural run detection, binary insertion, and run stack collapse invariants.',
};

export default function TimSortPage() {
  return <SortingPageTemplate algoKey="tim_sort" />;
}
