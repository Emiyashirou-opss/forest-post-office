# Custom Corpus B-Mode & Unified Archive Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `FINANCE_ARCHIVE` 与用户自定义导入语料统一为双皮肤「文库包 / 书袋」工作台，打通粘贴 / `.txt` / `.md` 读取、无损 ASCII 归一化、残留非 ASCII 检测与 3 种一键修复、启发式句界切分、预览微调、双键持久化、JSON 备份导入导出及同包「下一段」连打。

**Architecture:** 新增纯 TS 模块 `src/core/textProcessor.ts`（清洗/检测/切分/微调，零 DOM 依赖）与 `src/app/packsStorage.ts`（`typing_journey_packs_v1` 独立存储、内置包合成、备份导入导出与统计分母隔离）；`AppContext` 统一管理 `customPacks` 与 `nextArchiveId`；双皮肤共用无头向导 hook `src/app/useImportWizard.ts`，各自渲染符合办公文档模式 1/2 与 16-bit 森林邮局视觉规范的档案页与导入弹窗。

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Vitest 3, PowerShell 5.1, Headless Edge CDP。

**Spec Reference:** [2026-12-28-custom-corpus-b-mode-design.md](../specs/2026-12-28-custom-corpus-b-mode-design.md)

**Shell Note:** 当前环境为 Windows PowerShell 5.1，命令串联使用 `;` 并检查 `$LASTEXITCODE`，不要使用 `&&`。

---

## File Structure

| 操作 | 文件 | 职责 |
| --- | --- | --- |
| Modify | `src/core/types.ts` | 新增 `SplitPreset` / `ArchivePackKind` / `CustomPassage` / `CustomPack` / `ArchivePack` / `PackBackupFile`；扩展 `ArchivePassage['cat']` |
| Modify | `src/app/state.ts` | `SessionResult.nextArchiveId`；`REMOVE_ARCHIVE_PROGRESS` reducer action |
| Create | `src/core/textProcessor.ts` | 纯 TS 归一化、Markdown 去噪、残留非 ASCII 检测与 3 种修复、句界智能切分、预览微调 |
| Create | `tests/textProcessor.test.ts` | `textProcessor.ts` 完整单测 |
| Create | `src/app/packsStorage.ts` | `typing_journey_packs_v1` 读写、配额保护、内置包合并、备份导入导出、ID 冲突重铸、统计分母 helper |
| Create | `tests/customPacks.test.ts` | `packsStorage.ts`、`REMOVE_ARCHIVE_PROGRESS`、`RESET_STATS` 保留自定义包单测 |
| Modify | `src/app/AppContext.tsx` | 挂载 `customPacks` 与 CRUD / 备份动作；跨包 `startArchivePassage`；`finishSession` 计算同包 `nextArchiveId` |
| Modify | `src/skins/stealth/StageChecklist.tsx` | 修复内置档案进度分母计算并附自定义段计数 |
| Modify | `src/skins/stealth/StealthStatsPanel.tsx` | 同上 |
| Modify | `src/i18n/messages.ts` | 同步补齐 `zh` 与 `en` 全部文库包、导入向导、错误提示与下一段按钮文案 |
| Create | `src/app/useImportWizard.ts` | 双皮肤共用的导入向导无头状态 hook（UTF-8 `fatal` 解码、预览、修复、微调、保存校验） |
| Modify | `src/skins/stealth/StealthArchiveView.tsx` | 左侧文库包栏 + 右侧统一表格（移除死分类下拉） |
| Create | `src/skins/stealth/StealthImportModal.tsx` | 办公文档模式 1 / 2 扁平风格导入与切分微调弹窗 |
| Modify | `src/skins/stealth/StealthTypingView.tsx` | 支持 `lastResult.nextArchiveId` 下一段按钮 |
| Modify | `src/skins/stealth/stealth.css` | 文库包分栏布局、导入弹窗与预览卡片样式 |
| Modify | `src/skins/game/GameArchiveView.tsx` | 顶部像素邮袋切换条 + 下方统一信笺卡片网格 |
| Create | `src/skins/game/GameImportModal.tsx` | 16-bit 像素木框 / 羊皮纸导入与切分微调弹窗 |
| Modify | `src/skins/game/StampResultModal.tsx` | 支持 `lastResult.nextArchiveId` 下一段按钮 |
| Modify | `src/skins/game/game.css` | 邮袋切换条、导入弹窗与像素预览卡片样式 |

---

### Task 1: 扩展核心类型与状态 Reducer

**Files:**
- Modify: `src/core/types.ts`
- Modify: `src/app/state.ts`
- Test: `tests/customPacks.test.ts`（在 Task 3 一并补充完整测试，本步先确保类型与现有单测通过）

- [ ] **Step 1: 扩展 `src/core/types.ts`**

将 `ArchivePassage` 定义替换为：

```ts
export type SplitPreset = 'short' | 'medium' | 'long';
export type ArchivePackKind = 'builtin' | 'custom';

export interface ArchivePassage {
  id: string;
  title: string;
  text: string;
  zh: string;
  cat: 'finance' | 'general' | 'tech' | 'data' | 'long' | 'weak' | 'custom';
}

export interface CustomPassage {
  id: string;
  title: string;
  text: string;
  zh: string;
}

export interface CustomPack {
  id: string;
  title: string;
  createdAt: number;
  splitPreset: SplitPreset;
  nextSeq: number;
  items: CustomPassage[];
}

export interface ArchivePack {
  id: string;
  kind: ArchivePackKind;
  title: string;
  createdAt?: number;
  splitPreset?: SplitPreset;
  items: readonly ArchivePassage[];
}

export interface PackBackupFile {
  schema: 'typing-journey-pack-v1';
  exportedAt: number;
  packs: CustomPack[];
}
```

- [ ] **Step 2: 扩展 `src/app/state.ts`**

1. 在 `PersistedAction` 联合类型中新增：

```ts
  | { type: 'REMOVE_ARCHIVE_PROGRESS'; ids: string[] }
```

2. 在 `persistedReducer` 的 `switch (action.type)` 中新增分支：

```ts
    case 'REMOVE_ARCHIVE_PROGRESS': {
      if (action.ids.length === 0) return state;
      const removeSet = new Set(action.ids);
      let changed = false;
      const nextArchiveDone: Record<string, ArchiveProgressRecord> = {};
      for (const [id, rec] of Object.entries(state.archiveDone)) {
        if (removeSet.has(id)) {
          changed = true;
          continue;
        }
        nextArchiveDone[id] = rec;
      }
      if (!changed) return state;
      return { ...state, archiveDone: nextArchiveDone };
    }
```

3. 在 `SessionResult` 接口中 `nextLevelId: string | null;` 后新增：

```ts
  nextArchiveId?: string | null;
```

- [ ] **Step 3: 运行类型检查与现有单测**

Run: `npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }`
Expected: exit 0，类型检查零报错，原有测试全部通过。

- [ ] **Step 4: 提交**

```powershell
git add src/core/types.ts src/app/state.ts
git commit -m "feat(core): add custom pack types and archive progress removal action"
```

---

### Task 2: TDD 实现纯 TS 文本清洗与句界切分引擎 (`src/core/textProcessor.ts`)

