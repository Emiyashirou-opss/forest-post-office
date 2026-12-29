import { containsNonAscii } from '../core/typingEngine';
import { MAX_IMPORT_CHARS, normalizeSegmentText } from '../core/textProcessor';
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

export const MAX_SEQ = 1_000_000_000;
export const MAX_BACKUP_CHARS = 4_000_000;
export const MAX_BACKUP_PACKS = 100;
export const MAX_BACKUP_ITEMS_PER_PACK = 500;
export const MAX_ID_LEN = 128;
export const MAX_TITLE_LEN = 200;
export const MAX_PASSAGE_CHARS = MAX_IMPORT_CHARS;

const MAX_DATE_MS = 8.64e15;
const CONTROL_CHAR_RE = /[\x00-\x1F\x7F]/;
const RESERVED_IDS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'toString',
  'valueOf',
  'hasOwnProperty',
]);

const BUILTIN_ID_SET = new Set(FINANCE_ARCHIVE.map((item) => item.id));
const VALID_SPLIT_PRESETS = new Set<SplitPreset>(['short', 'medium', 'long']);

let packIdNonce = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isSafeId(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length > MAX_ID_LEN) return false;
  if (CONTROL_CHAR_RE.test(raw)) return false;
  const trimmed = raw.trim();
  if (!trimmed || RESERVED_IDS.has(trimmed)) return false;
  return true;
}

function normalizeCreatedAt(value: unknown, fallback: number): number {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX_DATE_MS
    ? Math.floor(value)
    : fallback;
}

function normalizeSplitPreset(value: unknown): SplitPreset {
  if (typeof value === 'string' && VALID_SPLIT_PRESETS.has(value as SplitPreset)) {
    return value as SplitPreset;
  }
  return 'medium';
}

function extractNumericSeq(packId: string, passageId: string): number {
  const prefix = `cst-${packId}-`;
  let candidate = 0;
  if (passageId.startsWith(prefix)) {
    const suffix = passageId.slice(prefix.length);
    if (/^\d+$/.test(suffix)) {
      candidate = Number.parseInt(suffix, 10);
    }
  } else {
    const match = /-(\d+)$/.exec(passageId);
    if (match) {
      candidate = Number.parseInt(match[1], 10);
    }
  }
  return Number.isSafeInteger(candidate) && candidate > 0 && candidate < MAX_SEQ
    ? candidate
    : 0;
}

function computeNextSeq(packId: string, items: readonly CustomPassage[], rawNextSeq: unknown): number {
  let maxSeq = 0;
  for (const item of items) {
    const seq = extractNumericSeq(packId, item.id);
    if (seq > maxSeq) maxSeq = seq;
  }
  const storedSeq =
    typeof rawNextSeq === 'number' &&
    Number.isSafeInteger(rawNextSeq) &&
    rawNextSeq > 0 &&
    rawNextSeq <= MAX_SEQ
      ? rawNextSeq
      : 1;
  return Math.min(MAX_SEQ, Math.max(storedSeq, maxSeq + 1, items.length + 1));
}

export function createPackId(now = Date.now()): string {
  const rand4 = Math.random().toString(36).slice(2, 6).padEnd(4, '0');
  const nonce36 = (packIdNonce++).toString(36);
  return `pack-${Math.floor(now)}-${rand4}${nonce36}`;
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
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Custom pack must contain at least one passage.');
  }
  if (rawItems.length > MAX_BACKUP_ITEMS_PER_PACK) {
    throw new Error(`Custom pack cannot exceed ${MAX_BACKUP_ITEMS_PER_PACK} passages.`);
  }

  const packTitle = title.trim() || 'Custom Pack';
  if (packTitle.length > MAX_TITLE_LEN) {
    throw new Error(`Pack title exceeds ${MAX_TITLE_LEN} characters.`);
  }

  const packId = createPackId(now);
  const items: CustomPassage[] = rawItems.map((raw, idx) => {
    const clean = normalizeSegmentText(raw.text);
    if (!clean) {
      throw new Error(`Passage ${idx + 1} is empty after normalization.`);
    }
    if (clean.length > MAX_PASSAGE_CHARS) {
      throw new Error(`Passage ${idx + 1} exceeds ${MAX_PASSAGE_CHARS} characters.`);
    }
    if (containsNonAscii(clean)) {
      throw new Error(`Passage ${idx + 1} contains non-ASCII characters.`);
    }
    const seq = idx + 1;
    const itemTitle = raw.title.trim() || `Part ${seq}`;
    if (itemTitle.length > MAX_TITLE_LEN) {
      throw new Error(`Passage ${idx + 1} title exceeds ${MAX_TITLE_LEN} characters.`);
    }
    return {
      id: createPassageId(packId, seq),
      title: itemTitle,
      text: clean,
      zh: '',
    };
  });

  return {
    id: packId,
    title: packTitle,
    createdAt: now,
    splitPreset,
    nextSeq: items.length + 1,
    items,
  };
}

