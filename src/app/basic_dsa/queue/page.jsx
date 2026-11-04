import Navbar from '@/components/Navbar';
import { QueueVisualizer } from '@/components/visualizers/dataStructures/QueueVisualizer';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

export const metadata = {
  title: 'Queue Visualizer (FIFO)',
  description: 'Interactive Queue visualizer. Follow FIFO (First In First Out) operations with animated enqueue at rear, dequeue from front, and boundary condition handling.',
};

export default function QueuePage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <QueueVisualizer />
        <EducationalArticle
          title="Queue (FIFO)"
          category="data-structures"
          algorithmKey="queue"
          description="First-In, First-Out (FIFO) linear data structure where elements enter at the rear and exit from the front."
          complexity={{
            time: { best: 'O(1) enqueue/dequeue', average: 'O(1) all ops', worst: 'O(1) deterministic', explanation: 'Pointer arithmetic guarantees constant time.' },
            space: { worst: 'O(n)', explanation: 'Linear storage proportional to queued items.' }
          }}
          pseudocode={[
            '// Queue FIFO Operations',
            'operation enqueue(value):',
            '  if isFull(): return error "Overflow"',
            '  rear = rear + 1',
            '  data[rear] = value',
            '',
            'operation dequeue():',
            '  if isEmpty(): return error "Underflow"',
            '  val = data[front]',
            '  front = front + 1',
            '  return val'
          ]}
          useCases={[
            'Asynchronous Task Scheduling: Message queues (RabbitMQ, Kafka, SQS) dispatching jobs to consumers.',
            'Breadth-First Search (BFS): Level-order graph and tree traversal exploring shortest unweighted paths.',
            'Hardware I/O Buffering: Disk controller queues and network packet transmission buffers.'
          ]}
        />
      </main>
    </div>
  );
}