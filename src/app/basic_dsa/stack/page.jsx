import Navbar from '@/components/Navbar';
import { StackVisualizer } from '@/components/visualizers/dataStructures/StackVisualizer';
import { EducationalArticle } from '@/components/workspace/EducationalArticle';

export const metadata = {
  title: 'Stack Visualizer (LIFO)',
  description: 'Interactive Stack visualizer. Experience LIFO (Last In First Out) operations with animated push, pop, peek, top pointer tracking, and overflow/underflow boundary checks.',
};

export default function StackPage() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <Navbar />
      <main className="pt-20 px-4 pb-12 max-w-6xl mx-auto space-y-8">
        <StackVisualizer />
        <EducationalArticle
          title="Stack (LIFO)"
          category="data-structures"
          algorithmKey="stack"
          description="Last-In, First-Out (LIFO) linear data structure where elements are pushed and popped strictly from the top pointer."
          complexity={{
            time: { best: 'O(1) push/pop', average: 'O(1) all ops', worst: 'O(1) deterministic', explanation: 'All primitive operations operate strictly on the top pointer.' },
            space: { worst: 'O(n)', explanation: 'Linear storage proportional to number of active stacked items.' }
          }}
          pseudocode={[
            '// Stack LIFO Operations',
            'operation push(value):',
            '  if isFull(): return error "Overflow"',
            '  top = top + 1',
            '  data[top] = value',
            '',
            'operation pop():',
            '  if isEmpty(): return error "Underflow"',
            '  val = data[top]',
            '  top = top - 1',
            '  return val',
            '',
            'operation peek():',
            '  if isEmpty(): return error "Empty"',
            '  return data[top]'
          ]}
          useCases={[
            'Function Call Frames: Operating systems and runtime engines managing recursive invocation stacks.',
            'Expression Parsing: Compilers evaluating postfix/infix expressions and validating matching parentheses.',
            'Undo/Redo History: Desktop software and web apps retaining reversible action histories.'
          ]}
        />
      </main>
    </div>
  );
}