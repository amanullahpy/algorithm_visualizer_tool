import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = {
  title: 'Searching Algorithms Visualizer',
  description:
    'Visualize Linear, Binary, Jump, Interpolation, Exponential, and Ternary Search algorithms. Observe pointer shifts, search interval elimination, and target detection in real time.',
  openGraph: {
    title: 'Searching Algorithms Visualizer | AlgoViz',
    description:
      'Visualize Linear, Binary, Jump, Interpolation, Exponential, and Ternary Search algorithms with pointer transitions.',
  },
};

export default function SearchingLayout({ children }) {
  return (
    <>
      <JsonLd
        type="breadcrumb"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Searching Algorithms', url: '/searching' },
        ]}
      />
      {children}
    </>
  );
}
