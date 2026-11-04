'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
  onReset?: () => void;
  componentName?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary
 * Catches visualization runtime exceptions without crashing the workspace.
 * Provides user-friendly recovery actions: "Reset & Retry" and "Reload Page".
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('AlgoViz ErrorBoundary caught an exception:', error, errorInfo);
  }

  public handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  public handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      if (typeof this.props.fallback === 'function') {
        return this.props.fallback(
          this.state.error || new Error('Unknown error'),
          this.handleReset
        );
      }
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className="w-full min-h-[300px] flex flex-col items-center justify-center p-6 text-center rounded-xl bg-card border border-accent-swap/30 shadow-md text-text-primary"
        >
          <div className="w-12 h-12 rounded-full bg-accent-swap/15 border border-accent-swap/30 text-accent-swap flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold tracking-tight mb-2">
            Visualization Exception Encountered
          </h3>

          <p className="text-xs sm:text-sm text-text-secondary max-w-md mb-4 leading-relaxed">
            {this.props.componentName
              ? `An unexpected error occurred inside the ${this.props.componentName} component.`
              : 'An unexpected state or calculation occurred during visualization rendering.'}
          </p>

          {this.state.error && (
            <div className="w-full max-w-lg mb-6 p-3 rounded-lg bg-surface border border-border text-left overflow-x-auto text-[11px] font-mono text-text-muted">
              {this.state.error.message}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="sm"
              onClick={this.handleReset}
              className="gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset &amp; Retry</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={this.handleReload}
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Page</span>
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