**Files:**
- Create: `tests/textProcessor.test.ts`
- Create: `src/core/textProcessor.ts`

- [ ] **Step 1: 先写失败测试 `tests/textProcessor.test.ts`**

```ts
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
    const segs = splitIntoPassages(text, 'medium', {
      mergeShort: true,
      titlePrefix: 'Macro',
    });
    expect(segs).toHaveLength(1);
    expect(segs[0].text).toBe(text);
    expect(segs[0].title).toBe('Macro #01');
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

  it('merges short trailing fragment back when within 1.15x maxWords', () => {
    const body = Array.from({ length: 7 }, () => 'Central banks balanced growth risks with steady easing signals.').join(' ');
    const text = `${body}\n\nFinal brief note.`;
    const segs = splitIntoPassages(text, 'short', { mergeShort: false, titlePrefix: 'Note' });
    expect(segs).toHaveLength(1);
    expect(segs[0].text).toContain('Final brief note.');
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

    const splitOk = splitSegmentAt(updated, updated[0].tempId, 5);
    expect(splitOk).toHaveLength(3);
    expect(splitOk[0].text).toBe('Alpha');
    expect(splitOk[1].text).toBe('beta gamma.');

    const merged = mergeWithNext(splitOk, splitOk[0].tempId);
    expect(merged).toHaveLength(2);
    expect(merged[0].text).toBe('Alpha beta gamma.');

    const deleted = deleteSegment(merged, merged[1].tempId);
    expect(deleted).toHaveLength(1);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/textProcessor.test.ts`
Expected: FAIL（`../src/core/textProcessor` 不存在）。

- [ ] **Step 3: 编写 `src/core/textProcessor.ts`**

```ts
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
  'fed',
  'sec',
  'approx',
  'est',
  'cf',
  'al',
]);

const KNOWN_SYMBOL_MAP: ReadonlyArray<readonly [RegExp, string]> = [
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

const CHINESE_OR_FULLWIDTH_RE = /[\u4E00-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/;

let tempSeq = 0;
function nextTempId(): string {
  tempSeq += 1;
  return `seg-${tempSeq}`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function normalizeSegmentText(raw: string): string {
  return raw.replace(/\r?\n+/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

export function normalizeText(raw: string, opts: { stripMarkdown: boolean }): string {
  let s = raw.replace(/\r\n?/g, '\n');
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, '');
  s = s.replace(/[\u00A0\u3000\t]+/g, ' ');
  s = s.replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'");
  s = s.replace(/[\u201C\u201D\u201E\u201F\u2033]/g, '"');
  s = s.replace(/[\u2013\u2212]/g, '-');
  s = s.replace(/[\u2014\u2015]/g, ' - ');
  s = s.replace(/\u2026/g, '...');
  s = s
    .replace(/\uFB00/g, 'ff')
    .replace(/\uFB01/g, 'fi')
    .replace(/\uFB02/g, 'fl')
    .replace(/\uFB03/g, 'ffi')
    .replace(/\uFB04/g, 'ffl');

  if (opts.stripMarkdown) {
    s = s
      .split('\n')
      .filter((line) => !/^\s*```/.test(line))
      .map((line) => {
        let out = line;
        out = out.replace(/!\[[^\]]*\]\([^)]*\)/g, '');
        out = out.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
        out = out.replace(/^\s{0,3}#{1,6}\s+/, '');
        out = out.replace(/^\s*>\s?/, '');
        out = out.replace(/^\s*[-*]\s+/, '');
        out = out.replace(/(\*\*|__)(.*?)\1/g, '$2');
        out = out.replace(/(\*|_)(.*?)\1/g, '$2');
        out = out.replace(/`([^`]*)`/g, '$1');
        return out;
      })
      .join('\n');
  }

  s = s
    .split('\n')
    .map((line) => line.replace(/ {2,}/g, ' ').trim())
    .join('\n');
  s = s.replace(/\n{3,}/g, '\n\n').trim();
  return s;
}

export function detectNonAsciiIssues(text: string): NonAsciiIssue[] {
  const counts = new Map<string, number>();
  for (const ch of text) {
    if (ch === '\n') continue;
    const code = ch.charCodeAt(0);
    if (code < 0x20 || code > 0x7e) {
      counts.set(ch, (counts.get(ch) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries()).map(([char, count]) => ({
    char,
    codePoint: `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`,
    count,
  }));
}

export function transliterateKnownSymbols(text: string): string {
  let out = text;
  for (const [pattern, replacement] of KNOWN_SYMBOL_MAP) {
    out = out.replace(pattern, replacement);
  }
  // Decompose accented Latin letters and strip combining diacritical marks only
  out = out.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  return out;
}

export function dropChineseLines(text: string): string {
  return text
    .split('\n')
    .filter((line) => !CHINESE_OR_FULLWIDTH_RE.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function stripRemainingNonAscii(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/[^\x20-\x7E]/g, '').replace(/ {2,}/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isProtectedPeriod(paragraph: string, dotIndex: number): boolean {
  const prev = dotIndex > 0 ? paragraph[dotIndex - 1] : '';
  const next = dotIndex + 1 < paragraph.length ? paragraph[dotIndex + 1] : '';

  // Ellipsis internal dot
  if (prev === '.' || next === '.') return true;
  // Decimal or version number (e.g. 3.5%, v2.1)
  if (/\d/.test(prev) && /\d/.test(next)) return true;

  // Extract token immediately before dot (allowing internal abbreviation dots like e.g / u.s)
  let start = dotIndex;
  while (start > 0 && /[A-Za-z0-9.]/.test(paragraph[start - 1])) start -= 1;
  const rawToken = paragraph.slice(start, dotIndex);
  const lower = rawToken.toLowerCase();

  if (ABBREVIATIONS.has(lower)) return true;
  // Single-letter initial (e.g. J. P. Morgan)
  if (/^[A-Za-z]$/.test(rawToken)) return true;
  // List marker at start of paragraph or sentence (e.g. "1. Growth")
  if (/^\d+$/.test(rawToken)) {
    const beforeToken = paragraph.slice(0, start).trim();
    if (!beforeToken || /[.!?]$/.test(beforeToken)) return true;
  }
  return false;
}

export function splitIntoSentences(paragraph: string): string[] {
  const clean = normalizeSegmentText(paragraph);
  if (!clean) return [];
  const sentences: string[] = [];
  let segStart = 0;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (ch !== '.' && ch !== '!' && ch !== '?') continue;
    if (ch === '.' && isProtectedPeriod(clean, i)) continue;

    let end = i + 1;
    while (end < clean.length && /["')\]]/.test(clean[end])) end += 1;

    if (end >= clean.length) {
      const tail = clean.slice(segStart).trim();
      if (tail) sentences.push(tail);
      segStart = clean.length;
      break;
    }

    if (!/\s/.test(clean[end])) continue;
    let nextIdx = end;
    while (nextIdx < clean.length && /\s/.test(clean[nextIdx])) nextIdx += 1;
    if (nextIdx >= clean.length) continue;

    if (/[A-Z0-9"'(]/.test(clean[nextIdx])) {
      const piece = clean.slice(segStart, end).trim();
      if (piece) sentences.push(piece);
      segStart = nextIdx;
      i = nextIdx - 1;
    }
  }

  if (segStart < clean.length) {
    const rest = clean.slice(segStart).trim();
    if (rest) sentences.push(rest);
  }
  return sentences;
}

function buildPreviewSegment(
  title: string,
  text: string,
  preset: SplitPreset,
  tempId = nextTempId()
): PreviewSegment {
  const clean = normalizeSegmentText(text);
  const wordCount = countWords(clean);
  return {
    tempId,
    title,
    text: clean,
    wordCount,
    nonAsciiIssues: detectNonAsciiIssues(clean),
    isOversized: wordCount > SPLIT_PRESETS[preset].maxWords,
    preset,
  };
}

function renumberTitles(items: PreviewSegment[], prefix: string): PreviewSegment[] {
  const padWidth = Math.max(2, String(items.length).length);
  const base = prefix.trim() || 'Custom';
  return items.map((item, idx) => ({
    ...item,
    title: `${base} #${String(idx + 1).padStart(padWidth, '0')}`,
  }));
}

