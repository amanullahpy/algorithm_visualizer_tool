"use client";

import React, { useState, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';

const SearchingVisualizer = dynamic(
  () => import('@/components/visualizers/searching').then((m) => m.SearchingVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
const SublistSearchVisualizer = dynamic(
  () => import('@/components/visualizers/searching').then((m) => m.SublistSearchVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
const AnswerSearchVisualizer = dynamic(
  () => import('@/components/visualizers/searching').then((m) => m.AnswerSearchVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
const TwoPointersVisualizer = dynamic(
  () => import('@/components/visualizers/searching').then((m) => m.TwoPointersVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
const SlidingWindowVisualizer = dynamic(
  () => import('@/components/visualizers/searching').then((m) => m.SlidingWindowVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
const HashSearchVisualizer = dynamic(
  () => import('@/components/visualizers/searching').then((m) => m.HashSearchVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="searching" height={360} showControls={false} />,
    ssr: false,
  }
);
import { SEARCHING_ALGORITHMS } from './searchingData';
import { Dices, Sliders, Edit3, X, Check, Target, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';

function generateArray(size, isSorted) {
  const arr = Array.from(
    { length: size },
    () => Math.floor(Math.random() * 95) + 5
  );
  if (isSorted) {
    arr.sort((a, b) => a - b);
  }
  return arr;
}

export default function SearchingPageTemplate({ algoKey }) {
  const config = SEARCHING_ALGORITHMS[algoKey] || SEARCHING_ALGORITHMS.binary_search;

  const [arraySize, setArraySize] = useState(14);
  const [array, setArray] = useState(() => [
    12, 19, 24, 33, 42, 49, 55, 63, 71, 78, 85, 92, 99, 108
  ]);
  const [target, setTarget] = useState(() => {
    if (algoKey === 'two_pointers') return 78;
    if (algoKey === 'sliding_window') return 99;
    if (algoKey === 'binary_search_on_answer') return 3;
    return 55;
  });

  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customInputText, setCustomInputText] = useState('10, 20, 30, 40, 50, 60, 70, 80');
  const [inputError, setInputError] = useState('');

  // Deterministically generate steps whenever array, target, or generator changes
  const steps = useMemo(() => {
    return config.generator(array, target);
  }, [config, array, target]);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 500,
  });

  // Start search immediately upon click
  const handleStartSearch = useCallback(() => {
    playback.restart();
  }, [playback]);

  const handleRandomize = useCallback(() => {
    const newArr = generateArray(arraySize, config.requiresSorted);
    setArray(newArr);
    if (algoKey === 'binary_search_on_answer') {
      setTarget(Math.floor(Math.random() * 3) + 2);
    } else if (algoKey === 'two_pointers' && newArr.length >= 2) {
      if (Math.random() > 0.2) {
        const i = Math.floor(Math.random() * (newArr.length / 2));
        const j = Math.floor(Math.random() * (newArr.length / 2)) + Math.floor(newArr.length / 2);
        setTarget(newArr[i] + newArr[j]);
      } else {
        setTarget(Math.floor(Math.random() * 150) + 10);
      }
    } else if (algoKey === 'sliding_window' && newArr.length >= 3) {
      if (Math.random() > 0.2) {
        const start = Math.floor(Math.random() * (newArr.length - 2));
        const len = Math.floor(Math.random() * 2) + 2;
        const subSum = newArr.slice(start, start + len).reduce((a, b) => a + b, 0);
        setTarget(subSum);
      } else {
        setTarget(Math.floor(Math.random() * 150) + 10);
      }
    } else {
      if (Math.random() > 0.2 && newArr.length > 0) {
        const randomIdx = Math.floor(Math.random() * newArr.length);
        setTarget(newArr[randomIdx]);
      } else {
        setTarget(Math.floor(Math.random() * 99) + 1);
      }
    }
  }, [arraySize, config.requiresSorted, algoKey]);

  const handleSizeChange = (newSize) => {
    const size = Math.max(5, Math.min(25, Number(newSize) || 14));
    setArraySize(size);
    const newArr = generateArray(size, config.requiresSorted);
    setArray(newArr);
    if (newArr.length > 0) {
      const randomIdx = Math.floor(Math.random() * newArr.length);
      setTarget(newArr[randomIdx]);
    }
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
          return Math.round(num);
        });

      if (parsed.length < 2) {
        throw new Error('Please enter at least 2 numbers');
      }
      if (parsed.length > 30) {
        throw new Error('Maximum 30 numbers allowed');
      }

      if (config.requiresSorted) {
        parsed.sort((a, b) => a - b);
      }

      setArray(parsed);
      setArraySize(parsed.length);
      if (parsed.length > 0 && !parsed.includes(target)) {
        setTarget(parsed[Math.floor(parsed.length / 2)]);
      }
      setIsCustomModalOpen(false);
    } catch (err) {
      setInputError(err.message || 'Invalid input format');
    }
  };

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
      {/* Target input with immediate Search execution */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-border rounded-lg text-xs shrink-0">
        <Target className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="text-text-muted font-medium">Target:</span>
        <input
          type="number"
          value={target}
          onChange={(e) => setTarget(Number(e.target.value) || 0)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleStartSearch();
            }
          }}
          className="w-14 px-1.5 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono focus:outline-none focus:border-primary text-center"
          title="Search target number"
          aria-label="Target number"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleStartSearch}
          title="Start search animation immediately"
          className="h-6 px-2 text-[11px] font-semibold gap-1 ml-0.5 shadow-xs"
        >
          <Play className="h-3 w-3 fill-current" />
          <span>Search</span>
        </Button>
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={handleRandomize}
        title="Generate random array & target"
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
          max="25"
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
          category="searching"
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
            {algoKey === 'sublist_search' ? (
              <SublistSearchVisualizer
                currentStep={playback.currentStep || steps[0]}
                initialArray={array}
                target={target}
                className="w-full max-w-5xl"
              />
            ) : algoKey === 'binary_search_on_answer' ? (
              <AnswerSearchVisualizer
                currentStep={playback.currentStep || steps[0]}
                initialArray={array}
                target={target}
                className="w-full max-w-5xl"
              />
            ) : algoKey === 'two_pointers' ? (
              <TwoPointersVisualizer
                currentStep={playback.currentStep || steps[0]}
                initialArray={array}
                target={target}
                className="w-full max-w-5xl"
              />
            ) : algoKey === 'sliding_window' ? (
              <SlidingWindowVisualizer
                currentStep={playback.currentStep || steps[0]}
                initialArray={array}
                target={target}
                className="w-full max-w-5xl"
              />
            ) : algoKey === 'hash_search' ? (
              <HashSearchVisualizer
                currentStep={playback.currentStep || steps[0]}
                initialArray={array}
                target={target}
                className="w-full max-w-5xl"
              />
            ) : (
              <SearchingVisualizer
                currentStep={playback.currentStep || steps[0]}
                initialArray={array}
                target={target}
                className="w-full max-w-5xl"
              />
            )}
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
                  Enter comma-separated numbers (will automatically be sorted if algorithm requires):
                </label>
                <input
                  type="text"
                  value={customInputText}
                  onChange={(e) => setCustomInputText(e.target.value)}
                  placeholder="e.g. 5, 12, 23, 34, 45, 67, 89"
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
