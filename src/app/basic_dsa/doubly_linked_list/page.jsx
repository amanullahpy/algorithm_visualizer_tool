import Navbar from '@/components/Navbar';
import { LinkedListVisualizer } from '@/components/visualizers/dataStructures/LinkedListVisualizer';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

export const metadata = {
  title: 'Doubly Linked List Visualizer',
  description: 'Interactive Doubly Linked List visualizer. Inspect bidirectional next and prev pointer rewiring during node insertion, deletion, and two-way traversals.',
};

export default function DoublyLinkedListPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <LinkedListVisualizer initialMode="doubly" />
        <EducationalArticle
          title="Doubly Linked List"
          category="data-structures"
          algorithmKey="doubly_linked_list"
          description="Bidirectional node chain where each node maintains both next and prev references, enabling O(1) self-deletion and two-way traversal."
          complexity={{
            time: { best: 'O(1) push/pop ends', average: 'O(n) index access', worst: 'O(n) traversal', explanation: 'Bidirectional pointers allow O(1) removal of known nodes.' },
            space: { worst: 'O(n)', explanation: 'Stores two pointers per node in dynamic memory.' }
          }}
          pseudocode={[
            '// Doubly Linked List Operations',
            'operation deleteNode(node):',
            '  if node.prev != null: node.prev.next = node.next',
            '  else: head = node.next',
            '  if node.next != null: node.next.prev = node.prev',
            '  else: tail = node.prev',
            '  free(node)'
          ]}
          useCases={[
            'LRU (Least Recently Used) Cache: Paired with Hash Map for O(1) eviction.',
            'Browser History Navigation: Forward and backward page navigation.',
            'Music Player Playlists: Next and previous track traversal.'
          ]}
        />
      </main>
    </div>
  );
}