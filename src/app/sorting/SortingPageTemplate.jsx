"use client";

import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';

const SortingVisualizer = dynamic(
  () => import('@/components/visualizers/sorting').then((m) => m.SortingVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="sorting" height={360} showControls={false} />,
    ssr: false,
  }
);

const SPECIALIZED_VISUALIZERS = {
  counting_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.CountingSortVisualizer), { ssr: false }),
  radix_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.RadixSortVisualizer), { ssr: false }),
  bucket_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.BucketSortVisualizer), { ssr: false }),
  shell_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.ShellSortVisualizer), { ssr: false }),
  tim_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.TimSortVisualizer), { ssr: false }),
  comb_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.CombSortVisualizer), { ssr: false }),
  cocktail_shaker_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.CocktailShakerVisualizer), { ssr: false }),
  gnome_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.GnomeSortVisualizer), { ssr: false }),
  cycle_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.CycleSortVisualizer), { ssr: false }),
  pigeonhole_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.PigeonholeSortVisualizer), { ssr: false }),
  tree_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.TreeSortVisualizer), { ssr: false }),
  strand_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.StrandSortVisualizer), { ssr: false }),
  pancake_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.PancakeSortVisualizer), { ssr: false }),
  stooge_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.StoogeSortVisualizer), { ssr: false }),
  intro_sort: dynamic(() => import('@/components/visualizers/sorting').then((m) => m.IntroSortVisualizer), { ssr: false }),
};
import { SORTING_ALGORITHMS } from './sortingData';
import { Dices, Sliders, Edit3, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function SortingPageTemplate({ algoKey }) {
  const config = SORTING_ALGORITHMS[algoKey] || SORTING_ALGORITHMS.bubble_sort;

  const defaultSize = algoKey === 'stooge_sort' ? 8 : 15;
  const [arraySize, setArraySize] = useState(defaultSize);
  const [array, setArray] = useState(() =>
    algoKey === 'stooge_sort'
      ? [45, 22, 89, 14, 67, 33, 91, 58]
      : [45, 22, 89, 14, 67, 33, 91, 58, 76, 25, 50, 12, 70, 38, 84]
  );

  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customInputText, setCustomInputText] = useState('25, 10, 80, 45, 90, 15, 60, 35');
  const [inputError, setInputError] = useState('');

  // Deterministically generate steps whenever array or generator changes
  const steps = useMemo(() => {
    return config.generator(array);
  }, [config, array]);

  // Hook into centralized deterministic playback engine
  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 450,
  });

  const handleRandomize = useCallback(() => {
    const newArr = Array.from(
      { length: arraySize },
      () => Math.floor(Math.random() * 92) + 8
    );
    setArray(newArr);
  }, [arraySize]);

  const handleSizeChange = (newSize) => {
    const size = Math.max(5, Math.min(30, Number(newSize) || 15));
    setArraySize(size);
    const newArr = Array.from(
      { length: size },
      () => Math.floor(Math.random() * 92) + 8
    );
    setArray(newArr);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    setInputError('');
    try {
      const parsed = customInputText
        .split(/[,;\s]+/)
        .map(s => s.trim())
        .filter(Boolean)
        .map(s => {
          const num = Number(s);
          if (isNaN(num)) throw new Error(`"${s}" is not a valid number`);
          if (num < 1 || num > 999) throw new Error(`Numbers must be between 1 and 999`);
          return Math.round(num);
        });

      if (parsed.length < 2) {
        throw new Error('Please enter at least 2 numbers');
      }
      if (parsed.length > 35) {
        throw new Error('Maximum 35 numbers allowed for clear visualization');
      }

      setArray(parsed);
      setArraySize(parsed.length);
      setIsCustomModalOpen(false);
    } catch (err) {
      setInputError(err.message || 'Invalid input format');
    }
  };

  // Custom Controls for WorkspaceLayout Toolbar
  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random array"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <Dices className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="whitespace-nowrap">Randomize</span>
      </Button>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => setIsCustomModalOpen(true)}
        title="Input custom numbers"
        className="h-8 px-2.5 text-xs gap-1.5 shrink-0 whitespace-nowrap"
      >
        <Edit3 className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="whitespace-nowrap">Custom Input</span>
      </Button>

      <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-surface border border-border text-xs shrink-0">
        <Sliders className="h-3.5 w-3.5 text-text-muted shrink-0" />
        <span className="text-text-muted">Size:</span>
        <input
          type="range"
          min="5"
          max="30"
          value={arraySize}
          onChange={(e) => handleSizeChange(e.target.value)}
          className="w-16 sm:w-20 accent-primary cursor-pointer"
          title={`Array size: ${arraySize}`}
        />
        <span className="text-text-primary font-mono w-4 text-center">{arraySize}</span>
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title={config.title}
          category="sorting"
          algorithmKey={config.algorithmKey}
          playback={playback}
          currentStep={playback.currentStep || steps[0]}
          pseudocode={config.pseudocode}
          implementations={config.implementations}
          complexity={config.complexity}
          description={config.description}
          useCases={config.useCases}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            {(() => {
              const ActiveVisualizer = SPECIALIZED_VISUALIZERS[config.algorithmKey] || SortingVisualizer;
              return (
                <ActiveVisualizer
                  currentStep={playback.currentStep || steps[0]}
                  initialArray={array}
                  title={config.title}
                  className="w-full max-w-5xl"
                />
              );
            })()}
          </div>
        </WorkspaceLayout>
      </div>

      {/* Custom Input Modal */}
      {isCustomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
              <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-primary" />
                Custom Array Input
              </h3>
              <button
                type="button"
                onClick={() => setIsCustomModalOpen(false)}
                className="text-text-muted hover:text-text-primary p-1 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">
                  Enter comma-separated positive numbers (2 to 35 values):
                </label>
                <input
                  type="text"
                  value={customInputText}
                  onChange={(e) => setCustomInputText(e.target.value)}
                  placeholder="e.g. 15, 42, 8, 99, 23, 67, 5"
                  className="w-full px-3 py-2 text-sm rounded-lg bg-surface border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  autoFocus
                />
                {inputError && (
                  <p className="text-accent-swap text-xs mt-1.5 font-medium">{inputError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsCustomModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  Load Array
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
