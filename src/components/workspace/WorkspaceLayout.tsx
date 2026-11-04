'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Code2,
  FileCode,
  Activity,
  TrendingUp,
  PanelRightClose,
  PanelRightOpen,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabItem } from '@/components/ui/Tabs';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ControlsDock } from './ControlsDock';
import { PseudocodeViewer } from './PseudocodeViewer';
import { CodeInspector } from './CodeInspector';
import { NarrativeLog } from './NarrativeLog';
import { ComplexityCard } from './ComplexityCard';
import { EducationalArticle } from './EducationalArticle';
import { WorkspaceLayoutProps, Step } from './types';

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  title,
  category,
  algorithmKey,
  playback,
  currentStep,
  pseudocode = [],
  implementations = {},
  complexity,
  description,
  useCases = [],
  controlsPanel,
  children,
  className = '',
}) => {
  // Collapsible side panel state (defaults to open on desktop, collapsed on mobile)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('pseudocode');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isCanvasFullscreen, setIsCanvasFullscreen] = useState(false);

  // Maintain step history for narrative log
  const [stepHistory, setStepHistory] = useState<Step[]>([]);

  useEffect(() => {
    if (!currentStep) return;
    setStepHistory((prev) => {
      // Check if stepIndex already logged
      const existing = prev.find((s) => s.stepIndex === currentStep.stepIndex);
      if (existing) return prev;
      return [...prev, currentStep].slice(-25);
    });
  }, [currentStep]);

  // Reset history when resetting to 0
  useEffect(() => {
    if (playback.currentStepIndex === 0) {
      if (currentStep) {
        setStepHistory([currentStep]);
      } else {
        setStepHistory([]);
      }
    }
  }, [playback.currentStepIndex, currentStep]);

  const educationalTabs: TabItem[] = [
    {
      id: 'pseudocode',
      label: 'Pseudocode',
      shortLabel: 'Pseudo',
      icon: <Code2 className="h-3.5 w-3.5 shrink-0" />,
      badge: currentStep?.codeLine ? `L${currentStep.codeLine}` : undefined,
    },
    {
      id: 'code',
      label: 'Code',
      shortLabel: 'Code',
      icon: <FileCode className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      id: 'narrative',
      label: 'Narrative',
      shortLabel: 'Narrative',
      icon: <Activity className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      id: 'complexity',
      label: 'Complexity',
      shortLabel: 'Complexity',
      icon: <TrendingUp className="h-3.5 w-3.5 shrink-0" />,
    },
  ];

  const formatCategoryBadge = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'sorting':
        return { label: 'Sorting', variant: 'compare' as const };
      case 'searching':
        return { label: 'Searching', variant: 'active' as const };
      case 'data-structures':
      case 'basic_dsa':
        return { label: 'Data Structures', variant: 'sorted' as const };
      case 'graphs':
        return { label: 'Graph Algorithms', variant: 'pivot' as const };
      case 'trees':
        return { label: 'Tree Structures', variant: 'default' as const };
      default:
        return { label: cat.toUpperCase(), variant: 'default' as const };
    }
  };

  const getCategoryHref = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'sorting':
        return '/sorting';
      case 'searching':
        return '/searching';
      case 'data-structures':
      case 'basic_dsa':
        return '/basic_dsa';
      case 'graphs':
        return '/basic_dsa/graph_list_matrix';
      case 'trees':
        return '/basic_dsa/binary_tree';
      default:
        return '/';
    }
  };

  const catBadge = formatCategoryBadge(category);

  return (
    <div
      data-testid="workspace-layout"
      className={`flex flex-col min-h-screen bg-background text-text-primary max-w-full overflow-x-hidden ${
        isCanvasFullscreen ? 'fixed inset-0 z-50 overflow-hidden' : ''
      } ${className}`}
    >
      {/* Workspace Header Toolbar */}
      <header
        data-testid="workspace-header"
        className="shrink-0 flex items-center justify-between gap-3 px-3 sm:px-6 py-2 sm:py-2.5 border-b border-border bg-card/80 backdrop-blur-sm select-none"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink">
          <Link
            href={getCategoryHref(category)}
            className="hover:opacity-85 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full shrink-0"
            title={`Back to ${catBadge.label} category hub`}
          >
            <Badge variant={catBadge.variant} size="sm" className="cursor-pointer">
              {catBadge.label}
            </Badge>
          </Link>
          <div className="flex flex-col min-w-0">
            <h1
              data-testid="workspace-title"
              className="text-sm sm:text-base md:text-lg font-bold text-text-primary tracking-tight truncate m-0"
            >
              {title}
            </h1>
            {description && (
              <p
                data-testid="workspace-description"
                className="text-xs text-text-muted truncate hidden xl:block m-0 max-w-md"
              >
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Action Header Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Fullscreen canvas toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCanvasFullscreen(!isCanvasFullscreen)}
            aria-label={isCanvasFullscreen ? 'Exit canvas fullscreen' : 'Canvas fullscreen'}
            title={isCanvasFullscreen ? 'Exit fullscreen' : 'Maximize canvas'}
            className="h-8 w-8 p-0 text-text-secondary hover:text-text-primary"
          >
            {isCanvasFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>

          {/* Mobile Educational Drawer Toggle */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsMobileDrawerOpen(!isMobileDrawerOpen)}
            aria-label="Toggle educational panel"
            className="lg:hidden h-8 px-2.5 text-xs gap-1.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Panels</span>
          </Button>

          {/* Desktop Sidebar Toggle */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label={isSidebarOpen ? 'Collapse side panel' : 'Expand side panel'}
            title={isSidebarOpen ? 'Collapse educational panel' : 'Expand educational panel'}
            className="hidden lg:flex h-8 px-2.5 text-xs gap-1.5"
          >
            {isSidebarOpen ? (
              <>
                <PanelRightClose className="h-4 w-4" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <PanelRightOpen className="h-4 w-4" />
                <span>Panels</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <main
        data-testid="workspace-main"
        className="flex-1 flex flex-col lg:flex-row relative overflow-hidden"
      >
        {/* Central Visualization Canvas Area (Maximizes Screen Space) */}
        <section
          role="region"
          aria-label="Algorithm visualization canvas"
          data-testid="visualization-canvas-container"
          className="flex-1 min-w-0 flex flex-col relative min-h-[420px] sm:min-h-[500px] lg:min-h-0 bg-canvas overflow-hidden"
        >
          {/* Dedicated Canvas Action Toolbar (Unified across all screen sizes) */}
          {controlsPanel && (
            <div
              data-testid="canvas-controls-toolbar"
              className="shrink-0 w-full px-3 sm:px-4 py-2 sm:py-2.5 bg-surface/95 backdrop-blur-xs border-b border-border flex flex-wrap items-center justify-between gap-2 z-10 select-none shadow-xs"
            >
              <div className="flex flex-wrap items-center gap-2 w-full">
                {controlsPanel}
              </div>
            </div>
          )}

          {/* The Canvas Content */}
          <div
            data-testid="visualization-canvas"
            className="flex-1 flex items-center justify-center p-3 sm:p-6 overflow-hidden relative"
          >
            <ErrorBoundary componentName={title}>
              {children}
            </ErrorBoundary>
          </div>

          {/* Floating Controls Dock at Canvas Bottom */}
          <div className="p-2 sm:p-4 z-20 pointer-events-none flex justify-center w-full">
            <div className="pointer-events-auto w-full max-w-4xl px-1 sm:px-0">
              <ControlsDock playback={playback} variant="floating" />
            </div>
          </div>
        </section>

        {/* Collapsible Desktop Educational Sidebar */}
        {isSidebarOpen && (
          <aside
            role="complementary"
            aria-label="Educational panels"
            data-testid="educational-sidebar"
            className="hidden lg:flex flex-col w-[360px] lg:w-[380px] xl:w-[420px] 2xl:w-[460px] shrink-0 border-l border-border bg-card/60 backdrop-blur-sm overflow-hidden"
          >
            {/* Sidebar Tab Bar */}
            <div className="p-2 border-b border-border bg-surface/50">
              <Tabs
                tabs={educationalTabs}
                activeTab={activeTab}
                onChange={setActiveTab}
                variant="boxed"
                size="sm"
                className="w-full justify-between"
              />
            </div>

            {/* Educational Panel Content */}
            <div
              data-testid="sidebar-panel-content"
              className="flex-1 overflow-y-auto p-3"
            >
              {activeTab === 'pseudocode' && (
                <PseudocodeViewer
                  pseudocode={pseudocode}
                  activeLine={currentStep?.codeLine}
                  className="h-full"
                />
              )}

              {activeTab === 'code' && (
                <CodeInspector
                  implementations={implementations}
                  className="h-full"
                />
              )}

              {activeTab === 'narrative' && (
                <NarrativeLog
                  currentStep={currentStep}
                  history={stepHistory}
                  onSelectStep={playback.goToStep}
                  className="h-full"
                />
              )}

              {activeTab === 'complexity' && (
                <ComplexityCard
                  complexity={complexity}
                  useCases={useCases}
                  className="h-full"
                />
              )}
            </div>
          </aside>
        )}
      </main>

      {/* Comprehensive Educational Article Section Below Canvas */}
      {!isCanvasFullscreen && (
        <EducationalArticle
          title={title}
          category={category}
          algorithmKey={algorithmKey}
          description={description}
          complexity={complexity}
          pseudocode={pseudocode}
          useCases={useCases}
        />
      )}

      {/* Mobile & Tablet Bottom Drawer / Sheet */}
      {isMobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile educational panel"
          data-testid="mobile-educational-drawer"
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-overlay backdrop-blur-xs animate-in fade-in duration-200"
        >
          {/* Backdrop Click to Close */}
          <div
            className="flex-1 cursor-pointer"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          {/* Drawer Sheet Body */}
          <div className="bg-card border-t border-border rounded-t-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Handle Bar & Header */}
            <div className="flex items-center justify-between p-3 border-b border-border bg-surface">
              <div className="h-1.5 w-12 rounded-full bg-border-strong mx-auto absolute left-1/2 -translate-x-1/2 top-2" />
              <Tabs
                tabs={educationalTabs}
                activeTab={activeTab}
                onChange={setActiveTab}
                variant="boxed"
                size="sm"
                className="w-full"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="h-7 px-2 text-xs ml-2"
              >
                Close
              </Button>
            </div>

            {/* Mobile Drawer Panel Content */}
            <div className="flex-1 overflow-y-auto p-3 min-h-[300px]">
              {activeTab === 'pseudocode' && (
                <PseudocodeViewer
                  pseudocode={pseudocode}
                  activeLine={currentStep?.codeLine}
                />
              )}

              {activeTab === 'code' && (
                <CodeInspector implementations={implementations} />
              )}

              {activeTab === 'narrative' && (
                <NarrativeLog
                  currentStep={currentStep}
                  history={stepHistory}
                  onSelectStep={(idx) => {
                    playback.goToStep(idx);
                    setIsMobileDrawerOpen(false);
                  }}
                />
              )}

              {activeTab === 'complexity' && (
                <ComplexityCard
                  complexity={complexity}
                  useCases={useCases}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
