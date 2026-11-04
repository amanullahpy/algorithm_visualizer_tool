/**
 * AlgoViz Engine Core Types & Contracts
 * 
 * Defines immutable Step<TState>, StepType, PlaybackState, PlaybackControls,
 * Metrics, and specialized algorithm state interfaces.
 */

export type StepType =
  | 'start'
  | 'compare'
  | 'swap'
  | 'move'
  | 'pivot'
  | 'partition'
  | 'split'
  | 'merge'
  | 'sorted'
  | 'found'
  | 'not_found'
  | 'insert'
  | 'delete'
  | 'traverse'
  | 'relax'
  | 'complete';

export interface Metrics {
  comparisons: number;
  swaps?: number;
  operations: number;
  [key: string]: number | undefined;
}

export interface Step<TState = any> {
  /** 0-based index of this step in the total sequence */
  stepIndex: number;
  /** Total number of steps in this execution sequence */
  totalSteps: number;
  /** Primary semantic type of the algorithm action */
  type: StepType;
  /** Immutable state snapshot at this step */
  state: TState;
  /** Primary active elements/indices being focused or operated on */
  activeIndices?: number[];
  /** Secondary indices (e.g. comparison target, partition boundary) */
  secondaryIndices?: number[];
  /** Named semantic pointers (e.g., low, mid, high, top, front, rear, head, tail) */
  pointers?: Record<string, number | string | null>;
  /** 1-based index matching corresponding pseudocode line for sync highlighting */
  codeLine?: number;
  /** Human-readable explanation of this exact step */
  explanation: string;
  /** Cumulative execution metrics at this step */
  metrics: Metrics;
}

export type PlaybackState = 'idle' | 'playing' | 'paused' | 'completed';

export interface PlaybackControls<TState = any> {
  /** Whether the engine is currently playing */
  isPlaying: boolean;
  /** Whether the engine is currently paused */
  isPaused: boolean;
  /** Whether the engine has reached the final step */
  isCompleted: boolean;
  /** Current playback state enum */
  playbackState: PlaybackState;
  /** Active 0-based step index */
  currentStepIndex: number;
  /** Total steps available */
  totalSteps: number;
  /** Active Step snapshot, or null if no steps */
  currentStep: Step<TState> | null;
  /** Playback speed factor (e.g., 1 = 1x, 2 = 2x, 0.5 = 0.5x) */
  speed: number;
  /** Normalized progress from 0 to 1 */
  progress: number;
  /** Starts or resumes automatic playback */
  play: () => void;
  /** Pauses automatic playback */
  pause: () => void;
  /** Resumes playback from current step */
  resume: () => void;
  /** Advances to next step */
  stepForward: () => void;
  /** Rewinds to previous step restoring exact prior snapshot */
  stepBackward: () => void;
  /** Rewinds to step 0 and automatically plays */
  restart: () => void;
  /** Rewinds to step 0, pauses, and restores initial input state */
  reset: () => void;
  /** Dynamically sets playback speed without restarting */
  setSpeed: (speed: number) => void;
  /** Scrubs directly to a target step index */
  goToStep: (stepIndex: number) => void;
}

export interface PlaybackEngineOptions<TState = any> {
  /** Initial speed multiplier (default: 1) */
  initialSpeed?: number;
  /** Base delay between steps in milliseconds at 1x speed (default: 500ms) */
  baseDelayMs?: number;
  /** Whether to start playback automatically on mount or steps change (default: false) */
  autoPlay?: boolean;
  /** Whether to loop back to start upon completion (default: false) */
  loop?: boolean;
  /** Callback triggered whenever active step index changes */
  onStepChange?: (stepIndex: number, step: Step<TState> | null) => void;
  /** Callback triggered when playback finishes the last step */
  onComplete?: () => void;
  /** Callback triggered when reset() is called */
  onReset?: () => void;
}

/* ========================================================================= */
/* Specialized Algorithm State Snapshots                                     */
/* ========================================================================= */

/** Sorting algorithm state snapshot */
export interface SortingState {
  array: number[];
  sortedIndices?: number[];
  pivotIndex?: number;
  auxiliaryArray?: number[];
}

/** Searching algorithm state snapshot */
export interface SearchingState {
  array: number[];
  target: number;
  low?: number;
  mid?: number;
  high?: number;
  foundIndex?: number;
  eliminatedRange?: [number, number];
}

/** Node definition for graphs */
export interface GraphNode {
  id: string;
  label?: string;
  x?: number;
  y?: number;
}

/** Edge definition for graphs */
export interface GraphEdge {
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
}

/** Graph data container */
export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/** Graph algorithm state snapshot */
export interface GraphState {
  graph: GraphData;
  activeNode?: string;
  visitedNodes?: string[];
  activeEdge?: { from: string; to: string };
  distances?: Record<string, number>;
  previousNodes?: Record<string, string | null>;
  queue?: string[];
  path?: string[];
}

/** Binary Search Tree / B-Tree node definition */
export interface TreeNode {
  id: string;
  value: number;
  left?: TreeNode | null;
  right?: TreeNode | null;
  x?: number;
  y?: number;
  highlighted?: boolean;
}

/** Tree algorithm state snapshot */
export interface TreeState {
  root: TreeNode | null;
  activeValue?: number;
  path?: number[];
}

/** Linked list node definition */
export interface LinkedListNode<T = number> {
  id: string;
  value: T;
  next?: string | null;
  prev?: string | null;
}

/** Linked list algorithm state snapshot */
export interface LinkedListState<T = number> {
  nodes: Record<string, LinkedListNode<T>>;
  headId: string | null;
  tailId: string | null;
  activeId?: string | null;
}

/** Stack or Queue state snapshot */
export interface StackQueueState<T = number> {
  items: T[];
  topIndex?: number;
  frontIndex?: number;
  rearIndex?: number;
  capacity?: number;
}