export function splitIntoPassages(
  normalizedText: string,
  preset: SplitPreset,
  opts: { mergeShort: boolean; titlePrefix: string }
): PreviewSegment[] {
  if (normalizedText.length > MAX_IMPORT_CHARS) {
    throw new Error(`MAX_IMPORT_CHARS exceeded: ${normalizedText.length} > ${MAX_IMPORT_CHARS}`);
  }
  const rule = SPLIT_PRESETS[preset];
  const paragraphs = normalizedText
    .split(/\n{2,}/)
    .map((p) => normalizeSegmentText(p))
    .filter(Boolean);

  if (paragraphs.length === 0) return [];

  const chunks: string[] = [];
  let buf = '';
  let bufWords = 0;

  const flush = () => {
    if (buf) {
      chunks.push(buf);
      buf = '';
      bufWords = 0;
    }
  };

  for (const para of paragraphs) {
    const paraWords = countWords(para);
    if (paraWords <= rule.maxWords) {
      if (!buf) {
        buf = para;
        bufWords = paraWords;
      } else if (opts.mergeShort && bufWords < rule.minWords && bufWords + paraWords <= rule.maxWords) {
        buf = `${buf} ${para}`;
        bufWords += paraWords;
      } else {
        flush();
        buf = para;
        bufWords = paraWords;
      }
      if (!opts.mergeShort && paraWords >= rule.minWords) {
        flush();
      }
      continue;
    }

    flush();
    const sentences = splitIntoSentences(para);
    for (const sent of sentences) {
      const sw = countWords(sent);
      if (!buf) {
        buf = sent;
        bufWords = sw;
        if (sw >= rule.maxWords) flush();
      } else if (bufWords + sw <= rule.maxWords) {
        buf = `${buf} ${sent}`;
        bufWords += sw;
      } else {
        flush();
        buf = sent;
        bufWords = sw;
        if (sw >= rule.maxWords) flush();
      }
    }
    flush();
  }
  flush();

  // Tail balance: merge very short final chunk into previous if within 1.15x maxWords
  if (chunks.length >= 2) {
    const lastWords = countWords(chunks[chunks.length - 1]);
    const prevWords = countWords(chunks[chunks.length - 2]);
    if (
      lastWords < TAIL_MERGE_MIN_WORDS &&
      prevWords + lastWords <= Math.round(rule.maxWords * 1.15)
    ) {
      chunks[chunks.length - 2] = `${chunks[chunks.length - 2]} ${chunks[chunks.length - 1]}`;
      chunks.pop();
    }
  }

  const rawItems = chunks.map((text) => buildPreviewSegment('', text, preset));
  return renumberTitles(rawItems, opts.titlePrefix);
}

export function updateSegment(
  items: PreviewSegment[],
  tempId: string,
  patch: { title?: string; text?: string }
): PreviewSegment[] {
  return items.map((item) => {
    if (item.tempId !== tempId) return item;
    const nextTitle = patch.title !== undefined ? patch.title : item.title;
    if (patch.text === undefined) {
      return { ...item, title: nextTitle };
    }
    return buildPreviewSegment(nextTitle, patch.text, item.preset, item.tempId);
  });
}

export function deleteSegment(items: PreviewSegment[], tempId: string): PreviewSegment[] {
  return items.filter((item) => item.tempId !== tempId);
}

export function mergeWithNext(items: PreviewSegment[], tempId: string): PreviewSegment[] {
  const idx = items.findIndex((item) => item.tempId === tempId);
  if (idx < 0 || idx >= items.length - 1) return items;
  const curr = items[idx];
  const next = items[idx + 1];
  const merged = buildPreviewSegment(
    curr.title,
    `${curr.text} ${next.text}`,
    curr.preset,
    curr.tempId
  );
  return [...items.slice(0, idx), merged, ...items.slice(idx + 2)];
}

