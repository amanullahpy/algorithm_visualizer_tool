import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Gnome Sort Visualizer | AlgoViz',
  description: 'Interactive Gnome Sort visualizer with animated gnome avatar, forward element stepping, and backward swap cascades.',
};

export default function GnomeSortPage() {
  return <SortingPageTemplate algoKey="gnome_sort" />;
}
