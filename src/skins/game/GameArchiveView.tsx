import React, { useEffect, useMemo, useRef, useState } from 'react';
import deskInteriorUrl from '../../assets/pixel/scenes-optimized/desk-interior.webp';
import { useApp } from '../../app/AppContext';
import { BUILTIN_FINANCE_PACK_ID, MAX_BACKUP_CHARS } from '../../app/packsStorage';
import { MESSAGES, fmt } from '../../i18n';
import { GameImportModal } from './GameImportModal';
import { PixelBook, PixelSealStamp } from './PixelSprites';

type FilterMode = 'all' | 'todo' | 'done';

interface NoticeState {
  kind: 'ok' | 'err';
  text: string;
}

export const GameArchiveView: React.FC = () => {
  const {
    persisted,
    archivePacks,
    customPacks,
    renameCustomPack,
    deleteCustomPack,
    deleteCustomPassage,
    exportPacksBackup,
    importPacksBackup,
    startArchivePassage,
  } = useApp();

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].game.archive;
  const ap = MESSAGES[locale].archivePack;

  const [selectedPackId, setSelectedPackId] = useState<string>(BUILTIN_FINANCE_PACK_ID);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [importOpen, setImportOpen] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const selectPack = (packId: string, clearNotice = true) => {
    setSelectedPackId(packId);
    setQuery('');
    setFilter('all');
    if (clearNotice) {
      setNotice(null);
    }
  };

  useEffect(() => {
    if (!archivePacks.some((p) => p.id === selectedPackId)) {
      selectPack(BUILTIN_FINANCE_PACK_ID);
    }
  }, [archivePacks, selectedPackId]);

  const doneByPackId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const pack of archivePacks) {
      let count = 0;
      for (const item of pack.items) {
        if (persisted.archiveDone[item.id]) count += 1;
      }
      map[pack.id] = count;
    }
    return map;
  }, [archivePacks, persisted.archiveDone]);

  const selectedPack = useMemo(
    () => archivePacks.find((p) => p.id === selectedPackId) ?? archivePacks[0],
    [archivePacks, selectedPackId]
  );

  const selectedCustomPack = useMemo(
    () =>
      selectedPack?.kind === 'custom'
        ? customPacks.find((p) => p.id === selectedPack.id) ?? null
        : null,
    [selectedPack, customPacks]
  );

  const doneCount = selectedPack ? (doneByPackId[selectedPack.id] ?? 0) : 0;

  const filtered = useMemo(() => {
    if (!selectedPack) return [];
    const q = query.trim().toLowerCase();
    return selectedPack.items.filter((item) => {
      const done = Boolean(persisted.archiveDone[item.id]);
      if (filter === 'todo' && done) return false;
      if (filter === 'done' && !done) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.text.toLowerCase().includes(q);
    });
  }, [selectedPack, query, filter, persisted.archiveDone]);

  const handleExport = (packId?: string) => {
    const res = exportPacksBackup(packId);
    if (!res.ok) {
      setNotice({ kind: 'err', text: ap.backupEmptyExport });
      return;
    }
    setNotice({ kind: 'ok', text: fmt(ap.backupExported, { count: res.count }) });
  };

  const handleBackupChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.currentTarget;
    const file = inputEl.files?.[0];
    if (!file) {
      inputEl.value = '';
      return;
    }
    try {
      if (file.size > MAX_BACKUP_CHARS * 4) {
        setNotice({ kind: 'err', text: ap.backupErrInvalid });
        return;
      }
      let raw: string;
      try {
        const buf = await file.arrayBuffer();
        raw = new TextDecoder('utf-8', { fatal: true }).decode(buf);
      } catch {
        setNotice({ kind: 'err', text: ap.backupErrRead });
        return;
      }
      const res = importPacksBackup(raw);
      if (res.ok) {
        selectPack(res.firstPackId);
        setNotice({ kind: 'ok', text: fmt(ap.backupImported, { count: res.count }) });
      } else {
        const errText =
          res.reason === 'invalid_json' || res.reason === 'invalid_schema'
            ? ap.backupErrInvalid
            : res.reason === 'empty'
              ? ap.backupErrEmpty
              : res.reason === 'non_ascii'
                ? ap.backupErrNonAscii
                : ap.quotaErr;
        setNotice({ kind: 'err', text: errText });
      }
    } finally {
      inputEl.value = '';
    }
  };

  const handleRenamePack = () => {
    if (!selectedCustomPack) return;
    const next = window.prompt(ap.renamePrompt, selectedCustomPack.title);
    if (next === null) return;
    const trimmed = next.trim();
    if (!trimmed) {
      setNotice({ kind: 'err', text: MESSAGES[locale].importModal.errSaveInvalid });
      return;
    }
    const res = renameCustomPack(selectedCustomPack.id, trimmed);
    if (!res.ok) {
      setNotice({
        kind: 'err',
        text: res.reason === 'quota' ? ap.quotaErr : MESSAGES[locale].importModal.errSaveInvalid,
      });
    }
  };

  const handleDeletePack = () => {
    if (!selectedCustomPack) return;
    const ok = window.confirm(
      fmt(ap.deletePackConfirm, {
        title: selectedCustomPack.title,
        count: selectedCustomPack.items.length,
      })
    );
    if (!ok) return;
    const res = deleteCustomPack(selectedCustomPack.id);
    if (!res.ok) {
      setNotice({ kind: 'err', text: ap.quotaErr });
      return;
    }
    selectPack(BUILTIN_FINANCE_PACK_ID);
  };

  const handleDeletePassage = (passageId: string, passageTitle: string) => {
    if (!selectedCustomPack) return;
    const ok = window.confirm(fmt(ap.deletePassageConfirm, { title: passageTitle }));
    if (!ok) return;
    const res = deleteCustomPassage(selectedCustomPack.id, passageId);
    if (!res.ok) {
      setNotice({ kind: 'err', text: ap.quotaErr });
      return;
    }
    if (res.deletedPack) {
      selectPack(BUILTIN_FINANCE_PACK_ID);
    }
  };

  const isCustomPack = selectedPack?.kind === 'custom';
  const totalCount = selectedPack?.items.length ?? 0;
  const headerTitle = isCustomPack ? selectedPack.title : t.title;
  const listAriaLabel = isCustomPack ? selectedPack.title : t.listAria;

  return (
    <div className="gm-ledger-screen">
      <img src={deskInteriorUrl} alt="" className="gm-scene-bg" draggable={false} />
      <div className="gm-scene-scrim" />

      <div className="gm-ledger-inner">
        <header className="px-wood-panel gm-ledger-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <PixelBook size={26} />
            <div style={{ minWidth: 0 }}>
              <h1 className="gm-ledger-title">{headerTitle}</h1>
              <p className="gm-ledger-sub">
                {fmt(t.sub, { done: doneCount, total: totalCount })}
              </p>
            </div>
          </div>
          <span className="gm-mailbag-tag">{isCustomPack ? ap.customBadge : t.badge}</span>
        </header>

        <section className="px-parch-panel px-rivets gm-panel-pad gm-archive-panel">
          <div className="gm-pack-strip">
            <div className="gm-pack-chips">
              {archivePacks.map((pack) => {
                const active = selectedPack?.id === pack.id;
                const label = pack.kind === 'builtin' ? ap.builtinGameTitle : pack.title;
                const pDone = doneByPackId[pack.id] ?? 0;
                return (
                  <button
                    key={pack.id}
                    type="button"
                    aria-pressed={active}
                    className={`px-btn ${active ? 'px-btn-green' : ''}`}
                    onClick={() => {
                      if (pack.id !== selectedPackId) selectPack(pack.id);
                    }}
                  >
                    <span className="gm-pack-chip-label">{label}</span>
                    <span className="gm-pack-chip-count">
                      {pDone}/{pack.items.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="gm-pack-io-actions">
              <button
                type="button"
                className="px-btn px-btn-primary"
                onClick={() => setImportOpen(true)}
              >
                {ap.newPackGameBtn}
              </button>
              <button type="button" className="px-btn" onClick={() => handleExport()}>
                {ap.exportAllBtn}
              </button>
              <input
                ref={backupInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleBackupChange}
              />
              <button
                type="button"
                className="px-btn"
                onClick={() => backupInputRef.current?.click()}
              >
                {ap.importBackupBtn}
              </button>
            </div>
          </div>

          {selectedCustomPack && (
            <div className="gm-pack-manage">
              <div className="gm-pack-manage-info">
                <span className="gm-pack-manage-name">{selectedCustomPack.title}</span>
                <span className="gm-pack-manage-meta">
                  {fmt(ap.packMeta, { done: doneCount, total: totalCount })}
                </span>
              </div>
              <div className="gm-pack-manage-btns">
                <button
                  type="button"
                  className="px-btn px-btn-sm"
                  onClick={handleRenamePack}
                >
                  {ap.renameBtn}
                </button>
                <button
                  type="button"
                  className="px-btn px-btn-sm px-btn-sky"
                  onClick={() => handleExport(selectedCustomPack.id)}
                >
                  {ap.exportPackBtn}
                </button>
                <button
                  type="button"
                  className="px-btn px-btn-sm px-btn-primary"
                  onClick={handleDeletePack}
                >
                  {ap.deletePackBtn}
                </button>
              </div>
            </div>
          )}

          {notice && (
            <div
              className={`gm-notice ${notice.kind === 'err' ? 'is-err' : 'is-ok'}`}
              role="status"
            >
              <span>{notice.text}</span>
              <button
                type="button"
                className="px-btn px-btn-sm px-btn-round"
                aria-label={MESSAGES[locale].importModal.closeAria}
                onClick={() => setNotice(null)}
              >
                ×
              </button>
            </div>
          )}

          <div className="gm-archive-toolbar">
            <input
              type="text"
              className="gm-px-input"
              aria-label={t.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
            />
            <button
              type="button"
              aria-pressed={filter === 'all'}
              className={`px-btn ${filter === 'all' ? 'px-btn-primary' : ''}`}
              onClick={() => setFilter('all')}
            >
              {fmt(t.filterAll, { count: totalCount })}
            </button>
            <button
              type="button"
              aria-pressed={filter === 'todo'}
              className={`px-btn ${filter === 'todo' ? 'px-btn-primary' : ''}`}
              onClick={() => setFilter('todo')}
            >
              {t.filterTodo}
            </button>
            <button
              type="button"
              aria-pressed={filter === 'done'}
              className={`px-btn ${filter === 'done' ? 'px-btn-primary' : ''}`}
              onClick={() => setFilter('done')}
            >
              {fmt(t.filterDone, { count: doneCount })}
            </button>
          </div>
        </section>

        <section className="gm-archive-grid" aria-label={listAriaLabel}>
          {filtered.length === 0 ? (
            <div className="px-parch-panel gm-archive-empty">
              {isCustomPack && totalCount === 0
                ? ap.emptyCustom
                : totalCount > 0
                  ? MESSAGES[locale].stealth.archive.empty
                  : ap.emptyPackSub}
            </div>
          ) : (
            filtered.map((item) => {
              const rec = persisted.archiveDone[item.id];
              const meta = rec
                ? fmt(rec.attempts === 1 ? t.cardDoneOne : t.cardDone, {
                    attempts: rec.attempts,
                    best: rec.bestWpm,
                    first: rec.firstWpm,
                  })
                : fmt(t.cardTodo, { len: item.text.length });

              if (!isCustomPack) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="gm-archive-card"
                    onClick={() => startArchivePassage(item.id)}
                  >
                    <div className="gm-archive-card-text">
                      <div className="gm-archive-title">{item.title}</div>
                      <div className="gm-archive-meta">{meta}</div>
                    </div>
                    {rec ? (
                      <PixelSealStamp size={22} color="#3f7d47" />
                    ) : (
                      <span className="gm-kind-pill">{t.pillExt}</span>
                    )}
                  </button>
                );
              }

              return (
                <div key={item.id} className="gm-archive-card-wrap">
                  <button
                    type="button"
                    className="gm-archive-card"
                    onClick={() => startArchivePassage(item.id)}
                  >
                    <div className="gm-archive-card-text">
                      <div className="gm-archive-title">{item.title}</div>
                      <div className="gm-archive-meta">{meta}</div>
                    </div>
                    {rec ? (
                      <PixelSealStamp size={22} color="#3f7d47" />
                    ) : (
                      <span className="gm-kind-pill">{ap.customBadge}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="px-btn px-btn-sm px-btn-primary gm-card-del"
                    aria-label={`${ap.deletePassageBtn}: ${item.title}`}
                    title={ap.deletePassageBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePassage(item.id, item.title);
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </section>
      </div>

      {importOpen && (
        <GameImportModal
          onClose={() => setImportOpen(false)}
          onComplete={(packId) => {
            setImportOpen(false);
            selectPack(packId);
          }}
        />
      )}
    </div>
  );
};
