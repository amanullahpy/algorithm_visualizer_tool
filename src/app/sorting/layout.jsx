import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = {
  title: 'Sorting Algorithms Visualizer',
  description:
    'Compare and inspect comparison and non-comparison sorting algorithms in real time. Features Bubble, Selection, Insertion, Merge, Quick, Heap, Counting, Radix, and Bucket Sort with synchronized pseudocode.',
  openGraph: {
    title: 'Sorting Algorithms Visualizer | AlgoViz',
    description:
      'Compare and inspect comparison and non-comparison sorting algorithms in real time with step-by-step execution.',
  },
};

export default function SortingLayout({ children }) {
  return (
    <>
      <JsonLd
        type="breadcrumb"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Sorting Algorithms', url: '/sorting' },
        ]}
      />
      {children}
    </>
  );
}
