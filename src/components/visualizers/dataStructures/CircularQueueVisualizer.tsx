'use client';

import React, { useMemo } from 'react';
import { Step } from '@/engine/types';
import { CircularQueueState } from '@/engine/algorithms/dataStructures/circularQueue';

export interface CircularQueueVisualizerProps {
  currentStep?: Step<CircularQueueState> | null;
  initialCapacity?: number;
  initialBuffer?: (number | string | null)[];
  initialFront?: number;
  initialRear?: number;
  initialCount?: number;
  className?: string;
  showMetrics?: boolean;
}

export const CircularQueueVisualizer: React.FC<CircularQueueVisualizerProps> = ({
  currentStep,
  initialCapacity = 8,
  initialBuffer = [10, 20, 30, null, null, null, null, null],
  initialFront = 0,
  initialRear = 2,
  initialCount = 3,
  className = '',
  showMetrics = true,
}) => {
  const state: CircularQueueState = useMemo(() => {
    if (currentStep?.state && Array.isArray(currentStep.state.buffer)) {
      return currentStep.state;
    }
    return {
      buffer: initialBuffer,
      capacity: initialCapacity,
      front: initialFront,
      rear: initialRear,
      count: initialCount,
      phase: 'complete',
    };
  }, [currentStep, initialBuffer, initialCapacity, initialFront, initialRear, initialCount]);

  const { buffer, capacity, front, rear, count, activeIndices = [] } = state;
  const isFull = count >= capacity;
  const isEmpty = count === 0;

  // Compute circular ring layout coordinates
  const radius = 100;
  const centerX = 160;
  const centerY = 160;

  const ringSlots = useMemo(() => {
    return Array.from({ length: capacity }, (_, i) => {
      // Angle: 0 at top (-PI/2), moving clockwise
      const angle = (2 * Math.PI * i) / capacity - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      const isFront = i === front && count > 0;
      const isRear = i === rear && count > 0;
      const val = buffer[i];
      const isOccupied = val !== null && val !== undefined && val !== '';
      const isActive = activeIndices.includes(i);

      return {
        index: i,
        val,
        x,
        y,
        isFront,
        isRear,
        isOccupied,
        isActive,
      };
    });
  }, [capacity, buffer, front, rear, count, activeIndices]);

  const explanation =
    currentStep?.explanation ||
    `Circular Queue initialized with capacity ${capacity}. Front: [${front}], Rear: [${rear}]. ${count} elements active.`;

  return (
    <div
      data-testid="circular-queue-visualizer"
      className={`flex flex-col w-full bg-surface rounded-xl border border-border p-3 sm:p-5 shadow-sm transition-all ${className}`}
    >
      {/* Visualizer Header */}
      {showMetrics && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-text-primary">Ring Buffer:</span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-bold ${
                isFull
                  ? 'bg-accent-pivot/15 text-accent-pivot border border-accent-pivot/30'
                  : isEmpty
                  ? 'bg-surface border border-border text-text-muted'
                  : 'bg-primary/10 text-primary border border-primary/20'
              }`}
              data-testid="cq-occupancy-badge"
            >
              {`${count} / ${capacity} Slots (${isFull ? 'FULL' : isEmpty ? 'EMPTY' : 'ACTIVE'})`}
            </span>

            {/* Operation Badge */}
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider bg-surface border border-border text-text-muted"
              data-testid="status-badge"
            >
              {state.operationName || (currentStep ? currentStep.type : 'idle')}
            </span>
          </div>

          {/* Metrics */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-medium text-text-secondary">
            <div className="flex items-center gap-1.5" data-testid="metric-front">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span>Front:</span>
              <span className="font-mono font-semibold text-text-primary">
                {front !== -1 ? `[${front}]` : 'None'}
              </span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-rear">
              <span className="w-2 h-2 rounded-full bg-accent-pivot" />
              <span>Rear:</span>
              <span className="font-mono font-semibold text-text-primary">
                {rear !== -1 ? `[${rear}]` : 'None'}
              </span>
            </div>
            <div className="flex items-center gap-1.5" data-testid="metric-avail">
              <span className="w-2 h-2 rounded-full bg-viz-moving" />
              <span>Available:</span>
              <span className="font-semibold text-text-primary">{capacity - count}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3-Part Narrative Explanation Banner */}
      <div
        className="px-3.5 py-2.5 mb-4 text-xs sm:text-sm font-medium rounded-lg border leading-relaxed whitespace-pre-line bg-surface border-border text-text-secondary transition-all"
        data-testid="step-explanation"
      >
        {explanation}
      </div>

      {/* Dual Layout: 1. Circular Ring SVG Presentation */}
      <div className="w-full flex flex-col items-center bg-canvas rounded-xl border border-dashed border-border p-3 sm:p-5 mb-4">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider block mb-2 text-center">
          Radial Ring Buffer Architecture (Clockwise Modulo Flow)
        </span>

        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          <svg viewBox="0 0 320 320" className="w-full h-full select-none">
            {/* Background Ring Track */}
            <circle
              cx={centerX}
              cy={centerY}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeDasharray="4 4"
              className="text-border"
            />

            {/* Inner Center Hub Label */}
            <circle cx={centerX} cy={centerY} r="42" className="fill-card stroke-border stroke-2" />
            <text
              x={centerX}
              y={centerY - 6}
              textAnchor="middle"
              className="text-[11px] font-mono font-bold fill-primary"
            >
              CIRCULAR
            </text>
            <text
              x={centerX}
              y={centerY + 10}
              textAnchor="middle"
              className="text-[10px] font-mono fill-text-muted"
            >
              {`N = ${capacity}`}
            </text>

            {/* Circular Ring Slots */}
            {ringSlots.map((slot) => {
              return (
                <g key={`ring-slot-${slot.index}`} className="transition-all duration-300">
                  {/* Slot Circle */}
                  <circle
                    cx={slot.x}
                    cy={slot.y}
                    r="20"
                    className={`transition-colors duration-200 ${
                      slot.isActive
                        ? 'fill-primary stroke-white stroke-2 shadow-md'
                        : slot.isOccupied
                        ? 'fill-card stroke-primary stroke-2'
                        : 'fill-canvas stroke-border stroke-1'
                    }`}
                  />

                  {/* Slot Value */}
                  <text
                    x={slot.x}
                    y={slot.y + 4}
                    textAnchor="middle"
                    className={`text-xs font-mono font-bold pointer-events-none ${
                      slot.isActive
                        ? 'fill-white'
                        : slot.isOccupied
                        ? 'fill-text-primary'
                        : 'fill-text-muted/40'
                    }`}
                  >
                    {slot.isOccupied ? slot.val : '—'}
                  </text>

                  {/* Index Label */}
                  <text
                    x={slot.x}
                    y={slot.y + (slot.y < centerY ? -25 : 32)}
                    textAnchor="middle"
                    className="text-[10px] font-mono fill-text-muted font-semibold pointer-events-none"
                  >
                    {`[${slot.index}]`}
                  </text>

                  {/* Front Pointer Tag */}
                  {slot.isFront && (
                    <text
                      x={slot.x}
                      y={slot.y + (slot.y < centerY ? 32 : -25)}
                      textAnchor="middle"
                      className="text-[9px] font-mono font-bold fill-primary"
                    >
                      ▲ FRONT
                    </text>
                  )}

                  {/* Rear Pointer Tag */}
                  {slot.isRear && !slot.isFront && (
                    <text
                      x={slot.x}
                      y={slot.y + (slot.y < centerY ? 32 : -25)}
                      textAnchor="middle"
                      className="text-[9px] font-mono font-bold fill-accent-pivot"
                    >
                      ▲ REAR
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Dual Layout: 2. Linear Slotted Array View */}
      <div className="w-full overflow-x-auto pb-2">
        <span className="text-[11px] font-mono text-text-muted font-bold uppercase tracking-wider pl-1 block mb-2">
          Linear Buffer Memory Slot Layout (0 to {capacity - 1})
        </span>
        <div
          className="flex items-center justify-start sm:justify-center min-w-max mx-auto px-3 py-3 bg-canvas/60 rounded-lg border border-border gap-2"
          data-testid="cq-linear-container"
        >
          {Array.from({ length: capacity }, (_, idx) => {
            const isFront = idx === front && count > 0;
            const isRear = idx === rear && count > 0;
            const val = buffer[idx];
            const isOccupied = val !== null && val !== undefined && val !== '';
            const isActive = activeIndices.includes(idx);

            return (
              <div
                key={`cq-linear-slot-${idx}`}
                className="flex flex-col items-center min-w-[48px] sm:min-w-[56px]"
              >
                {/* Pointer Tag */}
                <div className="h-5 flex items-center justify-center mb-1">
                  {isFront && isRear ? (
                    <span className="text-[9px] font-mono font-bold px-1 rounded bg-primary text-primary-foreground">
                      F &amp; R
                    </span>
                  ) : isFront ? (
                    <span className="text-[9px] font-mono font-bold px-1 rounded bg-primary text-primary-foreground">
                      FRONT
                    </span>
                  ) : isRear ? (
                    <span className="text-[9px] font-mono font-bold px-1 rounded bg-accent-pivot text-white">
                      REAR
                    </span>
                  ) : null}
                </div>

                {/* Slot Box */}
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-lg font-mono font-bold text-sm border-2 transition-all ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary scale-105 shadow-sm'
                      : isOccupied
                      ? 'bg-card text-text-primary border-primary/60'
                      : 'bg-canvas text-text-muted/40 border-dashed border-border'
                  }`}
                  data-testid={`cq-cell-${idx}`}
                >
                  {isOccupied ? val : 'empty'}
                </div>

                <span className="text-[10px] font-mono text-text-muted mt-1">{`[${idx}]`}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visual Guide / Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mt-4 pt-3 border-t border-border text-xs text-text-secondary select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-primary" />
          <span>Front Pointer (Next Dequeue)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-accent-pivot" />
          <span>Rear Pointer (Last Enqueue)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-card border border-primary/60" />
          <span>Occupied Data Slot</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs border border-dashed border-border bg-canvas" />
          <span>Available Reclaimed Slot</span>
        </div>
      </div>
    </div>
  );
};

export default CircularQueueVisualizer;
