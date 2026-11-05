import React from 'react';
import type {
  Step,
  StepType,
  PlaybackControls,
  Metrics,
  PlaybackState,
} from '@/engine/types';

export type { Step, StepType, PlaybackControls, PlaybackState };
export type StepMetrics = Metrics;

export interface TimeComplexity {
  best: string;
  average: string;
  worst: string;
  explanation?: string;
}

export interface SpaceComplexity {
  worst: string;
  explanation?: string;
}

export interface ComplexityProps {
  time: TimeComplexity;
  space: SpaceComplexity;
}

export type AlgorithmCategory =
  | 'sorting'
  | 'searching'
  | 'data-structures'
  | 'graphs'
  | 'trees'
  | string;

export interface WorkspaceLayoutProps {
  title: string;
  category: AlgorithmCategory;
  algorithmKey?: string;
  playback: PlaybackControls;
  currentStep: Step;
  pseudocode?: string[];
  implementations?: Record<string, string>;
  complexity?: ComplexityProps;
  description?: string;
  useCases?: string[];
  controlsPanel?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  showSidePseudocode?: boolean;
}
