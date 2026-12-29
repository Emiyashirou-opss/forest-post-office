import React, { useState } from 'react';
import { useApp } from '../../app/AppContext';
import { countBuiltinArchiveDone, countCustomArchiveDone } from '../../app/packsStorage';
import { getStageSummary, isLevelUnlocked, isStageUnlocked } from '../../core/progression';
import { FINANCE_ARCHIVE } from '../../data/financeArchive';
import { LEVELS, getLevelsForStage } from '../../data/levels';
import { STAGES } from '../../data/stages';
import { MESSAGES, fmt, getLevelTitle, getStageText } from '../../i18n';
import { StealthStreamModal } from './StealthStreamModal';

export const StageChecklist: React.FC = () => {
  const {
    persisted,
    customPacks,
    activeSession,
    typing,
    metrics,
    recommendedLevel,
    startLevel,
    jumpStage,
    setView,
  } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].stealth.checklist;
  const hasActiveUnfinished = Boolean(activeSession && typing && !typing.finished);
  const activePct = Math.round(metrics.progress * 100);
  const [expanded, setExpanded] = useState<Set<number>>(() => {
    const initial = new Set([recommendedLevel.stageId]);
    if (
      activeSession?.source === 'main' &&
      activeSession.stageId !== undefined &&
      typing &&
      !typing.finished
    ) {
      initial.add(activeSession.stageId);
    }
    return initial;
  });
  const [streamOpen, setStreamOpen] = useState(false);

  const toggleExpand = (stageId: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(stageId)) next.delete(stageId);
      else next.add(stageId);
      return next;
    });
  };

  const handleJump = (stageId: number) => {
    jumpStage(stageId);
    setExpanded((prev) => {
      const next = new Set(prev);
      next.add(stageId);
      return next;
    });
  };

  const archiveDoneCount = countBuiltinArchiveDone(persisted.archiveDone);
  const customTotalCount = customPacks.reduce((sum, p) => sum + p.items.length, 0);
  const customDoneCount = countCustomArchiveDone(persisted.archiveDone, customPacks);
  const customExtra =
    customTotalCount > 0
      ? fmt(MESSAGES[locale].archivePack.customExtra, { done: customDoneCount, total: customTotalCount })
      : '';
  const stripBaseText = fmt(t.stripSub, { done: archiveDoneCount, total: FINANCE_ARCHIVE.length });
  const stripText = customExtra
    ? `${stripBaseText.replace(/[。.]+$/, '')}${customExtra}${locale === 'zh' ? '。' : '.'}`
    : stripBaseText;

  return (
    <section>
      <div className="st-view-head">
        <div>
          <h1 className="st-view-title">{t.title}</h1>
          <p className="st-view-sub">{t.sub}</p>
        </div>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
          <button type="button" className="st-link-btn is-primary" onClick={() => setStreamOpen(true)}>
            {MESSAGES[locale].customStream.openBtnStealth}
          </button>
          <button type="button" className="st-link-btn" onClick={() => setView('archive')}>
            {fmt(t.archiveBtn, { done: archiveDoneCount, total: FINANCE_ARCHIVE.length })}
          </button>
        </div>
      </div>

      {hasActiveUnfinished && activeSession && typing && (
        <div className="st-resume-bar" role="status">
          <span>
            {fmt(t.activeBanner, {
              title: activeSession.title,
              pct: activePct,
              curr: typing.index,
              total: typing.text.length,
            })}
          </span>
          <button type="button" className="st-resume-link" onClick={() => setView('typing')}>
            {t.resumeBtn}
          </button>
        </div>
      )}

      <div className="st-table-wrap">
        <table className="st-table">
          <thead>
            <tr>
              <th className="is-center">{t.thStage}</th>
              <th>{t.thModule}</th>
              <th>{t.thFocus}</th>
              <th className="is-center">{t.thLength}</th>
              <th className="is-center">{t.thStars}</th>
              <th className="is-center">{t.thProgress}</th>
              <th className="is-center">{t.thActions}</th>
            </tr>
          </thead>
          <tbody>
            {STAGES.map((stage) => {
              const sText = getStageText(stage, locale);
              const unlocked = isStageUnlocked(stage.id, LEVELS, persisted.progress, persisted.unlockedStageMax);
              const summary = getStageSummary(stage.id, LEVELS, persisted.progress);
              const stageLevels = getLevelsForStage(stage.id);
              const isOpen = expanded.has(stage.id);

              return (
                <React.Fragment key={stage.id}>
                  <tr>
                    <td className="is-center">
                      <strong>{stage.id}</strong>
                    </td>
                    <td>
                      <div>
                        <strong>{sText.stealthName}</strong>
                        {!unlocked && (
                          <span className="st-tag is-locked" style={{ marginLeft: 6 }}>
                            {t.lockedTag}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#5f6368', marginTop: 2 }}>{sText.stealthSubtitle}</div>
                    </td>
                    <td style={{ fontSize: 12, color: '#374151', maxWidth: 230 }}>{sText.focusSummary}</td>
                    <td className="is-center">{sText.targetWordsRange}</td>
                    <td className="is-center" style={{ fontSize: 11.5 }}>
                      <div>
                        2★ {stage.star2Wpm} WPM / {stage.star2Acc}%
                      </div>
                      <div style={{ color: '#4b5563' }}>
                        3★ {stage.star3Wpm} WPM / {stage.star3Acc}%
                      </div>
                    </td>
                    <td className="is-center" style={{ fontSize: 12 }}>
                      <div>
                        {fmt(t.clearedCount, { cleared: summary.cleared, total: summary.total })}
                      </div>
                      <div style={{ color: '#5f6368', fontSize: 11.5 }}>
                        {summary.starsEarned}★ / {summary.maxStars}★
                      </div>
                    </td>
                    <td className="is-center">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                        <button type="button" className="st-link-btn" onClick={() => toggleExpand(stage.id)}>
                          {isOpen ? t.collapse : t.expand}
                        </button>
                        {!unlocked && (
                          <button
                            type="button"
                            className="st-link-btn is-primary"
                            onClick={() => handleJump(stage.id)}
                          >
                            {t.jumpBtn}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {isOpen && (
                    <tr className="is-expanded-row">
                      <td colSpan={7}>
                        <table className="st-subtable">
                          <thead>
                            <tr>
                              <th className="is-center" style={{ width: 52 }}>
                                {t.subOrder}
                              </th>
                              <th>{t.subItem}</th>
                              <th className="is-center" style={{ width: 92 }}>
                                {t.subType}
                              </th>
                              <th className="is-num" style={{ width: 70 }}>
                                {t.subAttempts}
                              </th>
                              <th className="is-num" style={{ width: 116 }}>
                                {t.subWpm}
                              </th>
                              <th className="is-num" style={{ width: 84 }}>
                                {t.subLastAcc}
                              </th>
                              <th className="is-center" style={{ width: 82 }}>
                                {t.subRating}
                              </th>
                              <th className="is-center" style={{ width: 96 }}>
                                {t.subAction}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {stageLevels.map((lvl) => {
                              const lvlUnlocked = isLevelUnlocked(
                                lvl,
                                LEVELS,
                                persisted.progress,
                                persisted.unlockedStageMax
                              );
                              const prog = persisted.progress[lvl.id];
                              const isStream = lvl.kind === 'stream';
                              const isCurrentLevel = Boolean(
                                hasActiveUnfinished &&
                                  activeSession?.source === 'main' &&
                                  activeSession.id === lvl.id
                              );

                              return (
                                <tr key={lvl.id}>
                                  <td className="is-center">{stage.id}.{lvl.order}</td>
                                  <td>
                                    <span>{getLevelTitle(lvl, 'stealth', locale)}</span>
                                    {isCurrentLevel && (
                                      <span className="st-tag is-stream" style={{ marginLeft: 6 }}>
                                        {fmt(t.inProgressTag, { pct: activePct })}
                                      </span>
                                    )}
                                    {recommendedLevel.id === lvl.id && lvlUnlocked && !isCurrentLevel && (
                                      <span className="st-tag" style={{ marginLeft: 6 }}>
                                        {t.recTag}
                                      </span>
                                    )}
                                  </td>
                                  <td className="is-center">
                                    <span className={isStream ? 'st-tag is-stream' : 'st-tag'}>
                                      {isStream ? t.streamTag : t.fixedTag}
                                    </span>
                                  </td>
                                  <td className="is-num">{prog ? prog.attempts : 0}</td>
                                  <td className="is-num">
                                    {prog ? `${prog.firstWpm} / ${prog.bestWpm}` : '--'}
                                  </td>
                                  <td className="is-num">{prog ? `${prog.lastAcc.toFixed(1)}%` : '--'}</td>
                                  <td className="is-center">
                                    {prog && prog.stars > 0 ? `${prog.stars}★ / 3★` : t.unfinished}
                                  </td>
                                  <td className="is-center">
                                    {isCurrentLevel ? (
                                      <button
                                        type="button"
                                        className="st-link-btn is-primary"
                                        onClick={() => setView('typing')}
                                      >
                                        {t.resumeBtn}
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        className={
                                          lvlUnlocked && (!prog || prog.stars === 0)
                                            ? 'st-link-btn is-primary'
                                            : 'st-link-btn'
                                        }
                                        disabled={!lvlUnlocked}
                                        onClick={() => startLevel(lvl.id)}
                                      >
                                        {!lvlUnlocked
                                          ? t.lockedBtn
                                          : prog && prog.attempts > 0
                                            ? t.retryBtn
                                            : t.startBtn}
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="st-archive-strip">
        <div>
          <strong style={{ fontSize: 13 }}>{t.stripTitle}</strong>
          <div style={{ fontSize: 11.5, color: '#5f6368', marginTop: 2 }}>
            {stripText}
          </div>
        </div>
        <button type="button" className="st-link-btn is-primary" onClick={() => setView('archive')}>
          {t.stripBtn}
        </button>
      </div>

      {streamOpen && <StealthStreamModal onClose={() => setStreamOpen(false)} />}
    </section>
  );
};
