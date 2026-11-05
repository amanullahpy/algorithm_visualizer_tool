import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import SortingAlgorithmsPage from '../app/sorting/page';
import SearchingAlgorithmsPage from '../app/searching/page';
import TreesCategoryPage from '../app/trees/page';
import sitemap from '../app/sitemap';
import { SortingVisualizer } from '../components/visualizers/sorting/SortingVisualizer';
import { Step } from '../engine/types';

describe('Milestone M9: Category Hubs Modernization & Hero Visualizer Polish', () => {
  describe('Sorting Category Hub (/sorting)', () => {
    it('renders modern hero section with headline and CTAs', () => {
      const html = renderToString(<SortingAlgorithmsPage />);
      expect(html).toContain('Understand Sorting Algorithms.');
      expect(html).toContain('See How Datasets Align.');
      expect(html).toContain('Deterministic Sorting Workbench');
      expect(html).toContain('href="/searching"');
    });

    it('renders all 9 sorting algorithm cards with direct routes', () => {
      const html = renderToString(<SortingAlgorithmsPage />);
      const sortingRoutes = [
        '/sorting/bubble_sort',
        '/sorting/selection_sort',
        '/sorting/insertion_sort',
        '/sorting/merge_sort',
        '/sorting/quicksort',
        '/sorting/heap_sort',
        '/sorting/counting_sort',
        '/sorting/radix_sort',
        '/sorting/bucket_sort',
      ];

      sortingRoutes.forEach((route) => {
        expect(html).toContain(`href="${route}"`);
      });
    });

    it('renders asymptotic complexity snapshots and badges on cards', () => {
      const html = renderToString(<SortingAlgorithmsPage />);
      expect(html).toContain('O(n log n)');
      expect(html).toContain('O(n²)');
      expect(html).toContain('Comparison-Based');
      expect(html).toContain('Divide &amp; Conquer');
      expect(html).toContain('Non-Comparison');
    });

    it('renders filter pills for sorting classifications', () => {
      const html = renderToString(<SortingAlgorithmsPage />);
      expect(html).toContain('All Algorithms');
      expect(html).toContain('Comparison-Based');
      expect(html).toContain('Divide &amp; Conquer');
      expect(html).toContain('Non-Comparison');
      expect(html).toContain('In-Place (O(1) Space)');
      expect(html).toContain('Stable');
    });
  });

  describe('Searching Category Hub (/searching)', () => {
    it('renders modern hero section with headline and CTAs', () => {
      const html = renderToString(<SearchingAlgorithmsPage />);
      expect(html).toContain('Understand Searching Algorithms.');
      expect(html).toContain('Locate Data Instantly.');
      expect(html).toContain('Interactive Searching Workbench');
      expect(html).toContain('href="/sorting"');
    });

    it('renders all 9 searching algorithm cards with direct routes', () => {
      const html = renderToString(<SearchingAlgorithmsPage />);
      const searchingRoutes = [
        '/searching/linear_search',
        '/searching/binary_search',
        '/searching/jump_search',
        '/searching/interpolation_search',
        '/searching/exponential_search',
        '/searching/ternary_search',
        '/searching/fibonacci_search',
        '/searching/dfs',
        '/searching/bfs',
      ];

      searchingRoutes.forEach((route) => {
        expect(html).toContain(`href="${route}"`);
      });
    });

    it('renders algorithmic domain tags and complexity indicators', () => {
      const html = renderToString(<SearchingAlgorithmsPage />);
      expect(html).toContain('Sequential');
      expect(html).toContain('Divide &amp; Conquer');
      expect(html).toContain('Block-Stepping');
      expect(html).toContain('Graph Traversal');
      expect(html).toContain('O(log n)');
      expect(html).toContain('O(log log n)');
      expect(html).toContain('O(V + E)');
    });

    it('renders filter pills for search classifications', () => {
      const html = renderToString(<SearchingAlgorithmsPage />);
      expect(html).toContain('All Algorithms');
      expect(html).toContain('Linear &amp; Sequential');
      expect(html).toContain('Interval &amp; Halving');
      expect(html).toContain('Logarithmic O(log n)');
      expect(html).toContain('Graph &amp; Tree');
    });
  });

  describe('SortingVisualizer Embedded Variant & Bar Heights', () => {
    it('renders embedded variant without outer card border classes', () => {
      const htmlCard = renderToString(
        <SortingVisualizer initialArray={[30, 60, 90]} variant="card" />
      );
      expect(htmlCard).toContain('bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm');

      const htmlEmbedded = renderToString(
        <SortingVisualizer initialArray={[30, 60, 90]} variant="embedded" />
      );
      expect(htmlEmbedded).not.toContain('bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm');
    });

    it('renders proportional bar heights with dedicated bar tracks', () => {
      const html = renderToString(
        <SortingVisualizer initialArray={[10, 50, 100]} />
      );
      expect(html).toContain('data-testid="bars-container"');
      expect(html).toContain('data-testid="bar-item-0"');
      expect(html).toContain('data-testid="bar-item-1"');
      expect(html).toContain('data-testid="bar-item-2"');
      expect(html).toContain('10');
      expect(html).toContain('50');
      expect(html).toContain('100');
    });

    it('supports hiding inner explanation and legend for clean embedding', () => {
      const htmlClean = renderToString(
        <SortingVisualizer
          initialArray={[20, 40]}
          showExplanation={false}
          showLegend={false}
          variant="embedded"
        />
      );
      expect(htmlClean).not.toContain('data-testid="step-explanation"');
      expect(htmlClean).not.toContain('Comparing');
      expect(htmlClean).not.toContain('Swapping / Moving');
    });

    it('renders semantic bar styling for comparing, swapping, pivot, sorted, and default', () => {
      const mockStep: Step<number[]> = {
        stepIndex: 1,
        totalSteps: 5,
        type: 'compare',
        state: [15, 80],
        activeIndices: [0, 1],
        explanation: 'Comparing elements',
        metrics: { comparisons: 1, operations: 1 },
      };

      const html = renderToString(<SortingVisualizer currentStep={mockStep} />);
      expect(html).toContain('data-state="comparing"');
      expect(html).toContain('bg-accent-compare');
    });
  });

  describe('Trees Category Hub (/trees)', () => {
    it('renders all tree cards including Red-Black Tree and AVL Tree', () => {
      const html = renderToString(<TreesCategoryPage />);
      expect(html).toContain('Tree Structures');
      expect(html).toContain('Hierarchical Structures Hub');
      expect(html).toContain('Red-Black Tree');
      expect(html).toContain('href="/trees/red_black_tree"');
      expect(html).toContain('AVL Tree (Self-Balancing BST)');
      expect(html).toContain('href="/trees/avl_tree"');
      expect(html).toContain('Binary Search Tree (BST)');
      expect(html).toContain('href="/basic_dsa/binary_tree"');
      expect(html).toContain('B-Tree');
      expect(html).toContain('href="/basic_dsa/b_tree"');
    });

    it('renders Red-Black Tree complexity specifications and tag', () => {
      const html = renderToString(<TreesCategoryPage />);
      expect(html).toContain('Self-Balancing');
      expect(html).toContain('CLRS self-balancing binary search tree');
      expect(html).toContain('Linux kernel Completely Fair Scheduler (CFS)');
    });
  });

  describe('Sitemap Technical SEO Registry (sitemap.ts)', () => {
    it('generates complete sitemap with all 58 routes including the 10 expanded visualizer routes', () => {
      const entries = sitemap();
      expect(entries.length).toBe(58);

      const requiredExpandedRoutes = [
        'https://algoviztool.vercel.app/searching/sublist_search',
        'https://algoviztool.vercel.app/searching/binary_search_on_answer',
        'https://algoviztool.vercel.app/searching/two_pointers',
        'https://algoviztool.vercel.app/searching/sliding_window',
        'https://algoviztool.vercel.app/searching/hash_search',
        'https://algoviztool.vercel.app/trees/red_black_tree',
        'https://algoviztool.vercel.app/basic_dsa/trie',
        'https://algoviztool.vercel.app/basic_dsa/segment_tree',
        'https://algoviztool.vercel.app/basic_dsa/fenwick_tree',
        'https://algoviztool.vercel.app/basic_dsa/dsu',
      ];

      for (const route of requiredExpandedRoutes) {
        const found = entries.find((e) => e.url === route);
        expect(found, `Expected sitemap to contain ${route}`).toBeDefined();
        expect(found?.changeFrequency).toBe('monthly');
        expect(found?.priority).toBeGreaterThanOrEqual(0.75);
      }
    });
  });
});