export function loadCustomPacks(bridge: PlatformBridge): CustomPack[] {
  const raw = bridge.loadRawState(PACKS_STORAGE_KEY);
  if (!raw) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to parse custom packs JSON; falling back to empty list.', err);
    return [];
  }

  if (!Array.isArray(parsed)) {
    console.warn('Custom packs payload is not an array; falling back to empty list.');
    return [];
  }

  const seenPackIds = new Set<string>([BUILTIN_FINANCE_PACK_ID]);
  const seenPassageIds = new Set<string>(BUILTIN_ID_SET);
  const packs: CustomPack[] = [];

  for (const entry of parsed) {
    if (!isRecord(entry)) continue;
    if (!isSafeId(entry.id) || typeof entry.title !== 'string') continue;

    const id = entry.id.trim();
    const title = entry.title.trim();
    if (!title || entry.title.length > MAX_TITLE_LEN || seenPackIds.has(id) || !Array.isArray(entry.items)) {
      continue;
    }

    const items: CustomPassage[] = [];
    for (const rawItem of entry.items) {
      if (!isRecord(rawItem)) continue;
      if (
        !isSafeId(rawItem.id) ||
        typeof rawItem.title !== 'string' ||
        typeof rawItem.text !== 'string'
      ) {
        continue;
      }

      if (rawItem.title.length > MAX_TITLE_LEN || rawItem.text.length > MAX_PASSAGE_CHARS) {
        continue;
      }

      const itemId = rawItem.id.trim();
      const itemTitle = rawItem.title.trim();
      const cleanText = normalizeSegmentText(rawItem.text);
      if (
        !itemTitle ||
        !cleanText ||
        containsNonAscii(cleanText) ||
        seenPassageIds.has(itemId)
      ) {
        continue;
      }

      seenPassageIds.add(itemId);
      items.push({
        id: itemId,
        title: itemTitle,
        text: cleanText,
        zh: typeof rawItem.zh === 'string' ? rawItem.zh : '',
      });
    }

    if (items.length === 0) continue;

    seenPackIds.add(id);
    packs.push({
      id,
      title,
      createdAt: normalizeCreatedAt(entry.createdAt, 0),
      splitPreset: normalizeSplitPreset(entry.splitPreset),
      nextSeq: computeNextSeq(id, items, entry.nextSeq),
      items,
    });
  }

  return packs;
}

export function saveCustomPacks(
  bridge: PlatformBridge,
  packs: readonly CustomPack[]
): { ok: true } | { ok: false; reason: 'quota' } {
  const saved = bridge.saveRawState(PACKS_STORAGE_KEY, JSON.stringify(packs));
  return saved ? { ok: true } : { ok: false, reason: 'quota' };
}

export function buildBuiltinFinancePack(title: string): ArchivePack {
  return {
    id: BUILTIN_FINANCE_PACK_ID,
    kind: 'builtin',
    title,
    items: FINANCE_ARCHIVE,
  };
}

export function buildArchivePacks(
  builtinTitle: string,
  customPacks: readonly CustomPack[]
): ArchivePack[] {
  const customArchivePacks: ArchivePack[] = customPacks.map((pack) => ({
    id: pack.id,
    kind: 'custom',
    title: pack.title,
    createdAt: pack.createdAt,
    splitPreset: pack.splitPreset,
    items: pack.items.map((item) => ({
      id: item.id,
      title: item.title,
      text: item.text,
      zh: item.zh,
      cat: 'custom' as const,
    })),
  }));

  return [buildBuiltinFinancePack(builtinTitle), ...customArchivePacks];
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
  const nextIndex = found.index + 1;
  return nextIndex < found.pack.items.length ? found.pack.items[nextIndex].id : null;
}

export function countBuiltinArchiveDone(
  archiveDone: Readonly<Record<string, ArchiveProgressRecord>>
): number {
  let count = 0;
  for (const id of Object.keys(archiveDone)) {
    if (BUILTIN_ID_SET.has(id)) count += 1;
  }
  return count;
}

export function countCustomArchiveDone(
  archiveDone: Readonly<Record<string, ArchiveProgressRecord>>,
  customPacks: readonly CustomPack[]
): number {
  const customIds = new Set<string>();
  for (const pack of customPacks) {
    for (const item of pack.items) {
      if (!BUILTIN_ID_SET.has(item.id)) {
        customIds.add(item.id);
      }
    }
  }

  let count = 0;
  for (const id of customIds) {
    if (Object.prototype.hasOwnProperty.call(archiveDone, id)) {
      count += 1;
    }
  }
  return count;
}

export function serializePacksBackup(
  packs: readonly CustomPack[],
  now = Date.now()
): string {
  const payload: PackBackupFile = {
    schema: PACK_BACKUP_SCHEMA,
    exportedAt: now,
    packs: [...packs],
  };
  return JSON.stringify(payload, null, 2);
}

export type ParsePacksBackupResult =
  | { ok: true; imported: CustomPack[]; nextPacks: CustomPack[] }
  | { ok: false; reason: 'invalid_json' | 'invalid_schema' | 'empty' | 'non_ascii' };

interface ValidatedBackupPack {
  id: string;
  title: string;
  createdAt: number;
  splitPreset: SplitPreset;
  nextSeq: unknown;
  items: Array<{ id: string; title: string; text: string }>;
}

