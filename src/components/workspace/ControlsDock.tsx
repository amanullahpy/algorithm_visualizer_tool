'use client';

import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  RefreshCw,
  Gauge,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { PlaybackControls } from './types';

export interface ControlsDockProps {
  playback: PlaybackControls;
  customControls?: React.ReactNode;
  variant?: 'floating' | 'docked' | 'compact';
  showProgressBar?: boolean;
  className?: string;
}

export const ControlsDock: React.FC<ControlsDockProps> = ({
  playback,
  customControls,
  variant = 'floating',
  showProgressBar = true,
  className = '',
}) => {
  const {
    isPlaying,
    currentStepIndex,
    totalSteps,
    speed,
    play,
    pause,
    stepForward,
    stepBackward,
    restart,
    reset,
    setSpeed,
    goToStep,
  } = playback;

  const isAtBeginning = currentStepIndex <= 0;
  const isAtEnd = totalSteps > 0 && currentStepIndex >= totalSteps - 1;
  const hasSteps = totalSteps > 0;

  // Step index 0-based to 1-based display
  const currentStepDisplay = hasSteps ? Math.min(currentStepIndex + 1, totalSteps) : 0;
  const progressPercent =
    totalSteps > 1
      ? Math.min(Math.max((currentStepIndex / (totalSteps - 1)) * 100, 0), 100)
      : hasSteps
      ? 100
      : 0;

  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      if (isAtEnd) {
        restart();
      } else {
        play();
      }
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!goToStep || totalSteps <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const fraction = Math.min(Math.max(clickX / rect.width, 0), 1);
    const targetStep = Math.round(fraction * (totalSteps - 1));
    goToStep(targetStep);
  };

  const formatSpeedDisplay = (val: number) => {
    if (val >= 10) {
      return `${val}ms`;
    }
    return `${val}x`;
  };

  const containerVariantClasses = {
    floating:
      'bg-card/95 backdrop-blur-md border border-border shadow-xl rounded-2xl p-3 sm:p-4 text-text-primary',
    docked:
      'bg-surface border-t border-border p-3 sm:p-4 text-text-primary w-full',
    compact:
      'bg-card border border-border rounded-xl p-2 sm:p-2.5 text-text-primary',
  };

  return (
    <div
      role="toolbar"
      aria-label="Algorithm playback controls"
      data-testid="controls-dock"
      className={`flex flex-col gap-2.5 transition-all duration-200 ${containerVariantClasses[variant]} ${className}`}
    >
      {/* Optional Progress Scrubber */}
      {showProgressBar && (
        <div className="flex flex-col gap-1 w-full group">
          <div className="flex items-center justify-between text-[11px] font-mono text-text-muted px-0.5 select-none">
            <span data-testid="step-counter-text" aria-live="polite">
              {`Step ${currentStepDisplay} of ${totalSteps}`}
            </span>
            <span>{`${Math.round(progressPercent)}%`}</span>
          </div>

          <div
            role="progressbar"
            aria-label="Playback progress"
            aria-valuenow={currentStepDisplay}
            aria-valuemin={0}
            aria-valuemax={totalSteps}
            tabIndex={0}
            onClick={handleProgressBarClick}
            className="relative h-2 w-full rounded-full bg-border-strong cursor-pointer overflow-hidden touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div
              data-testid="progress-bar-fill"
              className="h-full bg-primary transition-all duration-150 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
        {/* Playback Buttons Group */}
        <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 shrink-0 w-full sm:w-auto">
          {/* Reset Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            aria-label="Reset to initial state"
            title="Reset to initial state"
            className="h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-lg text-text-secondary hover:text-text-primary"
          >
            <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Button>

          {/* Step Backward */}
          <Button
            variant="secondary"
            size="sm"
            onClick={stepBackward}
            disabled={isAtBeginning || isPlaying}
            aria-label="Step backward"
            title="Step backward (Left Arrow)"
            className="h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-lg"
          >
            <SkipBack className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Button>

          {/* Primary Play / Pause / Resume */}
          <Button
            variant="primary"
            size="md"
            onClick={handlePlayPause}
            aria-label={isPlaying ? 'Pause playback' : isAtEnd ? 'Restart playback' : 'Play playback'}
            title={isPlaying ? 'Pause (Space)' : isAtEnd ? 'Restart (Space)' : 'Play (Space)'}
            className="h-8 sm:h-9 px-3 sm:px-4 rounded-lg font-semibold shadow-md min-w-[76px] sm:min-w-[90px] gap-1.5 sm:gap-2"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current" />
                <span className="text-xs sm:text-sm">Pause</span>
              </>
            ) : isAtEnd ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">Restart</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-current ml-0.5" />
                <span className="text-xs sm:text-sm">Play</span>
              </>
            )}
          </Button>

          {/* Step Forward */}
          <Button
            variant="secondary"
            size="sm"
            onClick={stepForward}
            disabled={isAtEnd || isPlaying}
            aria-label="Step forward"
            title="Step forward (Right Arrow)"
            className="h-8 w-8 sm:h-9 sm:w-9 p-0 rounded-lg"
          >
            <SkipForward className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Button>
        </div>

        {/* Speed Adjustment Control */}
        <div className="flex items-center gap-2 min-w-[120px] sm:min-w-[150px] w-full sm:w-auto sm:flex-1 max-w-full sm:max-w-[220px]">
          <Gauge className="h-3.5 w-3.5 text-text-muted shrink-0 hidden sm:block" />
          <Slider
            value={speed}
            min={speed >= 10 ? 50 : 0.25}
            max={speed >= 10 ? 1000 : 4}
            step={speed >= 10 ? 25 : 0.25}
            label="Speed"
            valueDisplay={formatSpeedDisplay}
            onChange={setSpeed}
            ariaLabel="Playback speed"
            className="w-full"
          />
        </div>

        {/* Custom Controls Slot (e.g. array generator, input trigger) */}
        {customControls && (
          <div className="flex items-center justify-center sm:justify-start gap-1.5 shrink-0 w-full sm:w-auto sm:pl-2 sm:border-l sm:border-border/80">
            {customControls}
          </div>
        )}
      </div>
    </div>
  );
};
