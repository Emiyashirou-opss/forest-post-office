import { describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_FINANCE_PACK_ID,
  MAX_BACKUP_CHARS,
  MAX_BACKUP_ITEMS_PER_PACK,
  MAX_BACKUP_PACKS,
  MAX_ID_LEN,
  MAX_PASSAGE_CHARS,
  MAX_TITLE_LEN,
  PACKS_STORAGE_KEY,
  PACK_BACKUP_SCHEMA,
  buildArchivePacks,
  buildBuiltinFinancePack,
  countBuiltinArchiveDone,
  countCustomArchiveDone,
  createCustomPack,
  createPackId,
  createPassageId,
  findNextPassageId,
  findPassageInPacks,
  loadCustomPacks,
  parseAndMergePacksBackup,
  saveCustomPacks,
  serializePacksBackup,
} from '../src/app/packsStorage';
import { createDefaultPersistedState, persistedReducer } from '../src/app/state';
import type { ArchiveProgressRecord, CustomPack } from '../src/core/types';
import { FINANCE_ARCHIVE } from '../src/data/financeArchive';
import type { PlatformBridge } from '../src/platform/bridge';

function createMockBridge(
  initial: Record<string, string> = {},
  options: { failWrite?: boolean } = {}
): PlatformBridge & {
  store: Map<string, string>;
  writes: Array<{ key: string; value: string }>;
} {
  const store = new Map(Object.entries(initial));
  const writes: Array<{ key: string; value: string }> = [];
  return {
    isDesktop: false,
    store,
    writes,
    loadRawState(key) {
      return store.get(key) ?? null;
    },
    saveRawState(key, value) {
      writes.push({ key, value });
      if (options.failWrite) {
        return false;
      }
      store.set(key, value);
      return true;
    },
    setWindowMeta() {},
    subscribeBossKey() {
      return () => {};
    },
    subscribeWindowBlur() {
      return () => {};
    },
  };
}

function makeProgress(overrides: Partial<ArchiveProgressRecord> = {}): ArchiveProgressRecord {
  return {
    attempts: 1,
    firstWpm: 50,
    firstAcc: 98,
    lastWpm: 50,
    lastAcc: 98,
    bestWpm: 50,
    firstAt: 1000,
    lastAt: 1000,
    ...overrides,
  };
}

