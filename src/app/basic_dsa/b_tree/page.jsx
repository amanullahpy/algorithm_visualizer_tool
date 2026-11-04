"use client";

import React from 'react';
import Navbar from '@/components/Navbar';
import { TreeVisualizer } from '@/components/visualizers/trees/TreeVisualizer';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

export default function BTreePage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <TreeVisualizer initialMode="btree" />
        <EducationalArticle
          title="B-Tree (Multi-Way Search Tree)"
          category="trees"
          algorithmKey="b_tree"
          description="Self-balancing multi-way search tree optimized for disk storage systems and databases by maximizing branching factor to minimize tree height."
          complexity={{
            time: { best: 'O(log n) bounded', average: 'O(log n) search/insert', worst: 'O(log n) disk reads', explanation: 'High branching factor M keeps tree height extremely low, minimizing block I/O.' },
            space: { worst: 'O(n)', explanation: 'Stores multiple keys and child pointers per disk node.' }
          }}
          pseudocode={[
            '// B-Tree Node Insertion & Splitting',
            'operation insertNonFull(node, key):',
            '  i = node.numKeys - 1',
            '  if node.isLeaf:',
            '    while i >= 0 and key < node.keys[i]:',
            '      node.keys[i + 1] = node.keys[i]; i = i - 1',
            '    node.keys[i + 1] = key; node.numKeys++',
            '  else:',
            '    while i >= 0 and key < node.keys[i]: i = i - 1',
            '    i = i + 1',
            '    if node.children[i].isFull: splitChild(node, i)',
            '    insertNonFull(node.children[i], key)'
          ]}
          useCases={[
            'Relational Database Indexing: PostgreSQL, MySQL InnoDB, and SQLite table index pages.',
            'File System Directory Records: NTFS, ext4, and Apple APFS filesystem trees.',
            'Block Storage Volume Layouts: Large-scale block allocators in operating system kernels.'
          ]}
        />
      </main>
    </div>
  );
}