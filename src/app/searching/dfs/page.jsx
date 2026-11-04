import SearchingPageTemplate from '../SearchingPageTemplate';

export const metadata = {
  title: 'Depth-First Search (DFS) Visualizer',
  description: 'Interactive Depth-First Search visualizer. Explore recursive deep traversal along graph branches with stack backtracking, cycle detection, and discovery timestamps.',
};

export default function DfsSearchPage() {
  return <SearchingPageTemplate algoKey="dfs" />;
}