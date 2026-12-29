import React from 'react';
import { useApp } from '../../app/AppContext';
import { MESSAGES, getDecoyAllocationRows, getDecoyRisks } from '../../i18n';

export const DecoyReport: React.FC = () => {
  const { persisted, canResumeFromDecoy, triggerBossKey } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].stealth.decoy;
  const rows = getDecoyAllocationRows(locale);
  const risks = getDecoyRisks(locale);

  return (
    <article className="st-report">
      {canResumeFromDecoy && (
        <div className="st-resume-bar" role="status">
          <span>{t.resumeBanner}</span>
          <button type="button" className="st-resume-link" onClick={triggerBossKey}>
            {t.resumeBtn}
          </button>
        </div>
      )}

      <div className="st-report-kicker">
        <span>{t.kickerLeft}</span>
        <span>{t.kickerRight}</span>
      </div>

      <h1 className="st-report-title">{t.title}</h1>

      <div className="st-report-meta">
        <span>{t.metaAuthor}</span>
        <span>{t.metaDate}</span>
        <span>{t.metaPeriod}</span>
        <span>{t.metaClass}</span>
      </div>

      <div className="st-callout">
        <div className="st-callout-title">{t.calloutTitle}</div>
        <div>{t.calloutBody}</div>
      </div>

      <h2 className="st-report-h2">{t.h1}</h2>
      <p className="st-report-p">{t.h1p1}</p>
      <p className="st-report-p">{t.h1p2}</p>

      <h2 className="st-report-h2">{t.h2}</h2>
      <p className="st-report-p">{t.h2p1}</p>

      <div className="st-table-wrap">
        <table className="st-table">
          <thead>
            <tr>
              <th>{t.thAsset}</th>
              <th className="is-num">{t.thBench}</th>
              <th className="is-num">{t.thTactical}</th>
              <th className="is-num">{t.thDelta}</th>
              <th>{t.thNote}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.asset}>
                <td>{row.asset}</td>
                <td className="is-num">{row.benchmark}</td>
                <td className="is-num">{row.tactical}</td>
                <td className="is-num">{row.delta}</td>
                <td>{row.note}</td>
              </tr>
            ))}
            <tr>
              <td>
                <strong>{t.totalLabel}</strong>
              </td>
              <td className="is-num">
                <strong>100%</strong>
              </td>
              <td className="is-num">
                <strong>100%</strong>
              </td>
              <td className="is-num">
                <strong>0%</strong>
              </td>
              <td>{t.totalNote}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="st-report-h2">{t.h3}</h2>
      <ul className="st-report-list">
        {risks.map((item) => (
          <li key={item.title}>
            <strong>{item.title}</strong>
            {item.body}
          </li>
        ))}
      </ul>

      <p className="st-note">{t.note}</p>
    </article>
  );
};