export function splitSegmentAt(
  items: PreviewSegment[],
  tempId: string,
  cursorPos: number
): PreviewSegment[] {
  const idx = items.findIndex((item) => item.tempId === tempId);
  if (idx < 0) return items;
  const curr = items[idx];
  const clamped = Math.max(0, Math.min(curr.text.length, cursorPos));
  const left = normalizeSegmentText(curr.text.slice(0, clamped));
  const right = normalizeSegmentText(curr.text.slice(clamped));
  if (!left || !right) return items;
  const leftSeg = buildPreviewSegment(curr.title, left, curr.preset, curr.tempId);
  const rightSeg = buildPreviewSegment(`${curr.title} (2)`, right, curr.preset);
  return [...items.slice(0, idx), leftSeg, rightSeg, ...items.slice(idx + 1)];
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npx vitest run tests/textProcessor.test.ts`
Expected: PASS（全部用例绿灯）。

- [ ] **Step 5: 提交**

```powershell
git add src/core/textProcessor.ts tests/textProcessor.test.ts
git commit -m "feat(core): add ASCII normalization, non-ASCII repair, and sentence-aware splitter"
```

---

### Task 3: TDD 实现独立存储、统一文库包辅助与 JSON 备份 (`src/app/packsStorage.ts`)

**Files:**
- Create: `tests/customPacks.test.ts`
- Create: `src/app/packsStorage.ts`

- [ ] **Step 1: 先写失败测试 `tests/customPacks.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import {
  BUILTIN_FINANCE_PACK_ID,
  PACKS_STORAGE_KEY,
  buildArchivePacks,
  countBuiltinArchiveDone,
  countCustomArchiveDone,
  createCustomPack,
  findNextPassageId,
  findPassageInPacks,
  loadCustomPacks,
  parseAndMergePacksBackup,
  saveCustomPacks,
  serializePacksBackup,
} from '../src/app/packsStorage';
import { createDefaultPersistedState, persistedReducer } from '../src/app/state';
import { FINANCE_ARCHIVE } from '../src/data/financeArchive';
import type { PlatformBridge } from '../src/platform/bridge';

function createMemoryBridge(opts: { quotaFail?: boolean } = {}): PlatformBridge {
  const store = new Map<string, string>();
  return {
    isDesktop: false,
    loadRawState: (k) => store.get(k) ?? null,
    saveRawState: (k, v) => {
      if (opts.quotaFail) return false;
      store.set(k, v);
      return true;
    },
    setWindowMeta: () => {},
    subscribeBossKey: () => () => {},
    subscribeWindowBlur: () => () => {},
  };
}

describe('packsStorage', () => {
  it('saves and loads custom packs independently and tolerates corrupt JSON', () => {
    const bridge = createMemoryBridge();
    const pack = createCustomPack(
      'Macro Notes',
      'medium',
      [{ title: 'Macro #01', text: 'Yields rose steadily.' }],
      1000
    );
    expect(saveCustomPacks(bridge, [pack])).toEqual({ ok: true });
    const loaded = loadCustomPacks(bridge);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].items[0].id).toMatch(/^cst-pack-/);

    bridge.saveRawState(PACKS_STORAGE_KEY, '{broken-json');
    expect(loadCustomPacks(bridge)).toEqual([]);
  });

  it('refuses overwriting existing packs on quota failure', () => {
    const bridge = createMemoryBridge();
    const pack = createCustomPack('A', 'short', [{ title: 'A1', text: 'Hello world.' }], 100);
    saveCustomPacks(bridge, [pack]);
    const orig = bridge.loadRawState(PACKS_STORAGE_KEY);
    const failBridge: PlatformBridge = { ...bridge, saveRawState: () => false };
    expect(saveCustomPacks(failBridge, [])).toEqual({ ok: false, reason: 'quota' });
    expect(bridge.loadRawState(PACKS_STORAGE_KEY)).toBe(orig);
  });

  it('rejects non-ASCII custom pack items on creation', () => {
    expect(() =>
      createCustomPack('Bad', 'short', [{ title: 'B1', text: 'Bad € text.' }], 100)
    ).toThrow(/ASCII/);
  });

  it('exports/imports JSON backups and remaps conflicting IDs as copies', () => {
    const existing = createCustomPack('Orig', 'short', [{ title: 'S1', text: 'One two.' }], 100);
    const raw = serializePacksBackup([existing], 200);
    const merged = parseAndMergePacksBackup(raw, [existing], 300);
    expect(merged.ok).toBe(true);
    if (!merged.ok) return;
    expect(merged.imported).toHaveLength(1);
    expect(merged.imported[0].id).not.toBe(existing.id);
    expect(merged.imported[0].items[0].id).not.toBe(existing.items[0].id);
    expect(merged.nextPacks).toHaveLength(2);

    const invalid = parseAndMergePacksBackup('{"schema":"other"}', [existing], 300);
    expect(invalid.ok).toBe(false);

    const nonAsciiBackup = JSON.stringify({
      schema: 'typing-journey-pack-v1',
      exportedAt: 1,
      packs: [{ ...existing, items: [{ id: 'x', title: 't', text: '中文', zh: '' }] }],
    });
    expect(parseAndMergePacksBackup(nonAsciiBackup, [], 300).ok).toBe(false);
  });

  it('unifies builtin finance pack with custom packs and finds next passage ID', () => {
    const custom = createCustomPack(
      'My Deck',
      'medium',
      [
        { title: 'P1', text: 'First passage.' },
        { title: 'P2', text: 'Second passage.' },
      ],
      100
    );
    const packs = buildArchivePacks('Finance Research', [custom]);
    expect(packs[0].id).toBe(BUILTIN_FINANCE_PACK_ID);
    expect(packs[0].items).toHaveLength(FINANCE_ARCHIVE.length);
    expect(packs[1].id).toBe(custom.id);
    expect(findPassageInPacks(packs, custom.items[0].id)?.pack.id).toBe(custom.id);
    expect(findNextPassageId(packs, custom.items[0].id)).toBe(custom.items[1].id);
    expect(findNextPassageId(packs, custom.items[1].id)).toBeNull();
  });

  it('isolates builtin vs custom completion counts and preserves keyStats on removal', () => {
    const custom = createCustomPack('Deck', 'short', [{ title: 'D1', text: 'Test line.' }], 100);
    const cid = custom.items[0].id;
    let state = createDefaultPersistedState();
    state = persistedReducer(state, {
      type: 'RECORD_KEYSTROKE',
      keyStats: { a: { hit: 5, err: 1 } },
      bigramStats: { ab: { hit: 3, err: 1 } },
    });
    state = persistedReducer(state, {
      type: 'RECORD_ARCHIVE_RUN',
      archiveId: 'fin-001',
      archiveEntry: { attempts: 1, firstWpm: 40, firstAcc: 95, lastWpm: 40, lastAcc: 95, bestWpm: 40, firstAt: 1, lastAt: 1 },
      runRecord: { ts: 1, source: 'archive', id: 'fin-001', title: 'Fin 1', wpm: 40, acc: 95 },
    });
    state = persistedReducer(state, {
      type: 'RECORD_ARCHIVE_RUN',
      archiveId: cid,
      archiveEntry: { attempts: 1, firstWpm: 45, firstAcc: 96, lastWpm: 45, lastAcc: 96, bestWpm: 45, firstAt: 2, lastAt: 2 },
      runRecord: { ts: 2, source: 'archive', id: cid, title: 'D1', wpm: 45, acc: 96 },
    });

    expect(countBuiltinArchiveDone(state.archiveDone)).toBe(1);
    expect(countCustomArchiveDone(state.archiveDone, [custom])).toBe(1);

    const removed = persistedReducer(state, { type: 'REMOVE_ARCHIVE_PROGRESS', ids: [cid] });
    expect(removed.archiveDone[cid]).toBeUndefined();
    expect(removed.archiveDone['fin-001']).toBeDefined();
    expect(removed.keyStats.a).toEqual({ hit: 5, err: 1 });
    expect(removed.bigramStats.ab).toEqual({ hit: 3, err: 1 });

    const reset = persistedReducer(removed, { type: 'RESET_STATS' });
    expect(Object.keys(reset.archiveDone)).toHaveLength(0);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/customPacks.test.ts`
Expected: FAIL（`../src/app/packsStorage` 不存在）。

- [ ] **Step 3: 编写 `src/app/packsStorage.ts`**

```ts
import { containsNonAscii } from '../core/typingEngine';
import { normalizeSegmentText } from '../core/textProcessor';
import type {
  ArchivePack,
  ArchivePassage,
  ArchiveProgressRecord,
  CustomPack,
  CustomPassage,
  PackBackupFile,
  SplitPreset,
} from '../core/types';
import { FINANCE_ARCHIVE } from '../data/financeArchive';
import type { PlatformBridge } from '../platform/bridge';

export const PACKS_STORAGE_KEY = 'typing_journey_packs_v1';
export const BUILTIN_FINANCE_PACK_ID = 'builtin-finance';
export const PACK_BACKUP_SCHEMA = 'typing-journey-pack-v1';

const BUILTIN_ID_SET = new Set(FINANCE_ARCHIVE.map((p) => p.id));

let idNonce = 0;
export function createPackId(now = Date.now()): string {
  idNonce = (idNonce + 1) % 10000;
  const rand = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, '0');
  return `pack-${now}-${rand}${idNonce > 0 ? idNonce.toString(36) : ''}`;
}

export function createPassageId(packId: string, seq: number): string {
  return `cst-${packId}-${seq}`;
}

export function createCustomPack(
  title: string,
  splitPreset: SplitPreset,
  rawItems: ReadonlyArray<{ title: string; text: string }>,
  now = Date.now()
): CustomPack {
  const trimmedTitle = title.trim() || 'Custom Pack';
  if (rawItems.length === 0) throw new Error('Pack must contain at least one passage');
  const packId = createPackId(now);
  let seq = 1;
  const items: CustomPassage[] = rawItems.map((item, idx) => {
    const clean = normalizeSegmentText(item.text);
    if (!clean || containsNonAscii(clean)) {
      throw new Error(`Passage ${idx + 1} must be non-empty printable ASCII`);
    }
    const passage: CustomPassage = {
      id: createPassageId(packId, seq),
      title: item.title.trim() || `${trimmedTitle} #${String(idx + 1).padStart(2, '0')}`,
      text: clean,
      zh: '',
    };
    seq += 1;
    return passage;
  });
  return {
    id: packId,
    title: trimmedTitle,
    createdAt: now,
    splitPreset,
    nextSeq: seq,
    items,
  };
}

function isValidCustomPassage(raw: unknown): raw is CustomPassage {
  if (!raw || typeof raw !== 'object') return false;
  const p = raw as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    p.id.length > 0 &&
    typeof p.title === 'string' &&
    typeof p.text === 'string' &&
    p.text.trim().length > 0 &&
    !containsNonAscii(normalizeSegmentText(p.text))
  );
}

function sanitizeLoadedPack(raw: unknown): CustomPack | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || !obj.id || typeof obj.title !== 'string') return null;
  if (!Array.isArray(obj.items)) return null;
  const preset: SplitPreset =
    obj.splitPreset === 'short' || obj.splitPreset === 'long' ? obj.splitPreset : 'medium';
  const items: CustomPassage[] = [];
  for (const item of obj.items) {
    if (!isValidCustomPassage(item)) continue;
    items.push({
      id: item.id,
      title: item.title,
      text: normalizeSegmentText(item.text),
      zh: typeof item.zh === 'string' ? item.zh : '',
    });
  }
  if (items.length === 0) return null;
  const nextSeq =
    typeof obj.nextSeq === 'number' && Number.isFinite(obj.nextSeq) && obj.nextSeq > items.length
      ? Math.floor(obj.nextSeq)
      : items.length + 1;
  return {
    id: obj.id,
    title: obj.title,
    createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
    splitPreset: preset,
    nextSeq,
    items,
  };
}

