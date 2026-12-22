"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/common/Footer';
import {
  ArrowUpDown,
  BarChart3,
  Sliders,
  ArrowRight,
  GitBranch,
  Zap,
  Layers,
  Hash,
  Binary,
  Clock,
  Sparkles,
  Eye,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Cpu,
  BookmarkCheck,
  Filter,
} from 'lucide-react';

export default function SortingAlgorithmsPage() {
  const [activeTab, setActiveTab] = useState('algorithms');
  const [activeFilter, setActiveFilter] = useState('all');

  const algorithms = [
    {
      name: 'Bubble Sort',
      path: '/sorting/bubble_sort',
      category: 'Comparison',
      tag: 'Comparison-Based',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <ArrowUpDown className="w-5 h-5 text-accent-compare" />,
      description: 'Iteratively compares adjacent elements and swaps them if out of order until the entire list is sorted.',
      useCase: 'Educational instruction and verifying nearly-sorted inputs in O(n) time.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: true,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place', 'stable'],
    },
    {
      name: 'Selection Sort',
      path: '/sorting/selection_sort',
      category: 'Comparison',
      tag: 'Selection',
      tagColor: 'text-accent-pivot bg-accent-pivot/10 border-accent-pivot/20',
      icon: <Sliders className="w-5 h-5 text-accent-pivot" />,
      description: 'Divides input into sorted and unsorted segments, repeatedly finding the minimum element to append to the sorted segment.',
      useCase: 'Systems where writing to flash or EEPROM is significantly more costly than reads.',
      complexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
    {
      name: 'Insertion Sort',
      path: '/sorting/insertion_sort',
      category: 'Comparison',
      tag: 'Incremental',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <ArrowRight className="w-5 h-5 text-primary" />,
      description: 'Builds sorted output one element at a time by shifting elements greater than current key to the right.',
      useCase: 'Small lists (n ≤ 32), online continuous data feeds, and base case in Timsort.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: true,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place', 'stable'],
    },
    {
      name: 'Merge Sort',
      path: '/sorting/merge_sort',
      category: 'Divide & Conquer',
      tag: 'Divide & Conquer',
      tagColor: 'text-accent-active bg-accent-active/10 border-accent-active/20',
      icon: <GitBranch className="w-5 h-5 text-accent-active" />,
      description: 'Recursively bisects the array, sorts each half, and merges the sorted sublists back in linear time.',
      useCase: 'External sorting of massive disk-bound files, linked lists, and guaranteed O(n log n).',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'comparison', 'divide_conquer', 'stable'],
    },
    {
      name: 'Quicksort',
      path: '/sorting/quicksort',
      category: 'Divide & Conquer',
      tag: 'Divide & Conquer',
      tagColor: 'text-accent-swap bg-accent-swap/10 border-accent-swap/20',
      icon: <Zap className="w-5 h-5 text-accent-swap" />,
      description: 'Selects a pivot element and partitions the array into sub-arrays of lesser and greater values.',
      useCase: 'General-purpose in-memory sorting with exceptional CPU cache locality.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'divide_conquer', 'in_place'],
    },
    {
      name: 'Heap Sort',
      path: '/sorting/heap_sort',
      category: 'Tree-Based',
      tag: 'Tree-Based',
      tagColor: 'text-accent-pivot bg-accent-pivot/10 border-accent-pivot/20',
      icon: <Layers className="w-5 h-5 text-accent-pivot" />,
      description: 'Transforms the array into a binary max-heap in-place, then repeatedly extracts the root maximum.',
      useCase: 'Embedded microcontrollers needing guaranteed O(n log n) without memory allocation.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
    {
      name: 'Counting Sort',
      path: '/sorting/counting_sort',
      category: 'Non-Comparison',
      tag: 'Non-Comparison',
      tagColor: 'text-accent-sorted bg-accent-sorted/10 border-accent-sorted/20',
      icon: <Hash className="w-5 h-5 text-accent-sorted" />,
      description: 'Tabulates frequencies of distinct integer values and uses prefix sums to place items directly in order.',
      useCase: 'Dense integer distributions where key range k is comparable to or smaller than n.',
      complexity: { best: 'O(n+k)', average: 'O(n+k)', worst: 'O(n+k)', space: 'O(k)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'non_comparison', 'stable'],
    },
    {
      name: 'Radix Sort',
      path: '/sorting/radix_sort',
      category: 'Non-Comparison',
      tag: 'Non-Comparison',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Binary className="w-5 h-5 text-primary" />,
      description: 'Processes integer digits or string keys position-by-position using stable counting sort passes.',
      useCase: 'Fixed-width numeric identifiers, IP addresses, and building suffix arrays.',
      complexity: { best: 'O(nk)', average: 'O(nk)', worst: 'O(nk)', space: 'O(n+k)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'non_comparison', 'stable'],
    },
    {
      name: 'Bucket Sort',
      path: '/sorting/bucket_sort',
      category: 'Distribution',
      tag: 'Distribution',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <BarChart3 className="w-5 h-5 text-accent-compare" />,
      description: 'Distributes elements into uniformly spaced buckets, sorts each bucket, and concatenates results.',
      useCase: 'Floating-point values uniformly distributed over a known real-number range.',
      complexity: { best: 'O(n+k)', average: 'O(n)', worst: 'O(n²)', space: 'O(n+k)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'non_comparison', 'stable'],
    },
    {
      name: 'Shell Sort',
      path: '/sorting/shell_sort',
      category: 'Comparison',
      tag: 'Diminishing Stride',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Layers className="w-5 h-5 text-primary" />,
      description: 'Sorts distant pairs using a diminishing gap sequence, accelerating final insertion passes.',
      useCase: 'Embedded systems with strict stack constraints and medium datasets.',
      complexity: { best: 'O(n log n)', average: 'O(n^(4/3))', worst: 'O(n²)', space: 'O(1)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
    {
      name: 'TimSort',
      path: '/sorting/tim_sort',
      category: 'Hybrid',
      tag: 'Adaptive Hybrid',
      tagColor: 'text-accent-sorted bg-accent-sorted/10 border-accent-sorted/20',
      icon: <Zap className="w-5 h-5 text-accent-sorted" />,
      description: 'Combines merge sort and binary insertion sort to exploit natural ordered runs in real-world data.',
      useCase: 'Standard library default in Python, Java, Android, and V8 JavaScript.',
      complexity: { best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'comparison', 'stable'],
    },
    {
      name: 'Comb Sort',
      path: '/sorting/comb_sort',
      category: 'Comparison',
      tag: 'Turtle Elimination',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <Sliders className="w-5 h-5 text-accent-compare" />,
      description: 'Shrinks gap by 1.3 each pass to rapidly eliminate small values trapped near the end of the array.',
      useCase: 'Fast in-place sorting without recursion overhead.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(1)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
    {
      name: 'Cocktail Shaker Sort',
      path: '/sorting/cocktail_shaker_sort',
      category: 'Comparison',
      tag: 'Bidirectional Bubble',
      tagColor: 'text-accent-pivot bg-accent-pivot/10 border-accent-pivot/20',
      icon: <ArrowUpDown className="w-5 h-5 text-accent-pivot" />,
      description: 'Alternates forward and backward bubbling passes with contracting boundaries from both ends.',
      useCase: 'Nearly sorted arrays with misplaced elements near both ends.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: true,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place', 'stable'],
    },
    {
      name: 'Gnome Sort',
      path: '/sorting/gnome_sort',
      category: 'Comparison',
      tag: 'Single Pointer',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <ArrowRight className="w-5 h-5 text-primary" />,
      description: 'Single-pointer sort stepping forward on ordered items and swapping backward on inversions.',
      useCase: 'Tiny microcontrollers with extremely limited program ROM space.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: true,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place', 'stable'],
    },
    {
      name: 'Cycle Sort',
      path: '/sorting/cycle_sort',
      category: 'Comparison',
      tag: 'Write-Optimal',
      tagColor: 'text-accent-swap bg-accent-swap/10 border-accent-swap/20',
      icon: <Clock className="w-5 h-5 text-accent-swap" />,
      description: 'Theoretically minimizes memory writes (≤ n-1 writes) by rotating elements along permutation cycles.',
      useCase: 'Flash memory and EEPROM where write cycles physically degrade memory longevity.',
      complexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
    {
      name: 'Pigeonhole Sort',
      path: '/sorting/pigeonhole_sort',
      category: 'Non-Comparison',
      tag: 'Slot Distribution',
      tagColor: 'text-accent-compare bg-accent-compare/10 border-accent-compare/20',
      icon: <Hash className="w-5 h-5 text-accent-compare" />,
      description: 'Assigns elements to discrete range-indexed pigeonholes followed by linear sequential collection.',
      useCase: 'Dense integer data where key range is roughly comparable to array length.',
      complexity: { best: 'O(n+range)', average: 'O(n+range)', worst: 'O(n+range)', space: 'O(range)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'non_comparison', 'stable'],
    },
    {
      name: 'Tree Sort',
      path: '/sorting/tree_sort',
      category: 'Comparison',
      tag: 'BST In-Order',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <GitBranch className="w-5 h-5 text-primary" />,
      description: 'Inserts elements into a Binary Search Tree and performs an in-order traversal to emit sorted keys.',
      useCase: 'Streaming feeds requiring simultaneous dynamic search indexing and sorted emission.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(n)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'comparison', 'stable'],
    },
    {
      name: 'Strand Sort',
      path: '/sorting/strand_sort',
      category: 'Comparison',
      tag: 'Strand Merge',
      tagColor: 'text-accent-active bg-accent-active/10 border-accent-active/20',
      icon: <Layers className="w-5 h-5 text-accent-active" />,
      description: 'Repeatedly pulls greedy non-decreasing sub-lists from an unsorted pool and merges them into sorted output.',
      useCase: 'Naturally suited for linked lists due to O(1) pointer splicing.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(n)' },
      stable: true,
      inPlace: false,
      filters: ['all', 'comparison', 'stable'],
    },
    {
      name: 'Pancake Sort',
      path: '/sorting/pancake_sort',
      category: 'Comparison',
      tag: 'Prefix Reversal',
      tagColor: 'text-accent-pivot bg-accent-pivot/10 border-accent-pivot/20',
      icon: <Sliders className="w-5 h-5 text-accent-pivot" />,
      description: 'Sorts strictly through prefix reversals ("spatula flips") within at most 2n - 3 operations.',
      useCase: 'Combinatorial prefix mathematics and genome synteny block reversal analysis.',
      complexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
    {
      name: 'Stooge Sort',
      path: '/sorting/stooge_sort',
      category: 'Divide & Conquer',
      tag: 'Overlapping 2/3',
      tagColor: 'text-accent-swap bg-accent-swap/10 border-accent-swap/20',
      icon: <Clock className="w-5 h-5 text-accent-swap" />,
      description: 'Recursive algorithm sorting first 2/3, last 2/3, and first 2/3 overlapping partitions with O(n^2.71) time.',
      useCase: 'Theoretical computer science education illustrating Master Theorem recursion bounds.',
      complexity: { best: 'O(n^2.71)', average: 'O(n^2.71)', worst: 'O(n^2.71)', space: 'O(log n)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'divide_conquer', 'in_place'],
    },
    {
      name: 'Introsort',
      path: '/sorting/intro_sort',
      category: 'Hybrid',
      tag: 'Triple Hybrid',
      tagColor: 'text-primary bg-primary/10 border-primary/20',
      icon: <Zap className="w-5 h-5 text-primary" />,
      description: 'Begins with Quick Sort, falls back to Heap Sort when depth exceeds 2*floor(log2(n)), and uses Insertion Sort for small slices.',
      useCase: 'C++ std::sort in libstdc++ and modern high-throughput system runtimes.',
      complexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(log n)' },
      stable: false,
      inPlace: true,
      filters: ['all', 'comparison', 'in_place'],
    },
  ];

  const filterOptions = [
    { id: 'all', label: 'All Algorithms', count: algorithms.length },
    { id: 'comparison', label: 'Comparison-Based', count: algorithms.filter(a => a.filters.includes('comparison')).length },
    { id: 'divide_conquer', label: 'Divide & Conquer', count: algorithms.filter(a => a.filters.includes('divide_conquer')).length },
    { id: 'non_comparison', label: 'Non-Comparison', count: algorithms.filter(a => a.filters.includes('non_comparison')).length },
    { id: 'in_place', label: 'In-Place (O(1) Space)', count: algorithms.filter(a => a.filters.includes('in_place')).length },
    { id: 'stable', label: 'Stable', count: algorithms.filter(a => a.filters.includes('stable')).length },
  ];

  const filteredAlgorithms = algorithms.filter((algo) =>
    activeFilter === 'all' ? true : algo.filters.includes(activeFilter)
  );

  const complexityData = [
    { name: 'Bubble Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes', inPlace: 'Yes' },
    { name: 'Selection Sort', best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No', inPlace: 'Yes' },
    { name: 'Insertion Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes', inPlace: 'Yes' },
    { name: 'Merge Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes', inPlace: 'No' },
    { name: 'Quicksort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: 'No', inPlace: 'Yes' },
    { name: 'Heap Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: 'No', inPlace: 'Yes' },
    { name: 'Counting Sort', best: 'O(n+k)', average: 'O(n+k)', worst: 'O(n+k)', space: 'O(k)', stable: 'Yes', inPlace: 'No' },
    { name: 'Radix Sort', best: 'O(nk)', average: 'O(nk)', worst: 'O(nk)', space: 'O(n+k)', stable: 'Yes', inPlace: 'No' },
    { name: 'Bucket Sort', best: 'O(n+k)', average: 'O(n)', worst: 'O(n²)', space: 'O(n+k)', stable: 'Yes', inPlace: 'No' },
    { name: 'Shell Sort', best: 'O(n log n)', average: 'O(n^(4/3))', worst: 'O(n²)', space: 'O(1)', stable: 'No', inPlace: 'Yes' },
    { name: 'TimSort', best: 'O(n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes', inPlace: 'No' },
    { name: 'Comb Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(1)', stable: 'No', inPlace: 'Yes' },
    { name: 'Cocktail Shaker Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes', inPlace: 'Yes' },
    { name: 'Gnome Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'Yes', inPlace: 'Yes' },
    { name: 'Cycle Sort', best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No', inPlace: 'Yes' },
    { name: 'Pigeonhole Sort', best: 'O(n+range)', average: 'O(n+range)', worst: 'O(n+range)', space: 'O(range)', stable: 'Yes', inPlace: 'No' },
    { name: 'Tree Sort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(n)', stable: 'Yes', inPlace: 'No' },
    { name: 'Strand Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(n)', stable: 'Yes', inPlace: 'No' },
    { name: 'Pancake Sort', best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: 'No', inPlace: 'Yes' },
    { name: 'Stooge Sort', best: 'O(n^2.71)', average: 'O(n^2.71)', worst: 'O(n^2.71)', space: 'O(log n)', stable: 'No', inPlace: 'Yes' },
    { name: 'Introsort', best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(log n)', stable: 'No', inPlace: 'Yes' },
  ];

  const stabilityData = [
    {
      name: 'Bubble Sort',
      stable: true,
      inPlace: true,
      mechanism: 'Adjacent swap only occurs when element is strictly greater (A[i] > A[i+1]), preserving relative order.',
    },
    {
      name: 'Selection Sort',
      stable: false,
      inPlace: true,
      mechanism: 'Long-distance minimum swap can jump over identical elements, altering their original relative positions.',
    },
    {
      name: 'Insertion Sort',
      stable: true,
      inPlace: true,
      mechanism: 'Elements are shifted strictly rightward and inserted before elements greater than the key, preserving order.',
    },
    {
      name: 'Merge Sort',
      stable: true,
      inPlace: false,
      mechanism: 'During merge pass, left-subarray item is chosen on tie (L[i] <= R[j]), ensuring strict preservation.',
    },
    {
      name: 'Quicksort',
      stable: false,
      inPlace: true,
      mechanism: 'Lomuto and Hoare partitioning schemes exchange elements across pivot boundary, disrupting stability.',
    },
    {
      name: 'Heap Sort',
      stable: false,
      inPlace: true,
      mechanism: 'Binary heap sift-down operations reorder equal keys during tree heapification and root extractions.',
    },
    {
      name: 'Counting Sort',
      stable: true,
      inPlace: false,
      mechanism: 'Iterating through the input array backwards while decrementing prefix counts guarantees stability.',
    },
    {
      name: 'Radix Sort',
      stable: true,
      inPlace: false,
      mechanism: 'Relies directly on the stability of each underlying digit pass (e.g. counting sort) to remain valid.',
    },
    {
      name: 'Bucket Sort',
      stable: true,
      inPlace: false,
      mechanism: 'Preserves stability as long as individual buckets are sorted with a stable sorting algorithm (e.g., insertion sort).',
    },
  ];

  const applications = [
    {
      name: 'Quicksort',
      title: 'V8 & JavaScript Engines',
      description: 'Used for primitive sorting in high-performance runtimes due to superior hardware cache line utilization and tiny memory footprint.',
      icon: <Zap className="w-5 h-5 text-accent-swap" />,
      category: 'Runtimes & Compilers',
    },
    {
      name: 'Merge Sort',
      title: 'Database Polyphase Merges',
      description: 'Forms the backbone of relational DBMS query engines (PostgreSQL, MySQL) for external sorting of multi-gigabyte query result sets.',
      icon: <GitBranch className="w-5 h-5 text-accent-active" />,
      category: 'Database Engines',
    },
    {
      name: 'Heap Sort',
      title: 'Operating System Kernels',
      description: 'Employed in the Linux kernel (lib/sort.c) where deterministic O(n log n) runtime and O(1) non-allocating stack space are strictly mandated.',
      icon: <Layers className="w-5 h-5 text-accent-pivot" />,
      category: 'Operating Systems',
    },
    {
      name: 'Insertion Sort',
      title: 'Adaptive Hybrid Sorters',
      description: 'Serves as the fast terminal base case in hybrid algorithms like Timsort (Python, Java) and Introsort (C++ std::sort) for partitions ≤ 32.',
      icon: <ArrowRight className="w-5 h-5 text-primary" />,
      category: 'Standard Libraries',
    },
    {
      name: 'Radix Sort',
      title: 'Network IP Routing Tables',
      description: 'Quickly sorts 32-bit IPv4 and 128-bit IPv6 packet prefixes in router memory for line-rate packet classification and forwarding.',
      icon: <Binary className="w-5 h-5 text-primary" />,
      category: 'Computer Networks',
    },
    {
      name: 'Counting Sort',
      title: 'Image Histogram Equalization',
      description: 'Rapidly tallies 8-bit (0-255) pixel intensities in graphics shaders and medical radiography image pipelines in linear time.',
      icon: <Hash className="w-5 h-5 text-accent-sorted" />,
      category: 'Computer Vision',
    },
  ];

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans selection:bg-primary/20">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden border-b border-border">
        {/* Subtle radial background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[320px] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border text-xs font-medium text-text-secondary mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Deterministic Sorting Workbench</span>
            <span className="w-1.5 h-1.5 rounded-full bg-accent-sorted" />
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-text-primary max-w-4xl mx-auto leading-[1.15] mb-5">
            Understand Sorting Algorithms.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-compare">
              See How Datasets Align.
            </span>
          </h1>

          {/* Description */}
          <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed mb-8">
            Compare comparison-based, divide-and-conquer, and non-comparison sorting algorithms with deterministic playback, live pointer tracking, and real-time complexity analysis.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="#explore"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-primary-foreground font-semibold text-sm transition-all shadow-sm"
            >
              <span>Explore Visualizers</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/searching"
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-surface hover:bg-surface-hover border border-border text-text-primary font-medium text-sm transition-all"
            >
              <span>Searching Algorithms</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main id="explore" className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 max-w-7xl flex-1">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-center gap-2 mb-10 p-1 bg-surface border border-border rounded-xl max-w-lg mx-auto shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('algorithms')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'algorithms'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Algorithms</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('complexity')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'complexity'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Complexity</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stability')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'stability'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Stability</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'applications'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>Applications</span>
          </button>
        </div>

        {/* 1. Algorithms Tab */}
        {activeTab === 'algorithms' && (
          <div className="space-y-8">
            <div className="text-center max-w-xl mx-auto mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Choose an Algorithm to Visualize
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Launch interactive workspace with step scrubbing, live pseudocode, and state metrics.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto mb-8">
              {filterOptions.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    activeFilter === f.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                      : 'bg-surface hover:bg-surface-hover border-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                      activeFilter === f.id
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-surface-hover text-text-muted'
                    }`}
                  >
                    {f.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Algorithm Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAlgorithms.map((algo) => (
                <Link
                  key={algo.name}
                  href={algo.path}
                  className="group relative flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all duration-200"
                >
                  <div>
                    {/* Header: Icon, Name & Tag */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-surface border border-border group-hover:border-primary/30 group-hover:scale-105 transition-all">
                          {algo.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-base text-text-primary group-hover:text-primary transition-colors">
                            {algo.name}
                          </h3>
                          <span
                            className={`inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-md border mt-0.5 ${algo.tagColor}`}
                          >
                            {algo.tag}
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted group-hover:text-primary group-hover:border-primary/30 transition-all shrink-0">
                        <Eye className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-text-secondary leading-relaxed mb-4 line-clamp-3">
                      {algo.description}
                    </p>
                  </div>

                  {/* Footer / Complexity Snapshot */}
                  <div className="pt-3 border-t border-border mt-auto">
                    <div className="flex items-center justify-between text-[11px] font-mono text-text-muted mb-2">
                      <span>Worst: <strong className="text-text-primary">{algo.complexity.worst}</strong></span>
                      <span>Avg: <strong className="text-text-secondary">{algo.complexity.average}</strong></span>
                      <span>Space: <strong className="text-primary">{algo.complexity.space}</strong></span>
                    </div>

                    <div className="text-[11px] text-text-secondary truncate">
                      <span className="font-semibold text-text-primary">Best for: </span>
                      {algo.useCase}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 2. Complexity Tab */}
        {activeTab === 'complexity' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Asymptotic Complexity Matrix
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Compare theoretical runtime performance across best, average, and worst-case scenarios.
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-surface border-b border-border text-text-secondary font-semibold">
                      <th className="p-3.5 sm:p-4">Algorithm</th>
                      <th className="p-3.5 sm:p-4">Best Case</th>
                      <th className="p-3.5 sm:p-4">Average Case</th>
                      <th className="p-3.5 sm:p-4">Worst Case</th>
                      <th className="p-3.5 sm:p-4">Auxiliary Space</th>
                      <th className="p-3.5 sm:p-4">Stable</th>
                      <th className="p-3.5 sm:p-4">In-Place</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {complexityData.map((item) => (
                      <tr
                        key={item.name}
                        className="hover:bg-surface-hover/50 transition-colors"
                      >
                        <td className="p-3.5 sm:p-4 font-semibold text-text-primary">
                          <Link href={`/sorting/${item.name.toLowerCase().replace(/\s+/g, '_')}`} className="hover:text-primary transition-colors">
                            {item.name}
                          </Link>
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono font-medium text-accent-sorted">
                          {item.best}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-text-secondary">
                          {item.average}
                        </td>
                        <td className={`p-3.5 sm:p-4 font-mono font-medium ${item.worst.includes('²') ? 'text-accent-swap' : 'text-accent-sorted'}`}>
                          {item.worst}
                        </td>
                        <td className="p-3.5 sm:p-4 font-mono text-primary font-semibold">
                          {item.space}
                        </td>
                        <td className="p-3.5 sm:p-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                              item.stable === 'Yes'
                                ? 'bg-accent-sorted/10 text-accent-sorted border-accent-sorted/20'
                                : 'bg-surface text-text-muted border-border'
                            }`}
                          >
                            {item.stable}
                          </span>
                        </td>
                        <td className="p-3.5 sm:p-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                              item.inPlace === 'Yes'
                                ? 'bg-primary/10 text-primary border-primary/20'
                                : 'bg-surface text-text-muted border-border'
                            }`}
                          >
                            {item.inPlace}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. Stability & In-Place Tab */}
        {activeTab === 'stability' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Algorithm Stability & Memory Model
              </h2>
              <p className="text-sm text-text-muted mt-2">
                A sorting algorithm is stable if it preserves the relative order of records with equal keys.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {stabilityData.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:shadow-xs transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-base text-text-primary">
                        {item.name}
                      </h3>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border uppercase tracking-wider ${
                            item.stable
                              ? 'bg-accent-sorted/10 text-accent-sorted border-accent-sorted/20'
                              : 'bg-accent-swap/10 text-accent-swap border-accent-swap/20'
                          }`}
                        >
                          {item.stable ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          {item.stable ? 'Stable' : 'Unstable'}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border uppercase tracking-wider ${
                            item.inPlace
                              ? 'bg-primary/10 text-primary border-primary/20'
                              : 'bg-surface text-text-muted border-border'
                          }`}
                        >
                          {item.inPlace ? 'In-Place' : 'Out-of-Place'}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-text-secondary leading-relaxed mt-2">
                      {item.mechanism}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border mt-4">
                    <Link
                      href={`/sorting/${item.name.toLowerCase().replace(/\s+/g, '_')}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                    >
                      <span>Visualize {item.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Applications Tab */}
        {activeTab === 'applications' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                Production System Applications
              </h2>
              <p className="text-sm text-text-muted mt-2">
                Where real-world operating systems, compilers, and database engines rely on these algorithms.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {applications.map((app) => (
                <div
                  key={app.name}
                  className="flex flex-col justify-between p-5 rounded-xl bg-card border border-border hover:shadow-xs transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface border border-border text-text-muted">
                        {app.category}
                      </span>
                      <div className="p-2 rounded-lg bg-surface border border-border">
                        {app.icon}
                      </div>
                    </div>

                    <h3 className="font-bold text-sm text-text-primary mb-1">
                      {app.name}
                    </h3>
                    <h4 className="text-xs font-semibold text-primary mb-2">
                      {app.title}
                    </h4>

                    <p className="text-xs text-text-secondary leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}