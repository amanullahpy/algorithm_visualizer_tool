'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowUpDown, CornerDownLeft, Sparkles, BookOpen } from 'lucide-react';

export interface SearchItem {
  id: string;
  name: string;
  category: 'Sorting' | 'Searching' | 'Data Structures' | 'Trees' | 'Graphs';
  path: string;
  description: string;
  complexity?: string;
  keywords: string[];
}

export const ALGORITHM_REGISTRY: SearchItem[] = [
  // Sorting Algorithms
  {
    id: 'bubble_sort',
    name: 'Bubble Sort',
    category: 'Sorting',
    path: '/sorting/bubble_sort',
    description: 'Repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order.',
    complexity: 'O(n²)',
    keywords: ['sorting', 'comparison', 'adjacent', 'swap', 'stable', 'elementary'],
  },
  {
    id: 'selection_sort',
    name: 'Selection Sort',
    category: 'Sorting',
    path: '/sorting/selection_sort',
    description: 'Finds the minimum element from the unsorted sub-array and places it at the beginning.',
    complexity: 'O(n²)',
    keywords: ['sorting', 'minimum', 'in-place', 'unstable', 'comparison'],
  },
  {
    id: 'insertion_sort',
    name: 'Insertion Sort',
    category: 'Sorting',
    path: '/sorting/insertion_sort',
    description: 'Builds the sorted array one element at a time by repeatedly shifting larger elements right.',
    complexity: 'O(n²)',
    keywords: ['sorting', 'shift', 'online', 'adaptive', 'stable', 'cards'],
  },
  {
    id: 'merge_sort',
    name: 'Merge Sort',
    category: 'Sorting',
    path: '/sorting/merge_sort',
    description: 'Divide-and-conquer algorithm that recursively divides the array in halves and merges them back in sorted order.',
    complexity: 'O(n log n)',
    keywords: ['sorting', 'divide and conquer', 'recursive', 'merge', 'stable', 'external'],
  },
  {
    id: 'quicksort',
    name: 'Quick Sort',
    category: 'Sorting',
    path: '/sorting/quicksort',
    description: 'Partitions the array around a chosen pivot element such that smaller elements are left and larger are right.',
    complexity: 'O(n log n)',
    keywords: ['sorting', 'pivot', 'partition', 'divide and conquer', 'lomuto', 'hoare'],
  },
  {
    id: 'heap_sort',
    name: 'Heap Sort',
    category: 'Sorting',
    path: '/sorting/heap_sort',
    description: 'Builds a binary max-heap from the input and repeatedly extracts the maximum to achieve sorted order.',
    complexity: 'O(n log n)',
    keywords: ['sorting', 'binary heap', 'max-heap', 'sift-down', 'in-place', 'priority queue'],
  },
  {
    id: 'counting_sort',
    name: 'Counting Sort',
    category: 'Sorting',
    path: '/sorting/counting_sort',
    description: 'Non-comparison integer sorting algorithm that tallies element frequencies in a frequency buffer.',
    complexity: 'O(n + k)',
    keywords: ['sorting', 'non-comparison', 'integer', 'frequency', 'linear time', 'distribution'],
  },
  {
    id: 'radix_sort',
    name: 'Radix Sort',
    category: 'Sorting',
    path: '/sorting/radix_sort',
    description: 'Non-comparison sort that processes digits positionally from least significant to most significant using counting sort.',
    complexity: 'O(d · (n + k))',
    keywords: ['sorting', 'non-comparison', 'digits', 'lsd', 'msd', 'bucket'],
  },
  {
    id: 'bucket_sort',
    name: 'Bucket Sort',
    category: 'Sorting',
    path: '/sorting/bucket_sort',
    description: 'Distributes elements across uniformly spaced buckets, sorts each bucket individually, and concatenates results.',
    complexity: 'O(n + k)',
    keywords: ['sorting', 'distribution', 'buckets', 'uniform', 'floating point'],
  },

  // Searching Algorithms
  {
    id: 'linear_search',
    name: 'Linear Search',
    category: 'Searching',
    path: '/searching/linear_search',
    description: 'Sequentially checks each element in the collection until the target key is found or list is exhausted.',
    complexity: 'O(n)',
    keywords: ['searching', 'sequential', 'unsorted', 'scan', 'brute force'],
  },
  {
    id: 'binary_search',
    name: 'Binary Search',
    category: 'Searching',
    path: '/searching/binary_search',
    description: 'Fast logarithmic search on sorted arrays by repeatedly halving the search interval via low, mid, and high pointers.',
    complexity: 'O(log n)',
    keywords: ['searching', 'sorted', 'divide and conquer', 'logarithmic', 'pointers', 'halving'],
  },
  {
    id: 'jump_search',
    name: 'Jump Search',
    category: 'Searching',
    path: '/searching/jump_search',
    description: 'Searches sorted arrays by hopping fixed block steps of size √n, then performing linear search backwards.',
    complexity: 'O(√n)',
    keywords: ['searching', 'sorted', 'block', 'sqrt', 'jumping', 'sub-linear'],
  },
  {
    id: 'interpolation_search',
    name: 'Interpolation Search',
    category: 'Searching',
    path: '/searching/interpolation_search',
    description: 'Estimates target position based on key value distribution in uniformly sorted arrays like looking up a dictionary.',
    complexity: 'O(log log n)',
    keywords: ['searching', 'uniform', 'proportional', 'formula', 'distribution'],
  },
  {
    id: 'exponential_search',
    name: 'Exponential Search',
    category: 'Searching',
    path: '/searching/exponential_search',
    description: 'Finds range containing target by doubling index powers of 2 (1, 2, 4, 8...), then applies binary search within range.',
    complexity: 'O(log n)',
    keywords: ['searching', 'unbounded', 'doubling', 'galloping', 'infinite array'],
  },
  {
    id: 'ternary_search',
    name: 'Ternary Search',
    category: 'Searching',
    path: '/searching/ternary_search',
    description: 'Divides sorted search space into three equal parts using two midpoints (mid1 and mid2) to narrow the range.',
    complexity: 'O(log₃ n)',
    keywords: ['searching', 'three-way', 'midpoints', 'unimodal', 'trisection'],
  },
  {
    id: 'fibonacci_search',
    name: 'Fibonacci Search',
    category: 'Searching',
    path: '/searching/fibonacci_search',
    description: 'Employs Fibonacci numbers to divide sorted arrays into uneven golden-ratio sections using only addition/subtraction.',
    complexity: 'O(log n)',
    keywords: ['searching', 'fibonacci', 'addition only', 'hardware friendly', 'golden ratio'],
  },
  {
    id: 'bfs_search',
    name: 'Breadth-First Search (BFS)',
    category: 'Searching',
    path: '/searching/bfs',
    description: 'Level-order graph and tree traversal exploring all immediate neighbors before descending deeper.',
    complexity: 'O(V + E)',
    keywords: ['searching', 'graph', 'queue', 'level order', 'shortest path unweighted'],
  },
  {
    id: 'dfs_search',
    name: 'Depth-First Search (DFS)',
    category: 'Searching',
    path: '/searching/dfs',
    description: 'Backtracking graph and tree traversal exploring as deep as possible along each branch before backtracking.',
    complexity: 'O(V + E)',
    keywords: ['searching', 'graph', 'stack', 'recursion', 'backtracking', 'topological'],
  },

  // Data Structures
  {
    id: 'array',
    name: 'Array',
    category: 'Data Structures',
    path: '/basic_dsa/array',
    description: 'Contiguous memory collection offering O(1) random access by index, element shifting on insert/delete, and linear search.',
    complexity: 'Access O(1)',
    keywords: ['data structures', 'contiguous', 'index', 'insert shift', 'delete shift', 'random access', 'buffer'],
  },
  {
    id: 'linked_list',
    name: 'Singly Linked List',
    category: 'Data Structures',
    path: '/basic_dsa/linked_list',
    description: 'Linear sequence of data nodes where each node points to the next node in dynamic heap memory.',
    complexity: 'Insert O(1)',
    keywords: ['data structures', 'nodes', 'pointers', 'head', 'tail', 'dynamic memory'],
  },
  {
    id: 'doubly_linked_list',
    name: 'Doubly Linked List',
    category: 'Data Structures',
    path: '/basic_dsa/doubly_linked_list',
    description: 'Bidirectional linked list nodes maintaining both next and prev pointers for two-way traversal and O(1) removal.',
    complexity: 'Insert/Delete O(1)',
    keywords: ['data structures', 'bidirectional', 'prev pointer', 'next pointer', 'deque'],
  },
  {
    id: 'stack',
    name: 'Stack',
    category: 'Data Structures',
    path: '/basic_dsa/stack',
    description: 'LIFO (Last-In, First-Out) data structure with push, pop, and peek operations.',
    complexity: 'Push/Pop O(1)',
    keywords: ['data structures', 'lifo', 'push', 'pop', 'call stack', 'undo'],
  },
  {
    id: 'queue',
    name: 'Queue',
    category: 'Data Structures',
    path: '/basic_dsa/queue',
    description: 'FIFO (First-In, First-Out) sequential container with enqueue at rear and dequeue at front.',
    complexity: 'Enqueue/Dequeue O(1)',
    keywords: ['data structures', 'fifo', 'enqueue', 'dequeue', 'buffer', 'messaging'],
  },
  {
    id: 'circular_queue',
    name: 'Circular Queue',
    category: 'Data Structures',
    path: '/basic_dsa/circular_queue',
    description: 'Fixed-capacity ring buffer where front and rear pointers wrap around modulo capacity, eliminating wasted space.',
    complexity: 'O(1) all ops',
    keywords: ['data structures', 'ring buffer', 'modulo', 'circular', 'fixed size', 'producer consumer'],
  },
  {
    id: 'priority_queue',
    name: 'Priority Queue',
    category: 'Data Structures',
    path: '/basic_dsa/priority_queue',
    description: 'Heap-backed queue serving elements by priority rank using binary max-heap or min-heap with sift-up/down.',
    complexity: 'Insert/Extract O(log n)',
    keywords: ['data structures', 'binary heap', 'priority', 'sift up', 'sift down', 'dijkstra', 'scheduler'],
  },
  {
    id: 'hash_table',
    name: 'Hash Table',
    category: 'Data Structures',
    path: '/basic_dsa/hash_table',
    description: 'Key-value map computing hash codes into bucket indices with collision resolution via chaining or open addressing.',
    complexity: 'Average O(1)',
    keywords: ['data structures', 'hash code', 'buckets', 'collision', 'chaining', 'lookup'],
  },
  {
    id: 'graph_list_matrix',
    name: 'Graph Representation',
    category: 'Graphs',
    path: '/basic_dsa/graph_list_matrix',
    description: 'Interactive graph topology visualizer comparing Adjacency List and Adjacency Matrix with Dijkstra shortest path.',
    complexity: 'V² or V + E',
    keywords: ['graphs', 'adjacency list', 'adjacency matrix', 'vertices', 'edges', 'dijkstra', 'weights'],
  },

  // Trees
  {
    id: 'binary_tree',
    name: 'Binary Search Tree (BST)',
    category: 'Trees',
    path: '/basic_dsa/binary_tree',
    description: 'Binary tree obeying the BST invariant: left subtree keys < node key < right subtree keys, with tree traversals.',
    complexity: 'Average O(log n)',
    keywords: ['trees', 'bst', 'inorder', 'preorder', 'postorder', 'binary search'],
  },
  {
    id: 'avl_tree',
    name: 'AVL Tree (Self-Balancing)',
    category: 'Trees',
    path: '/trees/avl_tree',
    description: 'Self-balancing BST strictly enforcing balance factor |height(left) - height(right)| ≤ 1 via LL, RR, LR, and RL rotations.',
    complexity: 'Guaranteed O(log n)',
    keywords: ['trees', 'self-balancing', 'rotations', 'balance factor', 'avl', 'adelson-velsky', 'height-balanced'],
  },
  {
    id: 'b_tree',
    name: 'B-Tree',
    category: 'Trees',
    path: '/basic_dsa/b_tree',
    description: 'Self-balancing multiway search tree optimized for systems reading and writing large blocks of disk memory.',
    complexity: 'O(log n)',
    keywords: ['trees', 'multiway', 'database index', 'disk', 'branching', 'order'],
  },

  // Hubs
  {
    id: 'sorting_hub',
    name: 'Sorting Algorithms Hub',
    category: 'Sorting',
    path: '/sorting',
    description: 'Comprehensive directory and comparison matrix for all 9 sorting algorithms in AlgoViz.',
    keywords: ['hub', 'sorting', 'overview', 'comparison', 'catalog'],
  },
  {
    id: 'searching_hub',
    name: 'Searching Algorithms Hub',
    category: 'Searching',
    path: '/searching',
    description: 'Comprehensive directory and interactive guide for all 9 searching algorithms.',
    keywords: ['hub', 'searching', 'overview', 'comparison', 'catalog'],
  },
  {
    id: 'dsa_hub',
    name: 'Data Structures Hub',
    category: 'Data Structures',
    path: '/basic_dsa',
    description: 'Complete catalog of fundamental data structures: arrays, linked lists, stacks, queues, trees, and graphs.',
    keywords: ['hub', 'data structures', 'dsa', 'catalog'],
  },
];

