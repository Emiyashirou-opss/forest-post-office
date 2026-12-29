import React, { useEffect, useRef, useState } from 'react';
import mapOverworldUrl from '../../assets/pixel/scenes-optimized/map-overworld.webp';
import { useApp } from '../../app/AppContext';
import {
  getStageSummary,
  isLevelUnlocked,
  isStageUnlocked,
} from '../../core/progression';
import { LEVELS, getLevelsForStage } from '../../data/levels';
import { STAGES, getStageById } from '../../data/stages';
import { MESSAGES, fmt, getLevelTitle, getStageText } from '../../i18n';
import { CustomStreamModal } from './CustomStreamModal';
import {
  CLEARING_COORDS,
  buildRoadRoute,
  easeInOutQuad,
  polylineLength,
  samplePolyline,
  type MapPoint,
} from './mapPath';
import {
  PixelChat,
  PixelEnvelope,
  PixelLock,
  PixelPostageStamp,
  PixelPostman,
  PixelStar,
  PixelStationEnvelope,
  PixelWaxSeal,
  type WaxSealMotif,
  type WaxSealTone,
} from './PixelSprites';

const DUST_MOTES = [
  { left: '12%', top: '28%', delay: '0s' },
  { left: '38%', top: '20%', delay: '1.6s' },
  { left: '54%', top: '38%', delay: '2.8s' },
  { left: '72%', top: '24%', delay: '0.9s' },
  { left: '84%', top: '42%', delay: '3.6s' },
];

const WATER_GLINTS = [
  { left: '49.8%', top: '12%', delay: '0s' },
  { left: '52.2%', top: '22%', delay: '1.1s' },
  { left: '48.2%', top: '71%', delay: '0.6s' },
  { left: '46.5%', top: '86%', delay: '1.9s' },
  { left: '49.5%', top: '91%', delay: '2.5s' },
];

