"use client";

import React from 'react';
import Navbar from '@/components/Navbar';
import { HashTableVisualizer } from '@/components/visualizers/dataStructures/HashTableVisualizer';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

export default function HashTablePage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <HashTableVisualizer />
        <EducationalArticle
          title="Hash Table (Hash Map)"
          category="data-structures"
          algorithmKey="hash_table"
          description="Associative key-value dictionary using deterministic hash functions and collision chaining for average O(1) lookups and mutations."
          complexity={{
            time: { best: 'O(1) direct lookup', average: 'O(1) uniform hash', worst: 'O(n) hash collision', explanation: 'Average O(1) with uniform hash distribution; degrades to O(n) under heavy collision clustering.' },
            space: { worst: 'O(n)', explanation: 'Stores bucket arrays and collision chain nodes.' }
          }}
          pseudocode={[
            '// Hash Table Separate Chaining',
            'operation set(key, value):',
            '  bucket = hash(key) % capacity',
            '  for node in table[bucket]:',
            '    if node.key == key: node.val = value; return',
            '  table[bucket].append({key, value})',
            '',
            'operation get(key):',
            '  bucket = hash(key) % capacity',
            '  for node in table[bucket]:',
            '    if node.key == key: return node.val',
            '  return null'
          ]}
          useCases={[
            'Database Indexing & Caches: Redis in-memory storage, Memcached, and SQL hash joins.',
            'Language Dictionaries: Python dict, JavaScript Object/Map, and Java HashMap.',
            'Compiler Symbol Tables: Resolving identifier scopes during AST compilation.'
          ]}
        />
      </main>
    </div>
  );
}