import SortingPageTemplate from '../SortingPageTemplate';

export const metadata = {
  title: 'Bucket Sort Visualizer',
  description: 'Interactive Bucket Sort visualizer. Watch element scatter into uniform intervals, bucket-level insertion sorting, and final concatenated output.',
};

export default function BucketSortPage() {
  return <SortingPageTemplate algoKey="bucket_sort" />;
}