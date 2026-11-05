import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Shell Sort Visualizer | AlgoViz',
  description: 'Interactive Shell Sort visualizer with dynamic gap progression, stride comparisons, sub-array sorting, and complexity analysis.',
};

export default function ShellSortPage() {
  return <SortingPageTemplate algoKey="shell_sort" />;
}
