'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/brand';
import { Github, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-card text-text-secondary border-t border-border mt-auto pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand column */}
          <div className="col-span-2">
            <div className="mb-4">
              <Logo
                variant="secondary"
                size="md"
                href="/"
                withSubtitle={true}
                subtitle="Algorithm Visualization Lab"
              />
            </div>
            <p className="text-xs text-text-muted leading-relaxed max-w-sm mb-4">
              An interactive educational platform to visualize, learn, and understand algorithms and data structures. Built with Next.js, TypeScript, and Tailwind CSS.
            </p>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent-sorted text-emerald-500" />
              <span>Deterministic Step Engine 2.0</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4">
              Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/sorting" className="hover:text-primary transition-colors">
                  Sorting Algorithms
                </Link>
              </li>
              <li>
                <Link href="/searching" className="hover:text-primary transition-colors">
                  Searching Algorithms
                </Link>
              </li>
              <li>
                <Link href="/basic_dsa" className="hover:text-primary transition-colors">
                  Data Structures
                </Link>
              </li>
              <li>
                <Link href="/graphs" className="hover:text-primary transition-colors">
                  Graph Algorithms
                </Link>
              </li>
              <li>
                <Link href="/trees" className="hover:text-primary transition-colors">
                  Tree Hierarchies
                </Link>
              </li>
            </ul>
          </div>

          {/* Popular Visualizers */}
          <div>
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4">
              Popular Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/sorting/quicksort" className="hover:text-primary transition-colors">
                  Quicksort
                </Link>
              </li>
              <li>
                <Link href="/sorting/merge_sort" className="hover:text-primary transition-colors">
                  Merge Sort
                </Link>
              </li>
              <li>
                <Link href="/basic_dsa/graph_list_matrix" className="hover:text-primary transition-colors">
                  Dijkstra Shortest Path
                </Link>
              </li>
              <li>
                <Link href="/basic_dsa/binary_tree" className="hover:text-primary transition-colors">
                  Binary Search Tree
                </Link>
              </li>
              <li>
                <Link href="/trees/avl_tree" className="hover:text-primary transition-colors">
                  AVL Tree Rotations
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors inline-flex items-center gap-1.5"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Repository</span>
                </a>
              </li>
              <li>
                <Link href="/sorting" className="hover:text-primary transition-colors">
                  Complexity Cheat Sheets
                </Link>
              </li>
              <li>
                <Link href="/basic_dsa/graph_list_matrix" className="hover:text-primary transition-colors">
                  Interactive Graph Lab
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>&copy; {new Date().getFullYear()} AlgoViz — Algorithm Visualization Lab. Open-source educational tool.</p>
          <p>Built with Next.js 14, TypeScript &amp; Tailwind CSS.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
