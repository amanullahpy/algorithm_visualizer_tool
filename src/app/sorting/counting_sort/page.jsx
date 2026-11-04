import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Counting Sort Visualizer',
  description: 'Interactive Counting Sort visualizer. Trace non-comparison frequency counting, prefix-sum accumulation, and stable output distribution.',
};

export default function CountingSortPage() {
  return <SortingPageTemplate algoKey="counting_sort" />;
}