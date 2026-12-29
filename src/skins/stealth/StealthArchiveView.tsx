import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { BUILTIN_FINANCE_PACK_ID, MAX_BACKUP_CHARS } from '../../app/packsStorage';
import { countWords } from '../../core/textProcessor';
import { MESSAGES, fmt } from '../../i18n';
import { StealthImportModal } from './StealthImportModal';

interface NoticeState {
  kind: 'ok' | 'err';
  text: string;
}

export const StealthArchiveView: React.FC = () => {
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
    setView,
  } = useApp();

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].stealth.archive;
  const ap = MESSAGES[locale].archivePack;

  const [selectedPackId, setSelectedPackId] = useState<string>(BUILTIN_FINANCE_PACK_ID);
  const [query, setQuery] = useState('');
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const selectPack = (packId: string, clearNotice = true) => {
    setSelectedPackId(packId);
    setQuery('');
    setOnlyTodo(false);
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
    return selectedPack.items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item, idx }) => {
        if (onlyTodo && persisted.archiveDone[item.id]) return false;
        if (!q) return true;
        const seqLabel = `#${String(idx + 1).padStart(2, '0')}`;
        return (
          item.id.toLowerCase().includes(q) ||
          seqLabel.includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.zh.toLowerCase().includes(q) ||
          item.text.toLowerCase().includes(q)
        );
      });
  }, [selectedPack, query, onlyTodo, persisted.archiveDone]);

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
  const isFiltering = Boolean(query.trim()) || onlyTodo;
  const headerSub = isFiltering
    ? `${fmt(ap.packMeta, { done: doneCount, total: totalCount })} (${filtered.length}/${totalCount})`
    : fmt(ap.packMeta, { done: doneCount, total: totalCount });

  return (
    <section>
      <div className="st-archive-layout">
        <aside className="st-pack-sidebar" aria-label={ap.packSidebarTitle}>
          <div className="st-pack-sidebar-title">{ap.packSidebarTitle}</div>
          <div className="st-pack-list">
            {archivePacks.map((pack) => {
              const pDone = doneByPackId[pack.id] ?? 0;
              const active = selectedPack?.id === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={active}
                  className={`st-pack-item ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    if (pack.id !== selectedPackId) selectPack(pack.id);
                  }}
                >
                  <span className="st-pack-item-name">{pack.title}</span>
                  <span className="st-pack-item-count">
                    {pDone}/{pack.items.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="st-pack-actions">
            <button
              type="button"
              className="st-link-btn is-primary"
              onClick={() => setImportOpen(true)}
            >
              {ap.newPackBtn}
            </button>
            <button type="button" className="st-link-btn" onClick={() => handleExport()}>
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
              className="st-link-btn"
              onClick={() => backupInputRef.current?.click()}
            >
              {ap.importBackupBtn}
            </button>
          </div>
        </aside>

        <div className="st-pack-main">
          <div className="st-view-head st-pack-main-head">
            <div style={{ minWidth: 0 }}>
              <h1 className="st-view-title st-pack-main-title">
                <span>{selectedPack?.title ?? ap.builtinTitle}</span>
                {isCustomPack && <span className="st-tag is-stream">{ap.customBadge}</span>}
              </h1>
              <p className="st-view-sub">{headerSub}</p>
            </div>
            <div className="st-pack-head-btns">
              {selectedCustomPack && (
                <>
                  <button type="button" className="st-link-btn" onClick={handleRenamePack}>
                    {ap.renameBtn}
                  </button>
                  <button
                    type="button"
                    className="st-link-btn"
                    onClick={() => handleExport(selectedCustomPack.id)}
                  >
                    {ap.exportPackBtn}
                  </button>
                  <button
                    type="button"
                    className="st-link-btn is-danger"
                    onClick={handleDeletePack}
                  >
                    {ap.deletePackBtn}
                  </button>
                </>
              )}
              <button type="button" className="st-link-btn" onClick={() => setView('checklist')}>
                {t.backBtn}
              </button>
            </div>
          </div>

          {notice && (
            <div
              className={`st-notice ${notice.kind === 'err' ? 'is-err' : 'is-ok'}`}
              role="status"
            >
              <span>{notice.text}</span>
              <button
                type="button"
                className="st-nav-close"
                aria-label={MESSAGES[locale].importModal.closeAria}
                onClick={() => setNotice(null)}
              >
                ×
              </button>
            </div>
          )}

          <div className="st-filter-bar">
            <input
              type="search"
              className="st-search-input"
              aria-label={t.searchPlaceholder}
              placeholder={t.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <label className="st-rcheck">
              <input
                type="checkbox"
                checked={onlyTodo}
                onChange={(e) => setOnlyTodo(e.target.checked)}
              />
              <span>{t.onlyTodo}</span>
            </label>
          </div>

          <div className="st-table-wrap">
            <table className="st-table st-pack-table">
              <thead>
                <tr>
                  <th style={{ width: isCustomPack ? 42 : 54 }}>{t.thId}</th>
                  <th>{t.thTitle}</th>
                  <th className="is-num" style={{ width: 46 }}>
                    {t.thWords}
                  </th>
                  <th className="is-num" style={{ width: 44 }}>
                    {t.thAttempts}
                  </th>
                  <th className="is-num" style={{ width: 64 }}>
                    {t.thFirstWpm}
                  </th>
                  <th className="is-num" style={{ width: 64 }}>
                    {t.thBestWpm}
                  </th>
                  <th className="is-center" style={{ width: isCustomPack ? 96 : 56 }}>
                    {t.thAction}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      style={{ textAlign: 'center', color: '#5f6368', padding: '24px 10px' }}
                    >
                      {isCustomPack && (selectedPack?.items.length ?? 0) === 0
                        ? ap.emptyCustom
                        : t.empty}
                    </td>
                  </tr>
                ) : (
                  filtered.map(({ item, idx }) => {
                    const st = persisted.archiveDone[item.id];
                    const code = isCustomPack
                      ? `#${String(idx + 1).padStart(2, '0')}`
                      : item.id;
                    const previewSource = isCustomPack || locale === 'en' ? item.text : item.zh;
                    const preview =
                      previewSource.length > 92
                        ? `${previewSource.slice(0, 92)}…`
                        : previewSource;
                    return (
                      <tr
                        key={item.id}
                        className="st-archive-row"
                        onClick={() => startArchivePassage(item.id)}
                      >
                        <td style={{ color: '#5f6368', fontSize: 11 }}>{code}</td>
                        <td>
                          <div className="st-pack-row-title">{item.title}</div>
                          <div className="st-pack-row-preview">{preview}</div>
                        </td>
                        <td className="is-num">{countWords(item.text)}</td>
                        <td className="is-num">{st ? st.attempts : 0}</td>
                        <td className="is-num">{st && st.firstWpm > 0 ? st.firstWpm : '--'}</td>
                        <td className="is-num">{st && st.bestWpm > 0 ? st.bestWpm : '--'}</td>
                        <td className="is-center">
                          <div className="st-row-actions">
                            <button
                              type="button"
                              className="st-link-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                startArchivePassage(item.id);
                              }}
                            >
                              {st ? t.btnRetry : t.btnStart}
                            </button>
                            {isCustomPack && (
                              <button
                                type="button"
                                className="st-link-btn is-danger"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeletePassage(item.id, item.title);
                                }}
                              >
                                {ap.deletePassageBtn}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {importOpen && (
        <StealthImportModal
          onClose={() => setImportOpen(false)}
          onComplete={(packId) => {
            setImportOpen(false);
            selectPack(packId);
          }}
        />
      )}
    </section>
  );
};
