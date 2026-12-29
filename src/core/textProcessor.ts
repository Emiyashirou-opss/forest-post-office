import type { SplitPreset } from './types';

export const MAX_IMPORT_CHARS = 200_000;
export const TAIL_MERGE_MIN_WORDS = 15;

export interface SplitPresetRule {
  minWords: number;
  targetWords: number;
  maxWords: number;
}

export const SPLIT_PRESETS: Record<SplitPreset, SplitPresetRule> = {
  short: { minWords: 40, targetWords: 70, maxWords: 85 },
  medium: { minWords: 80, targetWords: 130, maxWords: 155 },
  long: { minWords: 150, targetWords: 250, maxWords: 290 },
};

export interface NonAsciiIssue {
  char: string;
  codePoint: string;
  count: number;
}

export interface PreviewSegment {
  tempId: string;
  title: string;
  text: string;
  wordCount: number;
  nonAsciiIssues: NonAsciiIssue[];
  isOversized: boolean;
  preset: SplitPreset;
}

export interface NormalizeOptions {
  stripMarkdown: boolean;
}

export interface SplitOptions {
  mergeShort: boolean;
  titlePrefix: string;
}

const ABBREVIATIONS = new Set([
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'st',
  'vs',
  'etc',
  'e.g',
  'i.e',
  'fig',
  'tab',
  'eq',
  'no',
  'vol',
  'pp',
  'inc',
  'ltd',
  'corp',
  'co',
  'jr',
  'sr',
  'jan',
  'feb',
  'mar',
  'apr',
  'jun',
  'jul',
  'aug',
  'sep',
  'sept',
  'oct',
  'nov',
  'dec',
  'u.s',
  'u.k',
  'e.u',
  'sec',
  'approx',
  'est',
  'cf',
  'al',
]);

const SYMBOL_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/€/g, 'EUR'],
  [/£/g, 'GBP'],
  [/¥/g, 'JPY'],
  [/§/g, 'Sec.'],
  [/©/g, '(c)'],
  [/®/g, '(R)'],
  [/™/g, '(TM)'],
  [/×/g, 'x'],
  [/÷/g, '/'],
  [/±/g, '+/-'],
  [/°/g, ' deg'],
];

const CHINESE_LINE_RE = /[\u4E00-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/;
const FENCED_CODE_RE = /^\s*```/;

let nextTempId = 1;

function createTempId(): string {
  return `seg-${nextTempId++}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

export function normalizeSegmentText(text: string): string {
  return text.replace(/[\r\n\t ]+/g, ' ').trim();
}

function stripMarkdownLine(line: string): string {
  const withoutMedia = line
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^(?:\s*>\s?)+/, '')
    .replace(/^\s{0,3}#{1,6}\s+/, '')
    .replace(/^\s*[-*]\s+/, '');

  // Split on inline code spans so emphasis markers inside backticks stay untouched.
  return withoutMedia
    .split(/(`[^`]*`)/)
    .map((part, idx) => {
      if (idx % 2 === 1) {
        return part.slice(1, -1);
      }
      return part
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/__([^_]+)__/g, '$1')
        .replace(/(?<!\w)\*([^*]+)\*(?!\w)/g, '$1')
        .replace(/(?<!\w)_([^_]+)_(?!\w)/g, '$1');
    })
    .join('');
}

export function normalizeText(raw: string, options: NormalizeOptions): string {
  const normalized = raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[\u00A0\u3000\t]/g, ' ')
    .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"')
    .replace(/[\u2013\u2212]/g, '-')
    .replace(/[\u2014\u2015]/g, ' - ')
    .replace(/\u2026/g, '...')
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl');

  const rawLines = normalized.split('\n');
  const lines: string[] = [];
  for (const line of rawLines) {
    if (options.stripMarkdown && FENCED_CODE_RE.test(line)) {
      continue;
    }
    const hadImage = options.stripMarkdown && /!\[[^\]]*\]\([^)]*\)/.test(line);
    const processed = options.stripMarkdown ? stripMarkdownLine(line) : line;
    const collapsed = processed.replace(/ {2,}/g, ' ').trim();
    if (hadImage && collapsed === '') {
      continue;
    }
    lines.push(collapsed);
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function detectNonAsciiIssues(text: string): NonAsciiIssue[] {
  const counts = new Map<string, { codePoint: string; count: number }>();
  for (const ch of text) {
    if (ch === '\n') {
      continue;
    }
    const cp = ch.codePointAt(0);
    if (cp === undefined) {
      continue;
    }
    if (cp < 0x20 || cp > 0x7e) {
      const existing = counts.get(ch);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(ch, {
          codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`,
          count: 1,
        });
      }
    }
  }
  return Array.from(counts.entries(), ([char, info]) => ({
    char,
    codePoint: info.codePoint,
    count: info.count,
  }));
}

