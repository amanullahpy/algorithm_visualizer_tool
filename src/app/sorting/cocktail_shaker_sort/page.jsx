import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Cocktail Shaker Sort Visualizer | AlgoViz',
  description: 'Interactive Cocktail Shaker Sort visualizer with bidirectional bubbling, left and right narrowing boundaries, and dual-ended pass metrics.',
};

export default function CocktailShakerSortPage() {
  return <SortingPageTemplate algoKey="cocktail_shaker_sort" />;
}
