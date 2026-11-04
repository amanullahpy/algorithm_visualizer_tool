/**
 * Custom Input Validation Utilities
 * 
 * Provides robust validation, parsing, error messages, and bounds checking
 * for number arrays, search targets, graphs, and tree structures.
 */

export interface ValidationResult<T> {
  isValid: boolean;
  data?: T;
  error?: string;
}

export interface NumberArrayValidationOptions {
  /** Minimum number of elements (default: 1) */
  minSize?: number;
  /** Maximum number of elements (default: 50) */
  maxSize?: number;
  /** Minimum allowed value per element (default: -1000) */
  minVal?: number;
  /** Maximum allowed value per element (default: 1000) */
  maxVal?: number;
  /** Whether duplicate values are permitted (default: true) */
  allowDuplicates?: boolean;
  /** Whether negative numbers are permitted (default: true) */
  allowNegative?: boolean;
  /** Whether only integers are permitted (default: true) */
  integerOnly?: boolean;
}

export interface SearchTargetValidationOptions {
  minVal?: number;
  maxVal?: number;
  allowNegative?: boolean;
  integerOnly?: boolean;
  mustExistInArray?: number[];
}

export interface GraphEdgeData {
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
}

export interface GraphDataResult {
  nodes: string[];
  edges: GraphEdgeData[];
}

export interface GraphValidationOptions {
  maxNodes?: number;
  maxEdges?: number;
  allowSelfLoops?: boolean;
  allowNegativeWeights?: boolean;
  directed?: boolean;
}

export interface TreeValidationOptions {
  minSize?: number;
  maxSize?: number;
  minVal?: number;
  maxVal?: number;
  allowDuplicates?: boolean;
}

/**
 * Parses and validates a delimiter-separated string into a numeric array.
 * Supports comma, space, and semicolon delimiters.
 */
