import { describe, expect, it } from 'vitest';
import {
  MAX_IMPORT_CHARS,
  SPLIT_PRESETS,
  countWords,
  deleteSegment,
  detectNonAsciiIssues,
  dropChineseLines,
  mergeWithNext,
  normalizeSegmentText,
  normalizeText,
  splitIntoPassages,
  splitIntoSentences,
  splitSegmentAt,
  stripRemainingNonAscii,
  transliterateKnownSymbols,
  updateSegment,
} from '../src/core/textProcessor';

describe('textProcessor normalization', () => {
  it('normalizes curly quotes, dashes, minus, ellipsis, ligatures and whitespace', () => {
    const raw =
      '\uFEFF“Fed” rates\u00A0—\u00A0higher in 2024–2026\u200B, GDP \u22120.5%…\tfirm’s\u3000proﬁt & ﬂow.\r\n\r\n\r\nSecond.';
    const out = normalizeText(raw, { stripMarkdown: false });
    expect(out).toBe(
      '"Fed" rates - higher in 2024-2026, GDP -0.5%... firm\'s profit & flow.\n\nSecond.'
    );
  });

  it('strips markdown syntax when stripMarkdown is enabled', () => {
    const raw = [
      '# Macro Outlook',
      '> Quoted **bold** and *italic* with `CPI`.',
      '- See [report](https://example.com/r) ![chart](x.png)',
      '```ts',
      '1. Growth held at 3.2%.',
      '```',
    ].join('\n');
    const out = normalizeText(raw, { stripMarkdown: true });
    expect(out).toBe(
      'Macro Outlook\nQuoted bold and italic with CPI.\nSee report\n1. Growth held at 3.2%.'
    );
  });

  it('does not silently swallow currency symbols, accents or Chinese characters', () => {
    const raw = 'Euro area €2.1tn, café sales £10, 中文备注 line.';
    const out = normalizeText(raw, { stripMarkdown: false });
    const issues = detectNonAsciiIssues(out);
    const chars = issues.map((i) => i.char);
    expect(chars).toContain('€');
    expect(chars).toContain('é');
    expect(chars).toContain('£');
    expect(chars).toContain('中');
  });

  it('provides explicit one-click non-ASCII repair helpers', () => {
    const mixed = '中文标题\nYield hit €5bn at naïve café, £10 × 2 and ∞.\n第二行：注释。';
    const translit = transliterateKnownSymbols(mixed);
    expect(translit).toContain('EUR5bn');
    expect(translit).toContain('naive cafe');
    expect(translit).toContain('GBP10 x 2');
    expect(translit).toContain('∞');

    const noZh = dropChineseLines(translit);
    expect(noZh).toBe('Yield hit EUR5bn at naive cafe, GBP10 x 2 and ∞.');

    const stripped = stripRemainingNonAscii(noZh);
    expect(stripped).toBe('Yield hit EUR5bn at naive cafe, GBP10 x 2 and .');
    expect(detectNonAsciiIssues(stripped)).toEqual([]);
  });

  it('preserves markdown syntax when stripMarkdown is disabled', () => {
    const raw = '# Heading\n> **bold** and [link](https://example.com) ![img](a.png)';
    expect(normalizeText(raw, { stripMarkdown: false })).toBe(raw);
  });

  it('strips blockquotes before headings/lists, protects inline code, and skips image-only lines', () => {
    const raw = [
      '> # Nested Heading',
      '> - Nested Item with `__init__`, `a * b * c`, `**bold**`, and snake_case_var',
      '![chart](x.png)',
      'After image line.',
    ].join('\n');
    expect(normalizeText(raw, { stripMarkdown: true })).toBe(
      'Nested Heading\nNested Item with __init__, a * b * c, **bold**, and snake_case_var\nAfter image line.'
    );
  });

  it('reports codePoint, count, skips newlines, and handles astral-plane emoji', () => {
    const issues = detectNonAsciiIssues('€10\n€20 😀');
    expect(issues).toEqual([
      { char: '€', codePoint: 'U+20AC', count: 2 },
      { char: '😀', codePoint: 'U+1F600', count: 1 },
    ]);
  });

  it('keeps full-width punctuation intact during transliteration so dropChineseLines removes it', () => {
    const input = 'Note：full-width Ａ\nKeep ASCII line.';
    const translit = transliterateKnownSymbols(input);
    expect(translit).toContain('：');
    expect(translit).toContain('Ａ');
    expect(dropChineseLines(translit)).toBe('Keep ASCII line.');
  });

  it('normalizes accidental newlines inside a single passage body', () => {
    expect(normalizeSegmentText('Hello\r\n  world.\nNext  sentence.')).toBe(
      'Hello world. Next sentence.'
    );
  });
});

