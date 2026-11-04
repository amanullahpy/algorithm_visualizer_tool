"use client";

import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Search,
  GitBranch,
  Network,
} from 'lucide-react';
import {
  createBSTFromValues,
  generateBSTInsertSteps,
  generateBSTSearchSteps,
  generateBSTDeleteSteps,
  generateBSTTraversalSteps,
  BSTState,
  BSTNode,
} from '@/engine/algorithms/dataStructures/binaryTree';
import {
  createBTree,
  generateBTreeInsertSteps,
  generateBTreeSearchSteps,
  generateBTreeTraverseSteps,
  BTreeState,
  BTreeNodeData,
} from '@/engine/algorithms/dataStructures/bTree';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Step } from '@/engine/types';

export interface TreeVisualizerProps {
  initialBSTValues?: number[];
  initialMode?: 'bst' | 'btree';
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({
  initialBSTValues = [50, 25, 75, 12, 37, 62, 87],
  initialMode = 'bst',
}) => {
  const [mode, setMode] = useState<'bst' | 'btree'>(initialMode);
  const [inputValue, setInputValue] = useState<string>('40');

  // BST State & Steps
  const [bstState, setBstState] = useState<BSTState>(() =>
    createBSTFromValues(initialBSTValues)
  );
  const [bstSteps, setBstSteps] = useState<Step<BSTState>[]>(() => []);

  // B-Tree State & Steps
  const [btreeState, setBtreeState] = useState<BTreeState>(() =>
    createBTree(2, [10, 20, 30, 40, 50, 60])
  );
  const [btreeSteps, setBtreeSteps] = useState<Step<BTreeState>[]>(() => []);

  // Playback engine
  const activeSteps: Step<BSTState | BTreeState>[] = (mode === 'bst' ? bstSteps : btreeSteps) as Step<BSTState | BTreeState>[];
  const playback = usePlaybackEngine<BSTState | BTreeState>(activeSteps, {
    baseDelayMs: 650,
    autoPlay: true,
  });

  const activeStep = playback.currentStep;
  const currentBSTState: BSTState = (mode === 'bst' ? (activeStep?.state as BSTState) : null) ?? bstState;
  const currentBTreeState: BTreeState = (mode === 'btree' ? (activeStep?.state as BTreeState) : null) ?? btreeState;

  const parsedVal = parseInt(inputValue, 10);
  const isValidVal = !isNaN(parsedVal);

  // BST Handlers
  const handleBSTInsert = () => {
    if (!isValidVal) return;
    const generated = generateBSTInsertSteps(bstState, parsedVal);
    setBstSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setBstState(finalState);
  };

  const handleBSTSearch = () => {
    if (!isValidVal) return;
    const generated = generateBSTSearchSteps(bstState, parsedVal);
    setBstSteps(generated);
  };

  const handleBSTDelete = () => {
    if (!isValidVal) return;
    const generated = generateBSTDeleteSteps(bstState, parsedVal);
    setBstSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setBstState(finalState);
  };

  const handleBSTTraverse = (type: 'inorder' | 'preorder' | 'postorder' | 'levelorder') => {
    const generated = generateBSTTraversalSteps(bstState, type);
    setBstSteps(generated);
  };

  // B-Tree Handlers
  const handleBTreeInsert = () => {
    if (!isValidVal) return;
    const generated = generateBTreeInsertSteps(btreeState, parsedVal);
    setBtreeSteps(generated);
    const finalState = generated[generated.length - 1].state;
    setBtreeState(finalState);
  };

  const handleBTreeSearch = () => {
    if (!isValidVal) return;
    const generated = generateBTreeSearchSteps(btreeState, parsedVal);
    setBtreeSteps(generated);
  };

  const handleBTreeTraverse = () => {
    const generated = generateBTreeTraverseSteps(btreeState);
    setBtreeSteps(generated);
  };

  const handleReset = () => {
    playback.reset();
    if (mode === 'bst') {
      const reset = createBSTFromValues(initialBSTValues);
      setBstState(reset);
      setBstSteps([]);
    } else {
      const reset = createBTree(2, [10, 20, 30, 40, 50, 60]);
      setBtreeState(reset);
      setBtreeSteps([]);
    }
  };

  // Render SVG Edges for BST
  const renderBSTEdges = (node: BSTNode | null): React.ReactNode[] => {
    if (!node) return [];
    const edges: React.ReactNode[] = [];

    if (node.left && node.left.x !== undefined && node.left.y !== undefined) {
      edges.push(
        <line
          key={`edge-${node.id}-${node.left.id}`}
          x1={node.x}
          y1={node.y}
          x2={node.left.x}
          y2={node.left.y}
          stroke="var(--border)"
          strokeWidth="2.5"
          className="transition-all duration-300"
        />
      );
      edges.push(...renderBSTEdges(node.left));
    }

    if (node.right && node.right.x !== undefined && node.right.y !== undefined) {
      edges.push(
        <line
          key={`edge-${node.id}-${node.right.id}`}
          x1={node.x}
          y1={node.y}
          x2={node.right.x}
          y2={node.right.y}
          stroke="var(--border)"
          strokeWidth="2.5"
          className="transition-all duration-300"
        />
      );
      edges.push(...renderBSTEdges(node.right));
    }

    return edges;
  };

  // Render SVG Circular Nodes for BST
  const renderBSTNodes = (node: BSTNode | null): React.ReactNode[] => {
    if (!node || node.x === undefined || node.y === undefined) return [];
    const nodes: React.ReactNode[] = [];

    const isActive = currentBSTState.activeNodeId === node.id;
    const isCompared = currentBSTState.comparedNodeId === node.id;
    const isVisited = currentBSTState.visitedNodeIds.includes(node.id);

    let fillColor = 'var(--surface)';
    let strokeColor = 'var(--border)';
    let textColor = 'var(--text-primary)';

    if (isActive) {
      fillColor = 'var(--primary)';
      strokeColor = 'var(--primary)';
      textColor = 'var(--primary-foreground)';
    } else if (isCompared) {
      fillColor = 'var(--accent-compare)';
      strokeColor = 'var(--accent-compare)';
      textColor = '#000000';
    } else if (isVisited) {
      fillColor = 'var(--surface-hover)';
      strokeColor = 'var(--primary)';
      textColor = 'var(--primary)';
    }

    nodes.push(
      <g key={node.id} className="transition-all duration-300 cursor-pointer">
        <circle
          cx={node.x}
          cy={node.y}
          r={22}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={isActive || isCompared ? 3 : 2}
          className="shadow-sm"
        />
        <text
          x={node.x}
          y={node.y + 5}
          textAnchor="middle"
          fontSize="13"
          fontWeight="bold"
          fill={textColor}
          pointerEvents="none"
        >
          {node.value}
        </text>
      </g>
    );

    nodes.push(...renderBSTNodes(node.left));
    nodes.push(...renderBSTNodes(node.right));
    return nodes;
  };

  // Render SVG Edges for B-Tree
  const renderBTreeEdges = (node: BTreeNodeData | null): React.ReactNode[] => {
    if (!node || node.x === undefined || node.y === undefined) return [];
    const edges: React.ReactNode[] = [];

    if (!node.isLeaf && node.children) {
      for (const child of node.children) {
        if (child.x !== undefined && child.y !== undefined) {
          edges.push(
            <line
              key={`btree-edge-${node.id}-${child.id}`}
              x1={node.x}
              y1={node.y + 18}
              x2={child.x}
              y2={child.y - 18}
              stroke="var(--border)"
              strokeWidth="2"
            />
          );
          edges.push(...renderBTreeEdges(child));
        }
      }
    }
    return edges;
  };

  // Render SVG Multi-Key Rectangles for B-Tree
  const renderBTreeNodes = (node: BTreeNodeData | null): React.ReactNode[] => {
    if (!node || node.x === undefined || node.y === undefined || !node.width) return [];
    const nodes: React.ReactNode[] = [];

    const isActive = currentBTreeState.activeNodeId === node.id;
    const isVisited = currentBTreeState.visitedNodeIds.includes(node.id);

    const xStart = node.x - node.width / 2;
    const yStart = node.y - 18;
    const height = 36;

    nodes.push(
      <g key={node.id} className="transition-all duration-300">
        <rect
          x={xStart}
          y={yStart}
          width={node.width}
          height={height}
          rx={8}
          fill={isActive ? 'var(--primary)' : isVisited ? 'var(--surface-hover)' : 'var(--surface)'}
          stroke={isActive ? 'var(--primary)' : 'var(--border)'}
          strokeWidth={isActive ? 2.5 : 1.5}
        />
        {/* Render keys within node */}
        {node.keys.map((k, idx) => {
          const keyX = xStart + (idx + 0.5) * (node.width! / node.keys.length);
          const isKeyActive = isActive && currentBTreeState.activeKeyIndex === idx;

          return (
            <g key={`${node.id}-k-${idx}`}>
              {idx > 0 && (
                <line
                  x1={xStart + idx * (node.width! / node.keys.length)}
                  y1={yStart}
                  x2={xStart + idx * (node.width! / node.keys.length)}
                  y2={yStart + height}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
              )}
              <text
                x={keyX}
                y={node.y! + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill={isKeyActive ? '#ffffff' : isActive ? 'var(--primary-foreground)' : 'var(--text-primary)'}
              >
                {k}
              </text>
            </g>
          );
        })}
      </g>
    );

    if (!node.isLeaf && node.children) {
      for (const child of node.children) {
        nodes.push(...renderBTreeNodes(child));
      }
    }
    return nodes;
  };

  const viewBoxWidth =
    mode === 'bst'
      ? currentBSTState.viewBox?.width ?? 600
      : currentBTreeState.viewBox?.width ?? 600;
  const viewBoxHeight =
    mode === 'bst'
      ? currentBSTState.viewBox?.height ?? 350
      : currentBTreeState.viewBox?.height ?? 350;

  return (
    <div className="flex flex-col w-full h-full p-4 sm:p-6 bg-background text-text-primary rounded-xl border border-border">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              {mode === 'bst' ? 'Binary Search Tree (BST)' : 'B-Tree (Multi-way Balanced)'}
            </h2>
            <p className="text-xs text-text-secondary">
              Dynamic SVG non-overlapping coordinate layout with interactive traversal and inspection
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center bg-surface border border-border rounded-lg p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('bst')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              mode === 'bst'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            BST
          </button>
          <button
            type="button"
            onClick={() => setMode('btree')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              mode === 'btree'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            B-Tree
          </button>
        </div>
      </div>

      {/* Control Actions Form */}
      <div className="flex flex-wrap items-center gap-3 my-4 p-3 bg-surface rounded-lg border border-border text-xs">
        <div className="flex items-center gap-2">
          <label className="text-text-secondary font-medium">Value:</label>
          <input
            type="number"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="w-24 px-3 py-1.5 rounded bg-background border border-border focus:outline-none focus:border-primary text-text-primary"
            placeholder="e.g. 45"
          />
        </div>

        {mode === 'bst' ? (
          <>
            <button
              type="button"
              onClick={handleBSTInsert}
              disabled={!isValidVal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
              Insert
            </button>
            <button
              type="button"
              onClick={handleBSTSearch}
              disabled={!isValidVal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition disabled:opacity-40"
            >
              <Search className="w-3.5 h-3.5" />
              Search
            </button>
            <button
              type="button"
              onClick={handleBSTDelete}
              disabled={!isValidVal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent-swap text-white hover:opacity-90 font-medium transition disabled:opacity-40"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>

            <div className="h-4 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={() => handleBSTTraverse('inorder')}
              className="px-2.5 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
            >
              In-Order
            </button>
            <button
              type="button"
              onClick={() => handleBSTTraverse('preorder')}
              className="px-2.5 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
            >
              Pre-Order
            </button>
            <button
              type="button"
              onClick={() => handleBSTTraverse('postorder')}
              className="px-2.5 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
            >
              Post-Order
            </button>
            <button
              type="button"
              onClick={() => handleBSTTraverse('levelorder')}
              className="px-2.5 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
            >
              Level-Order
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleBTreeInsert}
              disabled={!isValidVal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-primary text-primary-foreground hover:bg-primary/90 font-medium transition disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
              Insert
            </button>
            <button
              type="button"
              onClick={handleBTreeSearch}
              disabled={!isValidVal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-secondary text-text-primary border border-border hover:bg-surface-hover font-medium transition disabled:opacity-40"
            >
              <Search className="w-3.5 h-3.5" />
              Search
            </button>
            <button
              type="button"
              onClick={handleBTreeTraverse}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface border border-border hover:bg-surface-hover font-medium transition"
            >
              In-Order Traversal
            </button>
          </>
        )}
      </div>

      {/* Traversal Order Ribbon */}
      {((mode === 'bst' && currentBSTState.traversalOrder.length > 0) ||
        (mode === 'btree' && currentBTreeState.traversalOrder.length > 0)) && (
        <div className="flex items-center gap-2 px-3 py-2 my-1 rounded-lg bg-surface border border-border text-xs">
          <span className="font-bold text-primary">Visited Order:</span>
          <span className="font-mono text-text-primary font-medium">
            [
            {(mode === 'bst'
              ? currentBSTState.traversalOrder
              : currentBTreeState.traversalOrder
            ).join(', ')}
            ]
          </span>
        </div>
      )}

      {/* Main SVG Tree Canvas Area */}
      <div className="flex-1 min-h-[320px] flex items-center justify-center p-4 bg-surface/30 rounded-lg border border-border/70 my-2 overflow-auto">
        <svg
          viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
          className="w-full h-full max-h-[460px] transition-all"
          preserveAspectRatio="xMidYMid meet"
        >
          {mode === 'bst' ? (
            <>
              {renderBSTEdges(currentBSTState.root)}
              {renderBSTNodes(currentBSTState.root)}
            </>
          ) : (
            <>
              {renderBTreeEdges(currentBTreeState.root)}
              {renderBTreeNodes(currentBTreeState.root)}
            </>
          )}
        </svg>
      </div>

      {/* Narrative Explanation Banner */}
      <div className="my-2 p-3 bg-surface rounded-lg border border-border">
        <div className="flex items-center justify-between text-xs font-semibold text-text-secondary mb-1">
          <span>Step {playback.currentStepIndex + 1} of {playback.totalSteps || 1}</span>
          <span>
            Action:{' '}
            {activeStep?.type ??
              (mode === 'bst' ? currentBSTState.operation : currentBTreeState.operation)}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-text-primary font-medium">
          {activeStep?.explanation ??
            (mode === 'bst' ? currentBSTState.message : currentBTreeState.message) ??
            'Ready.'}
        </p>
      </div>

      {/* Playback Controls Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-border text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playback.stepBackward}
            disabled={playback.currentStepIndex <= 0}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Previous Step"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {playback.isPlaying ? (
            <button
              type="button"
              onClick={playback.pause}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={playback.play}
              disabled={playback.totalSteps <= 1}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground font-semibold shadow-sm hover:bg-primary/90 transition disabled:opacity-40"
            >
              <Play className="w-4 h-4" />
              Play
            </button>
          )}

          <button
            type="button"
            onClick={playback.stepForward}
            disabled={playback.currentStepIndex >= playback.totalSteps - 1}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover disabled:opacity-40 transition"
            title="Next Step"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-lg bg-surface border border-border hover:bg-surface-hover transition"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-text-secondary font-medium">Speed: {playback.speed}x</span>
          <input
            type="range"
            min="0.25"
            max="3"
            step="0.25"
            value={playback.speed}
            onChange={e => playback.setSpeed(parseFloat(e.target.value))}
            className="w-24 sm:w-32 accent-primary cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

export default TreeVisualizer;
