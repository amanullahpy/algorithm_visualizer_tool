import React from 'react';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface JsonLdProps {
  type?: 'website' | 'application' | 'breadcrumb' | 'article' | 'all';
  breadcrumbs?: BreadcrumbItem[];
  customSchema?: Record<string, any>;
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://algoviztool.vercel.app/#website',
  name: 'AlgoViz - Algorithm Visualization Lab',
  alternateName: 'AlgoViz',
  url: 'https://algoviztool.vercel.app',
  description:
    'Interactive educational platform for visualizing and learning computer science algorithms and data structures with real-time deterministic step execution.',
  publisher: {
    '@type': 'Organization',
    name: 'AlgoViz',
    url: 'https://algoviztool.vercel.app',
    logo: {
      '@type': 'ImageObject',
      url: 'https://algoviztool.vercel.app/brand/logomark.svg',
      width: '512',
      height: '512',
    },
  },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://algoviztool.vercel.app/searching?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
  inLanguage: 'en-US',
};

export const softwareAppSchema = {
  '@context': 'https://schema.org',
  '@type': ['SoftwareApplication', 'EducationalApplication'],
  '@id': 'https://algoviztool.vercel.app/#application',
  name: 'AlgoViz - Algorithm Visualization Lab',
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'All Modern Web Browsers',
  browserRequirements: 'Requires JavaScript. Requires HTML5 Canvas & SVG.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  author: {
    '@type': 'Organization',
    name: 'AlgoViz Team',
    url: 'https://algoviztool.vercel.app',
  },
  description:
    'An interactive algorithm visualization platform with deterministic step scrubbing, synchronized pseudocode highlighting, and Big-O complexity profiles.',
  screenshot: 'https://algoviztool.vercel.app/social/og-image.png',
  softwareVersion: '2.0.0',
  featureList: [
    'Comparison and Non-Comparison Sorting Visualizers (Bubble, Quick, Merge, Heap, Radix, Counting)',
    'Searching Algorithms (Linear, Binary, Jump, Interpolation, Exponential, Ternary)',
    'Dynamic Data Structures (Linked Lists, Stacks, Queues, Circular Queue, Priority Queue)',
    'Interactive Graph Traversal (BFS, DFS, and Dijkstra Shortest Path with Relaxation)',
    'Hierarchical Tree Layouts (BST, AVL Tree Rotations, and B-Tree Splits)',
    'Deterministic Step-by-Step Playback Engine with Scrubbing & Speed Control',
    'Synchronized Pseudocode Highlighting & Multi-Language Code Implementations',
    'Big-O Time and Space Complexity Profiles',
  ],
};

export function generateBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http')
        ? item.url
        : `https://algoviztool.vercel.app${item.url}`,
    })),
  };
}

export const JsonLd: React.FC<JsonLdProps> = ({
  type = 'all',
  breadcrumbs,
  customSchema,
}) => {
  const schemas: Record<string, any>[] = [];

  if (type === 'all' || type === 'website') {
    schemas.push(websiteSchema);
  }

  if (type === 'all' || type === 'application') {
    schemas.push(softwareAppSchema);
  }

  if (breadcrumbs && breadcrumbs.length > 0) {
    schemas.push(generateBreadcrumbSchema(breadcrumbs));
  }

  if (customSchema) {
    schemas.push(customSchema);
  }

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={`json-ld-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
};

export default JsonLd;
