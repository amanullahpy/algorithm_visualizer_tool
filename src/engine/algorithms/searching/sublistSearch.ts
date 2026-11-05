import { Step, StepType } from '../../types';

export interface SublistSearchState {
  array: number[];
  mainList: number[];
  pattern: number[];
  matchStartIndex: number | null;
  matchedIndices: number[];
  subIndex: number;
  mainIndex: number;
}

/**
 * Pure deterministic step generator for Sublist Search (Pattern Matching).
 * Searches for a pattern sublist/subarray within a main list.
 * Highlights main list pointer, sublist pointer, matching prefix, mismatch backtrack,
 * and found occurrence range.
 */
export function generateSublistSearchSteps(
  mainListInput: number[],
  patternInput?: number[] | number
): Step<SublistSearchState>[] {
  const steps: Step<SublistSearchState>[] = [];
  const mainList = [...mainListInput];
  const n = mainList.length;

  // Resolve pattern input: array, number, or sensible default
  let pattern: number[];
  if (Array.isArray(patternInput)) {
    pattern = [...patternInput];
  } else if (typeof patternInput === 'number') {
    pattern = [patternInput];
  } else if (n >= 3) {
    pattern = [mainList[2], mainList[3]];
  } else if (n > 0) {
    pattern = [mainList[0]];
  } else {
    pattern = [42];
  }

  const m = pattern.length;
  let comparisons = 0;
  let operations = 0;

  const pushStep = (
    type: StepType,
    explanation: string,
    activeIndices?: number[],
    secondaryIndices?: number[],
    pointers?: Record<string, number | string>,
    codeLine?: number,
    stateOverride?: Partial<SublistSearchState>
  ) => {
    const currentState: SublistSearchState = {
      array: [...mainList],
      mainList: [...mainList],
      pattern: [...pattern],
      matchStartIndex: stateOverride?.matchStartIndex ?? null,
      matchedIndices: stateOverride?.matchedIndices ? [...stateOverride.matchedIndices] : [],
      subIndex: stateOverride?.subIndex ?? 0,
      mainIndex: stateOverride?.mainIndex ?? 0,
    };

    steps.push({
      stepIndex: steps.length,
      totalSteps: 0,
      type,
      state: currentState,
      activeIndices: activeIndices ? [...activeIndices] : undefined,
      secondaryIndices: secondaryIndices ? [...secondaryIndices] : undefined,
      pointers: pointers ? { ...pointers } : undefined,
      codeLine,
      explanation,
      metrics: {
        comparisons,
        operations,
      },
    });
  };

  // Edge case: Empty main list
  if (n === 0) {
    operations++;
    pushStep(
      'not_found',
      `Main list is empty. Pattern [${pattern.join(', ')}] cannot be found.`,
      [],
      undefined,
      { target: pattern[0] ?? 0 },
      1,
      { matchStartIndex: null, matchedIndices: [], subIndex: 0, mainIndex: 0 }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  // Edge case: Empty pattern
  if (m === 0) {
    operations++;
    pushStep(
      'found',
      `Empty pattern is trivially matched at index 0 of the main list.`,
      [0],
      [0, 0],
      { start: 0, found: 0 },
      1,
      { matchStartIndex: 0, matchedIndices: [0], subIndex: 0, mainIndex: 0 }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  // Edge case: Pattern length exceeds main list
  if (m > n) {
    operations++;
    pushStep(
      'not_found',
      `Pattern length (${m}) exceeds main list length (${n}). Pattern cannot exist in the main list.`,
      [],
      undefined,
      { target: pattern[0] },
      1,
      { matchStartIndex: null, matchedIndices: [], subIndex: 0, mainIndex: 0 }
    );
    steps[0].totalSteps = 1;
    return steps;
  }

  // Start step
  pushStep(
    'start',
    `Starting Sublist Search: Looking for sublist pattern [${pattern.join(', ')}] (length ${m}) inside main list of ${n} elements.`,
    undefined,
    [0, m - 1],
    { main: 0, sub: 0, start: 0, target: pattern[0] },
    1,
    { matchStartIndex: 0, matchedIndices: [], subIndex: 0, mainIndex: 0 }
  );

  let found = false;

  for (let i = 0; i <= n - m; i++) {
    operations++;
    pushStep(
      'move',
      `Aligning pattern start at main list index ${i}. Target comparison window is [${i}..${i + m - 1}].`,
      [i],
      [i, i + m - 1],
      { main: i, sub: 0, start: i, target: pattern[0] },
      2,
      { matchStartIndex: i, matchedIndices: [], subIndex: 0, mainIndex: i }
    );

    let j = 0;
    while (j < m) {
      comparisons++;
      operations++;
      const mainVal = mainList[i + j];
      const patternVal = pattern[j];

      if (mainVal === patternVal) {
        j++;
        const currentMatched = Array.from({ length: j }, (_, k) => i + k);

        if (j === m) {
          found = true;
          operations++;
          pushStep(
            'found',
            `Complete pattern [${pattern.join(', ')}] matched successfully starting at index ${i} (range [${i}..${i + m - 1}])!`,
            currentMatched,
            [i, i + m - 1],
            { main: i + m - 1, sub: m - 1, start: i, found: i, target: pattern[0] },
            5,
            { matchStartIndex: i, matchedIndices: currentMatched, subIndex: m - 1, mainIndex: i + m - 1 }
          );
          break;
        } else {
          pushStep(
            'compare',
            `Match at index ${i + j - 1} (${mainVal} === ${patternVal})! Matched prefix of length ${j}. Checking next pattern element.`,
            currentMatched,
            [i, i + m - 1],
            { main: i + j, sub: j, start: i, target: pattern[j] },
            4,
            { matchStartIndex: i, matchedIndices: currentMatched, subIndex: j, mainIndex: i + j }
          );
        }
      } else {
        operations++;
        pushStep(
          'compare',
          `Mismatch at main list index ${i + j} (${mainVal} !== ${patternVal}). Backtracking pattern pointer to 0 and shifting main list window.`,
          [i + j],
          [i, i + m - 1],
          { main: i + j, sub: j, start: i, target: pattern[j] },
          7,
          { matchStartIndex: i, matchedIndices: [], subIndex: j, mainIndex: i + j }
        );
        break;
      }
    }

    if (found) {
      break;
    }
  }

  if (!found) {
    operations++;
    pushStep(
      'not_found',
      `Search exhausted: Pattern [${pattern.join(', ')}] does not occur as a contiguous sublist in the main list.`,
      [],
      undefined,
      { target: pattern[0] },
      9,
      { matchStartIndex: null, matchedIndices: [], subIndex: 0, mainIndex: n }
    );
  }

  const total = steps.length;
  steps.forEach((s) => (s.totalSteps = total));

  return steps;
}
