'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertOctagon, RotateCcw, Home } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error('Unhandled route error in AlgoViz:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center pt-28">
        <div className="w-16 h-16 rounded-2xl bg-accent-swap/15 border border-accent-swap/30 text-accent-swap flex items-center justify-center mb-6 shadow-sm">
          <AlertOctagon className="w-8 h-8" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
          Something went wrong
        </h1>

        <p className="text-sm text-text-secondary max-w-md mb-6 leading-relaxed">
          An error occurred while loading this page or executing the visualizer. You can try recovering or return to the main dashboard.
        </p>

        {error && error.message && (
          <div className="w-full max-w-md mb-8 p-3 rounded-lg bg-surface border border-border text-left overflow-x-auto text-xs font-mono text-text-muted">
            {error.message}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface hover:bg-surface-hover border border-border text-text-primary font-medium text-sm transition shadow-sm"
          >
            <Home className="w-4 h-4 text-text-muted" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
