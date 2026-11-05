import React, { useRef } from 'react';

export interface TabItem {
  id: string;
  label: string;
  shortLabel?: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export type TabsVariant = 'pills' | 'underline' | 'boxed';
export type TabsSize = 'sm' | 'md';

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: TabsVariant;
  size?: TabsSize;
  ariaLabel?: string;
  className?: string;
  fullWidth?: boolean;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'boxed',
  size = 'md',
  ariaLabel = 'Panel tabs',
  className = '',
  fullWidth,
}) => {
  const tabListRef = useRef<HTMLDivElement>(null);
  const isFullWidth = fullWidth || className.includes('w-full');

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let targetIndex = -1;
    if (e.key === 'ArrowRight') {
      targetIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      targetIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = tabs.length - 1;
    }

    if (targetIndex !== -1) {
      e.preventDefault();
      const targetTab = tabs[targetIndex];
      onChange(targetTab.id);
      const buttons = tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      buttons?.[targetIndex]?.focus();
    }
  };

  const getVariantContainerStyles = () => {
    switch (variant) {
      case 'underline':
        return isFullWidth ? 'flex w-full border-b border-border gap-2 bg-transparent' : 'border-b border-border gap-2 bg-transparent';
      case 'pills':
        return isFullWidth ? 'flex w-full gap-1.5 bg-transparent' : 'gap-1.5 bg-transparent';
      case 'boxed':
      default:
        return isFullWidth
          ? 'grid w-full p-1 rounded-lg bg-surface border border-border gap-1'
          : 'p-1 rounded-lg bg-surface border border-border gap-1';
    }
  };

  const getTabStyles = (isActive: boolean) => {
    const sizePadding =
      size === 'sm'
        ? isFullWidth
          ? 'px-1.5 py-1 text-xs'
          : 'px-2.5 py-1 text-xs'
        : isFullWidth
        ? 'px-2 py-1.5 text-xs sm:text-sm'
        : 'px-3 py-1.5 text-xs sm:text-sm';

    switch (variant) {
      case 'underline':
        return `${sizePadding} font-medium border-b-2 transition-all duration-150 ${
          isActive
            ? 'border-primary text-text-primary font-semibold'
            : 'border-transparent text-text-secondary hover:text-text-primary hover:border-border-strong'
        }`;
      case 'pills':
        return `${sizePadding} rounded-md font-medium transition-all duration-150 ${
          isActive
            ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
        }`;
      case 'boxed':
      default:
        return `${sizePadding} rounded-md font-medium transition-all duration-200 ${
          isActive
            ? 'bg-background text-primary font-bold shadow-xs border border-primary/30 ring-1 ring-primary/20'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/80 border border-transparent'
        }`;
    }
  };

  const containerDisplay = isFullWidth
    ? variant === 'boxed'
      ? 'grid'
      : 'flex items-center'
    : 'inline-flex items-center';

  const overflowClass = isFullWidth ? 'overflow-hidden' : 'overflow-x-auto no-scrollbar';

  return (
    <div
      ref={tabListRef}
      role="tablist"
      aria-label={ariaLabel}
      style={
        isFullWidth && variant === 'boxed'
          ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }
          : undefined
      }
      className={`${containerDisplay} ${overflowClass} select-none ${getVariantContainerStyles()} ${className}`}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            title={tab.label}
            className={`${
              isFullWidth ? 'flex flex-row flex-1 w-full min-w-0' : 'inline-flex flex-row'
            } items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap cursor-pointer transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${getTabStyles(
              isActive
            )}`}
          >
            {tab.icon && <span className="shrink-0 inline-flex items-center">{tab.icon}</span>}
            <span className="truncate whitespace-nowrap">
              {tab.shortLabel ? (
                <>
                  <span className="hidden xl:inline">{tab.label}</span>
                  <span className="xl:hidden">{tab.shortLabel}</span>
                </>
              ) : (
                tab.label
              )}
            </span>
            {tab.badge !== undefined && (
              <span
                className={`ml-0.5 sm:ml-1 px-1 py-0.2 rounded text-[9px] font-mono font-semibold shrink-0 ${
                  isActive
                    ? 'bg-primary/20 text-primary-foreground'
                    : 'bg-surface-hover text-text-muted'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