describe('textProcessor sentence splitting', () => {
  it('protects abbreviations, initials, decimals, versions, list markers and ellipses', () => {
    const text =
      '1. Dr. J. P. Morgan and Ms. Lee compared U.S. yields vs. E.U. debt, e.g. 3.5% in v2.1... Next, Inc. reports on Jan. 5.';
    expect(splitIntoSentences(text)).toEqual([text]);

    const segs = splitIntoPassages(text, 'medium', {
      mergeShort: true,
      titlePrefix: 'Macro',
    });
    expect(segs).toHaveLength(1);
    expect(segs[0].text).toBe(text);
    expect(segs[0].title).toBe('Macro #01');
  });

  it('keeps protected abbreviations intact inside a paragraph longer than maxWords', () => {
    const lead =
      '1. Dr. J. P. Morgan and Ms. Lee compared U.S. yields vs. E.U. debt, e.g. 3.5% in v2.1... Next, Inc. reports on Jan. 5.';
    const filler = Array.from(
      { length: 6 },
      () => 'Global sovereign bond yields stabilized steadily as core services inflation moderated across major developed economies.'
    ).join(' ');
    const segs = splitIntoPassages(`${lead} ${filler}`, 'short', {
      mergeShort: true,
      titlePrefix: 'Macro',
    });
    expect(segs.length).toBeGreaterThanOrEqual(2);
    expect(segs[0].text.startsWith(lead)).toBe(true);
  });

  it('handles sentence boundary edge cases in splitIntoSentences', () => {
    expect(splitIntoSentences('')).toEqual([]);
    expect(splitIntoSentences('   \n\t ')).toEqual([]);
    expect(splitIntoSentences('Alert! Why? (Done.) "Wow!" Next.')).toEqual([
      'Alert!',
      'Why?',
      '(Done.)',
      '"Wow!"',
      'Next.',
    ]);
    expect(splitIntoSentences('"First.) 2. Second."')).toEqual(['"First.)', '2. Second."']);
    expect(splitIntoSentences('Wait...U.S. rose. Next fell.')).toEqual([
      'Wait...U.S. rose.',
      'Next fell.',
    ]);
    expect(splitIntoSentences('Investors watched the Fed. Yields rose. See Sec. 3 notes.')).toEqual([
      'Investors watched the Fed.',
      'Yields rose.',
      'See Sec. 3 notes.',
    ]);
    expect(splitIntoSentences('First sentence. [Note] Second sentence.')).toEqual([
      'First sentence.',
      '[Note] Second sentence.',
    ]);
    expect(splitIntoSentences('Compare u.s. rates. Then check.')).toEqual([
      'Compare u.s. rates.',
      'Then check.',
    ]);
  });

  it('splits long paragraphs on sentence boundaries within preset limits', () => {
    const sent =
      'Global sovereign bond yields stabilized steadily as core services inflation moderated across major developed economies.';
    const longPara = Array.from({ length: 18 }, () => sent).join(' ');
    const shortSegs = splitIntoPassages(longPara, 'short', {
      mergeShort: true,
      titlePrefix: 'Rates',
    });
    expect(shortSegs.length).toBeGreaterThanOrEqual(3);
    for (const seg of shortSegs) {
      expect(seg.wordCount).toBeLessThanOrEqual(Math.round(SPLIT_PRESETS.short.maxWords * 1.15));
    }
    expect(shortSegs[0].title).toBe('Rates #01');
  });

  it('merges short trailing fragment back when within 1.15x maxWords and unifies isOversized', () => {
    const body = Array.from({ length: 7 }, () => 'Central banks balanced growth risks with steady easing signals.').join(' ');
    const text = `${body}\n\nFinal brief note.`;
    const segs = splitIntoPassages(text, 'short', { mergeShort: false, titlePrefix: 'Note' });
    expect(segs).toHaveLength(1);
    expect(segs[0].text).toContain('Final brief note.');
    expect(segs[0].isOversized).toBe(false);

    const eightyWords = Array.from({ length: 80 }, (_, i) => `w${i}`).join(' ');
    const tenWords = Array.from({ length: 10 }, (_, i) => `t${i}`).join(' ');
    const mergedOver = splitIntoPassages(`${eightyWords}\n\n${tenWords}`, 'short', {
      mergeShort: false,
      titlePrefix: 'Tail',
    });
    expect(mergedOver).toHaveLength(1);
    expect(mergedOver[0].wordCount).toBe(90);
    expect(mergedOver[0].isOversized).toBe(true);
    expect(updateSegment(mergedOver, mergedOver[0].tempId, { text: mergedOver[0].text })[0].isOversized).toBe(true);
  });

  it('respects mergeShort toggle on short paragraphs and rejects invalid tail merges', () => {
    const twoShort = 'First short paragraph here.\n\nSecond short paragraph here.';
    expect(splitIntoPassages(twoShort, 'short', { mergeShort: true, titlePrefix: 'Mix' })).toHaveLength(1);
    expect(splitIntoPassages(twoShort, 'short', { mergeShort: false, titlePrefix: 'Mix' })).toHaveLength(2);

    const sixtyWords = Array.from({ length: 60 }, (_, i) => `w${i}`).join(' ');
    const fifteenWords = Array.from({ length: 15 }, (_, i) => `t${i}`).join(' ');
    expect(
      splitIntoPassages(`${sixtyWords}\n\n${fifteenWords}`, 'short', {
        mergeShort: false,
        titlePrefix: 'NoTail',
      })
    ).toHaveLength(2);

    const eightyFiveWords = Array.from({ length: 85 }, (_, i) => `w${i}`).join(' ');
    const fourteenWords = Array.from({ length: 14 }, (_, i) => `t${i}`).join(' ');
    expect(
      splitIntoPassages(`${eightyFiveWords}\n\n${fourteenWords}`, 'short', {
        mergeShort: false,
        titlePrefix: 'OverHard',
      })
    ).toHaveLength(2);

    const oversizedSentence = `${Array.from({ length: 90 }, (_, i) => `clause${i}`).join(' ')}.`;
    const tinyTail = 'Tiny trailing note.';
    const noGlue = splitIntoPassages(`${oversizedSentence}\n\n${tinyTail}`, 'short', {
      mergeShort: true,
      titlePrefix: 'Oversized',
    });
    expect(noGlue).toHaveLength(2);
    expect(noGlue[0].isOversized).toBe(true);
    expect(noGlue[1].text).toBe(tinyTail);
  });

  it('defaults empty titlePrefix to Custom and pads >=100 segment titles to 3 digits', () => {
    const defaultSegs = splitIntoPassages('Simple sentence here.', 'short', {
      mergeShort: true,
      titlePrefix: '   ',
    });
    expect(defaultSegs[0].title).toBe('Custom #01');

    const para = Array.from({ length: 45 }, (_, i) => `word${i}`).join(' ');
    const many = Array.from({ length: 100 }, () => para).join('\n\n');
    const segs = splitIntoPassages(many, 'short', { mergeShort: false, titlePrefix: 'Pack' });
    expect(segs).toHaveLength(100);
    expect(segs[0].title).toBe('Pack #001');
    expect(segs[99].title).toBe('Pack #100');
  });

  it('marks a single oversized sentence without splitting on commas', () => {
    const clauses = Array.from({ length: 30 }, (_, i) => `clause ${i} adds steady detail`).join(', ');
    const text = `Start ${clauses}.`;
    const segs = splitIntoPassages(text, 'short', { mergeShort: true, titlePrefix: 'Long' });
    expect(segs).toHaveLength(1);
    expect(segs[0].isOversized).toBe(true);
  });

  it('rejects inputs exceeding MAX_IMPORT_CHARS', () => {
    const huge = 'a'.repeat(MAX_IMPORT_CHARS + 1);
    expect(() => splitIntoPassages(huge, 'medium', { mergeShort: true, titlePrefix: 'Big' })).toThrow(
      /MAX_IMPORT_CHARS/
    );
  });
});

