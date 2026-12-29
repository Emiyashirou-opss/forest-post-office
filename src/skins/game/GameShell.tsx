import React, { useEffect, useRef, useState } from 'react';
import { BGM_TRACKS, BGM_TRACK_ORDER } from '../../audio/bgmEngine';
import { useApp } from '../../app/AppContext';
import { getKeepsakeStatuses } from '../../data/keepsakes';
import { LEVELS } from '../../data/levels';
import { MESSAGES, fmt, getBgmTrackText } from '../../i18n';
import './game.css';
import { GameTitleView } from './GameTitleView';
import { JourneyMap } from './JourneyMap';
import { GameTypingView } from './GameTypingView';
import { GameStatsDrawer } from './GameStatsDrawer';
import { GameArchiveView } from './GameArchiveView';
import { DialogueOverlay } from './DialogueOverlay';
import { KeepsakeCabinetModal } from './KeepsakeCabinetModal';
import {
  PixelBook,
  PixelChart,
  PixelExit,
  PixelLogo,
  PixelMapPin,
  PixelNote,
  PixelPostbag,
  PixelSpeaker,
  PixelStar,
} from './PixelSprites';

export const GameShell: React.FC = () => {
  const {
    persisted,
    activeView,
    activeDialogue,
    activeBgmTrack,
    auditionBgmTrack,
    setAuditionBgmTrack,
    shortcutHelpOpen,
    setShortcutHelpOpen,
    setView,
    setSkin,
    updatePrefs,
    closeDialogue,
    focusTypingSink,
  } = useApp();
  const [audioOpen, setAudioOpen] = useState(false);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const totalStars = Object.values(persisted.progress).reduce((sum, p) => sum + p.stars, 0);
  const maxStars = LEVELS.length * 3;
  const keepsakeCount = getKeepsakeStatuses(persisted.progress).filter((s) => s.unlocked).length;
  const resolvedView =
    activeView === 'decoy' || activeView === 'checklist' ? 'title' : activeView;
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale];
  const activeTrackSpec = BGM_TRACKS[activeBgmTrack];
  const trackText = getBgmTrackText(
    activeBgmTrack,
    activeTrackSpec.name,
    activeTrackSpec.sceneLabel,
    locale
  );
  const bgmOn = persisted.prefs.bgmEnabled && persisted.prefs.bgmVolume > 0.001;
  const sfxOn = persisted.prefs.soundEnabled;

  const stepTrack = (delta: number) => {
    const idx = BGM_TRACK_ORDER.indexOf(activeBgmTrack);
    const nextIdx = (idx + delta + BGM_TRACK_ORDER.length) % BGM_TRACK_ORDER.length;
    setAuditionBgmTrack(BGM_TRACK_ORDER[nextIdx]);
  };

  useEffect(() => {
    if (!audioOpen) return;
    const onPointerDown = (ev: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(ev.target as Node)) {
        setAudioOpen(false);
        if (activeView === 'typing') setTimeout(focusTypingSink, 20);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, [audioOpen, activeView, focusTypingSink]);

  return (
    <div className={`skin-game ${resolvedView === 'title' ? 'is-title-view' : ''}`}>
      {resolvedView !== 'title' && (
      <header className="gm-topbar">
        <button
          type="button"
          className="gm-brand"
          onClick={() => setView('title')}
          title={t.game.brandHomeTitle}
        >
          <span className="gm-brand-crest">
            <PixelLogo size={26} />
          </span>
          <span>
            <span className="gm-brand-title">{t.game.brandTitle}</span>
            <span className="gm-brand-sub">{t.game.brandSub}</span>
          </span>
        </button>

        <nav className="gm-nav" aria-label={t.game.navAria}>
          <button
            type="button"
            className={`px-btn px-btn-wood ${resolvedView === 'map' ? 'is-active' : ''}`}
            onClick={() => setView('map')}
          >
            <PixelMapPin size={14} />
            <span>{t.game.navMap}</span>
          </button>
          <button
            type="button"
            className={`px-btn px-btn-wood ${resolvedView === 'archive' ? 'is-active' : ''}`}
            onClick={() => setView('archive')}
          >
            <PixelBook size={14} />
            <span>{t.game.navArchive}</span>
          </button>
          <button
            type="button"
            className={`px-btn px-btn-wood ${resolvedView === 'stats' ? 'is-active' : ''}`}
            onClick={() => setView('stats')}
          >
            <PixelChart size={14} />
            <span>{t.game.navStats}</span>
          </button>
        </nav>

        <div className="gm-topbar-right">
          <div className="gm-star-counter" title={t.game.starCounterTitle}>
            <PixelStar filled size={14} />
            <span>
              {totalStars} / {maxStars}
            </span>
          </div>
          <button
            type="button"
            className={`px-btn px-btn-wood gm-icon-btn ${cabinetOpen ? 'is-active' : ''}`}
            aria-label={t.game.cabinetBtnAria}
            title={t.game.cabinetBtnTitle}
            onClick={(e) => {
              e.currentTarget.blur();
              setAudioOpen(false);
              setCabinetOpen(true);
            }}
          >
            <PixelPostbag size={14} />
            <span>{keepsakeCount}/7</span>
          </button>
          <button
            type="button"
            className="px-btn px-btn-wood px-btn-round gm-icon-btn"
            aria-label={t.localeToggleTitle}
            title={t.localeToggleTitle}
            onClick={(e) => {
              e.currentTarget.blur();
              updatePrefs({ locale: locale === 'zh' ? 'en' : 'zh' });
              if (activeView === 'typing') setTimeout(focusTypingSink, 20);
            }}
          >
            <span>{t.localeToggleLabel}</span>
          </button>
          <div className="gm-audio-anchor" ref={popoverRef}>
            <button
              type="button"
              className={`px-btn px-btn-wood gm-icon-btn ${audioOpen ? 'is-active' : ''}`}
              aria-label={t.game.audioBtnAria}
              title={t.game.audioBtnTitle}
              onClick={(e) => {
                e.currentTarget.blur();
                setAudioOpen((v) => !v);
              }}
            >
              <PixelNote muted={!bgmOn} size={14} />
              <PixelSpeaker muted={!sfxOn} size={14} />
            </button>

            {audioOpen && (
              <div
                className="px-parch-panel px-rivets gm-audio-popover"
                role="dialog"
                aria-label={t.game.audioDialogAria}
              >
                <div className="gm-audio-head">
                  <span>{t.game.audioTitle}</span>
                  <span className="gm-audio-track">♪ {trackText.name}</span>
                </div>

                <div className="gm-audio-audition">
                  <button
                    type="button"
                    className="px-btn px-btn-round"
                    title={t.game.audioPrevTitle}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      stepTrack(-1);
                    }}
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    className={`px-btn ${auditionBgmTrack === null ? 'px-btn-sky' : ''}`}
                    title={t.game.audioAutoTitle}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      setAuditionBgmTrack(null);
                    }}
                  >
                    {auditionBgmTrack === null
                      ? fmt(t.game.audioAutoActive, { scene: trackText.sceneLabel })
                      : t.game.audioAutoReset}
                  </button>
                  <button
                    type="button"
                    className="px-btn px-btn-round"
                    title={t.game.audioNextTitle}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      stepTrack(1);
                    }}
                  >
                    ▶
                  </button>
                </div>

                <div className="gm-audio-row">
                  <button
                    type="button"
                    className={`px-btn ${bgmOn ? 'px-btn-green' : ''}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      updatePrefs({ bgmEnabled: !persisted.prefs.bgmEnabled });
                    }}
                  >
                    <PixelNote muted={!bgmOn} size={13} />
                    <span>{bgmOn ? t.game.bgmOn : t.game.bgmOff}</span>
                  </button>
                  <button
                    type="button"
                    className={`px-btn ${sfxOn ? 'px-btn-primary' : ''}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      updatePrefs({ soundEnabled: !persisted.prefs.soundEnabled });
                    }}
                  >
                    <PixelSpeaker muted={!sfxOn} size={13} />
                    <span>{sfxOn ? t.game.sfxOn : t.game.sfxOff}</span>
                  </button>
                </div>

                <label className="gm-vol-label">
                  <span>
                    {fmt(t.game.bgmVolume, { vol: Math.round(persisted.prefs.bgmVolume * 100) })}
                  </span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    className="gm-px-range"
                    value={Math.round(persisted.prefs.bgmVolume * 100)}
                    onChange={(e) =>
                      updatePrefs({ bgmVolume: Number(e.target.value) / 100 })
                    }
                  />
                </label>

                <div className="gm-audio-foot">{t.game.audioFoot}</div>
              </div>
            )}
          </div>
          <button
            type="button"
            className={`px-btn px-btn-wood px-btn-round gm-icon-btn ${shortcutHelpOpen ? 'is-active' : ''}`}
            aria-label={t.shortcuts.btnAria}
            title={t.shortcuts.btnTitle}
            onClick={(e) => {
              e.currentTarget.blur();
              setAudioOpen(false);
              setCabinetOpen(false);
              setShortcutHelpOpen((v) => !v);
            }}
          >
            <span>?</span>
          </button>
          <button
            type="button"
            className="px-btn px-btn-wood"
            onClick={() => setSkin('stealth', 'decoy')}
            title={t.game.toOfficeTitle}
          >
            <PixelExit size={14} />
            <span>{t.game.toOffice}</span>
          </button>
        </div>
      </header>
      )}

      <main className={resolvedView === 'title' ? 'gm-main is-title-full' : 'gm-main'}>
        {resolvedView === 'title' && (
          <GameTitleView onOpenCabinet={() => setCabinetOpen(true)} />
        )}
        {resolvedView === 'map' && <JourneyMap />}
        {resolvedView === 'typing' && <GameTypingView />}
        {resolvedView === 'stats' && <GameStatsDrawer />}
        {resolvedView === 'archive' && <GameArchiveView />}
      </main>

      {cabinetOpen && (
        <KeepsakeCabinetModal onClose={() => setCabinetOpen(false)} />
      )}

      {shortcutHelpOpen && (
        <div
          className="gm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t.shortcuts.dialogAria}
          onClick={() => setShortcutHelpOpen(false)}
        >
          <div
            className="px-parch-panel px-rivets gm-shortcut-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-airmail-strip" />
            <div className="gm-cabinet-head">
              <h2 className="gm-cabinet-title">{t.shortcuts.title}</h2>
              <button
                type="button"
                className="px-btn px-btn-wood px-btn-round gm-icon-btn"
                aria-label={t.shortcuts.closeAria}
                onClick={() => setShortcutHelpOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="gm-shortcut-body">
              {t.shortcuts.items.map((item) => (
                <div key={item.key} className="gm-shortcut-row">
                  <kbd className="gm-kbd">{item.key}</kbd>
                  <span>{item.desc}</span>
                </div>
              ))}
              <div className="gm-stream-hint">{t.shortcuts.note}</div>
            </div>
          </div>
        </div>
      )}

      {activeDialogue && (
        <DialogueOverlay
          levelId={activeDialogue.levelId}
          phase={activeDialogue.phase}
          onFinish={closeDialogue}
        />
      )}
    </div>
  );
};
