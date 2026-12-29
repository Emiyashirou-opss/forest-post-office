import React, { useCallback, useMemo, useState } from 'react';
import { useApp } from '../../app/AppContext';
import type { ActiveView, Locale, StealthTheme } from '../../core/types';
import type { GlossaryEntry } from '../../data/glossary';
import { LEVELS } from '../../data/levels';
import { MESSAGES, fmt } from '../../i18n';
import { DecoyReport } from './DecoyReport';
import { StageChecklist } from './StageChecklist';
import { StealthArchiveView } from './StealthArchiveView';
import { StealthStatsPanel } from './StealthStatsPanel';
import { StealthTypingView } from './StealthTypingView';
import './stealth.css';

const VIEW_PAGE_NUM: Record<ActiveView, number> = {
  decoy: 1,
  title: 1,
  checklist: 2,
  map: 2,
  typing: 3,
  archive: 4,
  stats: 5,
};

export const StealthShell: React.FC = () => {
  const {
    persisted,
    activeView,
    activeSession,
    typing,
    metrics,
    setSkin,
    setView,
    updatePrefs,
    restartSession,
    toggleSessionPause,
    shortcutHelpOpen,
    setShortcutHelpOpen,
    triggerBossKey,
  } = useApp();

  const [activeTabIdx, setActiveTabIdx] = useState<number>(1);
  const [glossaryState, setGlossaryState] = useState<{
    entry: GlossaryEntry | null;
    rawWord: string;
  } | null>(null);

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].stealth;
  const isWps = persisted.prefs.stealthTheme === 'wps';

  const progressTotals = useMemo(() => {
    let cleared = 0;
    let totalStars = 0;
    for (const lvl of LEVELS) {
      const p = persisted.progress[lvl.id];
      if (p && p.stars >= 1) {
        cleared++;
        totalStars += p.stars;
      }
    }
    return {
      cleared,
      totalLevels: LEVELS.length,
      totalStars,
      maxStars: LEVELS.length * 3,
    };
  }, [persisted.progress]);

  const handleGlossaryLookup = useCallback((entry: GlossaryEntry | null, rawWord: string) => {
    setGlossaryState({ entry, rawWord });
  }, []);

  const handleTabClick = (idx: number) => {
    setActiveTabIdx(idx);
    if (idx === 0) setView('decoy');
    else if (idx === 6) setView('checklist');
    else if (idx === 5) setView('archive');
    else if (idx === 7) setView('stats');
  };

  const canPause = Boolean(typing && typing.started && !typing.finished && activeView === 'typing');
  const isChecklistActive = activeView === 'checklist' || activeView === 'map';

  return (
    <div className={isWps ? 'skin-stealth theme-wps' : 'skin-stealth'}>
      {/* Authentic Office Title Bar */}
      <header className="st-titlebar">
        <div className="st-title-left">
          <span className="st-app-badge" aria-hidden="true">
            W
          </span>
          <div className="st-qat">
            <button
              type="button"
              className="st-qat-btn"
              title={t.autoSaveTitle}
              aria-label={t.autoSaveAria}
              onClick={() => setView('decoy')}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M2.5 2.5h9l2 2v9h-11z" />
                <path d="M5 2.5v4h6v-4M5 13.5v-4h6v4" />
              </svg>
            </button>
            <button
              type="button"
              className="st-qat-btn"
              title={t.bossKeyTitle}
              aria-label={t.bossKeyAria}
              onClick={triggerBossKey}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M6.5 3.5L2.5 7.5l4 4" />
                <path d="M2.5 7.5h7a4 4 0 0 1 0 8" />
              </svg>
            </button>
          </div>
          <span className="st-title-doc">{isWps ? t.docTitleWps : t.docTitleWord}</span>
        </div>

        <div className="st-title-right">
          <span className="st-user-chip">
            <span className="st-user-avatar" aria-hidden="true">
              U
            </span>
            <span>User</span>
          </span>
          <span className="st-win-controls" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.1">
              <line x1="1" y1="5" x2="9" y2="5" />
            </svg>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1">
              <rect x="1.2" y="1.2" width="7.6" height="7.6" />
            </svg>
            <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.1">
              <line x1="1.5" y1="1.5" x2="8.5" y2="8.5" />
              <line x1="8.5" y1="1.5" x2="1.5" y2="8.5" />
            </svg>
          </span>
        </div>
      </header>

      {/* Ribbon Tabs Row */}
      <nav className="st-ribbon-tabs" aria-label={t.ribbonAria}>
        {t.ribbonTabs.map((tab, idx) => {
          const isFile = idx === 0;
          const isActive = !isFile && activeTabIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              className={`st-ribbon-tab${isFile ? ' is-file' : ''}${isActive ? ' is-active' : ''}`}
              onClick={() => handleTabClick(idx)}
            >
              {tab}
            </button>
          );
        })}
      </nav>

      {/* Ribbon Toolbar (4 Groups) */}
      <div className="st-ribbon" role="toolbar" aria-label={t.ribbonAria}>
        {/* Group 1: Document Ops */}
        <div className="st-ribbon-group">
          <div className="st-ribbon-controls">
            <button
              type="button"
              className="st-rbtn"
              disabled={!activeSession}
              onClick={restartSession}
            >
              {t.btnRestart}
            </button>
            <button
              type="button"
              className="st-rbtn"
              disabled={!canPause}
              onClick={toggleSessionPause}
            >
              {typing?.paused ? t.btnResume : t.btnPauseToggle}
            </button>
            <button
              type="button"
              className={`st-rbtn${activeView === 'decoy' ? ' is-on' : ''}`}
              onClick={() => setView('decoy')}
            >
              {t.btnBackToDoc}
            </button>
          </div>
          <div className="st-ribbon-label">{t.groupDocOps}</div>
        </div>

        {/* Group 2: Layout & Prefs */}
        <div className="st-ribbon-group">
          <div className="st-ribbon-controls">
            <div className="st-ribbon-col">
              <select
                className="st-rselect"
                aria-label={t.themeSelectAria}
                value={persisted.prefs.stealthTheme}
                onChange={(e) => updatePrefs({ stealthTheme: e.target.value as StealthTheme })}
              >
                <option value="word">{t.themeWord}</option>
                <option value="wps">{t.themeWps}</option>
              </select>
              <select
                className="st-rselect"
                aria-label={t.localeSelectAria}
                value={locale}
                onChange={(e) => updatePrefs({ locale: e.target.value as Locale })}
              >
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
            </div>
            <div className="st-ribbon-col">
              <label className="st-rcheck">
                <input
                  type="checkbox"
                  checked={persisted.prefs.rememberSkin}
                  onChange={(e) => updatePrefs({ rememberSkin: e.target.checked })}
                />
                <span>{t.rememberSkin}</span>
              </label>
              <label className="st-rcheck">
                <input
                  type="checkbox"
                  checked={persisted.prefs.blurGuard}
                  onChange={(e) => updatePrefs({ blurGuard: e.target.checked })}
                />
                <span>{t.blurGuard}</span>
              </label>
            </div>
          </div>
          <div className="st-ribbon-label">{t.groupLayout}</div>
        </div>

        {/* Group 3: Font & View */}
        <div className="st-ribbon-group">
          <div className="st-ribbon-controls">
            <div className="st-font-box" aria-hidden="true">
              <div className="st-font-row">
                <span className="st-fake-select is-name">
                  <span>{t.fontName}</span>
                  <span style={{ fontSize: 9 }}>▾</span>
                </span>
                <span className="st-fake-select is-size">
                  <span>10.5</span>
                  <span style={{ fontSize: 9 }}>▾</span>
                </span>
              </div>
              <div className="st-font-row">
                <span className="st-fake-biu is-bold">B</span>
                <span className="st-fake-biu is-italic">I</span>
                <span className="st-fake-biu is-under">U</span>
              </div>
            </div>

            <button
              type="button"
              className={`st-rbtn${persisted.prefs.navOpen ? ' is-on' : ''}`}
              onClick={() => updatePrefs({ navOpen: !persisted.prefs.navOpen })}
            >
              {t.navPaneBtn}
            </button>

            <div className="st-ribbon-col">
              {locale === 'zh' && (
                <label className="st-rcheck">
                  <input
                    type="checkbox"
                    checked={persisted.prefs.showTranslation}
                    onChange={(e) => updatePrefs({ showTranslation: e.target.checked })}
                  />
                  <span>{t.showTrans}</span>
                </label>
              )}
              <label className="st-rcheck">
                <input
                  type="checkbox"
                  checked={persisted.prefs.showGlossary}
                  onChange={(e) => updatePrefs({ showGlossary: e.target.checked })}
                />
                <span>{t.showGlossary}</span>
              </label>
            </div>
          </div>
          <div className="st-ribbon-label">{t.groupFontView}</div>
        </div>

        {/* Group 4: Mode */}
        <div className="st-ribbon-group">
          <div className="st-ribbon-controls">
            <button type="button" className="st-rbtn is-primary" onClick={triggerBossKey}>
              {t.bossKeyBtn}
            </button>
            <button
              type="button"
              className="st-rbtn is-quiet"
              title={t.toGameTitle}
              onClick={() => setSkin('game')}
            >
              {t.toGameBtn}
            </button>
            <button
              type="button"
              className={`st-rbtn is-quiet${shortcutHelpOpen ? ' is-on' : ''}`}
              aria-label={MESSAGES[locale].shortcuts.btnAria}
              title={MESSAGES[locale].shortcuts.btnTitle}
              onClick={() => setShortcutHelpOpen((v) => !v)}
            >
              ?
            </button>
            <span className="st-mute-chip" aria-label={t.mutedAria}>
              {t.mutedChip}
            </span>
          </div>
          <div className="st-ribbon-label">{t.groupSafety}</div>
        </div>
      </div>

      {/* Main Body */}
      <div className="st-body">
        {persisted.prefs.navOpen && (
          <aside className="st-nav" aria-label={t.navAria}>
            <div className="st-nav-head">
              <span className="st-nav-title">{t.navTitle}</span>
              <button
                type="button"
                className="st-nav-close"
                aria-label={t.navCloseAria}
                onClick={() => updatePrefs({ navOpen: false })}
              >
                ×
              </button>
            </div>
            <div className="st-nav-section-label">{t.navHeading}</div>
            <div className="st-nav-list">
              <button
                type="button"
                className={`st-nav-item${activeView === 'decoy' ? ' is-active' : ''}`}
                onClick={() => setView('decoy')}
              >
                <span>{t.navDecoy}</span>
                <span className="st-nav-item-sub">P1</span>
              </button>
              <button
                type="button"
                className={`st-nav-item${isChecklistActive ? ' is-active' : ''}`}
                onClick={() => setView('checklist')}
              >
                <span>{t.navChecklist}</span>
                <span className="st-nav-item-sub">P2</span>
              </button>
              <button
                type="button"
                className={`st-nav-item${activeView === 'archive' ? ' is-active' : ''}`}
                onClick={() => setView('archive')}
              >
                <span>{t.navArchive}</span>
                <span className="st-nav-item-sub">P4</span>
              </button>
              <button
                type="button"
                className={`st-nav-item${activeView === 'stats' ? ' is-active' : ''}`}
                onClick={() => setView('stats')}
              >
                <span>{t.navStats}</span>
                <span className="st-nav-item-sub">P5</span>
              </button>
            </div>

            {activeView !== 'decoy' && activeSession && typing && !typing.finished && (
              <button
                type="button"
                className="st-nav-typing-pill"
                onClick={() => setView('typing')}
              >
                <div className="st-nav-typing-title">
                  {fmt(t.navTypingTitle, { title: activeSession.title })}
                </div>
                <div className="st-nav-typing-meta">
                  {fmt(t.navTypingMeta, {
                    pct: Math.round(metrics.progress * 100),
                    wpm: metrics.wpm,
                  })}
                </div>
              </button>
            )}

            <div className="st-nav-spacer" />

            <div className="st-sidebar-card">
              <div className="st-sidebar-card-title">
                <span>{t.glossaryTitle}</span>
                <span style={{ fontSize: 10.5, fontWeight: 400, color: '#6b7280' }}>
                  {persisted.prefs.showGlossary ? t.glossaryOn : t.glossaryOff}
                </span>
              </div>
              {!persisted.prefs.showGlossary ? (
                <div className="st-glossary-empty">{t.glossaryDisabled}</div>
              ) : glossaryState?.entry ? (
                <div>
                  <div>
                    <span className="st-glossary-term">{glossaryState.entry.term}</span>
                    {glossaryState.entry.lemma !== glossaryState.entry.term.toLowerCase() && (
                      <span className="st-glossary-lemma">({glossaryState.entry.lemma})</span>
                    )}
                  </div>
                  <div className="st-glossary-meaning">{glossaryState.entry.meaning}</div>
                </div>
              ) : glossaryState?.rawWord ? (
                <div className="st-glossary-empty">
                  {fmt(t.glossaryNotFound, { word: glossaryState.rawWord })}
                </div>
              ) : (
                <div className="st-glossary-empty">{t.glossaryEmpty}</div>
              )}
            </div>

            <div className="st-sidebar-card">
              <div className="st-sidebar-card-title">{t.summaryTitle}</div>
              <div className="st-summary-row">
                <span>{t.summaryView}</span>
                <span className="st-summary-val">{t.viewLabels[activeView]}</span>
              </div>
              <div className="st-summary-row">
                <span>{t.summaryWpm}</span>
                <span className="st-summary-val">
                  {activeView === 'typing' && typing ? `${metrics.wpm} WPM` : '--'}
                </span>
              </div>
              <div className="st-summary-row">
                <span>{t.summaryAcc}</span>
                <span className="st-summary-val">
                  {activeView === 'typing' && typing ? `${metrics.acc.toFixed(1)}%` : '--'}
                </span>
              </div>
              <div className="st-summary-row">
                <span>{t.summaryCleared}</span>
                <span className="st-summary-val">
                  {progressTotals.cleared} / {progressTotals.totalLevels}
                </span>
              </div>
              <div className="st-summary-row">
                <span>{t.summaryStars}</span>
                <span className="st-summary-val">
                  {progressTotals.totalStars} / {progressTotals.maxStars}
                </span>
              </div>
            </div>
          </aside>
        )}

        {/* Main Scrollable Desk */}
        <main className="st-desk">
          <div className="st-paper">
            <div className="st-paper-header">
              <span>{t.paperHeaderLeft}</span>
              <span>{t.paperHeaderRight}</span>
            </div>

            <div className="st-paper-content">
              {activeView === 'decoy' && <DecoyReport />}
              {(activeView === 'checklist' || activeView === 'map') && <StageChecklist />}
              {activeView === 'archive' && <StealthArchiveView />}
              {activeView === 'stats' && <StealthStatsPanel />}
              {activeView === 'typing' && (
                <StealthTypingView onGlossaryLookup={handleGlossaryLookup} />
              )}
            </div>

            <div className="st-paper-footer">
              <span>{t.paperFooterLeft}</span>
              <span>{fmt(t.paperFooterPage, { page: VIEW_PAGE_NUM[activeView] })}</span>
              <span>{t.paperFooterMode}</span>
            </div>
          </div>
        </main>
      </div>

      {/* Bottom Status Bar */}
      <footer className="st-statusbar">
        <div className="st-status-group">
          <span className="st-status-item">
            {fmt(t.statusPage, { page: VIEW_PAGE_NUM[activeView] })}
          </span>
          <span className="st-status-item">
            {activeView === 'typing' && typing
              ? fmt(t.statusChars, { curr: typing.index, total: typing.text.length })
              : t.viewLabels[activeView]}
          </span>
          <span className="st-status-item">{t.statusLang}</span>
        </div>
        <div className="st-status-group">
          <span className="st-status-item">{t.statusMode}</span>
          <span className="st-status-item">
            {fmt(t.statusStars, { stars: progressTotals.totalStars, max: progressTotals.maxStars })}
          </span>
          <span className="st-status-item">{t.statusSaved}</span>
          <span className="st-status-item">100%</span>
        </div>
      </footer>

      {shortcutHelpOpen && (
        <div
          className="st-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={MESSAGES[locale].shortcuts.dialogAria}
          onClick={() => setShortcutHelpOpen(false)}
        >
          <div className="st-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="st-modal-head">
              <div className="st-modal-title">{MESSAGES[locale].shortcuts.title}</div>
              <button
                type="button"
                className="st-nav-close"
                aria-label={MESSAGES[locale].shortcuts.closeAria}
                onClick={() => setShortcutHelpOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="st-modal-body">
              {MESSAGES[locale].shortcuts.items.map((item) => (
                <div key={item.key} className="st-shortcut-row">
                  <kbd className="st-kbd">{item.key}</kbd>
                  <span>{item.desc}</span>
                </div>
              ))}
              <div className="st-modal-note">{MESSAGES[locale].shortcuts.note}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