describe('customPacks storage and sanitization', () => {
  it('saves and loads custom packs under PACKS_STORAGE_KEY', () => {
    const bridge = createMockBridge();
    const pack = createCustomPack(
      'Macro Notes',
      'medium',
      [
        { title: 'Part 1', text: 'First clean English sentence.' },
        { title: 'Part 2', text: 'Second clean English sentence.' },
      ],
      1700000000000
    );

    const saved = saveCustomPacks(bridge, [pack]);
    expect(saved).toEqual({ ok: true });
    expect(bridge.writes[0]?.key).toBe(PACKS_STORAGE_KEY);
    expect(PACKS_STORAGE_KEY).toBe('typing_journey_packs_v1');

    const loaded = loadCustomPacks(bridge);
    expect(loaded).toEqual([pack]);
  });

  it('returns [] when storage is missing, corrupt JSON, or non-array JSON', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      expect(loadCustomPacks(createMockBridge())).toEqual([]);
      expect(warnSpy).not.toHaveBeenCalled();

      expect(loadCustomPacks(createMockBridge({ [PACKS_STORAGE_KEY]: '{not valid json' }))).toEqual([]);
      expect(warnSpy).toHaveBeenCalledTimes(1);

      expect(loadCustomPacks(createMockBridge({ [PACKS_STORAGE_KEY]: JSON.stringify({ packs: [] }) }))).toEqual([]);
      expect(warnSpy).toHaveBeenCalledTimes(2);
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('sanitizes invalid entries, non-ASCII items, duplicate IDs, and computes safe nextSeq', () => {
    const validPackId = 'pack-1700-abcd';
    const raw = [
      null,
      'bad',
      {
        id: '__proto__',
        title: 'Reserved Pack ID',
        createdAt: 50,
        splitPreset: 'short',
        nextSeq: 2,
        items: [{ id: 'cst-res-1', title: 'Item', text: 'Should be dropped.', zh: '' }],
      },
      {
        id: BUILTIN_FINANCE_PACK_ID,
        title: 'Collision With Builtin',
        createdAt: 100,
        splitPreset: 'short',
        nextSeq: 2,
        items: [{ id: 'cst-b-1', title: 'Item', text: 'Valid English text.', zh: '' }],
      },
      {
        id: validPackId,
        title: 'Mixed Pack',
        createdAt: 200,
        splitPreset: 'invalid-preset',
        nextSeq: 1,
        items: [
          null,
          { id: 'constructor', title: 'Reserved Item ID', text: 'Should be dropped.', zh: '' },
          { id: 'bad\x00id', title: 'Control Char ID', text: 'Should be dropped.', zh: '' },
          { id: 'fin-001', title: 'Builtin ID', text: 'Should be dropped.', zh: '' },
          { id: `cst-${validPackId}-5`, title: 'Valid High Seq', text: 'Line one\n\tline two.', zh: '' },
          { id: `cst-${validPackId}-5`, title: 'Duplicate ID', text: 'Should be dropped.', zh: '' },
          { id: `cst-${validPackId}-6`, title: 'Non ASCII', text: 'Price is €100 today.', zh: '' },
          { id: `cst-${validPackId}-7`, title: 'Empty Text', text: '   \n\t  ', zh: '' },
          { id: `cst-${validPackId}-99999999999999999999999`, title: 'Huge Suffix', text: 'Safe text.', zh: '' },
        ],
      },
      {
        id: 'pack-unsafe-nextseq',
        title: 'Unsafe NextSeq Pack',
        createdAt: -999,
        splitPreset: 'short',
        nextSeq: 1e308,
        items: [{ id: 'cst-pack-unsafe-nextseq-2', title: 'Safe Item', text: 'Clean English.', zh: '' }],
      },
      {
        id: 'pack-empty-after-sanitize',
        title: 'Only Bad Items',
        createdAt: 300,
        splitPreset: 'long',
        nextSeq: 2,
        items: [{ id: 'cst-bad-1', title: 'Chinese', text: '中文内容', zh: '' }],
      },
      {
        id: validPackId,
        title: 'Duplicate Pack ID',
        createdAt: 400,
        splitPreset: 'short',
        nextSeq: 2,
        items: [{ id: 'cst-dup-1', title: 'Dup Pack Item', text: 'Valid text.', zh: '' }],
      },
    ];

    const loaded = loadCustomPacks(createMockBridge({ [PACKS_STORAGE_KEY]: JSON.stringify(raw) }));
    expect(loaded).toHaveLength(2);
    expect(loaded[0]).toEqual({
      id: validPackId,
      title: 'Mixed Pack',
      createdAt: 200,
      splitPreset: 'medium',
      nextSeq: 6,
      items: [
        {
          id: `cst-${validPackId}-5`,
          title: 'Valid High Seq',
          text: 'Line one line two.',
          zh: '',
        },
        {
          id: `cst-${validPackId}-99999999999999999999999`,
          title: 'Huge Suffix',
          text: 'Safe text.',
          zh: '',
        },
      ],
    });
    expect(loaded[1]).toEqual({
      id: 'pack-unsafe-nextseq',
      title: 'Unsafe NextSeq Pack',
      createdAt: 0,
      splitPreset: 'short',
      nextSeq: 3,
      items: [{ id: 'cst-pack-unsafe-nextseq-2', title: 'Safe Item', text: 'Clean English.', zh: '' }],
    });
  });

  it('returns quota failure without overwriting existing payload', () => {
    const existing = JSON.stringify([
      createCustomPack('Existing', 'short', [{ title: 'T1', text: 'Keep this pack.' }], 1),
    ]);
    const bridge = createMockBridge({ [PACKS_STORAGE_KEY]: existing }, { failWrite: true });
    const nextPack = createCustomPack('New', 'short', [{ title: 'T2', text: 'New pack text.' }], 2);

    const res = saveCustomPacks(bridge, [nextPack]);
    expect(res).toEqual({ ok: false, reason: 'quota' });
    expect(bridge.store.get(PACKS_STORAGE_KEY)).toBe(existing);
  });
});

describe('createCustomPack and ID generators', () => {
  it('generates distinct pack IDs within the same millisecond and formatted passage IDs', () => {
    const id1 = createPackId(1700000000000);
    const id2 = createPackId(1700000000000);
    expect(id1).toMatch(/^pack-1700000000000-[a-z0-9]{4,}$/);
    expect(id2).toMatch(/^pack-1700000000000-[a-z0-9]{4,}$/);
    expect(id1).not.toBe(id2);
    expect(createPassageId(id1, 3)).toBe(`cst-${id1}-3`);
  });

  it('collapses stray whitespace/newlines safely and sets nextSeq', () => {
    const pack = createCustomPack(
      '  美联储纪要  ',
      'long',
      [
        { title: '  Intro  ', text: 'Line one\r\n\t  line two.\nLine three.' },
        { title: 'Body', text: 'Second   passage\ntext.' },
      ],
      123456
    );
    expect(pack.title).toBe('美联储纪要');
    expect(pack.createdAt).toBe(123456);
    expect(pack.splitPreset).toBe('long');
    expect(pack.nextSeq).toBe(3);
    expect(pack.items[0].title).toBe('Intro');
    expect(pack.items[0].text).toBe('Line one line two. Line three.');
    expect(pack.items[0].zh).toBe('');
    expect(pack.items[1].id).toBe(createPassageId(pack.id, 2));
    expect(pack.items[1].text).toBe('Second passage text.');
  });

  it('rejects empty item list, empty normalized text, euro sign, and Chinese text', () => {
    expect(() => createCustomPack('Empty', 'short', [])).toThrow();
    expect(() => createCustomPack('Blank', 'short', [{ title: 'A', text: '  \n\t ' }])).toThrow();
    expect(() => createCustomPack('Euro', 'short', [{ title: 'A', text: 'Cost is €50.' }])).toThrow();
    expect(() => createCustomPack('CJK', 'short', [{ title: 'A', text: 'Hello 世界' }])).toThrow();
  });
});

describe('backup serialization and safe merge', () => {
  it('round-trips clean backup preserving IDs when there are no conflicts', () => {
    const pack = createCustomPack(
      'Earnings Call',
      'short',
      [{ title: 'Q4', text: 'Revenue expanded steadily.\nMargins improved.' }],
      1700000001000
    );
    const json = serializePacksBackup([pack], 1700000002000);
    const parsed = JSON.parse(json);
    expect(parsed.schema).toBe(PACK_BACKUP_SCHEMA);
    expect(PACK_BACKUP_SCHEMA).toBe('typing-journey-pack-v1');
    expect(parsed.exportedAt).toBe(1700000002000);

    const res = parseAndMergePacksBackup(json, [], 1700000003000);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.imported).toEqual([pack]);
    expect(res.nextPacks).toEqual([pack]);
  });

  it('remaps conflicting pack ID and item IDs as a copy without overwriting existing pack', () => {
    const existing = createCustomPack(
      'Original',
      'medium',
      [{ title: 'Old Item', text: 'Original passage text.' }],
      100
    );
    const incoming: CustomPack = {
      id: existing.id,
      title: 'Updated Copy',
      createdAt: 200,
      splitPreset: 'short',
      nextSeq: 3,
      items: [
        { id: existing.items[0].id, title: 'Copy 1', text: 'First copied text.', zh: '' },
        { id: createPassageId(existing.id, 2), title: 'Copy 2', text: 'Second copied text.', zh: '' },
      ],
    };

    const json = serializePacksBackup([incoming], 300);
    const res = parseAndMergePacksBackup(json, [existing], 400);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.nextPacks).toHaveLength(2);
    expect(res.nextPacks[0]).toEqual(existing);
    const imported = res.imported[0];
    expect(imported.id).not.toBe(existing.id);
    expect(imported.title).toBe('Updated Copy');
    expect(imported.items[0].id).toBe(createPassageId(imported.id, 1));
    expect(imported.items[1].id).toBe(createPassageId(imported.id, 2));
    expect(imported.items[0].id).not.toBe(existing.items[0].id);
    expect(imported.nextSeq).toBe(3);
  });

  it('remaps intra-pack duplicate passage IDs and cross-pack duplicates inside the same backup and against existing packs', () => {
    const existing = createCustomPack(
      'Existing Pack',
      'short',
      [{ title: 'Existing Item', text: 'Existing English text.' }],
      10
    );
    const backup = {
      schema: PACK_BACKUP_SCHEMA,
      exportedAt: 500,
      packs: [
        {
          id: 'pack-dup-items',
          title: 'Intra Dup',
          createdAt: 10,
          splitPreset: 'short',
          nextSeq: 3,
          items: [
            { id: 'cst-same-1', title: 'A', text: 'Alpha sentence.', zh: 'should clear' },
            { id: 'cst-same-1', title: 'B', text: 'Beta sentence.', zh: '' },
          ],
        },
        {
          id: 'pack-dup-items',
          title: 'Second Same Pack',
          createdAt: 20,
          splitPreset: 'short',
          nextSeq: 2,
          items: [{ id: 'cst-other-1', title: 'C', text: 'Gamma sentence.', zh: '' }],
        },
        {
          id: 'pack-distinct-cross-dup-1',
          title: 'Cross Dup A',
          createdAt: 30,
          splitPreset: 'short',
          nextSeq: 2,
          items: [{ id: 'cst-shared-cross-1', title: 'D', text: 'Delta sentence.', zh: '' }],
        },
        {
          id: 'pack-distinct-cross-dup-2',
          title: 'Cross Dup B',
          createdAt: 40,
          splitPreset: 'short',
          nextSeq: 2,
          items: [{ id: 'cst-shared-cross-1', title: 'E', text: 'Epsilon sentence.', zh: '' }],
        },
        {
          id: 'pack-distinct-hits-existing',
          title: 'Hits Existing Item',
          createdAt: 50,
          splitPreset: 'short',
          nextSeq: 2,
          items: [{ id: existing.items[0].id, title: 'F', text: 'Zeta sentence.', zh: '' }],
        },
      ],
    };

    const res = parseAndMergePacksBackup(JSON.stringify(backup), [existing], 600);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.imported).toHaveLength(5);
    const allPackIds = [existing.id, ...res.imported.map((p) => p.id)];
    expect(new Set(allPackIds).size).toBe(6);

    const allItemIds = [
      ...existing.items.map((i) => i.id),
      ...res.imported.flatMap((p) => p.items.map((item) => item.id)),
    ];
    expect(allItemIds).toHaveLength(7);
    expect(new Set(allItemIds).size).toBe(7);
    expect(res.imported[0].items[0].id).toBe(createPassageId(res.imported[0].id, 1));
    expect(res.imported[0].items[1].id).toBe(createPassageId(res.imported[0].id, 2));
    // Non-empty zh in untrusted backup is always normalized to ''
    expect(res.imported[0].items[0].zh).toBe('');
    // Distinct pack IDs sharing an item ID inside the same backup: second pack is remapped
    expect(res.imported[2].items[0].id).toBe('cst-shared-cross-1');
    expect(res.imported[3].id).not.toBe('pack-distinct-cross-dup-2');
    expect(res.imported[3].items[0].id).toBe(createPassageId(res.imported[3].id, 1));
    // Distinct pack ID colliding with an existing pack's item ID is remapped without overwriting
    expect(res.imported[4].id).not.toBe('pack-distinct-hits-existing');
    expect(res.imported[4].items[0].id).toBe(createPassageId(res.imported[4].id, 1));
    expect(res.nextPacks[0]).toEqual(existing);
  });

  it('remaps collisions with BUILTIN_FINANCE_PACK_ID and fin-001 and normalizes unsafe nextSeq/createdAt/zh', () => {
    const backup = {
      schema: PACK_BACKUP_SCHEMA,
      exportedAt: 100,
      packs: [
        {
          id: BUILTIN_FINANCE_PACK_ID,
          title: 'Pretend Builtin',
          createdAt: -10,
          splitPreset: 'short',
          nextSeq: 1e308,
          items: [{ id: 'cst-pb-1', title: 'Item 1', text: 'Clean text.', zh: 'untrusted zh' }],
        },
        {
          id: 'pack-hits-fin-001',
          title: 'Hits Fin 001',
          createdAt: 9e15,
          splitPreset: 'short',
          nextSeq: Number('99999999999999999999999'),
          items: [{ id: 'fin-001', title: 'Item 2', text: 'Another clean text.', zh: 'should strip' }],
        },
      ],
    };

    const res = parseAndMergePacksBackup(JSON.stringify(backup), [], 777);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.imported[0].id).not.toBe(BUILTIN_FINANCE_PACK_ID);
    expect(res.imported[0].createdAt).toBe(777);
    expect(res.imported[0].nextSeq).toBe(2);
    expect(res.imported[0].items[0].id).toBe(createPassageId(res.imported[0].id, 1));
    expect(res.imported[0].items[0].zh).toBe('');

    expect(res.imported[1].id).not.toBe('pack-hits-fin-001');
    expect(res.imported[1].createdAt).toBe(777);
    expect(res.imported[1].nextSeq).toBe(2);
    expect(res.imported[1].items[0].id).toBe(createPassageId(res.imported[1].id, 1));
    expect(res.imported[1].items[0].zh).toBe('');
  });

  it('rejects invalid JSON, non-object roots, invalid schema, empty packs, reserved IDs, bounds violations, and non-ASCII text', () => {
    expect(parseAndMergePacksBackup('{bad', [])).toEqual({ ok: false, reason: 'invalid_json' });
    expect(parseAndMergePacksBackup('null', [])).toEqual({ ok: false, reason: 'invalid_schema' });
    expect(parseAndMergePacksBackup('[]', [])).toEqual({ ok: false, reason: 'invalid_schema' });
    expect(parseAndMergePacksBackup('"str"', [])).toEqual({ ok: false, reason: 'invalid_schema' });
    expect(parseAndMergePacksBackup(JSON.stringify({ schema: 'wrong', packs: [] }), [])).toEqual({
      ok: false,
      reason: 'invalid_schema',
    });
    expect(
      parseAndMergePacksBackup(JSON.stringify({ schema: PACK_BACKUP_SCHEMA, exportedAt: 1, packs: [] }), [])
    ).toEqual({ ok: false, reason: 'empty' });
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'pack-non-ascii',
              title: 'Bad',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: [{ id: 'cst-na-1', title: 'Item', text: 'Yield is €5 today.', zh: '' }],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'non_ascii' });
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'pack-empty-items',
              title: 'Empty Items',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 1,
              items: [],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    // Reserved prototype ID and whitespace-only fields
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: '__proto__',
              title: 'Proto',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: [{ id: 'cst-p-1', title: 'Item', text: 'Valid.', zh: '' }],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'pack-blank-fields',
              title: '   ',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: [{ id: 'cst-bf-1', title: 'Item', text: 'Valid.', zh: '' }],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    // Oversized backup payload
    expect(parseAndMergePacksBackup('x'.repeat(MAX_BACKUP_CHARS + 1), [])).toEqual({
      ok: false,
      reason: 'invalid_schema',
    });
    // Oversized pack count
    const tooManyPacks = Array.from({ length: MAX_BACKUP_PACKS + 1 }, (_, i) => ({
      id: `pack-${i}`,
      title: `P${i}`,
      createdAt: 1,
      splitPreset: 'short',
      nextSeq: 2,
      items: [{ id: `cst-${i}-1`, title: 'Item', text: 'Valid.', zh: '' }],
    }));
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({ schema: PACK_BACKUP_SCHEMA, exportedAt: 1, packs: tooManyPacks }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    // Oversized item count per pack
    const tooManyItems = Array.from({ length: MAX_BACKUP_ITEMS_PER_PACK + 1 }, (_, i) => ({
      id: `cst-many-${i}`,
      title: `I${i}`,
      text: 'Valid.',
      zh: '',
    }));
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'pack-many-items',
              title: 'Many',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: tooManyItems,
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    // Oversized id, title, and passage text
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'p'.repeat(MAX_ID_LEN + 1),
              title: 'Long ID',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: [{ id: 'cst-ok-1', title: 'Item', text: 'Valid.', zh: '' }],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'pack-long-title',
              title: 'T'.repeat(MAX_TITLE_LEN + 1),
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: [{ id: 'cst-ok-1', title: 'Item', text: 'Valid.', zh: '' }],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
    expect(
      parseAndMergePacksBackup(
        JSON.stringify({
          schema: PACK_BACKUP_SCHEMA,
          exportedAt: 1,
          packs: [
            {
              id: 'pack-long-text',
              title: 'Long Text',
              createdAt: 1,
              splitPreset: 'short',
              nextSeq: 2,
              items: [{ id: 'cst-ok-1', title: 'Item', text: 'a'.repeat(MAX_PASSAGE_CHARS + 1), zh: '' }],
            },
          ],
        }),
        []
      )
    ).toEqual({ ok: false, reason: 'invalid_schema' });
  });
});

