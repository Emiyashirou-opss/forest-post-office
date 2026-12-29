import React, { useEffect, useRef, useState } from 'react';
import deskInteriorUrl from '../../assets/pixel/scenes-optimized/desk-interior.webp';
import { getTypingBackground } from './stageBackgrounds';
import { useApp } from '../../app/AppContext';
import { MESSAGES } from '../../i18n';
import { VirtualKeyboard } from './VirtualKeyboard';
import { StampResultModal } from './StampResultModal';
import { PixelChat, PixelEnvelope, PixelPostman } from './PixelSprites';

const DESK_MOTES = [
  { left: '6%', top: '18%', delay: '0s' },
  { left: '10%', top: '34%', delay: '2.2s' },
  { left: '89%', top: '20%', delay: '1.1s' },
  { left: '93%', top: '38%', delay: '3.4s' },
  { left: '12%', top: '52%', delay: '4.1s' },
];

const STAGE_AMBIENT_SPECS: Record<
  number,
  { kind: 'ember' | 'leaf' | 'petal' | 'glint' | 'star' | 'lantern' | 'spark'; pts: { left: string; top: string; delay: string }[] }
> = {
  0: {
    kind: 'ember',
    pts: [
      { left: '5%', top: '44%', delay: '0s' },
      { left: '8%', top: '48%', delay: '0.9s' },
      { left: '92%', top: '42%', delay: '1.6s' },
    ],
  },
  1: {
    kind: 'leaf',
    pts: [
      { left: '6%', top: '14%', delay: '0s' },
      { left: '11%', top: '26%', delay: '2.0s' },
      { left: '90%', top: '18%', delay: '1.1s' },
      { left: '94%', top: '30%', delay: '3.2s' },
    ],
  },
  2: {
    kind: 'petal',
    pts: [
      { left: '4%', top: '22%', delay: '0s' },
      { left: '9%', top: '36%', delay: '1.8s' },
      { left: '88%', top: '24%', delay: '0.7s' },
      { left: '92%', top: '40%', delay: '2.9s' },
    ],
  },
  3: {
    kind: 'glint',
    pts: [
      { left: '6%', top: '38%', delay: '0s' },
      { left: '10%', top: '45%', delay: '1.4s' },
      { left: '90%', top: '36%', delay: '0.8s' },
      { left: '94%', top: '46%', delay: '2.1s' },
    ],
  },
  4: {
    kind: 'star',
    pts: [
      { left: '5%', top: '19%', delay: '0s' },
      { left: '9%', top: '25%', delay: '1.3s' },
      { left: '11%', top: '16%', delay: '2.4s' },
      { left: '91%', top: '21%', delay: '0.6s' },
      { left: '95%', top: '29%', delay: '1.9s' },
    ],
  },
  5: {
    kind: 'lantern',
    pts: [
      { left: '6%', top: '28%', delay: '0s' },
      { left: '92%', top: '26%', delay: '1.2s' },
    ],
  },
  6: {
    kind: 'spark',
    pts: [
      { left: '6%', top: '36%', delay: '0s' },
      { left: '9%', top: '44%', delay: '1.0s' },
      { left: '91%', top: '34%', delay: '0.5s' },
      { left: '94%', top: '42%', delay: '1.8s' },
    ],
  },
};

