'use client';

import React, { useMemo, useState } from 'react';
import { FileCode, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tabs, TabItem } from '@/components/ui/Tabs';

export interface CodeInspectorProps {
  implementations?: Record<string, string>; // { javascript?: string, python?: string, cpp?: string, java?: string }
  defaultLanguage?: string;
  activeLanguage?: string;
  onLanguageChange?: (lang: string) => void;
  showLineNumbers?: boolean;
  className?: string;
  title?: string;
}

const LANGUAGE_CONFIG: Record<
  string,
  { label: string; shortLabel: string; badge: string; extension: string }
> = {
  javascript: { label: 'JavaScript', shortLabel: 'JS', badge: 'JS', extension: '.js' },
  python: { label: 'Python', shortLabel: 'Python', badge: 'PY', extension: '.py' },
  cpp: { label: 'C++', shortLabel: 'C++', badge: 'C++', extension: '.cpp' },
  java: { label: 'Java', shortLabel: 'Java', badge: 'JAVA', extension: '.java' },
  typescript: { label: 'TypeScript', shortLabel: 'TS', badge: 'TS', extension: '.ts' },
};

export const CodeInspector: React.FC<CodeInspectorProps> = ({
  implementations = {},
  defaultLanguage,
  activeLanguage: controlledLanguage,
  onLanguageChange,
  showLineNumbers = true,
  className = '',
  title = 'Code Implementation',
}) => {
  const availableLanguages = useMemo(() => {
    const keys = Object.keys(implementations).filter(
      (k) => implementations[k] && implementations[k].trim().length > 0
    );
    if (keys.length === 0) {
      return ['javascript', 'python', 'cpp', 'java'];
    }
    return keys;
  }, [implementations]);

  const [internalLanguage, setInternalLanguage] = useState<string>(() => {
    if (defaultLanguage && availableLanguages.includes(defaultLanguage)) {
      return defaultLanguage;
    }
    return availableLanguages[0] || 'javascript';
  });

  const [copied, setCopied] = useState(false);

  const currentLanguage = controlledLanguage || internalLanguage;

  const handleLanguageChange = (langId: string) => {
    setInternalLanguage(langId);
    if (onLanguageChange) {
      onLanguageChange(langId);
    }
  };

  const tabs: TabItem[] = useMemo(() => {
    return availableLanguages.map((langKey) => {
      const config = LANGUAGE_CONFIG[langKey.toLowerCase()] || {
        label: langKey.toUpperCase(),
        shortLabel: langKey.slice(0, 3).toUpperCase(),
        badge: langKey.slice(0, 3).toUpperCase(),
        extension: '',
      };
      return {
        id: langKey,
        label: config.label,
        shortLabel: config.shortLabel,
      };
    });
  }, [availableLanguages]);

  const activeCode =
    implementations[currentLanguage] ||
    implementations[currentLanguage.toLowerCase()] ||
    `// No ${currentLanguage} implementation provided for this algorithm.`;

  const codeLines = useMemo(() => activeCode.split('\n'), [activeCode]);

  const handleCopy = async () => {
    if (!activeCode) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(activeCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Fallback
    }
  };

  return (
    <div
      role="region"
      aria-label="Code inspector"
      data-testid="code-inspector"
      className={`flex flex-col h-full rounded-xl border border-border bg-card overflow-hidden shadow-sm ${className}`}
    >
      {/* Top Header & Language Tabs */}
      <div className="flex flex-col gap-2 p-2.5 sm:p-3 border-b border-border bg-surface/70 select-none">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileCode className="h-4 w-4 text-primary shrink-0" />
            <span className="text-xs font-semibold text-text-primary tracking-wide uppercase truncate">
              {title}
            </span>
          </div>

          {/* Copy Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            aria-label={copied ? 'Code copied to clipboard' : 'Copy code to clipboard'}
            title="Copy code to clipboard"
            className="h-7 px-2.5 text-xs text-text-secondary hover:text-text-primary shrink-0 gap-1"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-accent-sorted shrink-0" />
                <span className="text-[11px] text-accent-sorted font-medium whitespace-nowrap">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] whitespace-nowrap">Copy</span>
              </>
            )}
          </Button>
        </div>

        {/* Full-width Responsive Language Selection Tabs */}
        <div className="w-full">
          <Tabs
            tabs={tabs}
            activeTab={currentLanguage}
            onChange={handleLanguageChange}
            variant="boxed"
            size="sm"
            fullWidth={true}
            className="w-full"
            ariaLabel="Programming language tabs"
          />
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div
        data-testid="code-content-container"
        className="flex-1 overflow-y-auto overflow-x-auto p-3 font-mono text-xs sm:text-sm bg-code text-text-primary select-text"
      >
        <div className="min-w-full inline-block">
          {codeLines.map((line, index) => {
            const lineNumber = index + 1;
            return (
              <div
                key={lineNumber}
                className="flex items-start hover:bg-surface-hover/40 transition-colors py-0.5 px-1 rounded"
              >
                {showLineNumbers && (
                  <span className="shrink-0 select-none w-9 text-right pr-3.5 font-mono text-text-muted text-[11px] sm:text-xs">
                    {lineNumber}
                  </span>
                )}
                <pre className="flex-1 m-0 p-0 font-mono text-text-secondary whitespace-pre overflow-visible">
                  {line || ' '}
                </pre>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between px-3 py-1.5 border-t border-border bg-surface/50 text-[11px] text-text-muted font-mono select-none">
        <span>{`Language: ${LANGUAGE_CONFIG[currentLanguage.toLowerCase()]?.label || currentLanguage}`}</span>
        <span>{`${codeLines.length} lines`}</span>
      </div>
    </div>
  );
};
