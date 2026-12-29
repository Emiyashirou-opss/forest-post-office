import React, { useMemo, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { getKeepsakeStatuses, getKeepsakeText } from '../../data/keepsakes';
import { getLevelsForStage } from '../../data/levels';
import { STAGES, getStageById } from '../../data/stages';
import { CHARACTERS } from '../../data/storyScripts';
import {
  MESSAGES,
  fmt,
  getCharacterText,
  getLevelTitle,
  getStageText,
} from '../../i18n';
import { PixelChat, PixelKeepsakeIcon, PixelLock, PixelStar } from './PixelSprites';

interface KeepsakeCabinetModalProps {
  onClose: () => void;
  onJumpMap?: () => void;
}

type CabinetTab = 'keepsakes' | 'log';

export const KeepsakeCabinetModal: React.FC<KeepsakeCabinetModalProps> = ({
  onClose,
  onJumpMap,
}) => {
  const { persisted, openDialogueReplay, setView } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].game.cabinet;

  const [tab, setTab] = useState<CabinetTab>('keepsakes');
  const [selectedStageId, setSelectedStageId] = useState<number>(0);

  const statuses = useMemo(
    () => getKeepsakeStatuses(persisted.progress),
    [persisted.progress]
  );
  const collectedCount = statuses.filter((s) => s.unlocked).length;
  const selected = statuses[selectedStageId] ?? statuses[0];
  const selText = getKeepsakeText(selected.def, locale);
  const selStage = getStageById(selected.def.stageId);
  const selStageText = getStageText(selStage, locale);
  const giverRaw = CHARACTERS[selected.def.giverId];
  const giverText = getCharacterText(selected.def.giverId, giverRaw.name, giverRaw.role, locale);

  const handleReplay = (levelId: string, phase: 'intro' | 'outro') => {
    onClose();
    openDialogueReplay(levelId, phase);
  };

  const handleGoMap = () => {
    onClose();
    if (onJumpMap) onJumpMap();
    else setView('map');
  };

  return (
    <div
      className="gm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.dialogAria}
      onClick={onClose}
    >
      <div
        className="px-parch-panel px-rivets gm-cabinet-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-airmail-strip" />
        <div className="gm-cabinet-head">
          <div>
            <div className="gm-cabinet-title-row">
              <h2 className="gm-cabinet-title">{t.title}</h2>
              <span className="gm-mailbag-tag">
                {fmt(t.collectedLabel, { count: collectedCount })}
              </span>
            </div>
            <p className="gm-cabinet-sub">{t.sub}</p>
          </div>
          <button
            type="button"
            className="px-btn px-btn-wood px-btn-round gm-icon-btn"
            aria-label={t.closeAria}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="gm-cabinet-tabs">
          <button
            type="button"
            className={`px-btn ${tab === 'keepsakes' ? 'px-btn-primary' : ''}`}
            onClick={() => setTab('keepsakes')}
          >
            {t.tabKeepsakes}
          </button>
          <button
            type="button"
            className={`px-btn ${tab === 'log' ? 'px-btn-primary' : ''}`}
            onClick={() => setTab('log')}
          >
            {t.tabStoryLog}
          </button>
          <div className="gm-cabinet-progress-track" aria-hidden="true">
            <div
              className="gm-cabinet-progress-fill"
              style={{ width: `${Math.round((collectedCount / 7) * 100)}%` }}
            />
          </div>
        </div>

        {tab === 'keepsakes' ? (
          <div className="gm-cabinet-body">
            <div className="gm-pedestal-grid">
              {statuses.map((st) => {
                const text = getKeepsakeText(st.def, locale);
                const isSel = selected.def.stageId === st.def.stageId;
                const stage = getStageById(st.def.stageId);
                const stageName = getStageText(stage, locale).gameName;
                return (
                  <button
                    key={st.def.id}
                    type="button"
                    data-keepsake-stage={st.def.stageId}
                    className={`gm-pedestal ${st.unlocked ? 'is-unlocked' : 'is-locked'} ${isSel ? 'is-selected' : ''} ${st.isFullGold ? 'is-gold' : ''}`}
                    onClick={() => setSelectedStageId(st.def.stageId)}
                  >
                    {st.isFullGold && (
                      <span className="gm-pedestal-crown" title={t.fullGoldTag}>
                        <PixelStar filled size={12} />
                      </span>
                    )}
                    {!st.unlocked && (
                      <span className="gm-pedestal-lock">
                        <PixelLock size={12} />
                      </span>
                    )}
                    <div className="gm-pedestal-icon">
                      <PixelKeepsakeIcon
                        id={st.def.id}
                        size={40}
                        locked={!st.unlocked}
                      />
                    </div>
                    <div className="gm-pedestal-name">
                      {st.unlocked ? text.name : `${st.def.stageId} · ${t.lockedName}`}
                    </div>
                    <div className="gm-pedestal-stage">{stageName}</div>
                  </button>
                );
              })}
            </div>

            <div className="gm-keepsake-detail">
              <div className="gm-keepsake-detail-icon">
                <PixelKeepsakeIcon
                  id={selected.def.id}
                  size={56}
                  locked={!selected.unlocked}
                />
              </div>
              <div className="gm-keepsake-detail-main">
                <div className="gm-keepsake-detail-title">
                  <span>{selected.unlocked ? selText.name : `??? (${selStageText.gameName})`}</span>
                  {selected.isFullGold && (
                    <span className="gm-kind-pill" style={{ background: '#ffe8a3' }}>
                      {t.fullGoldTag}
                    </span>
                  )}
                </div>
                <div className="gm-keepsake-meta">
                  <span>
                    {t.bagLabel}
                    {selText.bagName}
                  </span>
                  <span>
                    {t.giverLabel}
                    {giverText.name}
                  </span>
                  <span>
                    {fmt(t.progressLabel, {
                      cleared: selected.stageCleared,
                      total: selected.stageTotal,
                      stars: selected.stageStars,
                      max: selected.stageMaxStars,
                    })}
                  </span>
                </div>
                <div className={`gm-keepsake-quote ${selected.unlocked ? '' : 'is-locked'}`}>
                  {selected.unlocked ? selText.quote : selText.unlockHint}
                </div>
                <div className="gm-keepsake-actions">
                  {selected.unlocked ? (
                    <button
                      type="button"
                      className="px-btn px-btn-green"
                      onClick={() => handleReplay(selected.def.unlockLevelId, 'outro')}
                    >
                      <PixelChat size={13} />
                      <span>{t.replayOutro}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="px-btn px-btn-primary"
                      onClick={handleGoMap}
                    >
                      {t.goToStop}
                    </button>
                  )}
                  <button
                    type="button"
                    className="px-btn"
                    onClick={() => handleReplay(`s${selected.def.stageId}-l1`, 'intro')}
                  >
                    <PixelChat size={13} />
                    <span>{t.replayIntro}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="gm-log-scroll">
            <div className="gm-log-hint">{t.logHint}</div>
            {STAGES.map((stage) => {
              const sText = getStageText(stage, locale);
              const lvls = getLevelsForStage(stage.id);
              return (
                <div key={stage.id} className="gm-log-stage">
                  <div className="gm-log-stage-head">
                    <span className="gm-mailbag-tag">{stage.id}</span>
                    <span>{sText.gameName}</span>
                    <span style={{ color: '#6e4e34' }}>{sText.gameBadge}</span>
                  </div>
                  <div className="gm-log-rows">
                    {lvls.map((lvl) => {
                      const prog = persisted.progress[lvl.id];
                      const introSeen = Boolean(persisted.seenDialogues[`${lvl.id}:intro`]);
                      const outroSeen = Boolean(
                        persisted.seenDialogues[`${lvl.id}:outro`] || (prog && prog.stars >= 1)
                      );
                      return (
                        <div key={lvl.id} className="gm-log-row">
                          <span className="gm-log-order">
                            {stage.id}.{lvl.order}
                          </span>
                          <span className="gm-log-title">
                            {getLevelTitle(lvl, 'game', locale)}
                          </span>
                          <span className={`gm-kind-pill ${introSeen || outroSeen ? 'is-stream' : ''}`}>
                            {introSeen || outroSeen ? t.logSeen : t.logUnseen}
                          </span>
                          <div className="gm-log-btns">
                            <button
                              type="button"
                              className="px-btn"
                              onClick={() => handleReplay(lvl.id, 'intro')}
                            >
                              {t.logIntro}
                            </button>
                            <button
                              type="button"
                              className="px-btn px-btn-green"
                              disabled={!outroSeen}
                              onClick={() => handleReplay(lvl.id, 'outro')}
                            >
                              {t.logOutro}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