describe('archive packs assembly and lookup helpers', () => {
  it('places builtin finance pack first and custom packs after with cat: custom', () => {
    const custom = createCustomPack(
      'Research Pack',
      'medium',
      [
        { title: 'One', text: 'First custom paragraph.' },
        { title: 'Two', text: 'Second custom paragraph.' },
      ],
      10
    );

    const builtinOnly = buildBuiltinFinancePack('Finance Archive');
    expect(builtinOnly.id).toBe(BUILTIN_FINANCE_PACK_ID);
    expect(BUILTIN_FINANCE_PACK_ID).toBe('builtin-finance');
    expect(builtinOnly.kind).toBe('builtin');
    expect(builtinOnly.items).toHaveLength(FINANCE_ARCHIVE.length);
    expect(builtinOnly.items[0].id).toBe('fin-001');
    expect(builtinOnly.items[FINANCE_ARCHIVE.length - 1].id).toBe('fin-100');

    const packs = buildArchivePacks('Finance Archive', [custom]);
    expect(packs).toHaveLength(2);
    expect(packs[0].id).toBe(BUILTIN_FINANCE_PACK_ID);
    expect(packs[1].kind).toBe('custom');
    expect(packs[1].title).toBe('Research Pack');
    expect(packs[1].items.every((item) => item.cat === 'custom')).toBe(true);

    expect(findPassageInPacks(packs, 'fin-001')?.index).toBe(0);
    expect(findPassageInPacks(packs, custom.items[1].id)?.pack.id).toBe(custom.id);
    expect(findPassageInPacks(packs, 'missing-id')).toBeNull();

    // Next passage stays within pack and never bleeds across pack boundaries
    expect(findNextPassageId(packs, 'fin-001')).toBe('fin-002');
    expect(findNextPassageId(packs, 'fin-100')).toBeNull();
    expect(findNextPassageId(packs, custom.items[0].id)).toBe(custom.items[1].id);
    expect(findNextPassageId(packs, custom.items[1].id)).toBeNull();
    expect(findNextPassageId(packs, 'missing-id')).toBeNull();
  });
});

