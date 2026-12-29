import React, { useEffect, useRef, useState } from 'react';
import deskInteriorUrl from '../../assets/pixel/scenes-optimized/desk-interior.webp';
import { useApp } from '../../app/AppContext';
import { MESSAGES, fmt } from '../../i18n';
import { PixelChart } from './PixelSprites';

export const GameStatsDrawer: React.FC = () => {
  const { persisted, statsSummary, resetAllStats } = useApp();
  const t = MESSAGES[persisted.prefs.locale].game.stats;
  const [confirmArmed, setConfirmArmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleResetClick = () => {
    if (!confirmArmed) {
      setConfirmArmed(true);
      timerRef.current = window.setTimeout(() => setConfirmArmed(false), 4500);
      return;
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setConfirmArmed(false);
    resetAllStats();
  };

  const runs = persisted.recentRuns.slice(-24);
  const chartW = 860;
  const chartH = 160;
  const padL = 42;
  const padR = 18;
  const padT = 18;
  const padB = 26;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const wpms = runs.map((r) => r.wpm);
  const minWpm = wpms.length ? Math.max(0, Math.floor((Math.min(...wpms) - 6) / 5) * 5) : 0;
  const maxWpm = wpms.length ? Math.max(minWpm + 20, Math.ceil((Math.max(...wpms) + 6) / 5) * 5) : 60;
  const xFor = (i: number) => (runs.length <= 1 ? padL + plotW / 2 : padL + (i / (runs.length - 1)) * plotW);
  const yFor = (v: number) => padT + (1 - (v - minWpm) / Math.max(1, maxWpm - minWpm)) * plotH;

  const pointsAttr = runs.map((r, i) => `${Math.round(xFor(i))},${Math.round(yFor(r.wpm))}`).join(' ');

  return (
    <div className="gm-ledger-screen">
      <img src={deskInteriorUrl} alt="" className="gm-scene-bg" draggable={false} />
      <div className="gm-scene-scrim" />

      <div className="gm-ledger-inner">
        <header className="px-wood-panel gm-ledger-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PixelChart size={26} />
            <div>
              <h1 className="gm-ledger-title">{t.title}</h1>
              <p className="gm-ledger-sub">{t.sub}</p>
            </div>
          </div>
          <button
            type="button"
            className={`px-btn ${confirmArmed ? 'px-btn-primary' : 'px-btn-wood'}`}
            onClick={handleResetClick}
          >
            {confirmArmed ? t.resetConfirm : t.resetBtn}
          </button>
        </header>

        <section className="gm-kpi-grid">
          <div className="px-parch-panel px-rivets gm-kpi-card">
            <div className="gm-kpi-label">{t.kpiFirstAvg}</div>
            <div className="gm-kpi-val is-green">
              {statsSummary.firstAvgWpm !== null ? `${Math.round(statsSummary.firstAvgWpm)} WPM` : '--'}
            </div>
            <div className="gm-kpi-foot">
              {statsSummary.firstCount > 0
                ? fmt(t.kpiFirstFoot, {
                    count: statsSummary.firstCount,
                    acc: statsSummary.firstAvgAcc?.toFixed(1) ?? '--',
                  })
                : t.kpiFirstEmpty}
            </div>
          </div>

          <div className="px-parch-panel px-rivets gm-kpi-card">
            <div className="gm-kpi-label">{t.kpiPairedGap}</div>
            <div className="gm-kpi-val is-sky">
              {statsSummary.pairedBestGap !== null
                ? `${statsSummary.pairedBestGap >= 0 ? '+' : ''}${Math.round(statsSummary.pairedBestGap)} WPM`
                : '--'}
            </div>
            <div className="gm-kpi-foot">
              {statsSummary.repeatCount > 0
                ? fmt(t.kpiPairedFoot, { count: statsSummary.repeatCount })
                : t.kpiPairedEmpty}
            </div>
          </div>

          <div className="px-parch-panel px-rivets gm-kpi-card">
            <div className="gm-kpi-label">{t.kpiStreamAvg}</div>
            <div className="gm-kpi-val is-orange">
              {statsSummary.streamAvgWpm !== null ? `${Math.round(statsSummary.streamAvgWpm)} WPM` : '--'}
            </div>
            <div className="gm-kpi-foot">
              {fmt(t.kpiStreamFoot, { count: statsSummary.streamCount })}
            </div>
          </div>

          <div className="px-parch-panel px-rivets gm-kpi-card">
            <div className="gm-kpi-label">{t.kpiShiftErr}</div>
            <div className="gm-kpi-val">
              {statsSummary.shiftErrRate !== null
                ? `${(statsSummary.shiftErrRate * 100).toFixed(1)}%`
                : '--'}
            </div>
            <div className="gm-kpi-foot">
              {fmt(t.kpiShiftFoot, { count: statsSummary.shiftTotal })}
            </div>
          </div>
        </section>

        <section className="px-parch-panel px-rivets gm-panel-pad">
          <div className="gm-panel-title-row">
            <span>{t.chartTitle}</span>
            <span style={{ fontSize: 12, color: '#6e4e34' }}>{t.chartLegend}</span>
          </div>
          {runs.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', color: '#6e4e34' }}>
              {t.chartEmpty}
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              width="100%"
              height="160"
              shapeRendering="crispEdges"
              style={{ display: 'block', background: '#fff9ea', border: '2px solid #2b1a10' }}
            >
              {[0, 0.5, 1].map((tStep) => {
                const v = Math.round(minWpm + (1 - tStep) * (maxWpm - minWpm));
                const y = Math.round(padT + tStep * plotH);
                return (
                  <g key={tStep}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#d9c093"
                      strokeDasharray="4 4"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#6e4e34"
                      fontSize="12"
                      fontFamily="Fusion Pixel 12px Monospaced SC, monospace"
                    >
                      {v}
                    </text>
                  </g>
                );
              })}

              {runs.length >= 2 && (
                <polyline
                  points={pointsAttr}
                  fill="none"
                  stroke="#3f7d47"
                  strokeWidth="3"
                />
              )}

              {runs.map((r, i) => {
                const cx = Math.round(xFor(i));
                const cy = Math.round(yFor(r.wpm));
                const fill =
                  r.source === 'stream' ? '#4a89bd' : r.source === 'archive' ? '#d96528' : '#3f7d47';
                return (
                  <g key={`${r.ts}-${i}`}>
                    <rect
                      x={cx - 4}
                      y={cy - 4}
                      width="8"
                      height="8"
                      fill={fill}
                      stroke="#2b1a10"
                      strokeWidth="1.5"
                    >
                      <title>{`${r.title}: ${r.wpm} WPM / ${r.acc.toFixed(1)}%`}</title>
                    </rect>
                    {(i === 0 || i === runs.length - 1) && (
                      <text
                        x={cx}
                        y={chartH - 7}
                        textAnchor="middle"
                        fill="#6e4e34"
                        fontSize="12"
                        fontFamily="Fusion Pixel 12px Monospaced SC, monospace"
                      >
                        #{i + 1}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </section>

        <section className="gm-two-col">
          <div className="px-parch-panel px-rivets gm-panel-pad">
            <div className="gm-panel-title-row">
              <span>{t.topKeysTitle}</span>
              <span style={{ fontSize: 12, color: '#6e4e34' }}>{t.sampleMin}</span>
            </div>
            {statsSummary.topKeys.length === 0 ? (
              <div style={{ color: '#6e4e34', fontSize: 12 }}>{t.noWeakKeys}</div>
            ) : (
              <div className="gm-weak-list">
                {statsSummary.topKeys.map((item) => (
                  <div key={item.token} className="gm-weak-item">
                    <span className="gm-keycap-mini">
                      {item.token === ' ' ? t.spaceToken : item.token}
                    </span>
                    <div
                      className="gm-seg-bar"
                      title={fmt(t.errTooltip, { err: item.err, total: item.total })}
                    >
                      <div
                        className="gm-seg-fill"
                        style={{ width: `${Math.min(100, Math.round(item.rate * 100))}%` }}
                      />
                    </div>
                    <span style={{ textAlign: 'right', fontSize: 12 }}>
                      {(item.rate * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-parch-panel px-rivets gm-panel-pad">
            <div className="gm-panel-title-row">
              <span>{t.topBigramsTitle}</span>
              <span style={{ fontSize: 12, color: '#6e4e34' }}>{t.sampleMin}</span>
            </div>
            {statsSummary.topBigrams.length === 0 ? (
              <div style={{ color: '#6e4e34', fontSize: 12 }}>{t.noWeakBigrams}</div>
            ) : (
              <div className="gm-weak-list">
                {statsSummary.topBigrams.map((item) => (
                  <div key={item.token} className="gm-weak-item">
                    <span className="gm-keycap-mini">{item.token}</span>
                    <div
                      className="gm-seg-bar"
                      title={fmt(t.errTooltip, { err: item.err, total: item.total })}
                    >
                      <div
                        className="gm-seg-fill"
                        style={{ width: `${Math.min(100, Math.round(item.rate * 100))}%` }}
                      />
                    </div>
                    <span style={{ textAlign: 'right', fontSize: 12 }}>
                      {(item.rate * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
