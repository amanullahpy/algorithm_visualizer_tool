import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = {
  title: 'Data Structures Visualizer',
  description:
    'Explore interactive memory and pointer visualizations for Arrays, Linked Lists, Doubly Linked Lists, Stacks, Queues, Circular Queues, Priority Queues, Hash Tables, and Trees.',
  openGraph: {
    title: 'Data Structures Visualizer | AlgoViz',
    description:
      'Explore interactive memory and pointer visualizations for fundamental and advanced computer science data structures.',
  },
};

export default function BasicDsaLayout({ children }) {
  return (
    <>
      <JsonLd
        type="breadcrumb"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Data Structures', url: '/basic_dsa' },
        ]}
      />
      {children}
    </>
  );
}
