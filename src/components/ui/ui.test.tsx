import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Button } from './Button';
import { Slider } from './Slider';
import { Badge } from './Badge';
import { Tabs } from './Tabs';
import { Input } from './Input';
import { Modal } from './Modal';

describe('UI Component Primitives', () => {
  describe('Button', () => {
    it('renders with default primary variant and children', () => {
      const html = renderToString(<Button>Click Me</Button>);
      expect(html).toContain('Click Me');
      expect(html).toContain('bg-primary');
    });

    it('renders secondary, outline, ghost, and danger variants', () => {
      const secondaryHtml = renderToString(<Button variant="secondary">Sec</Button>);
      expect(secondaryHtml).toContain('bg-surface');

      const outlineHtml = renderToString(<Button variant="outline">Out</Button>);
      expect(outlineHtml).toContain('border-border-strong');

      const ghostHtml = renderToString(<Button variant="ghost">Ghost</Button>);
      expect(ghostHtml).toContain('text-text-secondary');

      const dangerHtml = renderToString(<Button variant="danger">Delete</Button>);
      expect(dangerHtml).toContain('bg-accent-swap');
    });

    it('handles loading state with spinner and accessibility attributes', () => {
      const html = renderToString(<Button isLoading>Saving</Button>);
      expect(html).toContain('aria-busy="true"');
      expect(html).toContain('disabled=""');
      expect(html).toContain('data-testid="button-spinner"');
    });

    it('handles disabled state', () => {
      const html = renderToString(<Button disabled>Disabled</Button>);
      expect(html).toContain('disabled=""');
      expect(html).toContain('aria-disabled="true"');
    });
  });

  describe('Slider', () => {
    it('renders accessible range input with correct aria attributes', () => {
      const html = renderToString(
        <Slider
          value={50}
          min={10}
          max={100}
          step={5}
          label="Speed"
          valueDisplay="50ms"
          onChange={() => {}}
        />
      );

      expect(html).toContain('Speed');
      expect(html).toContain('50ms');
      expect(html).toContain('type="range"');
      expect(html).toContain('value="50"');
      expect(html).toContain('aria-valuenow="50"');
      expect(html).toContain('aria-valuemin="10"');
      expect(html).toContain('aria-valuemax="100"');
    });

    it('formats display value using a custom formatter function', () => {
      const html = renderToString(
        <Slider
          value={25}
          min={0}
          max={100}
          valueDisplay={(v) => `${v}%`}
          onChange={() => {}}
        />
      );
      expect(html).toContain('25%');
    });
  });

  describe('Badge', () => {
    it('renders algorithm state badges with proper color tokens', () => {
      const compareHtml = renderToString(<Badge variant="compare">Comparing</Badge>);
      expect(compareHtml).toContain('bg-accent-compare-bg');
      expect(compareHtml).toContain('text-accent-compare-text');

      const swapHtml = renderToString(<Badge variant="swap">Swapping</Badge>);
      expect(swapHtml).toContain('bg-accent-swap-bg');
      expect(swapHtml).toContain('text-accent-swap-text');

      const sortedHtml = renderToString(<Badge variant="sorted">Sorted</Badge>);
      expect(sortedHtml).toContain('bg-accent-sorted-bg');
      expect(sortedHtml).toContain('text-accent-sorted-text');

      const pivotHtml = renderToString(<Badge variant="pivot">Pivot</Badge>);
      expect(pivotHtml).toContain('bg-accent-pivot-bg');
      expect(pivotHtml).toContain('text-accent-pivot-text');

      const activeHtml = renderToString(<Badge variant="active">Active</Badge>);
      expect(activeHtml).toContain('bg-accent-active-bg');
      expect(activeHtml).toContain('text-accent-active-text');
    });

    it('renders with dot indicator when enabled', () => {
      const html = renderToString(<Badge variant="compare" dot>Comparing</Badge>);
      expect(html).toContain('bg-accent-compare');
    });
  });

  describe('Tabs', () => {
    const sampleTabs = [
      { id: 'pseudo', label: 'Pseudocode' },
      { id: 'code', label: 'Implementation', badge: 'JS' },
      { id: 'analysis', label: 'Complexity' },
    ];

    it('renders accessible tab list and tabs with selected state', () => {
      const html = renderToString(
        <Tabs tabs={sampleTabs} activeTab="pseudo" onChange={() => {}} />
      );

      expect(html).toContain('role="tablist"');
      expect(html).toContain('role="tab"');
      expect(html).toContain('id="tab-pseudo"');
      expect(html).toContain('aria-selected="true"');
      expect(html).toContain('aria-selected="false"');
      expect(html).toContain('Pseudocode');
      expect(html).toContain('Implementation');
      expect(html).toContain('JS');
    });
  });

  describe('Input', () => {
    it('renders input with label and helper text', () => {
      const html = renderToString(
        <Input
          id="custom-array"
          label="Custom Array"
          helperText="Comma-separated integers"
          value="10, 20, 30"
          onChange={() => {}}
        />
      );

      expect(html).toContain('Custom Array');
      expect(html).toContain('Comma-separated integers');
      expect(html).toContain('value="10, 20, 30"');
      expect(html).toContain('id="custom-array"');
    });

    it('renders error state with aria-invalid and error text', () => {
      const html = renderToString(
        <Input
          id="custom-array"
          label="Custom Array"
          error="Invalid integer format"
          value="abc"
          onChange={() => {}}
        />
      );

      expect(html).toContain('aria-invalid="true"');
      expect(html).toContain('Invalid integer format');
      expect(html).toContain('border-accent-swap');
    });
  });

  describe('Modal', () => {
    it('renders modal dialog when isOpen is true', () => {
      const html = renderToString(
        <Modal
          isOpen={true}
          title="Custom Array Input"
          description="Enter values to visualize"
          onClose={() => {}}
        >
          <div>Modal Body Content</div>
        </Modal>
      );

      expect(html).toContain('role="dialog"');
      expect(html).toContain('aria-modal="true"');
      expect(html).toContain('Custom Array Input');
      expect(html).toContain('Enter values to visualize');
      expect(html).toContain('Modal Body Content');
      expect(html).toContain('aria-label="Close dialog"');
    });

    it('renders nothing when isOpen is false', () => {
      const html = renderToString(
        <Modal isOpen={false} title="Hidden Modal" onClose={() => {}}>
          <div>Hidden Content</div>
        </Modal>
      );

      expect(html).not.toContain('role="dialog"');
      expect(html).not.toContain('Hidden Modal');
    });
  });
});