export const JourneyMap: React.FC = () => {
  const {
    persisted,
    recommendedLevel,
    startLevel,
    jumpStage,
    openDialogueReplay,
  } = useApp();
  const [selectedStageId, setSelectedStageId] = useState<number>(recommendedLevel.stageId);
  const [streamOpen, setStreamOpen] = useState(false);

  // Smooth road-following postman travel state
  const initPos = CLEARING_COORDS[recommendedLevel.stageId] ?? CLEARING_COORDS[0];
  const [postmanPos, setPostmanPos] = useState<{ x: number; y: number; facing: 1 | -1 }>({
    x: initPos.x,
    y: initPos.y,
    facing: 1,
  });
  const [isWalking, setIsWalking] = useState(false);
  const postmanStageRef = useRef<number>(recommendedLevel.stageId);
  const postmanPosRef = useRef<MapPoint>(initPos);
  postmanPosRef.current = { x: postmanPos.x, y: postmanPos.y };
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const selectStation = (targetStageId: number) => {
    setSelectedStageId(targetStageId);
    const prevStage = postmanStageRef.current;
    if (prevStage === targetStageId && !isWalking) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const dest = CLEARING_COORDS[targetStageId] ?? CLEARING_COORDS[0];

    if (prefersReduced) {
      postmanStageRef.current = targetStageId;
      setIsWalking(false);
      setPostmanPos({ x: dest.x, y: dest.y, facing: dest.x < postmanPosRef.current.x ? -1 : 1 });
      return;
    }

    const route = buildRoadRoute(prevStage, targetStageId);
    if (route.length > 0 && isWalking) {
      route[0] = { x: postmanPosRef.current.x, y: postmanPosRef.current.y };
    }
    const len = polylineLength(route);
    const durationMs = Math.max(420, Math.min(1350, len * 15));
    const startTs = performance.now();

    postmanStageRef.current = targetStageId;
    setIsWalking(true);

    const step = (now: number) => {
      const elapsed = now - startTs;
      const rawT = Math.min(1, elapsed / durationMs);
      const sampled = samplePolyline(route, easeInOutQuad(rawT));
      setPostmanPos(sampled);
      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setIsWalking(false);
        setPostmanPos({ x: dest.x, y: dest.y, facing: sampled.facing });
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale];
  const stage = getStageById(selectedStageId);
  const stageText = getStageText(stage, locale);
  const stageLevels = getLevelsForStage(selectedStageId);
  const stageSummary = getStageSummary(selectedStageId, LEVELS, persisted.progress);
  const stageUnlocked = isStageUnlocked(
    selectedStageId,
    LEVELS,
    persisted.progress,
    persisted.unlockedStageMax
  );

  const totalCleared = LEVELS.filter((l) => (persisted.progress[l.id]?.stars ?? 0) >= 1).length;
  const recStage = getStageById(recommendedLevel.stageId);
  const recStageText = getStageText(recStage, locale);
  const recLevelTitle = getLevelTitle(recommendedLevel, 'game', locale);

  return (
    <div className="gm-map-screen">
      <div className="gm-map-viewport">
        <div className="gm-map-world">
          <img
            src={mapOverworldUrl}
            alt={t.game.map.imgAlt}
            className="gm-map-world-img"
            draggable={false}
          />

          {/* Subtle pixel micro-animations pinned to map landmarks */}
          <div className="gm-ambient-layer" aria-hidden="true">
            {/* Campfire glow & rising embers */}
            <span className="gm-map-fire-glow" style={{ left: '14.6%', top: '31.9%' }} />
            <span className="gm-map-ember" style={{ left: '14.3%', top: '31.0%', animationDelay: '0s' }} />
            <span className="gm-map-ember" style={{ left: '14.9%', top: '31.5%', animationDelay: '0.7s' }} />
            <span className="gm-map-ember" style={{ left: '14.5%', top: '30.5%', animationDelay: '1.35s' }} />

            {/* Brook water sun glints */}
            {WATER_GLINTS.map((g, i) => (
              <span
                key={`glint-${i}`}
                className="gm-water-glint"
                style={{ left: g.left, top: g.top, animationDelay: g.delay }}
              />
            ))}

            {/* Lighthouse warm rotating lantern halo */}
            <span className="gm-map-beacon" style={{ left: '72.0%', top: '52.9%' }} />

            {/* Waterwheel splash foam & upper cascade mist */}
            <span className="gm-wheel-splash" style={{ left: '77.8%', top: '56.0%', animationDelay: '0s' }} />
            <span className="gm-wheel-splash" style={{ left: '78.6%', top: '58.0%', animationDelay: '0.35s' }} />
            <span className="gm-wheel-splash" style={{ left: '84.8%', top: '18.5%', animationDelay: '0.6s' }} />

            {/* Gentle pixel butterflies */}
            <span className="gm-butterfly is-sky" style={{ left: '25.5%', top: '26%', animationDelay: '0s' }} />
            <span className="gm-butterfly is-gold" style={{ left: '58.0%', top: '65%', animationDelay: '2.2s' }} />
          </div>

          <div className="gm-dust-layer" aria-hidden="true">
            {DUST_MOTES.map((m, i) => (
              <span
                key={i}
                className="gm-mote"
                style={{ left: m.left, top: m.top, animationDelay: m.delay }}
              />
            ))}
          </div>

          <div className="gm-map-top-hud">
            <div className="gm-map-sign">
              <PixelEnvelope size={20} sealed={false} />
              <div>
                <div className="gm-map-sign-title">{t.game.map.signTitle}</div>
                <div className="gm-map-sign-sub">
                  {fmt(t.game.map.signSub, { cleared: totalCleared, total: LEVELS.length })}
                </div>
              </div>
            </div>

            <div className="gm-map-top-actions">
              <button
                type="button"
                className="px-btn px-btn-sky gm-map-cta"
                onClick={() => setStreamOpen(true)}
              >
                <span>{MESSAGES[locale].customStream.openBtnGame}</span>
              </button>
              <button
                type="button"
                className="px-btn px-btn-primary gm-map-cta"
                onClick={() => startLevel(recommendedLevel.id)}
              >
                <PixelEnvelope size={16} />
                <span>
                  {fmt(t.game.map.ctaPrefix, {
                    stage: recStageText.gameName,
                    level: recLevelTitle,
                  })}
                </span>
              </button>
            </div>
          </div>

          <div className="gm-pin-layer">
            {STAGES.map((s) => {
              const sText = getStageText(s, locale);
              const pos = CLEARING_COORDS[s.id] ?? { x: 14 + s.id * 12, y: 50 };
              const sum = getStageSummary(s.id, LEVELS, persisted.progress);
              const unlocked = isStageUnlocked(
                s.id,
                LEVELS,
                persisted.progress,
                persisted.unlockedStageMax
              );
              const isSelected = selectedStageId === s.id;
              const isRec = recommendedLevel.stageId === s.id;

              const cls = [
                'gm-pin',
                isSelected ? 'is-selected' : '',
                isRec ? 'is-rec' : '',
                unlocked ? 'is-unlocked' : 'is-locked',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={s.id}
                  type="button"
                  data-stage-id={s.id}
                  className={`gm-station-node ${cls}`}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  onClick={() => selectStation(s.id)}
                  aria-label={fmt(t.game.map.stationAria, {
                    id: s.id,
                    name: sText.gameName,
                    stars: sum.starsEarned,
                  })}
                >
                  <span className="gm-pin-env-wrap">
                    <PixelStationEnvelope
                      stageId={s.id}
                      size={isSelected ? 64 : 56}
                      state={
                        !unlocked
                          ? 'locked'
                          : isSelected
                            ? 'selected'
                            : sum.starsEarned >= sum.maxStars
                              ? 'gold'
                              : 'unlocked'
                      }
                    />
                    {!unlocked && (
                      <span className="gm-pin-lock">
                        <PixelLock size={14} />
                      </span>
                    )}
                  </span>
                  <span className="gm-pin-label">{sText.gameName}</span>
                  <span className="gm-pin-stars">
                    <PixelStar filled={sum.starsEarned > 0} size={11} />
                    <span>
                      {sum.starsEarned}/{sum.maxStars}
                    </span>
                  </span>
                </button>
              );
            })}

            {/* Persistent smooth-traveling postman sprite */}
            <div
              className={`gm-traveler ${isWalking ? 'is-walking' : ''}`}
              data-walking={isWalking ? 'true' : 'false'}
              style={{ left: `${postmanPos.x}%`, top: `${postmanPos.y}%` }}
              aria-hidden="true"
            >
              {isWalking && (
                <span className="gm-traveler-dust" />
              )}
              <div
                className="gm-traveler-sprite"
                style={{ transform: `scaleX(${postmanPos.facing})` }}
              >
                <PixelPostman size={32} bob={!isWalking} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <section
        className="gm-mailbag"
        aria-label={fmt(t.game.map.mailbagAria, { name: stageText.gameName })}
      >
        <div className="gm-mailbag-head">
          <div>
            <div className="gm-mailbag-title">
              <span className="gm-mailbag-tag">
                {fmt(t.game.map.stationTag, { id: stage.id, badge: stageText.gameBadge })}
              </span>
              <span>{stageText.gameName}</span>
              <span style={{ color: '#ffe285', fontSize: 12 }}>
                {fmt(t.game.map.lettersCount, {
                  stars: stageSummary.starsEarned,
                  max: stageSummary.maxStars,
                  cleared: stageSummary.cleared,
                  total: stageSummary.total,
                })}
              </span>
            </div>
            <div className="gm-mailbag-focus">{stageText.focusSummary}</div>
          </div>

          <div className="gm-mailbag-reqs">
            <span className="gm-req-chip">{fmt(t.game.map.passReq, { acc: stage.passAcc })}</span>
            <span className="gm-req-chip">
              {fmt(t.game.map.star2Req, { wpm: stage.star2Wpm, acc: stage.star2Acc })}
            </span>
            <span className="gm-req-chip">
              {fmt(t.game.map.star3Req, { wpm: stage.star3Wpm, acc: stage.star3Acc })}
            </span>
          </div>
        </div>

        {!stageUnlocked && (
          <div className="gm-jump-bar">
            <span>{t.game.map.jumpNote}</span>
            <button
              type="button"
              className="px-btn px-btn-primary"
              onClick={() => jumpStage(stage.id)}
            >
              {t.game.map.jumpBtn}
            </button>
          </div>
        )}

        <div className="gm-letters-row">
          {stageLevels.map((lvl) => {
            const lvlTitle = getLevelTitle(lvl, 'game', locale);
            const unlocked = isLevelUnlocked(
              lvl,
              LEVELS,
              persisted.progress,
              persisted.unlockedStageMax
            );
            const prog = persisted.progress[lvl.id];
            const stars = prog?.stars ?? 0;
            const isRec = lvl.id === recommendedLevel.id;
            const isStream = lvl.kind === 'stream';

            const waxTone: WaxSealTone = !unlocked
              ? 'slate'
              : stars >= 3
                ? 'gold'
                : stars >= 1
                  ? 'bronze'
                  : isRec
                    ? 'crimson'
                    : isStream
                      ? 'sky'
                      : 'emerald';
            const waxMotif: WaxSealMotif = !unlocked
              ? 'lock'
              : stars >= 1
                ? 'star'
                : isStream
                  ? 'bolt'
                  : 'envelope';
            const envCls = [
              'gm-letter-slot',
              isStream ? 'is-stream' : '',
              isRec ? 'is-rec' : '',
              stars >= 1 ? 'is-sent' : '',
              !unlocked ? 'is-locked' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <article key={lvl.id} className={envCls}>
                {/* Folded triangular envelope flap + scalloped wax seal + stamp */}
                <div className="gm-env-flap" aria-hidden="true">
                  <svg
                    className="gm-env-flap-svg"
                    viewBox="0 0 220 40"
                    preserveAspectRatio="none"
                  >
                    {/* Subtle shadow triangle under flap */}
                    <polygon
                      points="0,4 220,4 110,36"
                      fill="#2b1a10"
                      opacity="0.16"
                    />
                    <polygon
                      points="0,0 220,0 110,32"
                      className="gm-env-flap-poly"
                    />
                    <polyline
                      points="0,1 110,32 220,1"
                      fill="none"
                      stroke="#2b1a10"
                      strokeWidth="2.4"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <span className="gm-env-seal">
                    <PixelWaxSeal tone={waxTone} motif={waxMotif} size={34} />
                  </span>
                  <span className="gm-env-stamp">
                    <PixelPostageStamp
                      color={stage.accentColor}
                      locked={!unlocked}
                      isStream={isStream}
                      size={28}
                    />
                  </span>
                  {stars >= 1 && (
                    <span className="gm-env-postmark" aria-hidden="true">
                      <svg width="46" height="28" viewBox="0 0 46 28" shapeRendering="crispEdges">
                        <circle cx="14" cy="14" r="10" fill="none" stroke="#5c3a21" strokeWidth="1.6" />
                        <circle cx="14" cy="14" r="7" fill="none" stroke="#5c3a21" strokeWidth="1" />
                        <path d="M24 8 Q28 5 32 8 T40 8 T46 8" fill="none" stroke="#5c3a21" strokeWidth="1.2" />
                        <path d="M24 14 Q28 11 32 14 T40 14 T46 14" fill="none" stroke="#5c3a21" strokeWidth="1.2" />
                        <path d="M24 20 Q28 17 32 20 T40 20 T46 20" fill="none" stroke="#5c3a21" strokeWidth="1.2" />
                      </svg>
                    </span>
                  )}
                </div>

                <div className="gm-letter-slot-body">
                  <div className="gm-letter-slot-top">
                    <span>{fmt(t.game.map.letterOrder, { order: lvl.order })}</span>
                    <span className={`gm-kind-pill ${isStream ? 'is-stream' : ''}`}>
                      {isStream ? t.game.map.kindStream : t.game.map.kindFixed}
                    </span>
                  </div>
                  <div className="gm-letter-slot-title" title={lvlTitle}>
                    {lvlTitle}
                  </div>
                  <div className="gm-letter-slot-meta">
                    <span className="gm-stars-inline">
                      {[1, 2, 3].map((n) => (
                        <PixelStar key={n} filled={stars >= n} size={13} />
                      ))}
                    </span>
                    <span>
                      {prog && prog.attempts > 0
                        ? fmt(t.game.map.bestWpm, { wpm: prog.bestWpm })
                        : isStream
                          ? t.game.map.dynamicGen
                          : t.game.map.notSent}
                    </span>
                  </div>
                  <div className="gm-slot-actions">
                    <button
                      type="button"
                      className={`px-btn ${unlocked ? (isRec ? 'px-btn-primary' : 'px-btn-green') : ''}`}
                      disabled={!unlocked}
                      onClick={() => startLevel(lvl.id)}
                    >
                      {!unlocked ? (
                        <>
                          <PixelLock size={12} />
                          <span>{t.game.map.locked}</span>
                        </>
                      ) : prog && prog.attempts > 0 ? (
                        t.game.map.retry
                      ) : (
                        t.game.map.write
                      )}
                    </button>
                    <button
                      type="button"
                      className="px-btn px-btn-round px-btn-story"
                      title={t.game.map.replayTitle}
                      aria-label={fmt(t.game.map.replayAria, { title: lvlTitle })}
                      onClick={() => openDialogueReplay(lvl.id, 'intro')}
                    >
                      <PixelChat size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {streamOpen && <CustomStreamModal onClose={() => setStreamOpen(false)} />}
    </div>
  );
};
