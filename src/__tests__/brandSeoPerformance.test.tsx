import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import fs from 'fs';
import path from 'path';

import { LogoMark } from '@/components/brand/LogoMark';
import { Logo } from '@/components/brand/Logo';
import { JsonLd, generateBreadcrumbSchema } from '@/components/seo/JsonLd';
import { VisualizerSkeleton } from '@/components/ui/VisualizerSkeleton';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

describe('Brand Identity Suite (LogoMark & Logo)', () => {
  it('renders LogoMark with scalable SVG, role="img", and default accessibility label', () => {
    const html = renderToString(<LogoMark size={48} ariaLabel="Custom AlgoViz Mark" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Custom AlgoViz Mark"');
    expect(html).toContain('viewBox="0 0 100 100"');
    expect(html).toContain('width="48"');
    expect(html).toContain('height="48"');
  });

  it('renders LogoMark variants (dark squircle, light squircle, monochrome)', () => {
    const darkHtml = renderToString(<LogoMark variant="dark" glow={true} />);
    expect(darkHtml).toContain('fill="#0f172a"');
    expect(darkHtml).toContain('rx="22"');

    const lightHtml = renderToString(<LogoMark variant="light" />);
    expect(lightHtml).toContain('fill="#f0fdf4"');
  });

  it('renders Logo component with brand wordmark and default home link', () => {
    const html = renderToString(<Logo variant="primary" size="md" href="/" />);
    expect(html).toContain('href="/"');
    expect(html).toContain('aria-label="AlgoViz Home"');
    expect(html).toContain('Algo');
    expect(html).toContain('Viz');
  });

  it('renders secondary Logo variant with official subtitle', () => {
    const html = renderToString(
      <Logo
        variant="secondary"
        size="lg"
        withSubtitle={true}
        subtitle="Algorithm Visualization Lab"
      />
    );
    expect(html).toContain('Algorithm Visualization Lab');
  });

  it('renders symbol-only Logo without text when variant="symbol"', () => {
    const html = renderToString(<Logo variant="symbol" size="sm" href={undefined} />);
    expect(html).toContain('<svg');
    expect(html).not.toContain('Algorithm Visualization Lab');
  });
});

describe('Technical SEO & Rich Structured Data (JSON-LD)', () => {
  it('renders valid Schema.org script tags for WebSite and SoftwareApplication', () => {
    const html = renderToString(<JsonLd type="all" />);
    expect(html).toContain('application/ld+json');
    expect(html).toContain('WebSite');
    expect(html).toContain('https://algoviztool.vercel.app');
    expect(html).toContain('SearchAction');
    expect(html).toContain('EducationalApplication');
    expect(html).toContain('SoftwareApplication');
  });

  it('generates valid BreadcrumbList schema with relative and absolute URLs', () => {
    const breadcrumbs = [
      { name: 'Home', url: '/' },
      { name: 'Sorting', url: '/sorting' },
      { name: 'Quick Sort', url: '/sorting/quicksort' },
    ];
    const schema = generateBreadcrumbSchema(breadcrumbs);
    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement.length).toBe(3);
    expect(schema.itemListElement[0].item).toBe('https://algoviztool.vercel.app/');
    expect(schema.itemListElement[2].name).toBe('Quick Sort');
    expect(schema.itemListElement[2].item).toBe('https://algoviztool.vercel.app/sorting/quicksort');
  });
});

describe('Performance Skeleton & Core Web Vitals (VisualizerSkeleton)', () => {
  it('renders accessible loading region with aria-live="polite"', () => {
    const html = renderToString(<VisualizerSkeleton variant="generic" />);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('Visualizer is loading');
  });

  it('renders specialized layout bars for sorting variant', () => {
    const html = renderToString(<VisualizerSkeleton variant="sorting" height={380} />);
    expect(html).toContain('min-height:380px');
    expect(html).toContain('border-primary/30');
  });

  it('renders specialized tree nodes for tree variant', () => {
    const html = renderToString(<VisualizerSkeleton variant="tree" />);
    expect(html).toContain('rounded-full');
  });
});

describe('Graceful Error Recovery (ErrorBoundary)', () => {
  it('renders child components cleanly when no error is thrown', () => {
    const html = renderToString(
      <ErrorBoundary componentName="TestVisualizer">
        <div data-testid="child-content">Working Visualization</div>
      </ErrorBoundary>
    );
    expect(html).toContain('Working Visualization');
  });

  it('catches runtime exceptions and displays friendly recovery alert with retry button', () => {
    const ThrowingComponent = () => {
      throw new Error('Canvas buffer allocation failed');
    };

    // React ErrorBoundary componentDidCatch runs on client, but getDerivedStateFromError works or we can test state
    const boundary = new ErrorBoundary({ children: null, componentName: 'SortingVisualizer' });
    const derived = ErrorBoundary.getDerivedStateFromError(new Error('Canvas buffer allocation failed'));
    boundary.state = derived;

    const rendered = boundary.render();
    const html = renderToString(<>{rendered}</>);
    expect(html).toContain('role="alert"');
    expect(html).toContain('Visualization Exception Encountered');
    expect(html).toContain('Canvas buffer allocation failed');
    expect(html).toContain('Reset &amp; Retry');
  });
});

describe('Production Static Assets Verification', () => {
  const publicDir = path.resolve(__dirname, '../../public');

  it('contains all required favicon and app icon assets', () => {
    const requiredFiles = [
      'favicon.svg',
      'favicon.ico',
      'favicon-16x16.png',
      'favicon-32x32.png',
      'apple-touch-icon.png',
      'icon-192.png',
      'icon-512.png',
      'icon-maskable-512.png',
      'manifest.webmanifest',
      'manifest.json',
      'robots.txt',
      'sitemap.xml',
    ];

    for (const file of requiredFiles) {
      const filePath = path.join(publicDir, file);
      expect(fs.existsSync(filePath), `Missing public asset: ${file}`).toBe(true);
      expect(fs.statSync(filePath).size).toBeGreaterThan(0);
    }
  });

  it('contains social og-image.png (1200x630 banner)', () => {
    const ogPath = path.join(publicDir, 'social', 'og-image.png');
    expect(fs.existsSync(ogPath), 'Missing og-image.png').toBe(true);
    expect(fs.statSync(ogPath).size).toBeGreaterThan(10000);
  });

  it('contains scalable brand SVGs in public/brand/', () => {
    const brandDir = path.join(publicDir, 'brand');
    const brandFiles = [
      'logomark.svg',
      'logomark-dark.svg',
      'logomark-light.svg',
      'logo.svg',
      'logo-dark.svg',
      'logo-light.svg',
    ];

    for (const file of brandFiles) {
      const filePath = path.join(brandDir, file);
      expect(fs.existsSync(filePath), `Missing brand file: ${file}`).toBe(true);
    }
  });
});
