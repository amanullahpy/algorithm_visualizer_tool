'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Code2, Copy, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface PseudocodeViewerProps {
  pseudocode?: string[];
  activeLine?: number; // 1-based index (matching Step.codeLine)
  fontSize?: 'xs' | 'sm' | 'base';
  showLineNumbers?: boolean;
  autoScroll?: boolean;
  className?: string;
  title?: string;
}

export const PseudocodeViewer: React.FC<PseudocodeViewerProps> = ({
  pseudocode = [],
  activeLine,
  fontSize = 'sm',
  showLineNumbers = true,
  autoScroll = true,
  className = '',
  title = 'Pseudocode',
}) => {
  const [copied, setCopied] = useState(false);
  const activeLineRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll active line into view smoothly
  useEffect(() => {
    if (autoScroll && activeLine && activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [activeLine, autoScroll]);

  const handleCopy = async () => {
    if (!pseudocode || pseudocode.length === 0) return;
    try {
      const codeText = pseudocode.join('\n');
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(codeText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  const fontSizeClasses = {
    xs: 'text-[11px] leading-5',
    sm: 'text-xs sm:text-sm leading-6',
    base: 'text-sm sm:text-base leading-7',
  };

  if (!pseudocode || pseudocode.length === 0) {
    return (
      <div
        data-testid="pseudocode-empty"
        className={`flex flex-col items-center justify-center p-8 text-center rounded-xl bg-surface/50 border border-border text-text-muted ${className}`}
      >
        <Code2 className="h-8 w-8 mb-2 opacity-50" />
        <p className="text-sm font-medium">No pseudocode available for this algorithm.</p>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Algorithm pseudocode"
      data-testid="pseudocode-viewer"
      className={`flex flex-col h-full rounded-xl border border-border bg-card overflow-hidden shadow-sm ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-3.5 py-2 border-b border-border bg-surface/70 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="h-4 w-4 text-primary shrink-0" />
          <span className="text-xs font-semibold text-text-primary tracking-wide uppercase truncate">
            {title}
          </span>
          <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-surface border border-border text-text-secondary shrink-0">
            {`${pseudocode.length} lines`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {activeLine !== undefined && activeLine > 0 && (
            <span
              data-testid="active-line-badge"
              className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 flex items-center gap-1 shrink-0"
            >
              <ChevronRight className="h-3 w-3" />
              {`Line ${activeLine}`}
            </span>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            aria-label={copied ? 'Pseudocode copied' : 'Copy pseudocode'}
            title="Copy pseudocode"
            className="h-7 px-2 text-xs text-text-secondary hover:text-text-primary gap-1 shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-sorted" />
                <span className="text-[11px] text-accent-sorted">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span className="text-[11px]">Copy</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Code Display Area */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto overflow-x-auto p-2 sm:p-3 font-mono bg-code text-text-primary select-text"
      >
        <div className="min-w-full inline-block">
          {pseudocode.map((line, index) => {
            const lineNumber = index + 1;
            const isActive = lineNumber === activeLine;

            return (
              <div
                key={lineNumber}
                ref={isActive ? activeLineRef : undefined}
                data-testid={`pseudocode-line-${lineNumber}`}
                data-active={isActive ? 'true' : 'false'}
                className={`flex items-start rounded transition-colors duration-150 py-0.5 px-2 ${
                  fontSizeClasses[fontSize]
                } ${
                  isActive
                    ? 'bg-primary/20 text-text-primary font-semibold border-l-4 border-primary pl-2 shadow-xs'
                    : 'text-text-secondary hover:bg-surface-hover/60 border-l-4 border-transparent'
                }`}
              >
                {/* Line Number */}
                {showLineNumbers && (
                  <span
                    className={`shrink-0 select-none w-8 text-right pr-3 font-mono text-[11px] sm:text-xs ${
                      isActive ? 'text-primary font-bold' : 'text-text-muted'
                    }`}
                  >
                    {lineNumber}
                  </span>
                )}

                {/* Active Indicator Arrow */}
                {isActive && (
                  <ChevronRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-primary shrink-0 mr-1 mt-1 animate-pulse"
                  />
                )}

                {/* Pseudocode Content */}
                <pre
                  className={`flex-1 m-0 p-0 font-mono whitespace-pre overflow-visible ${
                    isActive ? 'text-text-primary font-medium' : 'text-text-secondary'
                  }`}
                >
                  {line || ' '}
                </pre>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
