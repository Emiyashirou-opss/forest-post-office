import { describe, expect, it } from 'vitest';
import {
  backspaceChar,
  computeTypingMetrics,
  containsNonAscii,
  createTypingState,
  isAsciiPrintable,
  tickElapsed,
  typeChar,
} from '../src/core/typingEngine';

describe('typingEngine', () => {
  it('tracks correct characters and finishes at end of text', () => {
    let st = createTypingState('hi');
    expect(st.started).toBe(false);
    expect(st.finished).toBe(false);

    const r1 = typeChar(st, 'h');
    st = r1.state;
    expect(r1.ok).toBe(true);
    expect(r1.expected).toBe('h');
    expect(r1.prevChar).toBeNull();
    expect(st.started).toBe(true);
    expect(st.index).toBe(1);
    expect(st.combo).toBe(1);

    const r2 = typeChar(st, 'i');
    st = r2.state;
    expect(r2.ok).toBe(true);
    expect(r2.prevChar).toBe('h');
    expect(st.finished).toBe(true);
    expect(st.maxCombo).toBe(2);
  });

  it('preserves first-keystroke accuracy after backspace correction', () => {
    let st = createTypingState('ab');
    st = typeChar(st, 'x').state;
    expect(st.errors).toBe(1);
    expect(st.totalKeystrokes).toBe(1);
    expect(st.correctKeystrokes).toBe(0);

    st = backspaceChar(st);
    expect(st.index).toBe(0);
    expect(st.errors).toBe(0);
    // Original mistake remains in keystroke counters
    expect(st.totalKeystrokes).toBe(1);
    expect(st.correctKeystrokes).toBe(0);

    st = typeChar(st, 'a').state;
    st = typeChar(st, 'b').state;
    const metrics = computeTypingMetrics(tickElapsed(st, 60000));
    expect(metrics.correctCount).toBe(2);
    expect(metrics.acc).toBeCloseTo((2 / 3) * 100, 3);
  });

  it('computes net WPM accurately from correct chars / 5 / minutes', () => {
    let st = createTypingState('a'.repeat(50));
    for (let i = 0; i < 49; i++) st = typeChar(st, 'a').state;
    st = tickElapsed(st, 30000); // 0.5 min before final char
    st = typeChar(st, 'a').state; // 50/5/0.5 = 20 WPM
    const metrics = computeTypingMetrics(st);
    expect(metrics.wpm).toBe(20);
    expect(metrics.acc).toBe(100);
    expect(metrics.progress).toBe(1);
  });

  it('returns 0 WPM and 100% acc before first keystroke', () => {
    const metrics = computeTypingMetrics(createTypingState('hello'));
    expect(metrics.wpm).toBe(0);
    expect(metrics.acc).toBe(100);
    expect(metrics.progress).toBe(0);
  });

  it('detects printable ASCII vs IME non-ASCII input', () => {
    expect(isAsciiPrintable('a')).toBe(true);
    expect(isAsciiPrintable(' ')).toBe(true);
    expect(isAsciiPrintable('~')).toBe(true);
    expect(isAsciiPrintable('中')).toBe(false);
    expect(containsNonAscii('hello')).toBe(false);
    expect(containsNonAscii('你好')).toBe(true);
    expect(containsNonAscii('a，b')).toBe(true);
  });

  it('marks only previously mistyped positions as corrected after backspace', () => {
    let st = createTypingState('abc');
    // Mistype index 0, backspace, then retype 'a' correctly -> index 0 flagged
    st = typeChar(st, 'x').state;
    st = backspaceChar(st);
    expect(st.corrected[0]).toBe(true);
    st = typeChar(st, 'a').state;
    expect(st.results[0]).toBe(true);
    expect(st.corrected[0]).toBe(true);

    // Type index 1 correctly, backspace, then retype 'b' -> index 1 NOT flagged
    st = typeChar(st, 'b').state;
    st = backspaceChar(st);
    expect(Boolean(st.corrected[1])).toBe(false);
    st = typeChar(st, 'b').state;
    expect(Boolean(st.corrected[1])).toBe(false);

    // Finish and verify first-try accuracy still counts the original typo
    st = typeChar(st, 'c').state;
    const metrics = computeTypingMetrics(tickElapsed(st, 60000));
    expect(metrics.correctCount).toBe(3);
    expect(metrics.acc).toBeCloseTo((4 / 5) * 100, 3);
  });
});
