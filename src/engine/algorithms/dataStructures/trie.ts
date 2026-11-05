/**
 * Trie (Prefix Tree) Pure Step Generator
 *
 * Implements deterministic character-based Trie operations:
 * - Word Insertion (char-by-char node creation, marking end-of-word)
 * - Exact Word Search (path traversal and isEndOfWord verification)
 * - Prefix Search (prefix path traversal and subtree completion discovery)
 * - Word Deletion (unmarking end-of-word and pruning unused branches bottom-up)
 * - Hierarchical SVG Layout computation
 */

import { Step, Metrics } from '../../types';

export interface TrieNodeData {
  id: string;
  char: string; // single uppercase/lowercase char or "ROOT"
  isEndOfWord: boolean;
  word?: string; // full word at terminal node
  children: Record<string, string>; // char -> childNodeId
  parentId: string | null;
  depth: number;
  x?: number;
  y?: number;
}

export interface TrieState {
  nodes: Record<string, TrieNodeData>;
  rootId: string;
  words: string[];
  highlightNodeIds?: string[];
  activeChar?: string;
  activeCharIndex?: number;
  activeWord?: string;
  foundWords?: string[];
  phase?: 'idle' | 'inserting' | 'searching' | 'prefix' | 'deleting' | 'complete';
  operationName?: string;
}

let nextTrieId = 1;

export function cloneTrieNodes(nodes: Record<string, TrieNodeData>): Record<string, TrieNodeData> {
  const cloned: Record<string, TrieNodeData> = {};
  for (const [id, node] of Object.entries(nodes)) {
    cloned[id] = {
      ...node,
      children: { ...node.children },
    };
  }
  return cloned;
}

/**
 * Hierarchical SVG Layout for Trie
 */
export function layoutTrie(
  nodes: Record<string, TrieNodeData>,
  rootId: string,
  width: number = 760
): void {
  if (!rootId || !nodes[rootId]) return;

  function countLeaves(id: string): number {
    const node = nodes[id];
    if (!node) return 1;
    const childIds = Object.values(node.children);
    if (childIds.length === 0) return 1;
    let sum = 0;
    for (const cId of childIds) sum += countLeaves(cId);
    return Math.max(1, sum);
  }

  function assignPositions(
    id: string,
    depth: number,
    leftBound: number,
    rightBound: number
  ) {
    const node = nodes[id];
    if (!node) return;

    node.x = (leftBound + rightBound) / 2;
    node.y = depth * 75 + 45;

    const childEntries = Object.entries(node.children).sort((a, b) => a[0].localeCompare(b[0]));
    if (childEntries.length === 0) return;

    const totalWeight = childEntries.reduce((acc, [, cId]) => acc + countLeaves(cId), 0);
    let currLeft = leftBound;
    const span = rightBound - leftBound;

    for (const [, cId] of childEntries) {
      const weight = countLeaves(cId);
      const childWidth = (weight / totalWeight) * span;
      assignPositions(cId, depth + 1, currLeft, currLeft + childWidth);
      currLeft += childWidth;
    }
  }

  assignPositions(rootId, 0, 0, width);
}

/**
 * Creates initial Trie from words list
 */
export function createTrieFromWords(words: string[]): TrieState {
  const rootNode: TrieNodeData = {
    id: 'trie-root',
    char: 'ROOT',
    isEndOfWord: false,
    children: {},
    parentId: null,
    depth: 0,
  };

  let state: TrieState = {
    nodes: { 'trie-root': rootNode },
    rootId: 'trie-root',
    words: [],
  };

  for (const w of words) {
    const steps = generateTrieInsertSteps(state, w);
    if (steps.length > 0) {
      state = steps[steps.length - 1].state;
    }
  }

  return state;
}

/**
 * Collects all words stored beneath a given subtree node
 */
