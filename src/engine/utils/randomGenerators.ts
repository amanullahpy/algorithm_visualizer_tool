/**
 * Random Data Generators for Algorithm Visualizations
 * 
 * Generates controlled datasets for sorting, searching, graphs, and trees,
 * including edge-case configurations (almost sorted, reverse sorted, duplicates).
 */

import type { GraphEdgeData, GraphDataResult } from './inputValidation';

export interface RandomArrayOptions {
  /** Number of elements to generate (default: 15) */
  size?: number;
  /** Minimum value (inclusive, default: 5) */
  min?: number;
  /** Maximum value (inclusive, default: 100) */
  max?: number;
  /** Ensure all values are unique (default: false) */
  unique?: boolean;
  /** Result ordering strategy (default: 'random') */
  order?: 'random' | 'sorted' | 'reverse' | 'almost_sorted';
  /** Number of swaps for almost_sorted ordering */
  almostSortedSwaps?: number;
}

export interface RandomGraphOptions {
  /** Number of nodes (default: 6, max: 20) */
  nodeCount?: number;
  /** Density of extra edges between 0 and 1 (default: 0.35) */
  edgeDensity?: number;
  /** Whether to assign random weights (default: true) */
  weighted?: boolean;
  /** Whether edges are directed (default: false) */
  directed?: boolean;
  /** Minimum edge weight (default: 1) */
  minWeight?: number;
  /** Maximum edge weight (default: 10) */
  maxWeight?: number;
  /** Ensure all nodes are connected in a single component (default: true) */
  connected?: boolean;
}

/**
 * Returns a random integer in [min, max] inclusive.
 */
function randomInt(min: number, max: number): number {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  return Math.floor(Math.random() * (high - low + 1)) + low;
}

/**
 * Generates an array of random integers according to specified options.
 */
export function generateRandomArray(options: RandomArrayOptions = {}): number[] {
  const {
    size = 15,
    min = 5,
    max = 100,
    unique = false,
    order = 'random',
    almostSortedSwaps,
  } = options;

  const effectiveMin = Math.min(min, max);
  const effectiveMax = Math.max(min, max);
  const poolSize = effectiveMax - effectiveMin + 1;

  let targetSize = Math.max(1, Math.min(100, size));
  if (unique && targetSize > poolSize) {
    targetSize = poolSize;
  }

  let result: number[] = [];

  if (unique) {
    // Collect all available numbers in range and shuffle
    const pool = Array.from({ length: poolSize }, (_, i) => effectiveMin + i);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    result = pool.slice(0, targetSize);
  } else {
    result = Array.from({ length: targetSize }, () => randomInt(effectiveMin, effectiveMax));
  }

  if (order === 'sorted') {
    result.sort((a, b) => a - b);
  } else if (order === 'reverse') {
    result.sort((a, b) => b - a);
  } else if (order === 'almost_sorted') {
    result.sort((a, b) => a - b);
    const swaps = almostSortedSwaps ?? Math.max(1, Math.floor(result.length * 0.15));
    for (let k = 0; k < swaps && result.length > 1; k++) {
      const idx = randomInt(0, result.length - 2);
      [result[idx], result[idx + 1]] = [result[idx + 1], result[idx]];
    }
  }

  return result;
}

/**
 * Generates an almost-sorted array (sorted ascending with a few adjacent swaps).
 */
export function generateAlmostSortedArray(
  size = 15,
  min = 5,
  max = 100,
  swapCount?: number
): number[] {
  return generateRandomArray({
    size,
    min,
    max,
    order: 'almost_sorted',
    almostSortedSwaps: swapCount,
  });
}

/**
 * Generates a reverse-sorted (strictly descending) array.
 */
export function generateReverseSortedArray(
  size = 15,
  min = 5,
  max = 100
): number[] {
  return generateRandomArray({
    size,
    min,
    max,
    order: 'reverse',
  });
}

/**
 * Generates an array containing duplicate values from a small set of unique elements.
 */
export function generateDuplicateArray(
  size = 15,
  min = 5,
  max = 100,
  uniqueCount = 3
): number[] {
  const count = Math.max(1, Math.min(uniqueCount, size));
  const uniquePool = Array.from({ length: count }, () => randomInt(min, max));

  return Array.from({ length: size }, () => {
    const choice = randomInt(0, uniquePool.length - 1);
    return uniquePool[choice];
  });
}

/**
 * Generates a search target number.
 * If shouldExist is true, randomly selects an existing element.
 * If shouldExist is false, generates a value guaranteed not in the array.
 */
export function generateSearchTarget(
  array: number[],
  shouldExist = true
): number {
  if (!array || array.length === 0) {
    return 42;
  }

  if (shouldExist) {
    const idx = Math.floor(Math.random() * array.length);
    return array[idx];
  }

  const existingSet = new Set(array);
  const maxVal = Math.max(...array);

  // Pick something higher than maxVal
  let candidate = maxVal + 1;
  while (existingSet.has(candidate)) {
    candidate += 1;
  }
  return candidate;
}

/**
 * Generates a random graph with node labels ('A', 'B', 'C'...) and connected edges.
 */
export function generateRandomGraph(options: RandomGraphOptions = {}): GraphDataResult {
  const {
    nodeCount = 6,
    edgeDensity = 0.35,
    weighted = true,
    directed = false,
    minWeight = 1,
    maxWeight = 10,
    connected = true,
  } = options;

  const count = Math.max(2, Math.min(20, nodeCount));
  const nodeLabels = Array.from({ length: count }, (_, i) => String.fromCharCode(65 + i));

  const edges: GraphEdgeData[] = [];
  const edgeSet = new Set<string>();

  const getEdgeKey = (from: string, to: string) => {
    return directed ? `${from}->${to}` : [from, to].sort().join('-');
  };

  const addEdge = (from: string, to: string) => {
    if (from === to) return false;
    const key = getEdgeKey(from, to);
    if (edgeSet.has(key)) return false;

    edgeSet.add(key);
    const weight = weighted ? randomInt(minWeight, maxWeight) : undefined;
    edges.push({
      from,
      to,
      weight,
      directed,
    });
    return true;
  };

  // If connected, build a random spanning tree first
  if (connected) {
    const shuffledNodes = [...nodeLabels];
    for (let i = shuffledNodes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledNodes[i], shuffledNodes[j]] = [shuffledNodes[j], shuffledNodes[i]];
    }

    for (let i = 1; i < shuffledNodes.length; i++) {
      const prev = shuffledNodes[Math.floor(Math.random() * i)];
      const curr = shuffledNodes[i];
      addEdge(prev, curr);
    }
  }

  // Add additional edges based on density
  for (let i = 0; i < nodeLabels.length; i++) {
    for (let j = i + 1; j < nodeLabels.length; j++) {
      if (Math.random() < edgeDensity) {
        addEdge(nodeLabels[i], nodeLabels[j]);
      }
    }
  }

  return {
    nodes: nodeLabels,
    edges,
  };
}

/**
 * Generates an array of unique values suitable for Tree/BST insertion.
 */
export function generateRandomTree(
  size = 7,
  min = 10,
  max = 99
): number[] {
  return generateRandomArray({
    size,
    min,
    max,
    unique: true,
    order: 'random',
  });
}
