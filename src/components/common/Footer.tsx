'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/brand';
import { Github } from 'lucide-react';

type Route = { path: string; label: string };

const ROUTE_GROUPS: { heading: string; routes: Route[] }[] = [
  {
    heading: 'Browse',
    routes: [
      { path: '/sorting', label: 'Sorting' },
      { path: '/searching', label: 'Searching' },
      { path: '/basic_dsa', label: 'Data structures' },
      { path: '/graphs', label: 'Graphs' },
      { path: '/trees', label: 'Trees' },
    ],
  },
  {
    heading: 'Frequently opened',
    routes: [
      { path: '/sorting/quicksort', label: 'Quicksort' },
      { path: '/sorting/merge_sort', label: 'Merge sort' },
      { path: '/basic_dsa/graph_list_matrix', label: 'Dijkstra + Bellman-Ford' },
      { path: '/basic_dsa/binary_tree', label: 'Binary search tree' },
      { path: '/trees/avl_tree', label: 'AVL rotations' },
    ],
  },
];

export const Footer: React.FC = () => {
  return (
    <footer className="bg-card text-text-secondary border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-12 lg:gap-20">
          {/* Brand column */}
          <div className="max-w-sm">
            <Logo variant="secondary" size="md" href="/" withSubtitle={false} />
            <p className="text-xs text-text-muted leading-relaxed mt-4">
              Every run is a deterministic sequence of steps — the same input always
              produces the same trace, so you can step backward as freely as forward.
            </p>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 mt-5 text-xs text-text-muted hover:text-primary transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Read the source</span>
            </a>
          </div>

          {/* Route directory, rendered like a file listing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-14 gap-y-10">
            {ROUTE_GROUPS.map((group) => (
              <nav key={group.heading} aria-label={group.heading}>
                <h3 className="text-xs font-semibold text-text-primary mb-3">{group.heading}</h3>
                <ul>
                  {group.routes.map((route) => (
                    <li key={route.path}>
                      <Link
                        href={route.path}
                        className="group flex flex-wrap items-baseline gap-x-3 py-1 text-xs"
                      >
                        <span className="font-mono text-text-muted group-hover:text-primary transition-colors">
                          {route.path}
                        </span>
                        <span className="text-text-secondary group-hover:text-text-primary transition-colors">
                          {route.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Status bar */}
        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-text-muted">
          <p>&copy; {new Date().getFullYear()} AlgoViz. Open source, built to be read.</p>
          <p className="font-mono text-[11px]">step-engine: deterministic</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