export const GameTypingView: React.FC = () => {
  const {
    persisted,
    activeSession,
    typing,
    metrics,
    lastResult,
    activeDialogue,
    imeWarning,
    setView,
    updatePrefs,
    restartSession,
    toggleSessionPause,
    openDialogueReplay,
    focusTypingSink,
  } = useApp();

  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [wrongCode, setWrongCode] = useState<string | null>(null);
  const [lastWrong, setLastWrong] = useState(false);
  const lastPressedCodeRef = useRef<string | null>(null);
  const prevWrongCountRef = useRef(0);
  const wrongTimerRef = useRef<number | null>(null);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);

  // Visual key press feedback only — never prevents default typing flow
  useEffect(() => {
    const ignoredModCodes = new Set([
      'ShiftLeft',
      'ShiftRight',
      'ControlLeft',
      'ControlRight',
      'AltLeft',
      'AltRight',
      'MetaLeft',
      'MetaRight',
      'CapsLock',
      'Backspace',
      'F2',
      'Escape',
    ]);
    const onDown = (ev: KeyboardEvent) => {
      setPressedCode(ev.code);
      if (!ignoredModCodes.has(ev.code)) {
        lastPressedCodeRef.current = ev.code;
      }
    };
    const onUp = (ev: KeyboardEvent) => setPressedCode((cur) => (cur === ev.code ? null : cur));
    const onBlur = () => setPressedCode(null);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Gentle wrong-key nudge + flash the actual wrong key pressed
  const wrongCount = typing ? Math.max(0, typing.totalKeystrokes - typing.correctKeystrokes) : 0;
  useEffect(() => {
    if (wrongCount > prevWrongCountRef.current) {
      setLastWrong(true);
      setWrongCode(lastPressedCodeRef.current);
      if (wrongTimerRef.current !== null) window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = window.setTimeout(() => {
        setLastWrong(false);
        setWrongCode(null);
      }, 500);
    }
    prevWrongCountRef.current = wrongCount;
  }, [wrongCount]);

  // Keep caret inside the parchment scroll box (never scrolls outer window)
  useEffect(() => {
    const box = scrollBoxRef.current;
    const caret = caretRef.current;
    if (!box || !caret) return;
    const cTop = caret.offsetTop;
    const cBot = cTop + caret.offsetHeight;
    if (cTop < box.scrollTop + 28) {
      box.scrollTop = Math.max(0, cTop - 28);
    } else if (cBot > box.scrollTop + box.clientHeight - 28) {
      box.scrollTop = cBot - box.clientHeight + 28;
    }
  }, [typing?.index]);

  const activeSessionId = activeSession?.id ?? null;
  const hasTyping = Boolean(typing);
  useEffect(() => {
    if (activeSessionId && hasTyping && !activeDialogue) {
      focusTypingSink();
    }
  }, [activeSessionId, hasTyping, activeDialogue, focusTypingSink]);

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].game.typing;

  if (!activeSession || !typing) {
    return (
      <div className="gm-desk-screen">
        <img src={deskInteriorUrl} alt="" className="gm-scene-bg" draggable={false} />
        <div className="gm-scene-scrim" />
        <div className="gm-desk-content" style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div className="px-parch-panel px-rivets" style={{ padding: 24, textAlign: 'center' }}>
            <p style={{ margin: '0 0 12px', fontSize: 16 }}>{t.emptyText}</p>
            <button type="button" className="px-btn px-btn-primary" onClick={() => setView('map')}>
              {t.backToMap}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const nextChar =
    !typing.finished && typing.index < typing.text.length ? typing.text[typing.index] : null;
  const pct = Math.round(metrics.progress * 100);
  const stageBgUrl = getTypingBackground(activeSession.source, activeSession.stageId);

  return (
    <div className="gm-desk-screen" onClick={focusTypingSink}>
      <img
        key={stageBgUrl}
        src={stageBgUrl}
        alt=""
        className="gm-scene-bg"
        draggable={false}
      />
      <div className="gm-scene-scrim" />
      <div className="gm-dust-layer" aria-hidden="true">
        {activeSession.source === 'main' &&
        activeSession.stageId !== undefined &&
        STAGE_AMBIENT_SPECS[activeSession.stageId] ? (
          <>
            {activeSession.stageId === 4 && (
              <span className="gm-desk-beacon" style={{ left: '5%', top: '32%' }} />
            )}
            {STAGE_AMBIENT_SPECS[activeSession.stageId].pts.map((m, i) => (
              <span
                key={`amb-${i}`}
                className={`gm-stage-fx is-${STAGE_AMBIENT_SPECS[activeSession.stageId!].kind}`}
                style={{ left: m.left, top: m.top, animationDelay: m.delay }}
              />
            ))}
          </>
        ) : (
          DESK_MOTES.map((m, i) => (
            <span
              key={i}
              className="gm-mote"
              style={{ left: m.left, top: m.top, animationDelay: m.delay }}
            />
          ))
        )}
      </div>

      <div className="gm-desk-content">
        {/* Top Wood HUD */}
        <header className="px-wood-panel gm-hud-bar" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="px-btn px-btn-wood"
            onClick={() => setView(activeSession.source === 'archive' ? 'archive' : 'map')}
          >
            {t.backNav}
          </button>

          <div className="gm-hud-info">
            <div className="gm-hud-title">{activeSession.title}</div>
            <div className="gm-hud-sub">{activeSession.subtitle}</div>
          </div>

          <div className="gm-progress-wrap">
            <div className="gm-progress-track">
              <div className="gm-progress-fill" style={{ width: `${pct}%` }} />
              <span
                className="gm-progress-runner"
                style={{ left: `${Math.max(3, Math.min(97, pct))}%` }}
              >
                <PixelEnvelope size={16} sealed />
              </span>
            </div>
            <span className="gm-progress-pct">{pct}%</span>
          </div>

          <div className="gm-hud-chips">
            <span className="gm-stat-chip">
              {t.wpmLabel} <strong>{metrics.wpm}</strong>
            </span>
            <span className="gm-stat-chip is-green">
              {t.accLabel} <strong>{metrics.acc.toFixed(1)}%</strong>
            </span>
            <span className="gm-stat-chip is-orange">
              {t.comboLabel} <strong>{typing.combo}</strong>
            </span>
          </div>

          <button
            type="button"
            className="px-btn px-btn-wood"
            onClick={(e) => {
              e.currentTarget.blur();
              toggleSessionPause();
              focusTypingSink();
            }}
          >
            {typing.paused ? t.resumeBtn : t.pauseBtn}
          </button>
          <button
            type="button"
            className="px-btn px-btn-wood"
            onClick={(e) => {
              e.currentTarget.blur();
              restartSession();
            }}
          >
            {t.restartBtn}
          </button>
        </header>

        {/* Parchment Letter Card */}
        <section className="px-parch-panel px-rivets gm-paper-card" onClick={focusTypingSink}>
          <div className="px-airmail-strip" />
          <div className="gm-paper-head">
            <span>
              {imeWarning
                ? t.statusIme
                : typing.paused
                  ? t.statusPaused
                  : t.statusReady}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {activeSession.source === 'main' && (
                <button
                  type="button"
                  className="px-btn px-btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    openDialogueReplay(activeSession.id, 'intro');
                  }}
                >
                  <PixelChat size={12} />
                  <span>{t.replayStory}</span>
                </button>
              )}
              {locale === 'zh' && (
                <button
                  type="button"
                  className="px-btn px-btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    updatePrefs({ showTranslation: !persisted.prefs.showTranslation });
                    focusTypingSink();
                  }}
                >
                  {persisted.prefs.showTranslation ? t.hideTrans : t.showTrans}
                </button>
              )}
            </div>
          </div>

          {imeWarning && (
            <div className="gm-ime-banner" role="alert">
              {t.imeBanner}
            </div>
          )}

          <div ref={scrollBoxRef} className="gm-paper-scroll">
            <div className="gm-typing-text">
              {Array.from(typing.text).map((ch, i) => {
                if (i < typing.index) {
                  const ok = typing.results[i];
                  if (!ok && ch === ' ') {
                    return (
                      <span key={i} className="ch-space-err">
                        ·
                      </span>
                    );
                  }
                  const wasFixed = ok && Boolean(typing.corrected[i]);
                  return (
                    <span
                      key={i}
                      className={ok ? (wasFixed ? 'ch-done ch-corrected' : 'ch-done') : 'ch-err'}
                    >
                      {ch}
                    </span>
                  );
                }
                if (i === typing.index) {
                  return (
                    <span key={i} ref={caretRef} className="ch-cur">
                      {ch === ' ' ? '␣' : ch}
                    </span>
                  );
                }
                return <span key={i}>{ch}</span>;
              })}
            </div>
          </div>

          {locale === 'zh' && persisted.prefs.showTranslation && activeSession.zh && (
            <div className="gm-paper-trans">
              {t.transPrefix}
              {activeSession.zh}
            </div>
          )}

          {typing.paused && (
            <div
              className="gm-pause-overlay"
              onClick={(e) => {
                e.stopPropagation();
                toggleSessionPause();
                focusTypingSink();
              }}
            >
              <PixelPostman size={40} bob />
              <div style={{ fontSize: 18 }}>{t.pauseTitle}</div>
              <button type="button" className="px-btn px-btn-primary">
                {t.pauseResumeCta}
              </button>
            </div>
          )}
        </section>

        {/* Bottom Pixel Mechanical Keyboard */}
        <VirtualKeyboard
          nextChar={nextChar}
          pressedCode={pressedCode}
          wrongCode={wrongCode}
          lastWrong={lastWrong}
        />
      </div>

      {lastResult && !activeDialogue && <StampResultModal />}
    </div>
  );
};
