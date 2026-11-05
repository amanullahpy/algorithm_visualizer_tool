import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Introsort Visualizer | AlgoViz',
  description: 'Interactive Introsort visualizer demonstrating hybrid switching: Quick Sort partitioning, Heap Sort depth fallback, and Insertion Sort for small partitions.',
};

export default function IntroSortPage() {
  return <SortingPageTemplate algoKey="intro_sort" />;
}
