'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  Clock,
  HardDrive,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Compass,
} from 'lucide-react';
import { ComplexityProps } from './types';

export interface EducationalArticleProps {
  title: string;
  category: string;
  algorithmKey?: string;
  description?: string;
  complexity?: ComplexityProps;
  pseudocode?: string[];
  useCases?: string[];
  className?: string;
}

import { KNOWLEDGE_BASE, ArticleKnowledge } from './educationalKnowledge';


export const EducationalArticle: React.FC<EducationalArticleProps> = ({
  title,
  category,
  algorithmKey = '',
  description = '',
  complexity,
  pseudocode = [],
  useCases = [],
  className = '',
}) => {
  // Normalize key for knowledge lookup
  const normalizedKey = algorithmKey.toLowerCase().replace(/[-_]/g, '_');
  const knowledge = KNOWLEDGE_BASE[normalizedKey] || {};

  const timeBest = complexity?.time?.best || 'O(1)';
  const timeAvg = complexity?.time?.average || 'O(n)';
  const timeWorst = complexity?.time?.worst || 'O(n)';
  const spaceWorst = complexity?.space?.worst || 'O(1)';

  const overviewText =
    knowledge.overview ||
    description ||
    `${title} is a core algorithmic tool in computer science, providing structured operations and computational guarantees within the ${category} category.`;

  const howItWorksList = knowledge.howItWorks || [
    `Executes step-by-step logic tailored specifically for ${title}.`,
    'Maintains structural and numerical invariants across all mutations.',
    'Guarantees predictable asymptotic time and auxiliary space consumption.',
    'Provides synchronized visual state transitions for interactive learning.',
  ];

  const stepWalkthroughList = knowledge.stepWalkthrough || [
    { step: '1. Initialization', detail: 'Prepare memory buffers, validate input constraints, and configure boundary pointers.' },
    { step: '2. Core Processing', detail: 'Execute algorithmic comparisons, swaps, or traversals systematically.' },
    { step: '3. Invariant Maintenance', detail: 'Verify pre-conditions and post-conditions after each sub-operation.' },
    { step: '4. Termination', detail: 'Yield final deterministic result, sorted sequence, or matched element state.' },
  ];

  const invariantsList = knowledge.invariants || [
    'Boundary Safety: All element pointer references remain strictly within allocated limits.',
    'State Consistency: Mutations preserve integrity of data structures and invariant relations.',
    'Determinism: Identical initial conditions produce identical operational step sequences.',
  ];

  const advantagesList = knowledge.advantages || [
    `Optimal computational complexity tailored for ${category.toLowerCase()} tasks.`,
    'Well-researched theoretical foundations and predictable execution characteristics.',
    'Broad support across major standard libraries and runtime engines.',
  ];

  const disadvantagesList = knowledge.disadvantages || [
    'Performance characteristics depend heavily on input distribution and cache memory locality.',
    'Specialized edge cases require careful boundary checks and defensive programming.',
  ];

  const applicationsList =
    knowledge.realWorldApplications ||
    (useCases.length > 0
      ? useCases.map((u, i) => ({ title: `Industry Use Case #${i + 1}`, description: u }))
      : [
          { title: 'Systems Programming', description: 'Operating system kernels, file system drivers, and memory allocators.' },
          { title: 'Web & Distributed Architecture', description: 'Data pipelines, caching layers, routing dispatchers, and search indexing.' },
        ]);

  const whenToUseList = knowledge.whenToUse || [
    `When algorithmic constraints match ${title}'s asymptotic strengths.`,
    'When deterministic execution and verified invariants are required.',
  ];

  const whenToAvoidList = knowledge.whenToAvoid || [
    'When alternative data structures provide strictly superior constant factors for the specific workload.',
    'When memory limits or concurrency constraints invalidate single-threaded assumptions.',
  ];

  const relatedList = knowledge.relatedAlgorithms || [
    { name: 'Sorting Hub', path: '/sorting', category: 'Sorting' },
    { name: 'Searching Hub', path: '/searching', category: 'Searching' },
    { name: 'Data Structures Hub', path: '/basic_dsa', category: 'Data Structures' },
  ];

  return (
    <article
      data-testid="educational-article"
      className={`w-full bg-card border-t border-border mt-8 pt-10 pb-16 px-4 sm:px-8 lg:px-12 text-text-primary ${className}`}
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Section 1: Overview & Theoretical Foundations */}
        <section aria-labelledby="section-overview">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <BookOpen className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-overview" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Overview &amp; Concept
            </h2>
          </div>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-normal">
            {overviewText}
          </p>
        </section>

        {/* Section 2: How It Works */}
        <section aria-labelledby="section-how-it-works">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <Cpu className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-how-it-works" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              How It Works
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {howItWorksList.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-border/80 shadow-xs"
              >
                <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Step-by-Step Execution Walkthrough */}
        <section aria-labelledby="section-walkthrough">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <Layers className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-walkthrough" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Step-by-Step Execution
            </h2>
          </div>
          <div className="space-y-3">
            {stepWalkthroughList.map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <span className="text-xs sm:text-sm font-bold text-text-primary sm:w-1/3">
                  {step.step}
                </span>
                <span className="text-xs sm:text-sm text-text-secondary sm:w-2/3 leading-relaxed">
                  {step.detail}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Asymptotic Complexity Analysis Table */}
        <section aria-labelledby="section-complexity">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <Clock className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-complexity" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Asymptotic Complexity Analysis
            </h2>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-surface border-b border-border">
                  <th className="py-3 px-4 font-semibold text-text-primary">Metric</th>
                  <th className="py-3 px-4 font-semibold text-text-primary">Best Case</th>
                  <th className="py-3 px-4 font-semibold text-text-primary">Average Case</th>
                  <th className="py-3 px-4 font-semibold text-text-primary">Worst Case</th>
                  <th className="py-3 px-4 font-semibold text-text-primary">Space Complexity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 bg-card">
                <tr>
                  <td className="py-3.5 px-4 font-medium text-text-primary">Complexity Bound</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-accent-sorted">{timeBest}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-primary">{timeAvg}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-accent-pivot">{timeWorst}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-text-primary">{spaceWorst}</td>
                </tr>
                <tr className="text-xs text-text-secondary bg-surface/30">
                  <td className="py-3 px-4 font-medium text-text-primary">Explanation</td>
                  <td className="py-3 px-4">Optimal input arrangement minimizing operations.</td>
                  <td className="py-3 px-4">Expected time for uniformly distributed randomized inputs.</td>
                  <td className="py-3 px-4">Adversarial degenerate conditions requiring full traversal.</td>
                  <td className="py-3 px-4">Auxiliary memory allocated beyond original input size.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 5: Pseudocode & Invariants */}
        <section aria-labelledby="section-pseudocode">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-pseudocode" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Pseudocode &amp; Invariants
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pseudocode Box */}
            <div className="rounded-xl border border-border bg-code p-4 overflow-x-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted mb-2 block">
                Algorithm Logic
              </span>
              <pre className="font-mono text-xs sm:text-sm text-text-primary whitespace-pre leading-5">
                {pseudocode.length > 0
                  ? pseudocode.join('\n')
                  : `// ${title} Standard Implementation\nexecuteAlgorithm(input) {\n  validate(input);\n  processSteps();\n  return result;\n}`}
              </pre>
            </div>

            {/* Invariants Box */}
            <div className="rounded-xl border border-border bg-surface p-4 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-text-muted mb-3 block">
                  Algorithmic Invariants
                </span>
                <ul className="space-y-3">
                  {invariantsList.map((inv, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-text-secondary">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{inv}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20 text-xs text-text-primary">
                <strong>Correctness Guarantee:</strong> Invariants hold true prior to loop entry, are preserved during every iteration, and guarantee correct post-condition upon termination.
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Advantages & Disadvantages */}
        <section aria-labelledby="section-pros-cons">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <Compass className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-pros-cons" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Advantages &amp; Disadvantages
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Advantages */}
            <div className="p-5 rounded-xl border border-accent-sorted/30 bg-accent-sorted/5 space-y-3">
              <h3 className="text-sm font-bold text-accent-sorted flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Key Advantages
              </h3>
              <ul className="space-y-2">
                {advantagesList.map((adv, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-text-secondary flex items-start gap-2">
                    <span className="text-accent-sorted font-bold">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Disadvantages */}
            <div className="p-5 rounded-xl border border-accent-swap/30 bg-accent-swap/5 space-y-3">
              <h3 className="text-sm font-bold text-accent-swap flex items-center gap-2">
                <XCircle className="h-4 w-4" />
                Trade-offs &amp; Limitations
              </h3>
              <ul className="space-y-2">
                {disadvantagesList.map((dis, idx) => (
                  <li key={idx} className="text-xs sm:text-sm text-text-secondary flex items-start gap-2">
                    <span className="text-accent-swap font-bold">•</span>
                    <span>{dis}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section 7: Real-World Production Applications */}
        <section aria-labelledby="section-applications">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <HardDrive className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-applications" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Real-World Applications
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {applicationsList.map((app, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-surface border border-border shadow-xs hover:border-primary/40 transition-colors"
              >
                <h4 className="text-xs sm:text-sm font-bold text-text-primary mb-1.5">{app.title}</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{app.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 8: When to Use & When to Avoid */}
        <section aria-labelledby="section-when-to-use">
          <div className="flex items-center gap-2.5 pb-3 border-b border-border mb-4">
            <AlertTriangle className="h-5 w-5 text-primary shrink-0" />
            <h2 id="section-when-to-use" className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
              Decision Guide: When to Use
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-surface border border-border">
              <h3 className="text-xs sm:text-sm font-bold text-primary mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                Ideal Scenarios
              </h3>
              <ul className="space-y-1.5 text-xs text-text-secondary">
                {whenToUseList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-primary font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-border">
              <h3 className="text-xs sm:text-sm font-bold text-accent-swap mb-2 flex items-center gap-1.5">
                <XCircle className="h-4 w-4" />
                Consider Alternatives When
              </h3>
              <ul className="space-y-1.5 text-xs text-text-secondary">
                {whenToAvoidList.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-accent-swap font-bold">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Section 9: Related Tools & Algorithms */}
        <section aria-labelledby="section-related" className="pt-4 border-t border-border">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 id="section-related" className="text-sm font-bold text-text-primary">
                Explore Related Algorithms
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Compare trade-offs and complexity across complementary tools in AlgoViz.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {relatedList.map((rel, idx) => (
                <Link
                  key={idx}
                  href={rel.path}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-hover border border-border text-xs font-semibold text-text-secondary hover:text-primary transition-colors shadow-xs"
                >
                  <span>{rel.name}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </article>
  );
};

export default EducationalArticle;
