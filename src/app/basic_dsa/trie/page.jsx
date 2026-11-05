"use client";

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import { WorkspaceLayout } from '@/components/workspace';
import { VisualizerSkeleton } from '@/components/ui';

const TrieVisualizer = dynamic(
  () => import('@/components/visualizers/dataStructures/TrieVisualizer').then((m) => m.TrieVisualizer),
  {
    loading: () => <VisualizerSkeleton variant="tree" height={480} showControls={false} />,
    ssr: false,
  }
);

import {
  generateTrieInsertSteps,
  generateTrieSearchSteps,
  generateTriePrefixSteps,
  generateTrieDeleteSteps,
  createTrieFromWords,
} from '@/engine/algorithms/dataStructures/trie';
import { usePlaybackEngine } from '@/engine/playback/usePlaybackEngine';
import { Button } from '@/components/ui/Button';
import { Plus, Search, Filter, Trash2, RotateCcw, Dices } from 'lucide-react';

const TRIE_PSEUDOCODE = [
  '// Trie (Prefix Tree)',
  'operation insert(word):',
  '  curr = root',
  '  for char in word:',
  '    if not curr.children[char]:',
  '      curr.children[char] = new TrieNode(char)',
  '    curr = curr.children[char]',
  '  curr.isEndOfWord = true',
  '',
  'operation search(word):',
  '  curr = root',
  '  for char in word:',
  '    if not curr.children[char]: return false',
  '    curr = curr.children[char]',
  '  return curr.isEndOfWord',
  '',
  'operation startsWith(prefix):',
  '  curr = root',
  '  for char in prefix:',
  '    if not curr.children[char]: return false',
  '    curr = curr.children[char]',
  '  return true',
];

const TRIE_IMPLEMENTATIONS = {
  javascript: `// JavaScript Trie Implementation
class TrieNode {
  constructor(char = '') {
    this.char = char;
    this.children = {};
    this.isEndOfWord = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let curr = this.root;
    for (const ch of word.toLowerCase()) {
      if (!curr.children[ch]) {
        curr.children[ch] = new TrieNode(ch);
      }
      curr = curr.children[ch];
    }
    curr.isEndOfWord = true;
  }

  search(word) {
    let curr = this.root;
    for (const ch of word.toLowerCase()) {
      if (!curr.children[ch]) return false;
      curr = curr.children[ch];
    }
    return curr.isEndOfWord;
  }

  startsWith(prefix) {
    let curr = this.root;
    for (const ch of prefix.toLowerCase()) {
      if (!curr.children[ch]) return false;
      curr = curr.children[ch];
    }
    return true;
  }
}`,

  python: `# Python Trie Implementation
class TrieNode:
    def __init__(self, char=""):
        self.char = char
        self.children = {}
        self.is_end_of_word = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word.lower():
            if ch not in curr.children:
                curr.children[ch] = TrieNode(ch)
            curr = curr.children[ch]
        curr.is_end_of_word = True

    def search(self, word: str) -> bool:
        curr = self.root
        for ch in word.lower():
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return curr.is_end_of_word

    def starts_with(self, prefix: str) -> bool:
        curr = self.root
        for ch in prefix.lower():
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return True`,

  cpp: `// C++ Trie Implementation
#include <iostream>
#include <unordered_map>
#include <string>

class TrieNode {
public:
    char ch;
    std::unordered_map<char, TrieNode*> children;
    bool isEndOfWord;
    TrieNode(char c = '\\0') : ch(c), isEndOfWord(false) {}
};

class Trie {
    TrieNode* root;
public:
    Trie() { root = new TrieNode(); }

    void insert(const std::string& word) {
        TrieNode* curr = root;
        for (char c : word) {
            char lower = tolower(c);
            if (curr->children.find(lower) == curr->children.end()) {
                curr->children[lower] = new TrieNode(lower);
            }
            curr = curr->children[lower];
        }
        curr->isEndOfWord = true;
    }

    bool search(const std::string& word) {
        TrieNode* curr = root;
        for (char c : word) {
            char lower = tolower(c);
            if (curr->children.find(lower) == curr->children.end()) return false;
            curr = curr->children[lower];
        }
        return curr->isEndOfWord;
    }

    bool startsWith(const std::string& prefix) {
        TrieNode* curr = root;
        for (char c : prefix) {
            char lower = tolower(c);
            if (curr->children.find(lower) == curr->children.end()) return false;
            curr = curr->children[lower];
        }
        return true;
    }
};`,

  java: `// Java Trie Implementation
import java.util.HashMap;
import java.util.Map;

public class Trie {
    static class TrieNode {
        char ch;
        Map<Character, TrieNode> children = new HashMap<>();
        boolean isEndOfWord = false;
        TrieNode(char c) { this.ch = c; }
        TrieNode() {}
    }

    private final TrieNode root = new TrieNode();

    public void insert(String word) {
        TrieNode curr = root;
        for (char c : word.toLowerCase().toCharArray()) {
            curr.children.putIfAbsent(c, new TrieNode(c));
            curr = curr.children.get(c);
        }
        curr.isEndOfWord = true;
    }

    public boolean search(String word) {
        TrieNode curr = root;
        for (char c : word.toLowerCase().toCharArray()) {
            if (!curr.children.containsKey(c)) return false;
            curr = curr.children.get(c);
        }
        return curr.isEndOfWord;
    }

    public boolean startsWith(String prefix) {
        TrieNode curr = root;
        for (char c : prefix.toLowerCase().toCharArray()) {
            if (!curr.children.containsKey(c)) return false;
            curr = curr.children.get(c);
        }
        return true;
    }
}`,
};