const CATEGORIES = ['All', 'Sorting', 'Searching', 'Data Structures', 'Trees', 'Graphs'] as const;

export interface GlobalSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

function useSafeRouter() {
  try {
    return useRouter();
  } catch {
    return null;
  }
}

export const GlobalSearchDialog: React.FC<GlobalSearchDialogProps> = ({ isOpen, onClose }) => {
  const router = useSafeRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  // Auto-focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filter items matching query and category
  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALGORITHM_REGISTRY.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;

      // Partial / fuzzy match across name, category, description, and keywords
      const nameMatch = item.name.toLowerCase().includes(q);
      const catMatch = item.category.toLowerCase().includes(q);
      const descMatch = item.description.toLowerCase().includes(q);
      const keywordMatch = item.keywords.some((k) => k.toLowerCase().includes(q));

      return nameMatch || catMatch || descMatch || keywordMatch;
    });
  }, [query, selectedCategory]);

  // Reset selected index when filtered results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredResults.length, selectedCategory]);

  // Keep selected element visible in scroll container
  useEffect(() => {
    if (resultsContainerRef.current) {
      const activeEl = resultsContainerRef.current.querySelector<HTMLElement>(
        `[data-search-index="${selectedIndex}"]`
      );
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);

  const handleSelect = useCallback(
    (item: SearchItem) => {
      onClose();
      if (router && typeof router.push === 'function') {
        router.push(item.path);
      } else if (typeof window !== 'undefined') {
        window.location.href = item.path;
      }
    },
    [onClose, router]
  );

  // Keyboard navigation within modal
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filteredResults.length === 0 ? 0 : (prev + 1) % filteredResults.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filteredResults.length === 0 ? 0 : (prev - 1 + filteredResults.length) % filteredResults.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredResults.length > 0 && filteredResults[selectedIndex]) {
        handleSelect(filteredResults[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  // Substring highlight helper
  const renderHighlighted = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark key={i} className="bg-primary/20 text-primary font-bold px-0.5 rounded-xs">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Algorithm search"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-overlay backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-border bg-surface gap-3">
          <Search className="h-5 w-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search algorithms, data structures, complexity..."
            className="flex-1 bg-transparent text-sm sm:text-base text-text-primary placeholder:text-text-muted focus:outline-none"
            aria-autocomplete="list"
            aria-controls="search-results-list"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-text-muted hover:text-text-primary p-1 rounded-md"
              aria-label="Clear query"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono text-text-muted bg-background border border-border rounded">
            ESC
          </kbd>
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-border bg-surface/50 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-xs rounded-full whitespace-nowrap font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div
          ref={resultsContainerRef}
          id="search-results-list"
          role="listbox"
          className="flex-1 overflow-y-auto p-2 space-y-1 divide-y divide-border/40"
        >
          {filteredResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center text-text-muted">
              <Search className="h-8 w-8 mb-2 opacity-40 text-primary" />
              <p className="text-sm font-medium text-text-primary">No algorithms found</p>
              <p className="text-xs text-text-secondary mt-1">
                Try searching for a different keyword like &quot;heap&quot;, &quot;tree&quot;, &quot;binary&quot;, or &quot;sort&quot;.
              </p>
            </div>
          ) : (
            filteredResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  data-search-index={idx}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-start justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-primary/10 border-l-4 border-primary pl-2.5'
                      : 'hover:bg-surface-hover border-l-4 border-transparent'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 pr-3">
                    <div
                      className={`p-2 rounded-md shrink-0 mt-0.5 ${
                        isSelected ? 'bg-primary text-primary-foreground' : 'bg-surface border border-border text-primary'
                      }`}
                    >
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-text-primary">
                          {renderHighlighted(item.name, query)}
                        </span>
                        <span className="px-1.5 py-0.5 text-[10px] rounded font-medium bg-surface border border-border text-text-muted">
                          {item.category}
                        </span>
                        {item.complexity && (
                          <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-accent-sorted/10 text-accent-sorted border border-accent-sorted/20">
                            {item.complexity}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-secondary mt-1 line-clamp-1">
                        {renderHighlighted(item.description, query)}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center pt-1 text-text-muted">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-primary bg-primary/15 px-2 py-0.5 rounded">
                        <span>Select</span>
                        <CornerDownLeft className="h-3 w-3" />
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-surface/70 text-[11px] text-text-muted select-none">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ArrowUpDown className="h-3 w-3" />
              <span>Navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" />
              <span>Open</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1 py-0.2 bg-background border border-border rounded text-[10px]">ESC</kbd>
              <span>Close</span>
            </span>
          </div>
          <span className="flex items-center gap-1 text-primary">
            <Sparkles className="h-3 w-3" />
            <span>{`${filteredResults.length} algorithms`}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchDialog;
