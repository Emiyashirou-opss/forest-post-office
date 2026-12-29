import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../../audio/soundEngine';
import { useApp } from '../../app/AppContext';
import type { CharacterId, DialogueLine } from '../../core/types';
import { CHARACTERS, getLocalizedLevelDialogue } from '../../data/storyScripts';
import { MESSAGES, fmt, getCharacterText } from '../../i18n';
import { PixelEmotionBubble } from './PixelSprites';

import tuantuanImg from '../../assets/pixel/portraits/tuantuan.png';
import owlImg from '../../assets/pixel/portraits/owl.png';
import squirrelImg from '../../assets/pixel/portraits/squirrel.png';
import sheepImg from '../../assets/pixel/portraits/sheep.png';
import otterImg from '../../assets/pixel/portraits/otter.png';
import seagullImg from '../../assets/pixel/portraits/seagull.png';
import foxImg from '../../assets/pixel/portraits/fox.png';
import badgerImg from '../../assets/pixel/portraits/badger.png';

const PORTRAIT_MAP: Record<CharacterId, string> = {
  tuantuan: tuantuanImg,
  owl: owlImg,
  squirrel: squirrelImg,
  sheep: sheepImg,
  otter: otterImg,
  seagull: seagullImg,
  fox: foxImg,
  badger: badgerImg,
};

interface DialogueOverlayProps {
  levelId: string;
  phase: 'intro' | 'outro' | 'fail';
  onFinish: () => void;
}

export const DialogueOverlay: React.FC<DialogueOverlayProps> = ({
  levelId,
  phase,
  onFinish,
}) => {
  const { persisted } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].game.dialogue;
  const script = getLocalizedLevelDialogue(levelId, locale);
  const lines: readonly DialogueLine[] = !script
    ? []
    : phase === 'intro'
      ? script.intro
      : phase === 'outro'
        ? script.outro
        : [script.failLine];

  const [idx, setIdx] = useState(0);
  const [shownChars, setShownChars] = useState(0);
  const typingTimerRef = useRef<number | null>(null);

  const curLine = lines[idx];
  const fullText = curLine?.text ?? '';
  const isLineDone = shownChars >= fullText.length;

  useEffect(() => {
    if (!script || lines.length === 0) {
      onFinish();
    }
  }, [script, lines.length, onFinish]);

  useEffect(() => {
    setIdx(0);
    setShownChars(0);
  }, [levelId, phase]);

  // Typewriter reveal with gentle per-character voice blip
  const speakerPitch = curLine ? CHARACTERS[curLine.speaker].voicePitch : 440;
  useEffect(() => {
    if (!fullText) return;
    setShownChars(0);
    let count = 0;

    typingTimerRef.current = window.setInterval(() => {
      count += 1;
      setShownChars(count);
      if (count % 3 === 1 && count <= fullText.length) {
        soundEngine.playDialogueBlip(speakerPitch);
      }
      if (count >= fullText.length && typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    }, 28);

    return () => {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
  }, [levelId, phase, locale, idx, fullText, speakerPitch]);

  const advance = useCallback(() => {
    if (!curLine) {
      onFinish();
      return;
    }
    if (!isLineDone) {
      if (typingTimerRef.current !== null) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      setShownChars(fullText.length);
      return;
    }
    if (idx + 1 < lines.length) {
      setIdx((v) => v + 1);
    } else {
      onFinish();
    }
  }, [curLine, fullText.length, idx, isLineDone, lines.length, onFinish]);

  // Space / Enter advance cleanly (Esc still caught by global boss key!)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        ev.stopPropagation();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [advance]);

  if (!script || !curLine) return null;

  const npcId = script.npc;
  const speakerRaw = CHARACTERS[curLine.speaker];
  const speakerText = getCharacterText(curLine.speaker, speakerRaw.name, speakerRaw.role, locale);
  const npcText = getCharacterText(npcId, CHARACTERS[npcId].name, CHARACTERS[npcId].role, locale);
  const leftActive = curLine.speaker === 'tuantuan';
  const rightActive = !leftActive;

  const phaseLabel =
    phase === 'intro' ? t.phaseIntro : phase === 'outro' ? t.phaseOutro : t.phaseFail;

  return (
    <div
      className="gm-dlg-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={fmt(t.aria, { name: speakerText.name })}
      onClick={(e) => {
        e.stopPropagation();
        advance();
      }}
    >
      <div className="gm-dlg-stage">
        {/* Left & Right Galgame Bust Portraits */}
        <div className="gm-dlg-portraits">
          <div className={`gm-portrait-slot is-left ${leftActive ? 'is-speaking' : 'is-dim'}`}>
            {leftActive && curLine.emotion && (
              <div className="gm-emo-wrap is-left">
                <PixelEmotionBubble emotion={curLine.emotion} size={38} />
              </div>
            )}
            <img
              src={PORTRAIT_MAP.tuantuan}
              alt={t.portraitAltTuantuan}
              className="gm-portrait-img"
              draggable={false}
            />
          </div>

          <div className={`gm-portrait-slot is-right ${rightActive ? 'is-speaking' : 'is-dim'}`}>
            {rightActive && curLine.emotion && (
              <div className="gm-emo-wrap is-right">
                <PixelEmotionBubble emotion={curLine.emotion} size={38} />
              </div>
            )}
            <img
              src={PORTRAIT_MAP[npcId]}
              alt={npcText.name}
              className="gm-portrait-img"
              draggable={false}
            />
          </div>
        </div>

        {/* Carved Wood & Parchment Dialogue Box */}
        <div className="px-parch-panel px-rivets gm-dlg-box">
          <div className="px-airmail-strip" />
          <div
            className="gm-dlg-nameplate"
            style={{ backgroundColor: speakerRaw.accent }}
          >
            <span>{speakerText.name}</span>
            <span className="gm-dlg-role">{speakerText.role}</span>
          </div>

          <div className="gm-dlg-top-controls" onClick={(e) => e.stopPropagation()}>
            <span className="gm-dlg-phase-pill">
              {phaseLabel} · {idx + 1}/{lines.length}
            </span>
            <button type="button" className="px-btn px-btn-wood" onClick={onFinish}>
              {t.skip}
            </button>
          </div>

          <div className="gm-dlg-body">
            <p className="gm-dlg-text">
              {fullText.slice(0, shownChars)}
              {!isLineDone && <span className="gm-dlg-cursor">▌</span>}
            </p>
            <div className="gm-dlg-footer">
              <span className="gm-dlg-tip">{t.tip}</span>
              <span className={`gm-dlg-next ${isLineDone ? 'is-ready' : ''}`}>
                {idx + 1 < lines.length
                  ? t.nextMore
                  : phase === 'intro'
                    ? t.nextStart
                    : t.nextStamp}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