const TRIE_COMPLEXITY = {
  time: {
    best: 'O(L)',
    average: 'O(L) where L = word length',
    worst: 'O(L) guaranteed',
    explanation: 'Operations require inspecting each letter in the query word once, independent of total vocabulary size.',
  },
  space: {
    worst: 'O(ALPHABET_SIZE * L * N)',
    explanation: 'Node branches share common prefixes; worst case occurs with zero character overlap.',
  },
};

const DEFAULT_WORDS = ['cat', 'car', 'card', 'cart', 'dog', 'dot'];

export default function TriePage() {
  const [trieState, setTrieState] = useState(() => createTrieFromWords(DEFAULT_WORDS));
  const [inputWord, setInputWord] = useState('care');
  const [steps, setSteps] = useState(() => []);

  const playback = usePlaybackEngine(steps, {
    baseDelayMs: 600,
    autoPlay: true,
  });

  const handleInsert = useCallback(() => {
    const word = inputWord.trim();
    if (!word) return;
    const generated = generateTrieInsertSteps(trieState, word);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setTrieState(finalState);
  }, [trieState, inputWord]);

  const handleSearch = useCallback(() => {
    const word = inputWord.trim();
    if (!word) return;
    const generated = generateTrieSearchSteps(trieState, word);
    setSteps(generated);
  }, [trieState, inputWord]);

  const handlePrefix = useCallback(() => {
    const prefix = inputWord.trim();
    if (!prefix) return;
    const generated = generateTriePrefixSteps(trieState, prefix);
    setSteps(generated);
  }, [trieState, inputWord]);

  const handleDelete = useCallback(() => {
    const word = inputWord.trim();
    if (!word) return;
    const generated = generateTrieDeleteSteps(trieState, word);
    setSteps(generated);
    const finalState = generated[generated.length - 1].state;
    if (finalState) setTrieState(finalState);
  }, [trieState, inputWord]);

  const handleReset = useCallback(() => {
    setTrieState(createTrieFromWords([]));
    setSteps([]);
  }, []);

  const handlePreset = useCallback((preset) => {
    let words = [];
    if (preset === 'animals') words = ['bear', 'bell', 'bid', 'bull', 'buy', 'cat'];
    if (preset === 'tech') words = ['api', 'app', 'apple', 'byte', 'cpu', 'css'];
    const newTrie = createTrieFromWords(words);
    setTrieState(newTrie);
    setSteps([]);
  }, []);

  const currentStep = playback.currentStep || steps[0] || null;

  const controlsPanel = (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      {/* Word Input */}
      <div className="flex items-center gap-1 px-2 py-1 bg-surface border border-border rounded-lg text-xs">
        <span className="text-text-muted font-medium">Word:</span>
        <input
          type="text"
          value={inputWord}
          onChange={(e) => setInputWord(e.target.value)}
          className="w-20 sm:w-24 px-1.5 py-0.5 rounded bg-background border border-border text-text-primary text-xs font-mono text-center focus:outline-none focus:border-primary"
          placeholder="e.g. car"
        />
        <Button
          variant="primary"
          size="sm"
          onClick={handleInsert}
          title="Insert word"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Plus className="h-3 w-3" />
          <span>Insert</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleSearch}
          title="Search exact word"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Search className="h-3 w-3 text-primary" />
          <span>Search</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handlePrefix}
          title="Prefix search (autocomplete)"
          className="h-6 px-2 text-[11px] gap-1"
        >
          <Filter className="h-3 w-3 text-accent-pivot" />
          <span>Prefix</span>
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={handleDelete}
          title="Delete word and prune branch"
          className="h-6 px-2 text-[11px] gap-1 bg-red-600/90 hover:bg-red-600 text-white"
        >
          <Trash2 className="h-3 w-3" />
          <span>Delete</span>
        </Button>
      </div>

      {/* Preset Dictionaries */}
      <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-surface border border-border rounded-lg text-[11px]">
        <span className="text-text-muted font-medium px-1">Presets:</span>
        <button
          type="button"
          onClick={() => handlePreset('animals')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
        >
          Animals
        </button>
        <button
          type="button"
          onClick={() => handlePreset('tech')}
          className="px-1.5 py-0.5 rounded text-text-secondary hover:text-primary hover:bg-surface-hover font-mono"
        >
          Tech
        </button>
      </div>

      {/* Clear Button */}
      <Button
        variant="secondary"
        size="sm"
        onClick={handleReset}
        title="Clear dictionary"
        className="h-8 px-2.5 text-xs gap-1"
      >
        <RotateCcw className="h-3.5 w-3.5 text-text-muted" />
        <span className="hidden sm:inline">Clear</span>
      </Button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="pt-14 bg-background min-h-screen">
        <WorkspaceLayout
          title="Trie (Prefix Tree)"
          category="basic_dsa"
          algorithmKey="trie"
          playback={playback}
          currentStep={
            currentStep || {
              stepIndex: 0,
              totalSteps: 1,
              type: 'complete',
              state: trieState,
              explanation:
                'Trie initialized. Insert words, search terms, or test prefix autocompletion.',
              metrics: { comparisons: 0, operations: 0 },
            }
          }
          pseudocode={TRIE_PSEUDOCODE}
          implementations={TRIE_IMPLEMENTATIONS}
          complexity={TRIE_COMPLEXITY}
          description="High-performance prefix tree storing strings character-by-character along directed branches, enabling O(L) search, prefix matching, and word deletion."
          useCases={[
            'Search Engine Autocomplete: Instant query suggestions matching entered characters in sub-millisecond response windows.',
            'Spell Checkers & Dictionaries: Rapid identification of valid dictionary words and close phonetic branch explorations.',
            'IP Routing Longest Prefix Match (LPM): Networking routers matching destination IP subnets to route tables in deterministic time.',
          ]}
          controlsPanel={controlsPanel}
        >
          <div className="w-full h-full flex flex-col justify-center items-center">
            <TrieVisualizer
              currentStep={currentStep}
              initialState={trieState}
              className="w-full max-w-5xl"
            />
          </div>
        </WorkspaceLayout>
      </div>
    </>
  );
}
