'use client';

import React from 'react';

export interface VisualizerSkeletonProps {
  variant?: 'sorting' | 'searching' | 'tree' | 'graph' | 'data-structure' | 'generic';
  height?: number | string;
  className?: string;
  showControls?: boolean;
}

/**
 * VisualizerSkeleton
 * High-fidelity, theme-aware skeleton loading state for heavy visualizers.
 * Supports specialized layouts for Sorting, Searching, Trees, Graphs, and Data Structures.
 * Fully responsive and honors prefers-reduced-motion.
 */
export const VisualizerSkeleton: React.FC<VisualizerSkeletonProps> = ({
  variant = 'generic',
  height = 420,
  className = '',
  showControls = true,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading algorithm visualizer..."
      className={`w-full flex flex-col rounded-xl border border-border bg-card/60 backdrop-blur-xs overflow-hidden select-none animate-pulse motion-reduce:animate-none ${className}`}
      style={{ minHeight: typeof height === 'number' ? `${height}px` : height }}
    >
      {/* Top Chrome Toolbar Skeleton */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface/80 border-b border-border">
        <div className="flex items-center gap-2">
          {/* Status badge skeleton */}
          <div className="h-5 w-16 rounded-md bg-border/60" />
          {/* Title skeleton */}
          <div className="h-5 w-32 rounded-md bg-border/80" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-7 w-20 rounded-md bg-border/50 hidden sm:block" />
          <div className="h-7 w-7 rounded-md bg-border/50" />
        </div>
      </div>

      {/* Main Canvas Area Skeleton */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background/40 relative min-h-[280px]">
        {/* Subtle background grid */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />

        {/* Specialized Skeleton Graphic */}
        {variant === 'sorting' && (
          <div className="w-full max-w-2xl h-48 flex items-end justify-center gap-2 px-4">
            {[45, 75, 30, 90, 60, 20, 85, 40, 65, 95, 35, 80, 50, 70].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-md bg-primary/20 border border-primary/30"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        )}

        {variant === 'searching' && (
          <div className="w-full max-w-2xl flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {[12, 24, 33, 45, 58, 67, 79, 91].map((val, i) => (
                <div
                  key={i}
                  className="w-12 h-14 rounded-lg bg-surface border border-border flex flex-col items-center justify-center gap-1 shadow-xs"
                >
                  <div className="w-6 h-4 rounded bg-border/80" />
                  <div className="w-4 h-2 rounded bg-border/40" />
                </div>
              ))}
            </div>
            {/* Pointer skeleton */}
            <div className="h-3 w-40 rounded-full bg-primary/30" />
          </div>
        )}

        {variant === 'tree' && (
          <div className="w-full max-w-md flex flex-col items-center gap-6 py-4">
            {/* Root node */}
            <div className="w-11 h-11 rounded-full bg-primary/25 border border-primary/40 flex items-center justify-center shadow-xs">
              <div className="w-5 h-2 rounded bg-primary/50" />
            </div>
            {/* Level 1 nodes */}
            <div className="w-full flex justify-around px-8">
              <div className="w-9 h-9 rounded-full bg-border/80 border border-border" />
              <div className="w-9 h-9 rounded-full bg-border/80 border border-border" />
            </div>
            {/* Level 2 nodes */}
            <div className="w-full flex justify-between px-4">
              <div className="w-8 h-8 rounded-full bg-border/60" />
              <div className="w-8 h-8 rounded-full bg-border/60" />
              <div className="w-8 h-8 rounded-full bg-border/60" />
              <div className="w-8 h-8 rounded-full bg-border/60" />
            </div>
          </div>
        )}

        {variant === 'graph' && (
          <div className="relative w-72 h-56 flex items-center justify-center">
            {/* Graph Node Skeletons */}
            <div className="absolute top-2 left-10 w-10 h-10 rounded-full bg-primary/25 border border-primary/40" />
            <div className="absolute top-4 right-8 w-10 h-10 rounded-full bg-border/70 border border-border" />
            <div className="absolute bottom-4 left-6 w-10 h-10 rounded-full bg-border/70 border border-border" />
            <div className="absolute bottom-6 right-12 w-10 h-10 rounded-full bg-primary/20 border border-primary/30" />
            <div className="absolute top-24 left-32 w-11 h-11 rounded-full bg-accent-compare/20 border border-accent-compare/40" />
          </div>
        )}

        {(variant === 'data-structure' || variant === 'generic') && (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shadow-xs">
              <div className="w-6 h-6 rounded-md bg-primary/30" />
            </div>
            <div className="h-3 w-36 rounded-md bg-border/70" />
            <div className="h-2 w-24 rounded-md bg-border/40" />
          </div>
        )}
      </div>

      {/* Bottom Controls Dock Skeleton */}
      {showControls && (
        <div className="px-4 py-3 bg-card border-t border-border flex flex-col gap-2">
          {/* Progress bar placeholder */}
          <div className="h-1.5 w-full rounded-full bg-border/60 overflow-hidden">
            <div className="h-full w-1/3 bg-primary/30 rounded-full" />
          </div>
          {/* Buttons row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-border/50" />
              <div className="h-8 w-8 rounded-lg bg-border/50" />
              <div className="h-8 w-20 rounded-lg bg-primary/30" />
              <div className="h-8 w-8 rounded-lg bg-border/50" />
            </div>
            <div className="h-4 w-28 rounded bg-border/50 hidden sm:block" />
          </div>
        </div>
      )}

      {/* Screen-reader text */}
      <span className="sr-only">Visualizer is loading, please wait...</span>
    </div>
  );
};

export default VisualizerSkeleton;