export function loadCustomPacks(bridge: PlatformBridge): CustomPack[] {
  const raw = bridge.loadRawState(PACKS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      console.warn('[packsStorage] Invalid packs payload; falling back to empty list.');
      return [];
    }
    const out: CustomPack[] = [];
    for (const entry of parsed) {
      const sanitized = sanitizeLoadedPack(entry);
      if (sanitized) out.push(sanitized);
    }
    return out;
  } catch (err) {
    console.warn('[packsStorage] Corrupt JSON in typing_journey_packs_v1; falling back to [].', err);
    return [];
  }
}

export function saveCustomPacks(
  bridge: PlatformBridge,
  packs: CustomPack[]
): { ok: true } | { ok: false; reason: 'quota' } {
  const ok = bridge.saveRawState(PACKS_STORAGE_KEY, JSON.stringify(packs));
  return ok ? { ok: true } : { ok: false, reason: 'quota' };
}

export function buildBuiltinFinancePack(title: string): ArchivePack {
  return {
    id: BUILTIN_FINANCE_PACK_ID,
    kind: 'builtin',
    title,
    items: FINANCE_ARCHIVE,
  };
}

export function buildArchivePacks(builtinTitle: string, customPacks: readonly CustomPack[]): ArchivePack[] {
  const builtin = buildBuiltinFinancePack(builtinTitle);
  const customs: ArchivePack[] = customPacks.map((pack) => ({
    id: pack.id,
    kind: 'custom',
    title: pack.title,
    createdAt: pack.createdAt,
    splitPreset: pack.splitPreset,
    items: pack.items.map<ArchivePassage>((item) => ({
      id: item.id,
      title: item.title,
      text: item.text,
      zh: item.zh,
      cat: 'custom',
    })),
  }));
  return [builtin, ...customs];
}

export function findPassageInPacks(
  packs: readonly ArchivePack[],
  passageId: string
): { pack: ArchivePack; passage: ArchivePassage; index: number } | null {
  for (const pack of packs) {
    const index = pack.items.findIndex((item) => item.id === passageId);
    if (index >= 0) {
      return { pack, passage: pack.items[index], index };
    }
  }
  return null;
}

export function findNextPassageId(
  packs: readonly ArchivePack[],
  passageId: string
): string | null {
  const found = findPassageInPacks(packs, passageId);
  if (!found) return null;
  const next = found.pack.items[found.index + 1];
  return next ? next.id : null;
}

export function countBuiltinArchiveDone(archiveDone: Record<string, ArchiveProgressRecord>): number {
  let count = 0;
  for (const id of Object.keys(archiveDone)) {
    if (BUILTIN_ID_SET.has(id)) count += 1;
  }
  return count;
}

export function countCustomArchiveDone(
  archiveDone: Record<string, ArchiveProgressRecord>,
  customPacks: readonly CustomPack[]
): number {
  let count = 0;
  for (const pack of customPacks) {
    for (const item of pack.items) {
      if (archiveDone[item.id]) count += 1;
    }
  }
  return count;
}