export function parseAndMergePacksBackup(
  rawJson: string,
  existingPacks: readonly CustomPack[],
  now = Date.now()
): ParsePacksBackupResult {
  if (typeof rawJson !== 'string' || rawJson.length > MAX_BACKUP_CHARS) {
    return { ok: false, reason: 'invalid_schema' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }

  if (!isRecord(parsed) || parsed.schema !== PACK_BACKUP_SCHEMA || !Array.isArray(parsed.packs)) {
    return { ok: false, reason: 'invalid_schema' };
  }

  if (parsed.packs.length === 0) {
    return { ok: false, reason: 'empty' };
  }

  if (parsed.packs.length > MAX_BACKUP_PACKS) {
    return { ok: false, reason: 'invalid_schema' };
  }

  const validatedPacks: ValidatedBackupPack[] = [];
  for (const rp of parsed.packs) {
    if (!isRecord(rp)) return { ok: false, reason: 'invalid_schema' };
    if (!isSafeId(rp.id) || typeof rp.title !== 'string' || !Array.isArray(rp.items)) {
      return { ok: false, reason: 'invalid_schema' };
    }

    const id = rp.id.trim();
    const title = rp.title.trim();
    if (
      !title ||
      rp.title.length > MAX_TITLE_LEN ||
      rp.items.length === 0 ||
      rp.items.length > MAX_BACKUP_ITEMS_PER_PACK
    ) {
      return { ok: false, reason: 'invalid_schema' };
    }

    const items: Array<{ id: string; title: string; text: string }> = [];
    for (const ri of rp.items) {
      if (!isRecord(ri)) return { ok: false, reason: 'invalid_schema' };
      if (!isSafeId(ri.id) || typeof ri.title !== 'string' || typeof ri.text !== 'string') {
        return { ok: false, reason: 'invalid_schema' };
      }

      if (ri.title.length > MAX_TITLE_LEN || ri.text.length > MAX_PASSAGE_CHARS) {
        return { ok: false, reason: 'invalid_schema' };
      }

      const itemId = ri.id.trim();
      const itemTitle = ri.title.trim();
      const cleanText = normalizeSegmentText(ri.text);
      if (!itemTitle || !cleanText) {
        return { ok: false, reason: 'invalid_schema' };
      }
      if (containsNonAscii(cleanText)) {
        return { ok: false, reason: 'non_ascii' };
      }

      items.push({ id: itemId, title: itemTitle, text: cleanText });
    }

    validatedPacks.push({
      id,
      title,
      createdAt: normalizeCreatedAt(rp.createdAt, now),
      splitPreset: normalizeSplitPreset(rp.splitPreset),
      nextSeq: rp.nextSeq,
      items,
    });
  }

  const usedPackIds = new Set<string>([BUILTIN_FINANCE_PACK_ID]);
  const usedPassageIds = new Set<string>(BUILTIN_ID_SET);
  for (const existing of existingPacks) {
    usedPackIds.add(existing.id);
    for (const item of existing.items) {
      usedPassageIds.add(item.id);
    }
  }

  const imported: CustomPack[] = [];
  for (const vp of validatedPacks) {
    let needsRemap = usedPackIds.has(vp.id);
    if (!needsRemap) {
      const seenInPack = new Set<string>();
      for (const item of vp.items) {
        if (usedPassageIds.has(item.id) || seenInPack.has(item.id)) {
          needsRemap = true;
          break;
        }
        seenInPack.add(item.id);
      }
    }

    // Untrusted backup guard: always reset imported passage zh to '' per custom pack spec.
    if (needsRemap) {
      let targetPackId: string;
      do {
        targetPackId = createPackId(now);
      } while (usedPackIds.has(targetPackId));
      usedPackIds.add(targetPackId);

      let seq = 1;
      const remappedItems: CustomPassage[] = vp.items.map((item) => {
        let newId = createPassageId(targetPackId, seq);
        while (usedPassageIds.has(newId)) {
          seq += 1;
          newId = createPassageId(targetPackId, seq);
        }
        seq += 1;
        usedPassageIds.add(newId);
        return {
          id: newId,
          title: item.title,
          text: item.text,
          zh: '',
        };
      });

      imported.push({
        id: targetPackId,
        title: vp.title,
        createdAt: vp.createdAt,
        splitPreset: vp.splitPreset,
        nextSeq: seq,
        items: remappedItems,
      });
    } else {
      usedPackIds.add(vp.id);
      const preservedItems: CustomPassage[] = vp.items.map((item) => {
        usedPassageIds.add(item.id);
        return {
          id: item.id,
          title: item.title,
          text: item.text,
          zh: '',
        };
      });

      imported.push({
        id: vp.id,
        title: vp.title,
        createdAt: vp.createdAt,
        splitPreset: vp.splitPreset,
        nextSeq: computeNextSeq(vp.id, preservedItems, vp.nextSeq),
        items: preservedItems,
      });
    }
  }

  return {
    ok: true,
    imported,
    nextPacks: [...existingPacks, ...imported],
  };
}