describe('textProcessor preview edits', () => {
  it('supports update, delete, merge and cursor split safely', () => {
    const base = splitIntoPassages(
      'First sentence is clear. Second sentence follows here.\n\nThird paragraph has words.',
      'short',
      { mergeShort: false, titlePrefix: 'Pack' }
    );
    expect(base).toHaveLength(2);

    const updated = updateSegment(base, base[0].tempId, {
      title: 'Custom Title',
      text: 'Alpha\nbeta gamma.',
    });
    expect(updated[0].title).toBe('Custom Title');
    expect(updated[0].text).toBe('Alpha beta gamma.');
    expect(updated[0].wordCount).toBe(countWords('Alpha beta gamma.'));

    const splitRejected = splitSegmentAt(updated, updated[0].tempId, 0);
    expect(splitRejected).toHaveLength(2);
    expect(splitSegmentAt(updated, updated[0].tempId, Number.NaN)).toHaveLength(2);
    expect(splitSegmentAt(updated, updated[0].tempId, 2.5)).toHaveLength(2);
    expect(splitSegmentAt(updated, updated[0].tempId, -1)).toHaveLength(2);
    expect(splitSegmentAt(updated, updated[0].tempId, updated[0].text.length)).toHaveLength(2);
    expect(splitSegmentAt(updated, updated[0].tempId, updated[0].text.length + 5)).toHaveLength(2);
    expect(splitSegmentAt(updated, 'missing-id', 5)).toHaveLength(2);

    const splitOk = splitSegmentAt(updated, updated[0].tempId, 5);
    expect(splitOk).toHaveLength(3);
    expect(splitOk[0].text).toBe('Alpha');
    expect(splitOk[1].title).toBe('Custom Title (2)');
    expect(splitOk[1].text).toBe('beta gamma.');

    const merged = mergeWithNext(splitOk, splitOk[0].tempId);
    expect(merged).toHaveLength(2);
    expect(merged[0].text).toBe('Alpha beta gamma.');

    const deleted = deleteSegment(merged, merged[1].tempId);
    expect(deleted).toHaveLength(1);
  });
});