export function serializePacksBackup(packs: readonly CustomPack[], now = Date.now()): string {
  const payload: PackBackupFile = {
    schema: PACK_BACKUP_SCHEMA,
    exportedAt: now,
    packs: packs.map((p) => ({
      ...p,
      items: p.items.map((item) => ({ ...item })),
    })),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndMergePacksBackup(
  rawJson: string,
  existingPacks: readonly CustomPack[],
  now = Date.now()
):
  | { ok: true; imported: CustomPack[]; nextPacks: CustomPack[] }
  | { ok: false; reason: 'invalid_json' | 'invalid_schema' | 'empty' | 'non_ascii' } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }
  if (!parsed || typeof parsed !== 'object') return { ok: false, reason: 'invalid_schema' };
  const obj = parsed as Record<string, unknown>;
  if (obj.schema !== PACK_BACKUP_SCHEMA || !Array.isArray(obj.packs)) {
    return { ok: false, reason: 'invalid_schema' };
  }
  if (obj.packs.length === 0) return { ok: false, reason: 'empty' };

  const usedPackIds = new Set(existingPacks.map((p) => p.id));
  usedPackIds.add(BUILTIN_FINANCE_PACK_ID);
  const usedPassageIds = new Set<string>(BUILTIN_ID_SET);
  for (const p of existingPacks) {
    for (const item of p.items) usedPassageIds.add(item.id);
  }

  const imported: CustomPack[] = [];
  for (const rawPack of obj.packs) {
    if (!rawPack || typeof rawPack !== 'object') return { ok: false, reason: 'invalid_schema' };
    const rp = rawPack as Record<string, unknown>;
    if (typeof rp.id !== 'string' || typeof rp.title !== 'string' || !Array.isArray(rp.items) || rp.items.length === 0) {
      return { ok: false, reason: 'invalid_schema' };
    }
    for (const rawItem of rp.items) {
      if (!rawItem || typeof rawItem !== 'object') return { ok: false, reason: 'invalid_schema' };
      const ri = rawItem as Record<string, unknown>;
      if (typeof ri.text !== 'string' || typeof ri.title !== 'string') {
        return { ok: false, reason: 'invalid_schema' };
      }
      const clean = normalizeSegmentText(ri.text);
      if (!clean || containsNonAscii(clean)) {
        return { ok: false, reason: 'non_ascii' };
      }
    }

    const seenInPack = new Set<string>();
    let hasIntraDup = false;
    for (const rawItem of rp.items) {
      const rid = String((rawItem as Record<string, unknown>).id ?? '');
      if (rid && seenInPack.has(rid)) hasIntraDup = true;
      if (rid) seenInPack.add(rid);
    }
    const conflictPack = usedPackIds.has(rp.id);
    const conflictItem =
      hasIntraDup ||
      rp.items.some((ri) => usedPassageIds.has(String((ri as Record<string, unknown>).id ?? '')));
    const targetPackId = conflictPack || conflictItem ? createPackId(now) : rp.id;
    usedPackIds.add(targetPackId);

    let seq = 1;
    const items: CustomPassage[] = rp.items.map((rawItem, idx) => {
      const ri = rawItem as Record<string, unknown>;
      const origId = typeof ri.id === 'string' && ri.id ? ri.id : '';
      const nextId =
        !conflictPack && !conflictItem && origId && !usedPassageIds.has(origId)
          ? origId
          : createPassageId(targetPackId, seq);
      seq += 1;
      usedPassageIds.add(nextId);
      return {
        id: nextId,
        title: (ri.title as string).trim() || `${(rp.title as string).trim()} #${String(idx + 1).padStart(2, '0')}`,
        text: normalizeSegmentText(ri.text as string),
        zh: '',
      };
    });

    const preset: SplitPreset =
      rp.splitPreset === 'short' || rp.splitPreset === 'long' ? rp.splitPreset : 'medium';

    imported.push({
      id: targetPackId,
      title: (rp.title as string).trim() || 'Imported Pack',
      createdAt: typeof rp.createdAt === 'number' ? rp.createdAt : now,
      splitPreset: preset,
      nextSeq: Math.max(seq, typeof rp.nextSeq === 'number' ? Math.floor(rp.nextSeq) : seq),
      items,
    });
  }

  return { ok: true, imported, nextPacks: [...existingPacks, ...imported] };
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npx vitest run tests/customPacks.test.ts`
Expected: PASS（全部用例绿灯）。

- [ ] **Step 5: 提交**

```powershell
git add src/app/packsStorage.ts tests/customPacks.test.ts
git commit -m "feat(app): add custom packs storage, backup merge, and stats isolation helpers"
```

---

### Task 4: 补充双语 `i18n` 文案 (`src/i18n/messages.ts`)

**Files:**
- Modify: `src/i18n/messages.ts`

- [ ] **Step 1: 在 `Messages` 接口、`zh`、`en` 三处同步新增 `archivePack` 与 `importModal` 字典**

完整键清单（`zh` / `en` 一一对应）：
- `archivePack`:
  - `builtinTitle`: `'金融研报底稿'` / `'Finance Research'`
  - `builtinGameTitle`: `'金融研报袋'` / `'Research Pouch'`
  - `customBadge`: `'自定义'` / `'Custom'`
  - `packSidebarTitle`: `'文库包'` / `'Packs'`
  - `newPackBtn`: `'+ 导入文稿'` / `'+ Import Text'`
  - `newPackGameBtn`: `'+ 装入新信笺'` / `'+ Add Letters'`
  - `exportAllBtn`: `'导出 JSON'` / `'Export JSON'`
  - `exportPackBtn`: `'导出'` / `'Export'`
  - `importBackupBtn`: `'导入 JSON'` / `'Import JSON'`
  - `renameBtn`: `'重命名'` / `'Rename'`
  - `deletePackBtn`: `'删包'` / `'Delete Pack'`
  - `deletePassageBtn`: `'删除'` / `'Delete'`
  - `deletePackConfirm`: `'确认删除「{title}」及其 {count} 段练习记录？（全局错键统计将保留）'` / `'Delete "{title}" and its {count} passage records? (Global key error stats are kept.)'`
  - `renamePrompt`: `'输入新的包名称'` / `'Enter a new pack name'`
  - `nextPassage`: `'下一段 →'` / `'Next Passage →'`
  - `customExtra`: `' · 自定义 {done}/{total}'` / `' · Custom {done}/{total}'`
  - `emptyCustom`: `'暂无自定义段，点击右上角导入'` / `'No passages yet. Import text to start.'`
  - `backupExported`: `'已导出 {count} 个自定义包'` / `'Exported {count} custom pack(s)'`
  - `backupImported`: `'已导入 {count} 个自定义包'` / `'Imported {count} custom pack(s)'`
  - `backupErrInvalid`: `'备份文件格式无效（需要 typing-journey-pack-v1 JSON）'` / `'Invalid backup format (expected typing-journey-pack-v1 JSON)'`
  - `backupErrEmpty`: `'备份文件里没有可导入的包'` / `'No packs found in backup file'`
  - `backupErrNonAscii`: `'备份包含无法键入的非 ASCII 字符，已拒绝导入'` / `'Backup contains non-ASCII characters and was rejected'`
  - `quotaErr`: `'本地存储空间不足，未覆盖旧数据；请先导出备份或删除旧包。'` / `'Local storage quota exceeded. Existing data was kept; export or delete old packs first.'`
- `importModal`:
  - `titleStealth` / `titleGame`, `sub`, `closeAria`, `step1Label`, `step2Label`
  - `packNameLabel`, `packNamePlaceholder`, `defaultPackName`（`自定义练习 #{n}` / `Custom Pack #{n}`）
  - `uploadBtn`, `uploadHint`, `pastePlaceholder`, `presetLabel`, `presetShort`, `presetMedium`, `presetLong`, `stripMdLabel`, `mergeShortLabel`, `previewBtn`
  - `errEmpty`, `errTooLong`, `errFileType`, `errUtf8`, `errNoSegments`, `errNonAsciiGate`
  - `summaryStats`（`共 {segs} 段 · {words} 词` / `{segs} passages · {words} words`）
  - `oversizedBadge`（`超长句` / `Long sentence`）
  - `nonAsciiBanner`（`检测到 {count} 种非 ASCII 字符：{sample}` / `Found {count} non-ASCII char(s): {sample}`）
  - `fixTranslit`, `fixDropZh`, `fixStripAll`
  - `splitAtCursor`, `mergeNext`, `removeSeg`, `backStepBtn`, `saveBtn`, `cancelBtn`, `segTitleAria`, `segTextAria`
- 同时检查并清理 `stealth.archive` 中不再使用的 `catAria`/`catAll`（若仅 `StealthArchiveView` 引用则一并清理）。

- [ ] **Step 2: 运行类型检查验证 `zh` 与 `en` 字典完整对称**

Run: `npm run typecheck; if ($LASTEXITCODE -eq 0) { npx vitest run tests/i18n.test.ts }`
Expected: PASS。

- [ ] **Step 3: 提交**

```powershell
git add src/i18n/messages.ts
git commit -m "feat(i18n): add bilingual copy for unified archive packs and import wizard"
```

---

### Task 5: 接入 `AppContext` 并修正统计分母 (`StageChecklist` / `StealthStatsPanel`)

**Files:**
- Modify: `src/app/AppContext.tsx`
- Modify: `src/skins/stealth/StageChecklist.tsx`
- Modify: `src/skins/stealth/StealthStatsPanel.tsx`

- [ ] **Step 1: 扩展 `src/app/AppContext.tsx`**

1. 引入 `packsStorage.ts`：
   - `buildArchivePacks`, `createCustomPack`, `findNextPassageId`, `findPassageInPacks`, `loadCustomPacks`, `parseAndMergePacksBackup`, `saveCustomPacks`, `serializePacksBackup`
   - 类型 `ArchivePack`, `CustomPack`, `SplitPreset`
2. 在 `AppContextValue` 接口增加：
   - `customPacks: CustomPack[];`
   - `archivePacks: ArchivePack[];`
   - `importCustomPack: (title: string, preset: SplitPreset, items: Array<{ title: string; text: string }>) => { ok: true; pack: CustomPack } | { ok: false; reason: 'quota' | 'invalid' };`
   - `renameCustomPack: (packId: string, nextTitle: string) => { ok: true } | { ok: false; reason: 'quota' };`
   - `deleteCustomPack: (packId: string) => void;`
   - `deleteCustomPassage: (packId: string, passageId: string) => void;`
   - `exportPacksBackup: (packId?: string) => void;`
   - `importPacksBackup: (rawJson: string) => { ok: true; count: number } | { ok: false; reason: string };`
3. 在 `AppProvider` 内新增 `const [customPacks, setCustomPacks] = useState<CustomPack[]>(() => loadCustomPacks(webAdapter));` 与 `customPacksRef.current = customPacks;`。
4. 计算 `archivePacks = useMemo(() => buildArchivePacks(MESSAGES[persisted.prefs.locale].archivePack.builtinTitle, customPacks), [persisted.prefs.locale, customPacks])`（并在 `archivePacksRef` 中保留最新引用给 `startArchivePassage` / `finishSession` 读取）。
5. 替换 `startArchivePassage`：使用 `findPassageInPacks(archivePacksRef.current, archiveId)` 查找内置或自定义段；标题与 `zh` 从命中的 `passage` 读取。
6. 更新 `finishSession` 的 `else`（`sess.source === 'archive'`）分支：补充 `nextArchiveId: findNextPassageId(archivePacksRef.current, sess.id)`。
7. 实现 `commitCustomPacks(nextPacks)`：调用 `saveCustomPacks(webAdapter, nextPacks)`，若失败直接返回 `{ ok: false, reason: 'quota' }` **不更新内存状态**；成功才 `setCustomPacks(nextPacks)`。
8. `deleteCustomPack`：若删除成功，同时 dispatch `REMOVE_ARCHIVE_PROGRESS` 移除该包所有 `item.id`；若当前 `activeSession?.source === 'archive'` 命中被删段，清空 `activeSession`/`typing`/`lastResult` 并切回 `archive`。`deleteCustomPassage` 若删到最后 1 段，等效删整个包。
9. `exportPacksBackup(packId?)`：用 `serializePacksBackup` 生成 `Blob` 并触发下载（文件名 `typing-journey-packs-<YYYY-MM-DD>.json`）。
10. `resetAllStats` 保持只重置 `persisted`（不碰 `customPacks` 与 `typing_journey_packs_v1`）。

- [ ] **Step 2: 修复 `StageChecklist.tsx` 与 `StealthStatsPanel.tsx` 的统计分母**

两处均将：
```ts
const archiveDoneCount = Object.keys(persisted.archiveDone).length;
```
替换为：
```ts
const archiveDoneCount = countBuiltinArchiveDone(persisted.archiveDone);
```
并保留 `FINANCE_ARCHIVE.length` 作为内置研报分母；当 `customPacks.length > 0` 时，在 `StageChecklist.tsx` 底部条副标题与 `StealthStatsPanel.tsx` 副标题追加 `fmt(MESSAGES[locale].archivePack.customExtra, { done: customDoneCount, total: customTotalCount })`。

- [ ] **Step 3: 运行类型检查与测试**

Run: `npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }`
Expected: PASS。

- [ ] **Step 4: 提交**

```powershell
git add src/app/AppContext.tsx src/skins/stealth/StageChecklist.tsx src/skins/stealth/StealthStatsPanel.tsx
git commit -m "feat(app): wire unified archive packs and next-passage flow into AppContext"
```

---

### Task 6: 实现共享无头导入向导 Hook (`src/app/useImportWizard.ts`)

**Files:**
- Create: `src/app/useImportWizard.ts`

- [ ] **Step 1: 编写 `src/app/useImportWizard.ts`**

核心职责：
- 管理 `step: 1 | 2`、`packTitle`、`rawText`、`preset: SplitPreset`（默认 `'medium'`）、`stripMarkdown`（默认 `false`，读取 `.md` 文件时自动置 `true`）、`mergeShort`（默认 `true`）、`segments: PreviewSegment[]`、`error: string | null`。
- `handleFileUpload(file: File)`：
  - 校验后缀为 `.txt` / `.md` 或 MIME 匹配；
  - 用 `await file.arrayBuffer()` + `new TextDecoder('utf-8', { fatal: true }).decode(buf)` 读取，捕获 `TypeError` 报 `t.errUtf8` 且不清空 `rawText`；
  - 超出 `MAX_IMPORT_CHARS` 报 `t.errTooLong`；
  - 文件名去后缀作为默认 `packTitle`，`.md` 文件自动开启 `stripMarkdown = true`。
- `generatePreview()`：
  - 空文本报 `t.errEmpty`；
  - 调用 `normalizeText(rawText, { stripMarkdown })`；
  - 超出 `MAX_IMPORT_CHARS` 报 `t.errTooLong`；
  - 调用 `splitIntoPassages(normalized, preset, { mergeShort, titlePrefix: resolvedTitle })` 并切入 `step = 2`。
- 聚合状态：`totalWords`、`oversizedCount`、`allIssues`（汇总所有段 `nonAsciiIssues`）、`canSave`（`segments.length > 0 && allIssues.length === 0 && segments.every(s => s.text.trim().length > 0)`）。
- 修复动作（作用于当前所有 `segments`，每段执行后重新计算 `wordCount`、`nonAsciiIssues`、`isOversized` 并移除变为空的段）：
  - `applyTransliterate()`：逐段 `transliterateKnownSymbols`
  - `applyDropChineseLines()`：逐段 `dropChineseLines`（若原文切段前未过滤，同时支持回退到步骤 1 前清洗；此处直接对 `rawText` 执行 `dropChineseLines` 并重生成预览，体验更彻底！）
  - `applyStripRemaining()`：逐段 `stripRemainingNonAscii`
- 微调动作：`handleEditSegment`、`handleDeleteSegment`、`handleMergeNext`、`handleSplitAtCursor`。
- `handleSave()`：再次执行 `normalizeSegmentText` 与 `containsNonAscii` 闸门校验 → 调用 `onSave(title, preset, items)`；若返回 `{ ok: false, reason: 'quota' }` 显示 `quotaErr` 不关弹窗；成功返回新包 ID 并关闭弹窗。

- [ ] **Step 2: 运行类型检查**

Run: `npm run typecheck`
Expected: PASS。

- [ ] **Step 3: 提交**

```powershell
git add src/app/useImportWizard.ts
git commit -m "feat(app): add headless useImportWizard hook for dual-skin text import"
```

---

### Task 7: 构建双皮肤统一档案库、导入弹窗与「下一段」连打

**Files:**
- Modify: `src/skins/stealth/StealthArchiveView.tsx`
- Create: `src/skins/stealth/StealthImportModal.tsx`
- Modify: `src/skins/stealth/StealthTypingView.tsx`
- Modify: `src/skins/stealth/stealth.css`
- Modify: `src/skins/game/GameArchiveView.tsx`
- Create: `src/skins/game/GameImportModal.tsx`
- Modify: `src/skins/game/StampResultModal.tsx`
- Modify: `src/skins/game/game.css`

- [ ] **Step 1: 重构 `StealthArchiveView.tsx` 与新建 `StealthImportModal.tsx`**

- 左侧紧凑 `.st-pack-sidebar`（`200px` 宽，办公文档模式 1/2 灰底细边办公风）：
  - 内置 `金融研报底稿`（显示 `done/100`）；
  - 各自定义包（显示 `done/total`）；
  - 底部按钮：`+ 导入文稿`、`导出 JSON`、`导入 JSON`（隐藏 `<input type="file" accept=".json,application/json" />`）。
- 右侧 `.st-pack-main`：
  - 标题栏（选中包名、进度、自定义包专属 `重命名 / 导出 / 删包` 按钮）；
  - 筛选栏：搜索框 + `仅看未练` 勾选（**彻底移除死分类下拉**）；
  - 统一表格：内置与自定义复用同一表格结构；自定义包额外提供行内 `删除` 按钮；
  - 状态通知条：显示导入/导出成功或报错信息。
- `StealthImportModal.tsx`：沿用 `.st-modal-backdrop` / `.st-modal-card` 扁平办公样式，完整渲染步骤 1 / 步骤 2（包含光标位置 `selectionStart` 传给 `handleSplitAtCursor`）。

- [ ] **Step 2: 重构 `GameArchiveView.tsx` 与新建 `GameImportModal.tsx`**

- 沿用 16-bit 森林邮局像素木框与羊皮纸风格：
  - 顶部 `.gm-pack-strip` 邮袋切换条：内置「`金融研报袋`」+ 各自定义「`自带信笺`」+ 右侧「`+ 装入新信笺`」、「`导出 JSON`」、「`导入 JSON`」厚底像素按钮；
  - 选中自定义包时显示紧凑管理条（包名 + `重命名 / 导出 / 删包`）；
  - 下方沿用 `.gm-archive-grid` 信笺卡片网格；自定义卡片右上提供紧凑像素 `×` 删段按钮（`stopPropagation`）。
- `GameImportModal.tsx`：沿用 `.gm-modal-backdrop` / `.px-parch-panel px-rivets` / `.px-airmail-strip` 风格，与 `CustomStreamModal.tsx` 视觉一致，完整渲染步骤 1 / 步骤 2 与光标拆分微调。

- [ ] **Step 3: 接入双皮肤结算页「下一段」按钮**

- `StealthTypingView.tsx`：在 `.st-result-actions` 中，在 `lastResult.nextLevelId` 按钮旁新增：

```tsx
{lastResult.nextArchiveId && (
  <button
    type="button"
    className="st-link-btn is-primary"
    onClick={(e) => {
      e.stopPropagation();
      startArchivePassage(lastResult.nextArchiveId!);
    }}
  >
    {MESSAGES[locale].archivePack.nextPassage}
  </button>
)}
```

- `StampResultModal.tsx`：从 `useApp()` 解构 `startArchivePassage`，在 `.gm-modal-actions` 中新增：

```tsx
{lastResult.nextArchiveId && (
  <button
    type="button"
    className="px-btn px-btn-green"
    onClick={() => startArchivePassage(lastResult.nextArchiveId!)}
  >
    {MESSAGES[locale].archivePack.nextPassage}
  </button>
)}
```

- [ ] **Step 4: 补充 `stealth.css` 与 `game.css` 样式**

- 遵循双皮肤严格隔离：摸鱼皮无圆角糖果色、无像素字体；游戏皮保持 `Fusion Pixel` 整数倍点阵体系、`px-btn` 厚底按键与羊皮纸质感。
- 确保 `1280×720` 下双语顶栏与弹窗均无溢出、可内部滚动。

- [ ] **Step 5: 运行类型检查、单测与双版本构建**

Run: `npm test; if ($LASTEXITCODE -eq 0) { npm run typecheck }; if ($LASTEXITCODE -eq 0) { npm run build }; if ($LASTEXITCODE -eq 0) { npm run build:preview }`
Expected: 全部 exit 0。

- [ ] **Step 6: 提交**

```powershell
git add src/skins/stealth/StealthArchiveView.tsx src/skins/stealth/StealthImportModal.tsx src/skins/stealth/StealthTypingView.tsx src/skins/stealth/stealth.css src/skins/game/GameArchiveView.tsx src/skins/game/GameImportModal.tsx src/skins/game/StampResultModal.tsx src/skins/game/game.css
git commit -m "feat(ui): integrate unified archive workbench, import modals, and next-passage flow"
```

---

### Task 8: 全链路端到端验证与视觉复核

**Files:**
- Inspect/Run: `scripts/verify-e2e.mjs`（必要时运行临时验证脚本于 `<artifactDir>/scratch/`，不污染仓库）

- [ ] **Step 1: 无头 Edge CDP 端到端验证（`1280×720`，`zh` + `en`）**

验证清单：
1. 默认落地摸鱼皮伪装正文，零控制台错误；
2. 切换至摸鱼皮档案库：验证内置 `100` 篇显示正常、**无死分类下拉**；
3. 点击 `+ 导入文稿`：粘贴含弯引号 `“”`、破折号 `—`、中文行、`€`、`U.S.`、`3.5%` 的样本 → 切分预览 → 验证 `保存并导入` 被残留警告禁用 → 点击 `转换已知符号` + `剔除含中文行` → 预览微调（改标题 / 拆分 / 合并 / 删除）→ 保存并自动切至新包；
4. 刷新页面确认新包与分段从 `typing_journey_packs_v1` 完整恢复；
5. 打完第 1 段验证结算卡片出现「下一段」并点击进入第 2 段；
6. 切换至森林邮局皮档案库验证邮袋切换条与像素导入弹窗视觉（截图审查）；
7. 打开导入弹窗时按 `Esc` 验证立即关闭并切回办公文档模式伪装正文；
8. 切换至英文 UI（`en`）验证档案页与导入弹窗无折行/溢出。

- [ ] **Step 2: 人工 `read_file` 审查所有截图**

修复发现的排版、对齐、对比度或双语溢出问题（如有改动重跑 `npm test; npm run typecheck; npm run build; npm run build:preview` 并单独提交）。

- [ ] **Step 3: 汇报最终验证结果**

给出通过的测试数量、构建产物路径与提交记录。
