import React from 'react';
import titleCabinUrl from '../../assets/pixel/scenes-optimized/title-cabin.webp';
import { useApp } from '../../app/AppContext';
import { getKeepsakeStatuses } from '../../data/keepsakes';
import { LEVELS } from '../../data/levels';
import { MESSAGES, fmt } from '../../i18n';
import {
  PixelBook,
  PixelChart,
  PixelExit,
  PixelLogo,
  PixelMapPin,
  PixelPostbag,
  PixelSpeaker,
  PixelStar,
} from './PixelSprites';

interface GameTitleViewProps {
  onOpenCabinet: () => void;
}

const TITLE_MOTES = [
  { left: '22%', top: '26%', delay: '0s', dur: '7s' },
  { left: '31%', top: '34%', delay: '1.4s', dur: '8.2s' },
  { left: '39%', top: '22%', delay: '0.7s', dur: '6.8s' },
  { left: '44%', top: '42%', delay: '2.2s', dur: '7.6s' },
  { left: '28%', top: '48%', delay: '3.1s', dur: '9s' },
  { left: '51%', top: '54%', delay: '1.8s', dur: '7.4s' },
] as const;

export const GameTitleView: React.FC<GameTitleViewProps> = ({ onOpenCabinet }) => {
  const {
    persisted,
    recommendedLevel,
    setView,
    setSkin,
    updatePrefs,
    startLevel,
    setShortcutHelpOpen,
  } = useApp();

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale];
  const ts = t.game.titleScreen;
  const totalStars = Object.values(persisted.progress).reduce((sum, p) => sum + p.stars, 0);
  const maxStars = LEVELS.length * 3;
  const keepsakeCount = getKeepsakeStatuses(persisted.progress).filter((s) => s.unlocked).length;
  const hasProgress = Object.keys(persisted.progress).length > 0;
  const bgmOn = persisted.prefs.bgmEnabled && persisted.prefs.bgmVolume > 0.001;
  const sfxOn = persisted.prefs.soundEnabled;

  return (
    <section className="gm-title-screen" aria-label={ts.logoTitle}>
      <img
        src={titleCabinUrl}
        alt={ts.bgAlt}
        className="gm-title-bg"
        draggable={false}
      />
      <div className="gm-title-scrim" aria-hidden="true" />
      <div className="gm-dust-layer" aria-hidden="true">
        {TITLE_MOTES.map((m, idx) => (
          <span
            key={idx}
            className="gm-mote"
            style={{
              left: m.left,
              top: m.top,
              animationDelay: m.delay,
              animationDuration: m.dur,
            }}
          />
        ))}
      </div>

      <div className="gm-title-tools">
        <button
          type="button"
          className="px-btn px-btn-wood px-btn-round gm-icon-btn"
          aria-label={t.localeToggleTitle}
          title={t.localeToggleTitle}
          onClick={() => updatePrefs({ locale: locale === 'zh' ? 'en' : 'zh' })}
        >
          <span>{t.localeToggleLabel}</span>
        </button>
        <button
          type="button"
          className={`px-btn px-btn-wood px-btn-round gm-icon-btn ${bgmOn || sfxOn ? 'is-active' : ''}`}
          aria-label={t.game.audioBtnAria}
          title={t.game.audioBtnTitle}
          onClick={() => {
            const turnOn = !(bgmOn || sfxOn);
            updatePrefs({ bgmEnabled: turnOn, soundEnabled: turnOn });
          }}
        >
          <PixelSpeaker muted={!bgmOn && !sfxOn} size={14} />
        </button>
        <button
          type="button"
          className="px-btn px-btn-wood px-btn-round gm-icon-btn"
          aria-label={t.shortcuts.btnAria}
          title={t.shortcuts.btnTitle}
          onClick={() => setShortcutHelpOpen(true)}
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

      <div className="gm-title-content">
        <div className="gm-logo-lockup">
          <div className="gm-logo-crest" aria-hidden="true">
            <PixelLogo size={88} />
          </div>
          <div className="gm-logo-words">
            <span className="gm-logo-tag">{ts.logoTag}</span>
            <h1 className="gm-logo-main">{ts.logoTitle}</h1>
            <div className="gm-logo-ribbon">
              <span className="gm-logo-ribbon-line" />
              <span>{ts.logoSub}</span>
              <span className="gm-logo-ribbon-line" />
            </div>
          </div>
        </div>

        <div className="gm-title-progress-row">
          <div className="gm-title-progress">
            <PixelStar filled={totalStars > 0} size={14} />
            <span>
              {hasProgress
                ? fmt(ts.progressLine, {
                    stars: totalStars,
                    max: maxStars,
                    keepsakes: keepsakeCount,
                  })
                : ts.freshLine}
            </span>
          </div>
          <button
            type="button"
            className="gm-title-esc-hint"
            onClick={() => setSkin('stealth', 'decoy')}
            title={t.game.toOfficeTitle}
          >
            <PixelExit size={12} />
            <span>{ts.escHint}</span>
          </button>
        </div>

        <div className="gm-title-cta-wrap">
          <button
            type="button"
            className="px-btn px-btn-green gm-title-primary"
            onClick={() => startLevel(recommendedLevel.id)}
          >
            <PixelMapPin size={22} />
            <span>{hasProgress ? ts.btnContinue : ts.btnStart}</span>
          </button>
        </div>

        <nav className="gm-title-nav" aria-label={t.game.navAria}>
          <button
            type="button"
            className="px-btn px-btn-wood gm-title-nav-btn"
            onClick={() => setView('map')}
          >
            <PixelMapPin size={18} />
            <span>{ts.btnMap}</span>
          </button>
          <button
            type="button"
            className="px-btn px-btn-wood gm-title-nav-btn"
            onClick={() => setView('archive')}
          >
            <PixelBook size={18} />
            <span>{ts.btnArchive}</span>
          </button>
          <button
            type="button"
            className="px-btn px-btn-wood gm-title-nav-btn"
            onClick={() => setView('stats')}
          >
            <PixelChart size={18} />
            <span>{ts.btnStats}</span>
          </button>
          <button
            type="button"
            className="px-btn px-btn-wood gm-title-nav-btn"
            onClick={onOpenCabinet}
          >
            <PixelPostbag size={18} />
            <span>{ts.btnCabinet}</span>
          </button>
        </nav>
      </div>
    </section>
  );
};
