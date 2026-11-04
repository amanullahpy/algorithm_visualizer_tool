import Navbar from '@/components/Navbar';
import { LinkedListVisualizer } from '@/components/visualizers/dataStructures/LinkedListVisualizer';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

export const metadata = {
  title: 'Singly Linked List Visualizer',
  description: 'Interactive Singly Linked List visualizer. Trace node allocation, head/tail pointer manipulation, animated insertion at index, deletion, and linear traversal.',
};

export default function LinkedListPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <LinkedListVisualizer initialMode="singly" />
        <EducationalArticle
          title="Singly Linked List"
          category="data-structures"
          algorithmKey="linked_list"
          description="Linear collection of discrete heap-allocated nodes connected by unidirectional pointers, enabling O(1) prepend and dynamic growth."
          complexity={{
            time: { best: 'O(1) prepend', average: 'O(n) index access', worst: 'O(n) search', explanation: 'No contiguous indexing; requires sequential traversal.' },
            space: { worst: 'O(n)', explanation: 'Dynamic memory with pointer overhead per node.' }
          }}
          pseudocode={[
            '// Singly Linked List Operations',
            'operation prepend(value):',
            '  newNode = new Node(value)',
            '  newNode.next = head',
            '  head = newNode',
            '',
            'operation deleteAfter(node):',
            '  if node.next != null:',
            '    toDelete = node.next',
            '    node.next = toDelete.next',
            '    free(toDelete)'
          ]}
          useCases={[
            'Hash Table Separate Chaining: Linked lists resolving collision buckets.',
            'Memory Allocation Free Lists: Kernel heap allocators tracking available memory regions.',
            'Undo Queues: Managing variable-length dynamic histories without array resizing.'
          ]}
        />
      </main>
    </div>
  );
}