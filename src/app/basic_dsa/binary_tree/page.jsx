"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { VisualizerSkeleton } from '@/components/ui';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

const TreeVisualizer = dynamic(
  () => import('@/components/visualizers/trees/TreeVisualizer').then((m) => m.TreeVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} />,
    ssr: false,
  }
);

export default function BinaryTreePage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <TreeVisualizer initialMode="bst" />
        <EducationalArticle
          title="Binary Search Tree (BST)"
          category="trees"
          algorithmKey="binary_tree"
          description="Hierarchical binary tree where left child keys are strictly smaller and right child keys are strictly larger, providing ordered dictionary operations."
          complexity={{
            time: { best: 'O(log n) balanced', average: 'O(log n) search/insert', worst: 'O(n) degenerate chain', explanation: 'Average logarithmic search; degrades to linear chain if elements are inserted in pre-sorted sequence.' },
            space: { worst: 'O(n)', explanation: 'Heap-allocated nodes with left and right child pointers.' }
          }}
          pseudocode={[
            '// Binary Search Tree (BST) Operations',
            'operation insert(node, key):',
            '  if node == null: return new Node(key)',
            '  if key < node.key: node.left = insert(node.left, key)',
            '  else if key > node.key: node.right = insert(node.right, key)',
            '  return node',
            '',
            'operation search(node, key):',
            '  if node == null or node.key == key: return node',
            '  if key < node.key: return search(node.left, key)',
            '  return search(node.right, key)'
          ]}
          useCases={[
            'Sorted Sets & Maps: Underlying std::set and Java TreeSet associative containers.',
            'Compiler Abstract Syntax Trees (AST): Hierarchical parsing and semantic evaluation.',
            'Decision Trees in Machine Learning: Supervised feature partition branching.'
          ]}
        />
      </main>
    </div>
  );
}