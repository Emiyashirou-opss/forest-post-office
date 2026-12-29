import React, { useMemo, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { countBuiltinArchiveDone, countCustomArchiveDone } from '../../app/packsStorage';
import { FINANCE_ARCHIVE } from '../../data/financeArchive';
import { MESSAGES, fmt } from '../../i18n';

function formatSigned(val: number | null, unit: string, digits = 1): string {
  if (val === null || !Number.isFinite(val)) return '--';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(digits)}${unit}`;
}

function displayKeyToken(token: string): string {
  if (token === ' ') return 'Space';
  return token;
}

export const StealthStatsPanel: React.FC = () => {
  const { persisted, customPacks, statsSummary, resetAllStats } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].stealth.stats;
  const [confirmReset, setConfirmReset] = useState(false);

  const chartRuns = useMemo(() => persisted.recentRuns.slice(-24), [persisted.recentRuns]);
  const archiveDoneCount = countBuiltinArchiveDone(persisted.archiveDone);
  const customTotalCount = customPacks.reduce((sum, p) => sum + p.items.length, 0);
  const customDoneCount = countCustomArchiveDone(persisted.archiveDone, customPacks);
  const customExtra =
    customTotalCount > 0
      ? fmt(MESSAGES[locale].archivePack.customExtra, { done: customDoneCount, total: customTotalCount })
      : '';
  const subBaseText = fmt(t.sub, { done: archiveDoneCount, total: FINANCE_ARCHIVE.length });
  const subText = customExtra
    ? `${subBaseText.replace(/[。.]+$/, '')}${customExtra}${locale === 'zh' ? '。' : '.'}`
    : subBaseText;

  const chartGeometry = useMemo(() => {
    const width = 760;
    const height = 180;
    const padLeft = 40;
    const padRight = 16;
    const padTop = 16;
    const padBottom = 26;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    if (chartRuns.length === 0) return null;

    const wpms = chartRuns.map((r) => r.wpm);
    const minVal = Math.max(0, Math.floor((Math.min(...wpms) - 4) / 5) * 5);
    const maxValRaw = Math.ceil((Math.max(...wpms) + 4) / 5) * 5;
    const maxVal = Math.max(minVal + 10, maxValRaw);
    const range = maxVal - minVal;

    const points = chartRuns.map((run, idx) => {
      const x =
        chartRuns.length === 1
          ? padLeft + plotW / 2
          : padLeft + (idx / (chartRuns.length - 1)) * plotW;
      const y = padTop + (1 - (run.wpm - minVal) / range) * plotH;
      return { x, y, run, idx };
    });

    const ticks = [minVal, Math.round(minVal + range / 2), maxVal];
    const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    return { width, height, padLeft, padRight, padTop, padBottom, plotW, plotH, minVal, maxVal, ticks, points, polyline };
  }, [chartRuns]);

  const handleConfirmReset = () => {
    resetAllStats();
    setConfirmReset(false);
  };

  return (
    <section>
      <div className="st-view-head">
        <div>
          <h1 className="st-view-title">{t.title}</h1>
          <p className="st-view-sub">
            {subText}
          </p>
        </div>
      </div>

      <div className="st-kpi-grid">
        <div className="st-kpi-card">
          <div className="st-kpi-label">{t.kpiFirstAvg}</div>
          <div className="st-kpi-val">
            {statsSummary.firstAvgWpm !== null ? `${statsSummary.firstAvgWpm.toFixed(1)}` : '--'}
            <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 4 }}>WPM</span>
          </div>
          <div className="st-kpi-sub">
            {fmt(t.kpiFirstSub, {
              acc: statsSummary.firstAvgAcc !== null ? `${statsSummary.firstAvgAcc.toFixed(1)}%` : '--',
              count: statsSummary.firstCount,
            })}
          </div>
        </div>

        <div className="st-kpi-card">
          <div className="st-kpi-label">{t.kpiPairedGap}</div>
          <div className="st-kpi-val">{formatSigned(statsSummary.pairedBestGap, ' WPM')}</div>
          <div className="st-kpi-sub">
            {fmt(t.kpiPairedSub, {
              last: formatSigned(statsSummary.pairedLastGap, ' WPM'),
              count: statsSummary.repeatCount,
            })}
          </div>
        </div>

        <div className="st-kpi-card">
          <div className="st-kpi-label">{t.kpiStreamAvg}</div>
          <div className="st-kpi-val">
            {statsSummary.streamAvgWpm !== null ? `${statsSummary.streamAvgWpm.toFixed(1)}` : '--'}
            <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 4 }}>WPM</span>
          </div>
          <div className="st-kpi-sub">
            {fmt(t.kpiStreamSub, {
              acc: statsSummary.streamAvgAcc !== null ? `${statsSummary.streamAvgAcc.toFixed(1)}%` : '--',
              count: statsSummary.streamCount,
            })}
          </div>
        </div>

        <div className="st-kpi-card">
          <div className="st-kpi-label">{t.kpiShiftErr}</div>
          <div className="st-kpi-val">
            {statsSummary.shiftErrRate !== null ? `${(statsSummary.shiftErrRate * 100).toFixed(1)}%` : '--'}
          </div>
          <div className="st-kpi-sub">{fmt(t.kpiShiftSub, { count: statsSummary.shiftTotal })}</div>
        </div>
      </div>

      <div className="st-chart-box">
        <div className="st-chart-title">
          <span>{fmt(t.chartTitle, { count: chartRuns.length })}</span>
          <span style={{ fontSize: 11.5, fontWeight: 400, color: '#5f6368' }}>{t.chartUnit}</span>
        </div>

        {!chartGeometry ? (
          <div className="st-chart-empty">{t.chartEmpty}</div>
        ) : (
          <svg
            viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={t.chartAria}
          >
            {chartGeometry.ticks.map((tick) => {
              const y =
                chartGeometry.padTop +
                (1 - (tick - chartGeometry.minVal) / (chartGeometry.maxVal - chartGeometry.minVal)) *
                  chartGeometry.plotH;
              return (
                <g key={tick}>
                  <line
                    x1={chartGeometry.padLeft}
                    y1={y}
                    x2={chartGeometry.width - chartGeometry.padRight}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth={1}
                  />
                  <text
                    x={chartGeometry.padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={10.5}
                    fill="#6b7280"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {chartGeometry.points.length > 1 && (
              <polyline
                fill="none"
                stroke="#2b579a"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={chartGeometry.polyline}
              />
            )}

            {chartGeometry.points.map((pt) => (
              <circle
                key={`${pt.run.ts}-${pt.idx}`}
                cx={pt.x}
                cy={pt.y}
                r={3.2}
                fill={pt.run.source === 'stream' ? '#1d4ed8' : '#2b579a'}
                stroke="#ffffff"
                strokeWidth={1.2}
              >
                <title>
                  {`${pt.run.title} | ${pt.run.wpm} WPM | ${pt.run.acc.toFixed(1)}%`}
                </title>
              </circle>
            ))}

            <text
              x={chartGeometry.padLeft}
              y={chartGeometry.height - 6}
              fontSize={10.5}
              fill="#6b7280"
            >
              {t.chartEarlier}
            </text>
            <text
              x={chartGeometry.width - chartGeometry.padRight}
              y={chartGeometry.height - 6}
              textAnchor="end"
              fontSize={10.5}
              fill="#6b7280"
            >
              {t.chartLatest}
            </text>
          </svg>
        )}
      </div>

      <div className="st-stats-tables">
        <div>
          <h2 className="st-stats-box-title">{t.topKeysTitle}</h2>
          <table className="st-table">
            <thead>
              <tr>
                <th>{t.thKey}</th>
                <th className="is-num">{t.thErrTotal}</th>
                <th className="is-num">{t.thRate}</th>
              </tr>
            </thead>
            <tbody>
              {statsSummary.topKeys.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: '#6b7280' }}>
                    {t.noData}
                  </td>
                </tr>
              ) : (
                statsSummary.topKeys.map((item) => (
                  <tr key={item.token}>
                    <td>
                      <code>{displayKeyToken(item.token)}</code>
                    </td>
                    <td className="is-num">
                      {item.err} / {item.total}
                    </td>
                    <td className="is-num">{(item.rate * 100).toFixed(1)}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="st-stats-box-title">{t.topBigramsTitle}</h2>
          <table className="st-table">
            <thead>
              <tr>
                <th>{t.thBigram}</th>
                <th className="is-num">{t.thErrTotal}</th>
                <th className="is-num">{t.thRate}</th>
              </tr>
            </thead>
            <tbody>
              {statsSummary.topBigrams.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: '#6b7280' }}>
                    {t.noData}
                  </td>
                </tr>
              ) : (
                statsSummary.topBigrams.map((item) => (
                  <tr key={item.token}>
                    <td>
                      <code>{item.token}</code>
                    </td>
                    <td className="is-num">
                      {item.err} / {item.total}
                    </td>
                    <td className="is-num">{(item.rate * 100).toFixed(1)}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="st-reset-bar">
        <span>{t.resetDesc}</span>
        {!confirmReset ? (
          <button type="button" className="st-link-btn" onClick={() => setConfirmReset(true)}>
            {t.resetBtn}
          </button>
        ) : (
          <div className="st-reset-confirm">
            <span style={{ color: '#b91c1c', fontWeight: 500 }}>{t.resetConfirmLabel}</span>
            <button type="button" className="st-link-btn is-danger" onClick={handleConfirmReset}>
              {t.resetConfirmBtn}
            </button>
            <button type="button" className="st-link-btn" onClick={() => setConfirmReset(false)}>
              {t.resetCancelBtn}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