export function parseNumberArray(
  input: string,
  options: NumberArrayValidationOptions = {}
): ValidationResult<number[]> {
  const {
    minSize = 1,
    maxSize = 50,
    minVal = -1000,
    maxVal = 1000,
    allowDuplicates = true,
    allowNegative = true,
    integerOnly = true,
  } = options;

  if (input === null || input === undefined || typeof input !== 'string') {
    return {
      isValid: false,
      error: 'Input must be a valid text string.',
    };
  }

  const trimmed = input.trim();
  if (trimmed === '') {
    return {
      isValid: false,
      error: 'Input cannot be empty. Please enter numbers separated by commas, spaces, or semicolons.',
    };
  }

  // Split by comma, semicolon, or whitespace, filtering out empty entries
  const rawTokens = trimmed
    .split(/[,;\s]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (rawTokens.length === 0) {
    return {
      isValid: false,
      error: 'Input does not contain any valid numbers.',
    };
  }

  // Check bounds on array size
  if (rawTokens.length < minSize) {
    return {
      isValid: false,
      error: `Array must contain at least ${minSize} element${minSize === 1 ? '' : 's'}, but received ${rawTokens.length}.`,
    };
  }

  if (rawTokens.length > maxSize) {
    return {
      isValid: false,
      error: `Array exceeds maximum limit of ${maxSize} elements. Received ${rawTokens.length}.`,
    };
  }

  const parsedNumbers: number[] = [];
  const seenNumbers = new Set<number>();

  for (let i = 0; i < rawTokens.length; i++) {
    const token = rawTokens[i];

    // Strict number validation regex: optional minus, digits, optional decimal part
    const isStrictNumeric = /^-?\d+(\.\d+)?$/.test(token);
    if (!isStrictNumeric) {
      return {
        isValid: false,
        error: `Invalid number "${token}" at position ${i + 1}. Please enter numeric values only.`,
      };
    }

    const num = Number(token);

    if (isNaN(num) || !Number.isFinite(num)) {
      return {
        isValid: false,
        error: `Invalid numeric value "${token}" at position ${i + 1}.`,
      };
    }

    if (integerOnly && !Number.isInteger(num)) {
      return {
        isValid: false,
        error: `Float value "${token}" at position ${i + 1} is not allowed. Please enter integers only.`,
      };
    }

    if (!allowNegative && num < 0) {
      return {
        isValid: false,
        error: `Negative number ${num} at position ${i + 1} is not allowed in this visualizer.`,
      };
    }

    if (minVal !== undefined && num < minVal) {
      return {
        isValid: false,
        error: `Value ${num} at position ${i + 1} is below minimum allowed value of ${minVal}.`,
      };
    }

    if (maxVal !== undefined && num > maxVal) {
      return {
        isValid: false,
        error: `Value ${num} at position ${i + 1} exceeds maximum allowed value of ${maxVal}.`,
      };
    }

    if (!allowDuplicates && seenNumbers.has(num)) {
      return {
        isValid: false,
        error: `Duplicate value ${num} found at position ${i + 1}. Duplicates are not allowed.`,
      };
    }

    seenNumbers.add(num);
    parsedNumbers.push(num);
  }

  return {
    isValid: true,
    data: parsedNumbers,
  };
}

/**
 * Validates a search target input (string or number).
 */
export function validateSearchTarget(
  target: string | number,
  options: SearchTargetValidationOptions = {}
): ValidationResult<number> {
  const {
    minVal = -1000,
    maxVal = 1000,
    allowNegative = true,
    integerOnly = true,
    mustExistInArray,
  } = options;

  if (target === null || target === undefined) {
    return {
      isValid: false,
      error: 'Search target cannot be empty. Please enter a target number.',
    };
  }

  const str = String(target).trim();
  if (str === '') {
    return {
      isValid: false,
      error: 'Search target cannot be empty. Please enter a target number.',
    };
  }

  const isStrictNumeric = /^-?\d+(\.\d+)?$/.test(str);
  if (!isStrictNumeric) {
    return {
      isValid: false,
      error: `Invalid search target "${str}". Target must be a valid number.`,
    };
  }

  const num = Number(str);
  if (isNaN(num) || !Number.isFinite(num)) {
    return {
      isValid: false,
      error: `Invalid search target "${str}".`,
    };
  }

  if (integerOnly && !Number.isInteger(num)) {
    return {
      isValid: false,
      error: `Float target "${str}" is not allowed. Target must be an integer.`,
    };
  }

  if (!allowNegative && num < 0) {
    return {
      isValid: false,
      error: `Negative target ${num} is not allowed.`,
    };
  }

  if (minVal !== undefined && num < minVal) {
    return {
      isValid: false,
      error: `Target ${num} is below minimum allowed value of ${minVal}.`,
    };
  }

  if (maxVal !== undefined && num > maxVal) {
    return {
      isValid: false,
      error: `Target ${num} exceeds maximum allowed value of ${maxVal}.`,
    };
  }

  if (mustExistInArray && !mustExistInArray.includes(num)) {
    return {
      isValid: false,
      error: `Target ${num} does not exist in the array.`,
    };
  }

  return {
    isValid: true,
    data: num,
  };
}

/**
 * Validates graph edge list text or structured object input.
 * Supports format: "A-B, B-C:5, C-A:2" or "A->B:4" or JSON.
 */
export function validateGraphInput(
  input: string | { nodes: any[]; edges: any[] },
  options: GraphValidationOptions = {}
): ValidationResult<GraphDataResult> {
  const {
    maxNodes = 20,
    maxEdges = 50,
    allowSelfLoops = false,
    allowNegativeWeights = false,
    directed = false,
  } = options;

  if (!input) {
    return {
      isValid: false,
      error: 'Graph input cannot be empty.',
    };
  }

  const nodesSet = new Set<string>();
  const parsedEdges: GraphEdgeData[] = [];

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed === '') {
      return {
        isValid: false,
        error: 'Graph input cannot be empty.',
      };
    }

    // Try JSON parsing first
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const obj = JSON.parse(trimmed);
        return validateGraphInput(obj, options);
      } catch {
        return {
          isValid: false,
          error: 'Malformed JSON graph input.',
        };
      }
    }

    // Split edge tokens: "A-B, B-C:5, C-A"
    const edgeTokens = trimmed
      .split(/[,;\n]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (edgeTokens.length === 0) {
      return {
        isValid: false,
        error: 'No edges found in graph input.',
      };
    }

    // Regex matching: "A-B", "A->B", "A-B:5", "A->B:3.5"
    const edgePattern = /^([a-zA-Z0-9_]+)(->|-)([a-zA-Z0-9_]+)(?::(-?\d+(?:\.\d+)?))?$/;

    for (const token of edgeTokens) {
      const match = token.match(edgePattern);
      if (!match) {
        return {
          isValid: false,
          error: `Invalid edge format "${token}". Expected format: "A-B" or "A->B" or "A-B:weight".`,
        };
      }

      const [, from, arrow, to, weightStr] = match;
      const isDirected = directed || arrow === '->';

      if (!allowSelfLoops && from === to) {
        return {
          isValid: false,
          error: `Self-loop detected on node "${from}". Self-loops are not permitted.`,
        };
      }

      let weight: number | undefined = undefined;
      if (weightStr !== undefined) {
        weight = Number(weightStr);
        if (isNaN(weight) || !Number.isFinite(weight)) {
          return {
            isValid: false,
            error: `Invalid weight "${weightStr}" on edge "${token}".`,
          };
        }
        if (!allowNegativeWeights && weight < 0) {
          return {
            isValid: false,
            error: `Negative weight ${weight} on edge "${token}" is not permitted.`,
          };
        }
      }

      nodesSet.add(from);
      nodesSet.add(to);
      parsedEdges.push({
        from,
        to,
        weight,
        directed: isDirected,
      });
    }
  } else if (typeof input === 'object') {
    if (!Array.isArray(input.nodes) || !Array.isArray(input.edges)) {
      return {
        isValid: false,
        error: 'Graph object must contain "nodes" and "edges" arrays.',
      };
    }

    for (const n of input.nodes) {
      const id = typeof n === 'string' ? n : n?.id;
      if (!id || typeof id !== 'string') {
        return {
          isValid: false,
          error: 'Each node must have a valid string identifier.',
        };
      }
      nodesSet.add(id);
    }

    for (const e of input.edges) {
      const from = String(e.from ?? '').trim();
      const to = String(e.to ?? '').trim();

      if (!from || !to) {
        return {
          isValid: false,
          error: 'Edges must contain "from" and "to" node identifiers.',
        };
      }

      if (!nodesSet.has(from) || !nodesSet.has(to)) {
        return {
          isValid: false,
          error: `Edge from "${from}" to "${to}" references non-existent node.`,
        };
      }

      if (!allowSelfLoops && from === to) {
        return {
          isValid: false,
          error: `Self-loop detected on node "${from}".`,
        };
      }

      let weight: number | undefined = undefined;
      if (e.weight !== undefined) {
        weight = Number(e.weight);
        if (isNaN(weight) || !Number.isFinite(weight)) {
          return {
            isValid: false,
            error: `Invalid weight "${e.weight}" on edge from "${from}" to "${to}".`,
          };
        }
        if (!allowNegativeWeights && weight < 0) {
          return {
            isValid: false,
            error: `Negative edge weight ${weight} is not permitted.`,
          };
        }
      }

      parsedEdges.push({
        from,
        to,
        weight,
        directed: Boolean(e.directed ?? directed),
      });
    }
  }

  const nodes: string[] = [];
  nodesSet.forEach((n) => nodes.push(n));

  if (nodes.length > maxNodes) {
    return {
      isValid: false,
      error: `Graph has ${nodes.length} nodes, which exceeds maximum limit of ${maxNodes}.`,
    };
  }

  if (parsedEdges.length > maxEdges) {
    return {
      isValid: false,
      error: `Graph has ${parsedEdges.length} edges, which exceeds maximum limit of ${maxEdges}.`,
    };
  }

  return {
    isValid: true,
    data: {
      nodes,
      edges: parsedEdges,
    },
  };
}

/**
 * Validates an input string to be inserted into a Tree or BST.
 */
export function validateTreeInput(
  input: string,
  options: TreeValidationOptions = {}
): ValidationResult<number[]> {
  const {
    minSize = 1,
    maxSize = 31, // Default visual limit for balanced BST
    minVal = 1,
    maxVal = 999,
    allowDuplicates = false, // BST keys typically unique
  } = options;

  return parseNumberArray(input, {
    minSize,
    maxSize,
    minVal,
    maxVal,
    allowDuplicates,
    allowNegative: false,
    integerOnly: true,
  });
}

/**
 * Formats a numeric array into a clean delimited string.
 */
export function formatNumberArray(arr: number[], delimiter = ', '): string {
  if (!Array.isArray(arr)) return '';
  return arr.join(delimiter);
}