function collectSubtreeWords(nodes: Record<string, TrieNodeData>, startId: string): string[] {
  const result: string[] = [];
  function dfs(currId: string) {
    const node = nodes[currId];
    if (!node) return;
    if (node.isEndOfWord && node.word) {
      result.push(node.word);
    }
    for (const childId of Object.values(node.children)) {
      dfs(childId);
    }
  }
  dfs(startId);
  return result;
}

/**
 * Generates steps for Trie Word Insertion
 */
export function generateTrieInsertSteps(
  currentState: TrieState,
  wordToInsert: string
): Step<TrieState>[] {
  const steps: Step<TrieState>[] = [];
  const cleanWord = wordToInsert.trim().toLowerCase();
  if (!cleanWord) return steps;

  const nodes = cloneTrieNodes(currentState.nodes);
  const rootId = currentState.rootId;
  const currentWords = [...currentState.words];

  let comparisons = 0;
  let operations = 0;

  // Step 1: Start
  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      nodes: cloneTrieNodes(nodes),
      rootId,
      words: [...currentWords],
      highlightNodeIds: [rootId],
      activeWord: cleanWord,
      phase: 'inserting',
      operationName: `Insert "${cleanWord}"`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Begin insertion of word "${cleanWord}" into Trie.\n[2/3 Why] Tries organize strings by shared prefixes, checking one character per tree level.\n[3/3 Next] Traverse from ROOT matching each character.`,
    metrics: { comparisons, operations },
  });

  let currId = rootId;
  const path: string[] = [rootId];

  for (let i = 0; i < cleanWord.length; i++) {
    const ch = cleanWord[i];
    comparisons++;
    const currNode = nodes[currId];

    if (currNode.children[ch]) {
      // Edge already exists
      currId = currNode.children[ch];
      path.push(currId);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'compare',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentWords],
          highlightNodeIds: [...path],
          activeChar: ch,
          activeCharIndex: i,
          activeWord: cleanWord,
          phase: 'inserting',
          operationName: `Match char '${ch}' at depth ${i + 1}`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Character '${ch}' (index ${i}) already exists as child of (${currNode.char}).\n[2/3 Why] Reuses existing prefix branch to optimize memory.\n[3/3 Next] Advance to node '${ch}' and proceed with remaining letters.`,
        metrics: { comparisons, operations },
      });
    } else {
      // Create new character node
      operations++;
      const newChildId = `trie-${ch}-${nextTrieId++}`;
      const newChild: TrieNodeData = {
        id: newChildId,
        char: ch,
        isEndOfWord: false,
        children: {},
        parentId: currId,
        depth: currNode.depth + 1,
      };

      nodes[newChildId] = newChild;
      currNode.children[ch] = newChildId;
      currId = newChildId;
      path.push(currId);

      layoutTrie(nodes, rootId);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'insert',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentWords],
          highlightNodeIds: [...path],
          activeChar: ch,
          activeCharIndex: i,
          activeWord: cleanWord,
          phase: 'inserting',
          operationName: `New node for '${ch}' created`,
        },
        codeLine: 3,
        explanation: `[1/3 What] Created new Trie node for character '${ch}'.\n[2/3 Why] Character was not previously on this prefix path.\n[3/3 Next] Link new branch and advance to next character.`,
        metrics: { comparisons, operations },
      });
    }
  }

  // Mark final node as end of word
  const finalNode = nodes[currId];
  const wasAlreadyWord = finalNode.isEndOfWord;
  finalNode.isEndOfWord = true;
  finalNode.word = cleanWord;
  if (!currentWords.includes(cleanWord)) {
    currentWords.push(cleanWord);
  }
  operations++;

  layoutTrie(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      nodes: cloneTrieNodes(nodes),
      rootId,
      words: [...currentWords],
      highlightNodeIds: [...path],
      activeWord: cleanWord,
      phase: 'complete',
      operationName: `Word "${cleanWord}" ${wasAlreadyWord ? 'already exists' : 'inserted'}`,
    },
    codeLine: 4,
    explanation: `[1/3 What] Marked terminal node '${finalNode.char}' as isEndOfWord = true for "${cleanWord}".\n[2/3 Why] Distinguishes complete dictionary words from shared sub-prefixes.\n[3/3 Next] Word insertion successfully completed.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Exact Word Search
 */
export function generateTrieSearchSteps(
  currentState: TrieState,
  wordToSearch: string
): Step<TrieState>[] {
  const steps: Step<TrieState>[] = [];
  const cleanWord = wordToSearch.trim().toLowerCase();
  const nodes = cloneTrieNodes(currentState.nodes);
  const rootId = currentState.rootId;

  let comparisons = 0;
  let operations = 0;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      nodes: cloneTrieNodes(nodes),
      rootId,
      words: [...currentState.words],
      highlightNodeIds: [rootId],
      activeWord: cleanWord,
      phase: 'searching',
      operationName: `Search "${cleanWord}"`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Searching for exact word "${cleanWord}" in Trie.\n[2/3 Why] Fast O(L) search where L is string length, independent of total dictionary size.\n[3/3 Next] Follow letter transitions starting from ROOT.`,
    metrics: { comparisons, operations },
  });

  let currId = rootId;
  const path: string[] = [rootId];
  let matchedAll = true;

  for (let i = 0; i < cleanWord.length; i++) {
    const ch = cleanWord[i];
    comparisons++;
    const currNode = nodes[currId];

    if (!currNode.children[ch]) {
      matchedAll = false;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'not_found',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentState.words],
          highlightNodeIds: [...path],
          activeChar: ch,
          activeCharIndex: i,
          activeWord: cleanWord,
          phase: 'complete',
          operationName: `Missing edge '${ch}' - Not Found`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Letter '${ch}' at index ${i} is missing from node (${currNode.char}).\n[2/3 Why] Branch ends prematurely; no word with this prefix exists.\n[3/3 Next] Search fails: word "${cleanWord}" does not exist.`,
        metrics: { comparisons, operations },
      });
      break;
    }

    currId = currNode.children[ch];
    path.push(currId);

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'compare',
      state: {
        nodes: cloneTrieNodes(nodes),
        rootId,
        words: [...currentState.words],
        highlightNodeIds: [...path],
        activeChar: ch,
        activeCharIndex: i,
        activeWord: cleanWord,
        phase: 'searching',
        operationName: `Matched char '${ch}'`,
      },
      codeLine: 3,
      explanation: `[1/3 What] Matched character '${ch}' at depth ${i + 1}.\n[2/3 Why] Trie edge exists for this character.\n[3/3 Next] Continue to next character in search string.`,
      metrics: { comparisons, operations },
    });
  }

  if (matchedAll) {
    const finalNode = nodes[currId];
    if (finalNode.isEndOfWord) {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'found',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentState.words],
          highlightNodeIds: [...path],
          activeWord: cleanWord,
          phase: 'complete',
          operationName: `Word "${cleanWord}" Found!`,
        },
        codeLine: 4,
        explanation: `[1/3 What] Found word "${cleanWord}"! Terminal node is marked isEndOfWord = true.\n[2/3 Why] Both path existence and end-of-word marker are satisfied.\n[3/3 Next] Search succeeds.`,
        metrics: { comparisons, operations },
      });
    } else {
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'not_found',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentState.words],
          highlightNodeIds: [...path],
          activeWord: cleanWord,
          phase: 'complete',
          operationName: `Prefix Exists, but isEndOfWord = false`,
        },
        codeLine: 5,
        explanation: `[1/3 What] All letters for "${cleanWord}" exist in tree, but terminal node has isEndOfWord = false.\n[2/3 Why] "${cleanWord}" exists only as a prefix of longer words, not as a standalone word.\n[3/3 Next] Search fails.`,
        metrics: { comparisons, operations },
      });
    }
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Prefix Search (auto-complete discovery)
 */
export function generateTriePrefixSteps(
  currentState: TrieState,
  prefix: string
): Step<TrieState>[] {
  const steps: Step<TrieState>[] = [];
  const cleanPrefix = prefix.trim().toLowerCase();
  const nodes = cloneTrieNodes(currentState.nodes);
  const rootId = currentState.rootId;

  let comparisons = 0;
  let operations = 0;

  steps.push({
    stepIndex: 0,
    totalSteps: 0,
    type: 'start',
    state: {
      nodes: cloneTrieNodes(nodes),
      rootId,
      words: [...currentState.words],
      highlightNodeIds: [rootId],
      activeWord: cleanPrefix,
      phase: 'prefix',
      operationName: `Prefix Search "${cleanPrefix}*"`,
    },
    codeLine: 1,
    explanation: `[1/3 What] Checking prefix "${cleanPrefix}" in Trie.\n[2/3 Why] Prefix search quickly isolates all vocabulary terms beginning with this substring.\n[3/3 Next] Traverse prefix path from root.`,
    metrics: { comparisons, operations },
  });

  let currId = rootId;
  const path: string[] = [rootId];
  let matchedAll = true;

  for (let i = 0; i < cleanPrefix.length; i++) {
    const ch = cleanPrefix[i];
    comparisons++;
    const currNode = nodes[currId];

    if (!currNode.children[ch]) {
      matchedAll = false;
      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'not_found',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentState.words],
          highlightNodeIds: [...path],
          activeWord: cleanPrefix,
          foundWords: [],
          phase: 'complete',
          operationName: `Prefix "${cleanPrefix}" Not Found`,
        },
        codeLine: 2,
        explanation: `[1/3 What] Prefix path broken at '${ch}'.\n[2/3 Why] No words in dictionary begin with prefix "${cleanPrefix}".\n[3/3 Next] Zero completions returned.`,
        metrics: { comparisons, operations },
      });
      break;
    }

    currId = currNode.children[ch];
    path.push(currId);
  }

  if (matchedAll) {
    const matchingWords = collectSubtreeWords(nodes, currId);
    operations += matchingWords.length;

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type: 'found',
      state: {
        nodes: cloneTrieNodes(nodes),
        rootId,
        words: [...currentState.words],
        highlightNodeIds: [...path],
        activeWord: cleanPrefix,
        foundWords: matchingWords,
        phase: 'complete',
        operationName: `Found ${matchingWords.length} completions for "${cleanPrefix}*"`,
      },
      codeLine: 3,
      explanation: `[1/3 What] Prefix "${cleanPrefix}" exists! Found ${matchingWords.length} matching completions: [${matchingWords.join(', ')}].\n[2/3 Why] Subtree rooted at '${nodes[currId].char}' contains all words extending this prefix.\n[3/3 Next] Return completions.`,
      metrics: { comparisons, operations },
    });
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}

/**
 * Generates steps for Trie Word Deletion with branch pruning
 */
export function generateTrieDeleteSteps(
  currentState: TrieState,
  wordToDelete: string
): Step<TrieState>[] {
  const steps: Step<TrieState>[] = [];
  const cleanWord = wordToDelete.trim().toLowerCase();
  const nodes = cloneTrieNodes(currentState.nodes);
  const rootId = currentState.rootId;
  let currentWords = [...currentState.words];

  let comparisons = 0;
  let operations = 0;

  // 1. Search for word and collect path
  let currId = rootId;
  const path: string[] = [rootId];

  for (let i = 0; i < cleanWord.length; i++) {
    const ch = cleanWord[i];
    comparisons++;
    const currNode = nodes[currId];

    if (!currNode.children[ch]) {
      steps.push({
        stepIndex: 0,
        totalSteps: 1,
        type: 'not_found',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: currentWords,
          highlightNodeIds: [],
          activeWord: cleanWord,
          phase: 'complete',
          operationName: `Cannot delete "${cleanWord}" - Not Found`,
        },
        codeLine: 1,
        explanation: `[1/3 What] Word "${cleanWord}" is not in the Trie.\n[2/3 Why] Edge for '${ch}' is missing.\n[3/3 Next] No modifications performed.`,
        metrics: { comparisons, operations },
      });
      return steps;
    }

    currId = currNode.children[ch];
    path.push(currId);
  }

  const terminalNode = nodes[currId];
  if (!terminalNode.isEndOfWord) {
    steps.push({
      stepIndex: 0,
      totalSteps: 1,
      type: 'not_found',
      state: {
        nodes: cloneTrieNodes(nodes),
        rootId,
        words: currentWords,
        highlightNodeIds: [...path],
        activeWord: cleanWord,
        phase: 'complete',
        operationName: `"${cleanWord}" is only a prefix, not a word`,
      },
      codeLine: 2,
      explanation: `[1/3 What] "${cleanWord}" is not registered as a complete word (isEndOfWord = false).\n[2/3 Why] Cannot delete an entry that does not exist.\n[3/3 Next] Operation terminates.`,
      metrics: { comparisons, operations },
    });
    return steps;
  }

  // 2. Unmark isEndOfWord
  terminalNode.isEndOfWord = false;
  delete terminalNode.word;
  currentWords = currentWords.filter((w) => w !== cleanWord);
  operations++;

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'delete',
    state: {
      nodes: cloneTrieNodes(nodes),
      rootId,
      words: [...currentWords],
      highlightNodeIds: [currId],
      activeWord: cleanWord,
      phase: 'deleting',
      operationName: `Unmarked isEndOfWord for "${cleanWord}"`,
    },
    codeLine: 3,
    explanation: `[1/3 What] Unmarked terminal node '${terminalNode.char}' (isEndOfWord = false).\n[2/3 Why] Word "${cleanWord}" is now officially removed from the dictionary.\n[3/3 Next] Check if branch has other children or can be pruned bottom-up.`,
    metrics: { comparisons, operations },
  });

  // 3. Prune dead branches bottom-up
  for (let i = path.length - 1; i > 0; i--) {
    const nodeId = path[i];
    const node = nodes[nodeId];
    const parentId = path[i - 1];
    const parent = nodes[parentId];

    // Node can be pruned if it has NO children AND is NOT the end of another word
    if (Object.keys(node.children).length === 0 && !node.isEndOfWord) {
      operations++;
      delete parent.children[node.char];
      delete nodes[nodeId];

      layoutTrie(nodes, rootId);

      steps.push({
        stepIndex: steps.length,
        totalSteps: 0,
        type: 'split',
        state: {
          nodes: cloneTrieNodes(nodes),
          rootId,
          words: [...currentWords],
          highlightNodeIds: [parentId],
          phase: 'deleting',
          operationName: `Pruned unused node '${node.char}'`,
        },
        codeLine: 4,
        explanation: `[1/3 What] Pruned unused Trie node '${node.char}'.\n[2/3 Why] Node had zero remaining children and was not the ending of any other word.\n[3/3 Next] Check predecessor node in path.`,
        metrics: { comparisons, operations },
      });
    } else {
      // Node has other children or is end of another word; stop pruning
      break;
    }
  }

  layoutTrie(nodes, rootId);

  steps.push({
    stepIndex: steps.length,
    totalSteps: 0,
    type: 'complete',
    state: {
      nodes: cloneTrieNodes(nodes),
      rootId,
      words: [...currentWords],
      highlightNodeIds: [],
      activeWord: cleanWord,
      phase: 'complete',
      operationName: `Delete "${cleanWord}" Complete`,
    },
    codeLine: 5,
    explanation: `[1/3 What] Deletion and branch pruning of "${cleanWord}" complete.\n[2/3 Why] Only necessary shared prefix nodes are retained.\n[3/3 Next] Trie ready for subsequent operations.`,
    metrics: { comparisons, operations },
  });

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));
  return steps;
}
