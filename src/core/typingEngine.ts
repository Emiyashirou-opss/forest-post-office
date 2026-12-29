import type { TypingMetrics, TypingState } from './types';

export function createTypingState(text: string): TypingState {
  return {
    text,
    index: 0,
    results: [],
    corrected: [],
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    errors: 0,
    combo: 0,
    maxCombo: 0,
    started: false,
    paused: false,
    finished: false,
    elapsedMs: 0,
  };
}

export function isAsciiPrintable(ch: string): boolean {
  if (ch.length !== 1) return false;
  const code = ch.charCodeAt(0);
  return code >= 32 && code <= 126;
}

export function containsNonAscii(text: string): boolean {
  return /[^\x20-\x7E]/.test(text);
}

export function typeChar(
  state: TypingState,
  ch: string
): { state: TypingState; ok: boolean; expected: string; prevChar: string | null } {
  if (state.finished || state.index >= state.text.length) {
    return { state, ok: false, expected: '', prevChar: null };
  }
  const expected = state.text[state.index];
  const prevChar = state.index > 0 ? state.text[state.index - 1] : null;
  const ok = expected === ch;
  const nextIndex = state.index + 1;
  const nextCombo = ok ? state.combo + 1 : 0;

  return {
    ok,
    expected,
    prevChar,
    state: {
      ...state,
      started: true,
      paused: false,
      index: nextIndex,
      results: [...state.results, ok],
      totalKeystrokes: state.totalKeystrokes + 1,
      correctKeystrokes: state.correctKeystrokes + (ok ? 1 : 0),
      errors: state.errors + (ok ? 0 : 1),
      combo: nextCombo,
      maxCombo: Math.max(state.maxCombo, nextCombo),
      finished: nextIndex >= state.text.length,
    },
  };
}

export function backspaceChar(state: TypingState): TypingState {
  if (state.finished || state.index <= 0) return state;
  const popIdx = state.index - 1;
  const prevOk = state.results[popIdx];
  let nextCorrected = state.corrected;
  if (!prevOk && !state.corrected[popIdx]) {
    nextCorrected = state.corrected.slice();
    while (nextCorrected.length <= popIdx) nextCorrected.push(false);
    nextCorrected[popIdx] = true;
  }
  return {
    ...state,
    index: popIdx,
    results: state.results.slice(0, -1),
    corrected: nextCorrected,
    errors: !prevOk && state.errors > 0 ? state.errors - 1 : state.errors,
    combo: !prevOk ? state.combo : Math.max(0, state.combo - 1),
  };
}

export function tickElapsed(state: TypingState, dtMs: number): TypingState {
  if (!state.started || state.paused || state.finished || dtMs <= 0) return state;
  return {
    ...state,
    elapsedMs: state.elapsedMs + dtMs,
  };
}

export function togglePause(state: TypingState): TypingState {
  if (!state.started || state.finished) return state;
  return {
    ...state,
    paused: !state.paused,
  };
}

export function computeTypingMetrics(state: TypingState): TypingMetrics {
  const correctCount = state.results.filter(Boolean).length;
  const progress = state.text.length === 0 ? 1 : state.index / state.text.length;
  if (state.totalKeystrokes === 0) {
    return { wpm: 0, acc: 100, correctCount, progress };
  }
  const mins = Math.max(state.elapsedMs / 60000, 1 / 60);
  const wpm = Math.round(correctCount / 5 / mins);
  const acc = (state.correctKeystrokes / state.totalKeystrokes) * 100;
  return { wpm, acc, correctCount, progress };
}
