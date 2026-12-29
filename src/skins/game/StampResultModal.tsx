import React from 'react';
import { useApp } from '../../app/AppContext';
import { getStageById } from '../../data/stages';
import { MESSAGES, fmt, getStageText } from '../../i18n';
import { PixelStar } from './PixelSprites';

export const StampResultModal: React.FC = () => {
  const {
    persisted,
    lastResult,
    startLevel,
    startArchivePassage,
    restartSession,
    dismissResult,
    setView,
  } = useApp();
  if (!lastResult) return null;

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].game.result;
  const stage = lastResult.stageId !== undefined ? getStageById(lastResult.stageId) : null;
  const stageText = stage ? getStageText(stage, locale) : null;
  const passed = lastResult.stars >= 1;
  const elapsedSec = Math.max(0.1, lastResult.elapsedMs / 1000).toFixed(1);
  const diffWpm = lastResult.wpm - lastResult.firstWpm;
  const stampColor = passed ? (stage?.accentColor ?? '#3f7d47') : '#9e6f4a';

  return (
    <div
      className="gm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.dialogAria}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-parch-panel px-rivets gm-modal-card">
        <div className="px-airmail-strip" />
        <div className="gm-modal-body">
          {/* Pixelated postal stamp badge */}
          <div className="gm-stamp-anim">
            <svg
              width="104"
              height="104"
              viewBox="0 0 26 26"
              shapeRendering="crispEdges"
              style={{ display: 'block' }}
            >
              <rect x="3" y="1" width="20" height="2" fill="#2b1a10" />
              <rect x="1" y="3" width="2" height="20" fill="#2b1a10" />
              <rect x="23" y="3" width="2" height="20" fill="#2b1a10" />
              <rect x="3" y="23" width="20" height="2" fill="#2b1a10" />
              <rect x="3" y="3" width="20" height="20" fill="#fff7e2" />
              <rect x="4" y="4" width="18" height="1" fill={stampColor} />
              <rect x="4" y="21" width="18" height="1" fill={stampColor} />
              <rect x="4" y="4" width="1" height="18" fill={stampColor} />
              <rect x="21" y="4" width="1" height="18" fill={stampColor} />
              <rect x="6" y="7" width="14" height="1" fill={stampColor} opacity="0.5" />
              <rect x="6" y="18" width="14" height="1" fill={stampColor} opacity="0.5" />
              <text
                x="13"
                y="11"
                textAnchor="middle"
                fill={stampColor}
                fontSize="3.2"
                fontFamily="Fusion Pixel 12px Monospaced SC, monospace"
              >
                {stageText ? stageText.gameBadge : t.stampArchive}
              </text>
              <text
                x="13"
                y="16"
                textAnchor="middle"
                fill="#2b1a10"
                fontSize="4"
                fontFamily="Fusion Pixel 12px Monospaced SC, monospace"
              >
                {lastResult.wpm}WPM
              </text>
            </svg>
          </div>

          <h2 className="gm-modal-title">
            {passed ? t.titlePass : t.titleFail}
          </h2>
          <p className="gm-modal-sub">{lastResult.title}</p>

          <div className="gm-stars-inline" style={{ gap: 6 }}>
            {[1, 2, 3].map((n) => (
              <PixelStar key={n} filled={lastResult.stars >= n} size={24} />
            ))}
          </div>

          <div className="gm-modal-metrics">
            <div className="gm-metric-box">
              <div className="gm-metric-val is-green">{lastResult.wpm}</div>
              <div className="gm-metric-lbl">{t.netWpm}</div>
            </div>
            <div className="gm-metric-box">
              <div className="gm-metric-val">{lastResult.acc.toFixed(1)}%</div>
              <div className="gm-metric-lbl">{t.firstAcc}</div>
            </div>
            <div className="gm-metric-box">
              <div className="gm-metric-val">{elapsedSec}s</div>
              <div className="gm-metric-lbl">{t.elapsed}</div>
            </div>
          </div>

          {lastResult.stars === 3 ? (
            <div className="gm-modal-note">{t.threeStarNote}</div>
          ) : lastResult.nextStar !== null ? (
            <div className={`gm-modal-note ${passed ? '' : 'is-warn'}`}>
              {fmt(t.nextStarPrefix, { star: lastResult.nextStar })}
              {lastResult.wpmGap > 0 ? ` ${lastResult.wpmGap} WPM` : ''}
              {lastResult.wpmGap > 0 && lastResult.accGap > 0 ? ' /' : ''}
              {lastResult.accGap > 0 ? ` ${lastResult.accGap}% ${t.accWord}` : ''}
            </div>
          ) : null}

          {lastResult.isRepeat && (
            <div className="gm-modal-repeat">
              {fmt(t.repeatCompare, {
                first: lastResult.firstWpm,
                curr: lastResult.wpm,
                diff: diffWpm >= 0 ? `+${diffWpm}` : diffWpm,
              })}
            </div>
          )}

          <div className="gm-modal-actions">
            {lastResult.nextLevelId && lastResult.unlockedNext && (
              <button
                type="button"
                className="px-btn px-btn-green"
                onClick={() => startLevel(lastResult.nextLevelId!)}
              >
                {t.nextLevel}
              </button>
            )}
            {lastResult.nextArchiveId && (
              <button
                type="button"
                className="px-btn px-btn-green"
                onClick={() => startArchivePassage(lastResult.nextArchiveId!)}
              >
                {MESSAGES[locale].archivePack.nextPassage}
              </button>
            )}
            <button
              type="button"
              className="px-btn px-btn-primary"
              onClick={restartSession}
            >
              {t.tryAgain}
            </button>
            <button
              type="button"
              className="px-btn"
              onClick={() => {
                dismissResult();
                setView(lastResult.source === 'archive' ? 'archive' : 'map');
              }}
            >
              {t.backToRoute}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