export function transliterateKnownSymbols(text: string): string {
  let out = text;
  for (const [pattern, replacement] of SYMBOL_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  // Only normalize Latin Extended letters so full-width CJK punctuation/forms stay intact for dropChineseLines.
  return out.replace(/[\u00C0-\u024F\u1E00-\u1EFF]/g, (ch) =>
    ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  );
}

export function dropChineseLines(text: string): string {
  return text
    .split('\n')
    .filter((line) => !CHINESE_LINE_RE.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function stripRemainingNonAscii(text: string): string {
  return text
    .split('\n')
    .map((line) =>
      line
        .replace(/[^\x20-\x7E]/g, '')
        .replace(/ {2,}/g, ' ')
        .trim()
    )
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isProtectedPeriod(paragraph: string, dotIndex: number): boolean {
  const prev = dotIndex > 0 ? paragraph[dotIndex - 1] : '';
  const next = dotIndex + 1 < paragraph.length ? paragraph[dotIndex + 1] : '';

  if (prev === '.' || next === '.') {
    return true;
  }

  if (/\d/.test(prev) && /\d/.test(next)) {
    return true;
  }

  let start = dotIndex;
  while (start > 0 && /[A-Za-z0-9.]/.test(paragraph[start - 1])) {
    if (paragraph[start - 1] === '.' && start >= 2 && paragraph[start - 2] === '.') {
      break;
    }
    start -= 1;
  }
  const token = paragraph.slice(start, dotIndex).replace(/^\.+/, '');
  if (!token) {
    return false;
  }

  if (ABBREVIATIONS.has(token.toLowerCase())) {
    return true;
  }

  if (/^[A-Za-z]$/.test(token)) {
    return true;
  }

  if (/^\d+$/.test(token)) {
    const before = paragraph.slice(0, start).trimEnd();
    if (!before || /[.!?]["')\]]*$/.test(before)) {
      return true;
    }
  }

  return false;
}

export function splitIntoSentences(paragraph: string): string[] {
  const clean = normalizeSegmentText(paragraph);
  if (!clean) {
    return [];
  }

  const sentences: string[] = [];
  let sentStart = 0;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (ch !== '.' && ch !== '!' && ch !== '?') {
      continue;
    }
    if (ch === '.' && isProtectedPeriod(clean, i)) {
      continue;
    }

    let end = i + 1;
    while (end < clean.length && /["')\]]/.test(clean[end])) {
      end += 1;
    }

    if (end >= clean.length || !/\s/.test(clean[end])) {
      continue;
    }

    let nextIdx = end;
    while (nextIdx < clean.length && /\s/.test(clean[nextIdx])) {
      nextIdx += 1;
    }

    if (nextIdx < clean.length && /[A-Z0-9"'(\[]/.test(clean[nextIdx])) {
      const sentence = clean.slice(sentStart, end).trim();
      if (sentence) {
        sentences.push(sentence);
      }
      sentStart = nextIdx;
      i = nextIdx - 1;
    }
  }

  const tail = clean.slice(sentStart).trim();
  if (tail) {
    sentences.push(tail);
  }

  return sentences;
}

interface RawChunk {
  text: string;
  isOversized: boolean;
}

function buildEditedSegment(
  tempId: string,
  title: string,
  rawText: string,
  preset: SplitPreset
): PreviewSegment {
  const text = normalizeSegmentText(rawText);
  const wordCount = countWords(text);
  return {
    tempId,
    title,
    text,
    wordCount,
    nonAsciiIssues: detectNonAsciiIssues(text),
    isOversized: wordCount > SPLIT_PRESETS[preset].maxWords,
    preset,
  };
}

export function splitIntoPassages(
  normalizedText: string,
  preset: SplitPreset,
  options: SplitOptions
): PreviewSegment[] {
  if (normalizedText.length > MAX_IMPORT_CHARS) {
    throw new Error(
      `Input length (${normalizedText.length}) exceeds MAX_IMPORT_CHARS (${MAX_IMPORT_CHARS}).`
    );
  }

  const paragraphs = normalizedText
    .split(/\n{2,}/)
    .map((p) => normalizeSegmentText(p))
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return [];
  }

  const rule = SPLIT_PRESETS[preset];
  const mergedParagraphs: string[] = [];

  if (options.mergeShort) {
    let buffer = paragraphs[0];
    for (let i = 1; i < paragraphs.length; i += 1) {
      const para = paragraphs[i];
      const bufWords = countWords(buffer);
      const paraWords = countWords(para);
      if (bufWords < rule.minWords && bufWords + paraWords <= rule.maxWords) {
        buffer = `${buffer} ${para}`;
      } else {
        mergedParagraphs.push(buffer);
        buffer = para;
      }
    }
    mergedParagraphs.push(buffer);
  } else {
    mergedParagraphs.push(...paragraphs);
  }

  const chunks: RawChunk[] = [];
  for (const para of mergedParagraphs) {
    if (countWords(para) <= rule.maxWords) {
      chunks.push({ text: para, isOversized: false });
      continue;
    }

    const sentences = splitIntoSentences(para);
    let current = '';
    let currentWords = 0;

    for (const sentence of sentences) {
      const sentWords = countWords(sentence);
      if (sentWords > rule.maxWords) {
        if (current) {
          chunks.push({ text: current, isOversized: false });
          current = '';
          currentWords = 0;
        }
        chunks.push({ text: sentence, isOversized: true });
        continue;
      }

      if (!current) {
        current = sentence;
        currentWords = sentWords;
      } else if (currentWords + sentWords <= rule.maxWords) {
        current = `${current} ${sentence}`;
        currentWords += sentWords;
      } else {
        chunks.push({ text: current, isOversized: false });
        current = sentence;
        currentWords = sentWords;
      }
    }

    if (current) {
      chunks.push({ text: current, isOversized: false });
    }
  }

  if (chunks.length >= 2) {
    const last = chunks[chunks.length - 1];
    const prev = chunks[chunks.length - 2];
    const lastWords = countWords(last.text);
    const prevWords = countWords(prev.text);
    const hardLimit = Math.round(rule.maxWords * 1.15);
    // Avoid collapsing two short standalone paragraphs when mergeShort is explicitly disabled,
    // and never glue a trailing fragment onto an already oversized single sentence.
    const canAbsorbTail = options.mergeShort || prevWords >= rule.minWords;
    if (
      canAbsorbTail &&
      !prev.isOversized &&
      lastWords < TAIL_MERGE_MIN_WORDS &&
      prevWords + lastWords <= hardLimit
    ) {
      const mergedWords = prevWords + lastWords;
      chunks[chunks.length - 2] = {
        text: `${prev.text} ${last.text}`,
        isOversized: mergedWords > rule.maxWords,
      };
      chunks.pop();
    }
  }

  const prefix = options.titlePrefix.trim() || 'Custom';
  const padWidth = Math.max(2, String(chunks.length).length);

  return chunks.map((chunk, idx) => {
    const wordCount = countWords(chunk.text);
    return {
      tempId: createTempId(),
      title: `${prefix} #${String(idx + 1).padStart(padWidth, '0')}`,
      text: chunk.text,
      wordCount,
      nonAsciiIssues: detectNonAsciiIssues(chunk.text),
      isOversized: chunk.isOversized,
      preset,
    };
  });
}

export function updateSegment(
  segments: readonly PreviewSegment[],
  tempId: string,
  patch: { title?: string; text?: string }
): PreviewSegment[] {
  return segments.map((seg) => {
    if (seg.tempId !== tempId) {
      return seg;
    }
    const nextTitle = patch.title !== undefined ? patch.title : seg.title;
    if (patch.text === undefined) {
      return { ...seg, title: nextTitle };
    }
    return buildEditedSegment(seg.tempId, nextTitle, patch.text, seg.preset);
  });
}

export function deleteSegment(
  segments: readonly PreviewSegment[],
  tempId: string
): PreviewSegment[] {
  return segments.filter((seg) => seg.tempId !== tempId);
}

export function mergeWithNext(
  segments: readonly PreviewSegment[],
  tempId: string
): PreviewSegment[] {
  const idx = segments.findIndex((seg) => seg.tempId === tempId);
  if (idx < 0 || idx >= segments.length - 1) {
    return [...segments];
  }
  const current = segments[idx];
  const next = segments[idx + 1];
  const merged = buildEditedSegment(
    current.tempId,
    current.title,
    `${current.text} ${next.text}`,
    current.preset
  );
  return [...segments.slice(0, idx), merged, ...segments.slice(idx + 2)];
}

export function splitSegmentAt(
  segments: readonly PreviewSegment[],
  tempId: string,
  cursorIndex: number
): PreviewSegment[] {
  const idx = segments.findIndex((seg) => seg.tempId === tempId);
  if (idx < 0) {
    return [...segments];
  }
  const target = segments[idx];
  if (
    !Number.isInteger(cursorIndex) ||
    cursorIndex <= 0 ||
    cursorIndex >= target.text.length
  ) {
    return [...segments];
  }
  const left = normalizeSegmentText(target.text.slice(0, cursorIndex));
  const right = normalizeSegmentText(target.text.slice(cursorIndex));
  if (!left || !right) {
    return [...segments];
  }
  const first = buildEditedSegment(target.tempId, target.title, left, target.preset);
  const second = buildEditedSegment(
    createTempId(),
    `${target.title} (2)`,
    right,
    target.preset
  );
  return [...segments.slice(0, idx), first, second, ...segments.slice(idx + 1)];
}