describe('stats isolation and archive progress reducer actions', () => {
  it('separates builtin and custom archive completion counts', () => {
    const custom1 = createCustomPack('P1', 'short', [{ title: 'A', text: 'Alpha.' }], 1);
    const custom2 = createCustomPack('P2', 'short', [{ title: 'B', text: 'Beta.' }, { title: 'C', text: 'Gamma.' }], 2);

    const archiveDone: Record<string, ArchiveProgressRecord> = {
      'fin-001': makeProgress(),
      'fin-002': makeProgress(),
      [custom1.items[0].id]: makeProgress(),
      [custom2.items[1].id]: makeProgress(),
      'orphan-custom-id': makeProgress(),
    };

    expect(countBuiltinArchiveDone(archiveDone)).toBe(2);
    expect(countCustomArchiveDone(archiveDone, [custom1, custom2])).toBe(2);
  });

  it('REMOVE_ARCHIVE_PROGRESS deletes only target IDs while keeping fin-001, keyStats, and bigramStats', () => {
    const base = createDefaultPersistedState();
    base.keyStats = { a: { hit: 10, err: 1 } };
    base.bigramStats = { th: { hit: 5, err: 2 } };
    base.archiveDone = {
      'fin-001': makeProgress(),
      'cst-p1-1': makeProgress(),
      'cst-p1-2': makeProgress(),
    };

    const next = persistedReducer(base, {
      type: 'REMOVE_ARCHIVE_PROGRESS',
      ids: ['cst-p1-1', 'cst-p1-2'],
    });
    expect(Object.keys(next.archiveDone)).toEqual(['fin-001']);
    expect(Object.keys(base.archiveDone)).toEqual(['fin-001', 'cst-p1-1', 'cst-p1-2']);
    expect(next.keyStats).toEqual(base.keyStats);
    expect(next.bigramStats).toEqual(base.bigramStats);

    expect(persistedReducer(base, { type: 'REMOVE_ARCHIVE_PROGRESS', ids: [] })).toBe(base);
    expect(persistedReducer(base, { type: 'REMOVE_ARCHIVE_PROGRESS', ids: ['missing-id'] })).toBe(base);
  });

  it('RESET_STATS clears archiveDone', () => {
    const base = createDefaultPersistedState();
    base.archiveDone = {
      'fin-001': makeProgress(),
      'cst-p1-1': makeProgress(),
    };
    const next = persistedReducer(base, { type: 'RESET_STATS' });
    expect(next.archiveDone).toEqual({});
  });
});
