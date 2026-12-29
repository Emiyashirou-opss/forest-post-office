import React, { useEffect, useMemo } from 'react';
import { useApp } from '../../app/AppContext';
import { lookupEnWord, type GlossaryEntry } from '../../data/glossary';
import { MESSAGES, fmt } from '../../i18n';

interface StealthTypingViewProps {
  onGlossaryLookup: (entry: GlossaryEntry | null, rawWord: string) => void;
}

interface TextToken {
  kind: 'word' | 'space' | 'other';
  start: number;
  value: string;
}

function tokenizeText(text: string): TextToken[] {
  const tokens: TextToken[] = [];
  const re = /([A-Za-z]+(?:-[A-Za-z]+)*)|(\s+)|([^A-Za-z\s]+)/g;
  let match: RegExpExecArray | null = null;
  while ((match = re.exec(text)) !== null) {
    if (match[1]) tokens.push({ kind: 'word', start: match.index, value: match[1] });
    else if (match[2]) tokens.push({ kind: 'space', start: match.index, value: match[2] });
    else tokens.push({ kind: 'other', start: match.index, value: match[3] });
  }
  return tokens;
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const StealthTypingView: React.FC<StealthTypingViewProps> = ({ onGlossaryLookup }) => {
  const {
    persisted,
    activeSession,
    typing,
    metrics,
    lastResult,
    imeWarning,
    focusTypingSink,
    restartSession,
    toggleSessionPause,
    startLevel,
    startArchivePassage,
    setView,
  } = useApp();

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].stealth.typing;
  const tokens = useMemo(() => (typing ? tokenizeText(typing.text) : []), [typing?.text]);

  useEffect(() => {
    focusTypingSink();
  }, [activeSession?.id, focusTypingSink]);

  if (!activeSession || !typing) {
    return (
      <section>
        <div className="st-view-head">
          <div>
            <h1 className="st-view-title">{t.emptyTitle}</h1>
            <p className="st-view-sub">{t.emptySub}</p>
          </div>
          <button type="button" className="st-link-btn is-primary" onClick={() => setView('checklist')}>
            {t.goChecklist}
          </button>
        </div>
      </section>
    );
  }

  const returnView = activeSession.source === 'archive' ? 'archive' : 'checklist';
  const totalWrongHits = Math.max(0, typing.totalKeystrokes - typing.correctKeystrokes);
  const progressPct = Math.round(metrics.progress * 100);
  const glossaryEnabled = persisted.prefs.showGlossary;

  const handleWordLookup = (word: string) => {
    if (!glossaryEnabled) return;
    const entry = lookupEnWord(word);
    onGlossaryLookup(entry, word);
  };

  const renderChar = (ch: string, charIdx: number) => {
    const isDone = charIdx < typing.index;
    const isCur = charIdx === typing.index && !typing.finished;
    const ok = isDone ? typing.results[charIdx] : false;

    if (ch === ' ') {
      if (isDone && !ok) {
        return (
          <span key={charIdx} className="st-ch st-ch-space-err" title={t.spaceErrTitle}>
            ·
          </span>
        );
      }
      if (isCur) {
        return (
          <span key={charIdx} className={typing.paused ? 'st-ch st-ch-cur is-paused' : 'st-ch st-ch-cur'}>
            {' '}
          </span>
        );
      }
      return (
        <span key={charIdx} className={isDone ? 'st-ch st-ch-ok' : 'st-ch st-ch-todo'}>
          {' '}
        </span>
      );
    }

    let cls = 'st-ch st-ch-todo';
    if (isDone) {
      const wasFixed = ok && Boolean(typing.corrected[charIdx]);
      cls = ok ? (wasFixed ? 'st-ch st-ch-ok st-ch-corrected' : 'st-ch st-ch-ok') : 'st-ch st-ch-err';
    } else if (isCur) cls = typing.paused ? 'st-ch st-ch-cur is-paused' : 'st-ch st-ch-cur';

    return (
      <span key={charIdx} className={cls}>
        {ch}
      </span>
    );
  };

  return (
    <section onClick={focusTypingSink}>
      <table className="st-status-grid">
        <thead>
          <tr>
            <th>{t.thProgress}</th>
            <th>{t.thWpm}</th>
            <th>{t.thAcc}</th>
            <th>{t.thErr}</th>
            <th colSpan={3}>{t.thQuick}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <span className="st-metric-strong">{progressPct}%</span>{' '}
              <span style={{ color: '#6b7280', fontSize: 11 }}>
                ({typing.index}/{typing.text.length})
              </span>
            </td>
            <td>
              <span className="st-metric-strong">{metrics.wpm}</span>
            </td>
            <td>
              <span className="st-metric-strong">{metrics.acc.toFixed(1)}%</span>
            </td>
            <td>{fmt(t.errSummary, { err: typing.errors, wrong: totalWrongHits })}</td>
            <td>
              <button
                type="button"
                className="st-link-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  restartSession();
                }}
              >
                {t.resetBtn}
              </button>
            </td>
            <td>
              <button
                type="button"
                className="st-link-btn"
                disabled={!typing.started || typing.finished}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSessionPause();
                  focusTypingSink();
                }}
              >
                {typing.paused ? t.resumeBtn : t.pauseBtn}
              </button>
            </td>
            <td>
              <button
                type="button"
                className="st-link-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setView(returnView);
                }}
              >
                {t.backBtn}
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="st-typing-meta-head">
        <h1 className="st-typing-title">{activeSession.title}</h1>
        <span className="st-typing-sub">{activeSession.subtitle}</span>
      </div>

      {imeWarning && (
        <div className="st-ime-warn" role="alert">
          {t.imeWarn}
        </div>
      )}

      {typing.paused && !typing.finished && (
        <div className="st-paused-bar" role="status">
          {t.pausedBar}
        </div>
      )}

      <div className="st-typing-body" role="textbox" aria-readonly="true" aria-label={t.textboxAria}>
        {tokens.map((tok) => {
          if (tok.kind === 'word') {
            const allowLookup = glossaryEnabled && tok.value.length <= 32;
            return (
              <span
                key={tok.start}
                className={allowLookup ? 'st-word is-glossary' : 'st-word'}
                onMouseEnter={allowLookup ? () => handleWordLookup(tok.value) : undefined}
                onClick={
                  allowLookup
                    ? () => {
                        handleWordLookup(tok.value);
                        focusTypingSink();
                      }
                    : undefined
                }
              >
                {Array.from(tok.value).map((ch, idx) => renderChar(ch, tok.start + idx))}
              </span>
            );
          }
          return (
            <React.Fragment key={tok.start}>
              {Array.from(tok.value).map((ch, idx) => renderChar(ch, tok.start + idx))}
            </React.Fragment>
          );
        })}
      </div>

      <div className="st-typing-hint">
        <span>{t.hintLeft}</span>
        <span>{glossaryEnabled ? t.hintGlossaryOn : t.hintGlossaryOff}</span>
      </div>

      {locale === 'zh' && persisted.prefs.showTranslation && activeSession.zh && (
        <div className="st-trans-box">
          <div className="st-trans-label">{t.transLabel}</div>
          <div>{activeSession.zh}</div>
        </div>
      )}

      {lastResult && (
        <div className="st-result-banner" role="region" aria-label={t.resultAria}>
          <div className="st-result-head">
            <span className="st-result-title">
              {lastResult.isStreamQuiz ? t.resultStreamDone : t.resultFixedDone} · {lastResult.title}
            </span>
            <span style={{ fontSize: 12, color: '#4b5563' }}>
              {fmt(t.resultAttempt, { count: lastResult.attempts })}
            </span>
          </div>

          <div className="st-result-metrics">
            <span>
              {t.resWpm}
              <strong>{lastResult.wpm} WPM</strong>
            </span>
            <span>
              {t.resAcc}
              <strong>{lastResult.acc.toFixed(1)}%</strong>
            </span>
            <span>
              {t.resTime}
              <strong>{formatDuration(lastResult.elapsedMs)}</strong>
            </span>
            <span>
              {t.resRating}
              <strong>{lastResult.stars}★ / 3★</strong>
            </span>
          </div>

          {lastResult.isRepeat && (
            <div className="st-result-diff">
              {fmt(t.resRepeat, {
                firstWpm: lastResult.firstWpm,
                firstAcc: lastResult.firstAcc.toFixed(1),
                dWpm: `${lastResult.wpm >= lastResult.firstWpm ? '+' : ''}${lastResult.wpm - lastResult.firstWpm}`,
                dAcc: `${lastResult.acc >= lastResult.firstAcc ? '+' : ''}${(lastResult.acc - lastResult.firstAcc).toFixed(1)}`,
              })}
            </div>
          )}

          {lastResult.nextStar !== null && (
            <div className="st-result-diff">
              {fmt(t.resGapPrefix, { star: lastResult.nextStar })}
              {lastResult.wpmGap > 0 ? fmt(t.resGapSpeed, { wpm: lastResult.wpmGap }) : ''}
              {lastResult.accGap > 0 ? fmt(t.resGapAcc, { acc: lastResult.accGap.toFixed(1) }) : ''}
            </div>
          )}

          <div className="st-result-actions">
            {lastResult.nextLevelId && (
              <button
                type="button"
                className="st-link-btn is-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  startLevel(lastResult.nextLevelId!);
                }}
              >
                {t.nextItem}
              </button>
            )}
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
            <button
              type="button"
              className="st-link-btn"
              onClick={(e) => {
                e.stopPropagation();
                restartSession();
              }}
            >
              {t.retryItem}
            </button>
            <button
              type="button"
              className="st-link-btn"
              onClick={(e) => {
                e.stopPropagation();
                setView(lastResult.source === 'archive' ? 'archive' : 'checklist');
              }}
            >
              {t.backList}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
