import { describe, expect, it } from 'vitest';
import { getKeyGuidance, isShiftedChar } from '../src/core/keyboardMap';

describe('keyboardMap', () => {
  it('maps every printable ASCII character (32..126) without marking unknown', () => {
    for (let code = 32; code <= 126; code++) {
      const ch = String.fromCharCode(code);
      const info = getKeyGuidance(ch);
      expect(info.isUnknown).toBeFalsy();
      expect(info.code.length).toBeGreaterThan(0);
      expect(info.label.length).toBeGreaterThan(0);
    }
  });

  it('uses opposite-hand Shift for uppercase letters', () => {
    // Left-hand keys require right Shift
    for (const ch of ['A', 'S', 'D', 'F', 'G', 'Q', 'W', 'E', 'R', 'T', 'Z', 'X', 'C', 'V', 'B']) {
      expect(getKeyGuidance(ch).shiftSide).toBe('right');
    }
    // Right-hand keys require left Shift
    for (const ch of ['H', 'J', 'K', 'L', 'Y', 'U', 'I', 'O', 'P', 'N', 'M']) {
      expect(getKeyGuidance(ch).shiftSide).toBe('left');
    }
  });

  it('uses opposite-hand Shift for shifted punctuation and digits symbols', () => {
    expect(getKeyGuidance('"').code).toBe('Quote');
    expect(getKeyGuidance('"').shiftSide).toBe('left');
    expect(getKeyGuidance("'").code).toBe('Quote');
    expect(getKeyGuidance("'").shiftSide).toBeNull();
    expect(getKeyGuidance('?').shiftSide).toBe('left');
    expect(getKeyGuidance('!').shiftSide).toBe('right');
    expect(getKeyGuidance('$').shiftSide).toBe('right');
    expect(getKeyGuidance('%').shiftSide).toBe('right');
    expect(getKeyGuidance('(').shiftSide).toBe('left');
    expect(getKeyGuidance(')').shiftSide).toBe('left');
    expect(getKeyGuidance(' ').shiftSide).toBeNull();
    expect(getKeyGuidance(' ').finger).toBe('thumb');
    expect(isShiftedChar('"')).toBe(true);
    expect(isShiftedChar("'")).toBe(false);
    expect(isShiftedChar('A')).toBe(true);
    expect(isShiftedChar('a')).toBe(false);
  });

  it('handles unknown control characters safely without throwing', () => {
    const info = getKeyGuidance('\n');
    expect(info.isUnknown).toBe(true);
    expect(info.shiftSide).toBeNull();
  });
});
