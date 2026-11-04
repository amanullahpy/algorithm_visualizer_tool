'use client';

import React, { useState } from 'react';
import {
  Activity,
  History,
  GitCommit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Badge, BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Step, StepType } from './types';

export interface NarrativeLogProps {
  currentStep?: Step;
  history?: Step[];
  maxHistory?: number;
  showMetrics?: boolean;
  onSelectStep?: (stepIndex: number) => void;
  className?: string;
  title?: string;
}

const STEP_TYPE_BADGE_MAP: Record<StepType, { variant: BadgeVariant; label: string }> = {
  start: { variant: 'default', label: 'Start' },
  compare: { variant: 'compare', label: 'Comparing' },
  swap: { variant: 'swap', label: 'Swapping' },
  move: { variant: 'active', label: 'Moving' },
  pivot: { variant: 'pivot', label: 'Pivot' },
  partition: { variant: 'pivot', label: 'Partition' },
  split: { variant: 'active', label: 'Split' },
  merge: { variant: 'sorted', label: 'Merge' },
  sorted: { variant: 'sorted', label: 'Sorted' },
  found: { variant: 'sorted', label: 'Target Found' },
  not_found: { variant: 'swap', label: 'Not Found' },
  insert: { variant: 'active', label: 'Insert' },
  delete: { variant: 'swap', label: 'Delete' },
  traverse: { variant: 'compare', label: 'Traverse' },
  relax: { variant: 'active', label: 'Relax Edge' },
  complete: { variant: 'sorted', label: 'Complete' },
};

export const NarrativeLog: React.FC<NarrativeLogProps> = ({
  currentStep,
  history = [],
  maxHistory = 15,
  showMetrics = true,
  onSelectStep,
  className = '',
  title = 'Execution Narrative',
}) => {
  const [showHistory, setShowHistory] = useState(false);

  const stepType = currentStep?.type || 'start';
  const badgeConfig = STEP_TYPE_BADGE_MAP[stepType] || {
    variant: 'default' as BadgeVariant,
    label: stepType,
  };

  const metrics = currentStep?.metrics || {
    comparisons: 0,
    operations: 0,
  };

  const recentHistory = history.slice(-maxHistory).reverse();

  return (
    <div
      role="region"
      aria-label="Algorithm execution narrative"
      data-testid="narrative-log"
      className={`flex flex-col h-full rounded-xl border border-border bg-card overflow-hidden shadow-sm ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-border bg-surface/70 select-none">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold text-text-primary tracking-wide uppercase">
            {title}
          </span>
        </div>

        {history.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
            aria-label={showHistory ? 'Hide step history' : 'Show step history'}
            className="h-7 px-2 text-xs text-text-secondary hover:text-text-primary gap-1"
          >
            <History className="h-3.5 w-3.5" />
            <span className="text-[11px]">{showHistory ? 'Hide History' : 'History'}</span>
            {showHistory ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </Button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3">
        {/* Active Step Card */}
        <div
          data-testid="current-step-card"
          className="p-3.5 rounded-lg bg-surface border border-border/80 flex flex-col gap-2.5 shadow-2xs"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-medium text-text-muted">
                {`Step ${currentStep ? currentStep.stepIndex + 1 : 0} of ${currentStep ? currentStep.totalSteps : 0}`}
              </span>
              <Badge variant={badgeConfig.variant} dot pulse={stepType === 'compare' || stepType === 'swap'}>
                {badgeConfig.label}
              </Badge>
            </div>

            {currentStep?.codeLine && (
              <span className="text-[11px] font-mono text-text-muted bg-background px-1.5 py-0.5 rounded border border-border">
                {`Line ${currentStep.codeLine}`}
              </span>
            )}
          </div>

          {/* Explanation Text */}
          <div
            data-testid="current-step-explanation"
            className="text-xs sm:text-sm text-text-primary font-normal leading-relaxed"
          >
            {currentStep?.explanation || 'Waiting for algorithm execution to start...'}
          </div>

          {/* Real-time Operation Metrics */}
          {showMetrics && (
            <div
              data-testid="step-metrics-bar"
              className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-border/60 text-xs"
            >
              <div className="flex flex-col p-2 rounded bg-background border border-border/50">
                <span className="text-[10px] text-text-muted uppercase tracking-wider">
                  Comparisons
                </span>
                <span className="text-sm font-semibold font-mono text-text-primary">
                  {metrics.comparisons ?? 0}
                </span>
              </div>

              {metrics.swaps !== undefined && (
                <div className="flex flex-col p-2 rounded bg-background border border-border/50">
                  <span className="text-[10px] text-text-muted uppercase tracking-wider">
                    Swaps
                  </span>
                  <span className="text-sm font-semibold font-mono text-text-primary">
                    {metrics.swaps}
                  </span>
                </div>
              )}

              <div className="flex flex-col p-2 rounded bg-background border border-border/50">
                <span className="text-[10px] text-text-muted uppercase tracking-wider">
                  Operations
                </span>
                <span className="text-sm font-semibold font-mono text-text-primary">
                  {metrics.operations ?? 0}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* History Accordion Section */}
        {showHistory && history.length > 0 && (
          <div
            data-testid="step-history-list"
            className="flex flex-col gap-2 pt-2 border-t border-border"
          >
            <div className="flex items-center justify-between text-xs font-medium text-text-muted">
              <span>{`Recent Steps (${recentHistory.length})`}</span>
              <span className="text-[10px]">Click step to scrub</span>
            </div>

            <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
              {recentHistory.map((step) => {
                const config = STEP_TYPE_BADGE_MAP[step.type] || {
                  variant: 'default' as BadgeVariant,
                  label: step.type,
                };
                const isSelected = currentStep?.stepIndex === step.stepIndex;

                return (
                  <button
                    key={step.stepIndex}
                    type="button"
                    onClick={() => onSelectStep?.(step.stepIndex)}
                    disabled={!onSelectStep}
                    className={`flex items-start text-left p-2 rounded-md border text-xs transition-colors duration-150 gap-2 ${
                      isSelected
                        ? 'bg-primary/10 border-primary text-text-primary'
                        : 'bg-surface/50 border-border/50 hover:bg-surface text-text-secondary cursor-pointer'
                    }`}
                  >
                    <GitCommit className="h-3.5 w-3.5 text-text-muted shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="font-mono text-[11px] font-semibold text-text-primary">
                          {`Step ${step.stepIndex + 1}`}
                        </span>
                        <Badge variant={config.variant} size="sm">
                          {config.label}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-text-muted truncate">
                        {step.explanation}
                      </p>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 self-center" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
