import React, { useState } from 'react';
import { useApp } from '../../app/AppContext';
import type { PunctLevel, StreamOptions } from '../../core/types';
import { MESSAGES, fmt } from '../../i18n';

interface CustomStreamModalProps {
  onClose: () => void;
}

const LENGTH_PRESETS = [20, 40, 60, 100] as const;

export const CustomStreamModal: React.FC<CustomStreamModalProps> = ({ onClose }) => {
  const { persisted, startCustomStream } = useApp();
  const t = MESSAGES[persisted.prefs.locale].customStream;

  const [homeRowOnly, setHomeRowOnly] = useState(false);
  const [length, setLength] = useState<number>(40);
  const [useCase, setUseCase] = useState(true);
  const [useDigits, setUseDigits] = useState(false);
  const [weakFocus, setWeakFocus] = useState(true);
  const [punctLevel, setPunctLevel] = useState<PunctLevel>('basic');

  const summaryFlags = homeRowOnly
    ? `${fmt(t.lengthUnit, { n: length })} · ${t.flagHomeRow}`
    : [
        fmt(t.lengthUnit, { n: length }),
        useCase ? t.flagCase : '',
        useDigits ? t.flagDigits : '',
        punctLevel === 'none'
          ? t.punctNone
          : punctLevel === 'basic'
            ? t.punctBasic
            : punctLevel === 'data'
              ? t.punctData
              : t.punctDialogue,
        weakFocus ? t.flagWeak : '',
      ]
        .filter(Boolean)
        .join(' · ');

  const handleStart = () => {
    const opts: StreamOptions = {
      length,
      homeRowOnly,
      useCase: homeRowOnly ? false : useCase,
      useDigits: homeRowOnly ? false : useDigits,
      usePunct: homeRowOnly ? false : punctLevel !== 'none',
      punctLevel: homeRowOnly ? 'none' : punctLevel,
      weakFocus: homeRowOnly ? false : weakFocus,
    };
    onClose();
    startCustomStream(opts);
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
        className="px-parch-panel px-rivets gm-stream-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-airmail-strip" />
        <div className="gm-cabinet-head">
          <div>
            <h2 className="gm-cabinet-title">{t.title}</h2>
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

        <div className="gm-stream-body">
          <div className="gm-stream-group">
            <div className="gm-stream-label">{t.scopeLabel}</div>
            <div className="gm-stream-chips">
              <button
                type="button"
                className={`px-btn ${!homeRowOnly ? 'px-btn-green' : ''}`}
                onClick={() => setHomeRowOnly(false)}
              >
                {t.scopeFull}
              </button>
              <button
                type="button"
                className={`px-btn ${homeRowOnly ? 'px-btn-green' : ''}`}
                onClick={() => setHomeRowOnly(true)}
              >
                {t.scopeHomeRow}
              </button>
            </div>
            {homeRowOnly && <div className="gm-stream-hint">{t.homeRowHint}</div>}
          </div>

          <div className="gm-stream-group">
            <div className="gm-stream-label">{t.lengthLabel}</div>
            <div className="gm-stream-chips">
              {LENGTH_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`px-btn ${length === n ? 'px-btn-primary' : ''}`}
                  onClick={() => setLength(n)}
                >
                  {fmt(t.lengthUnit, { n })}
                </button>
              ))}
            </div>
          </div>

          <div className="gm-stream-group">
            <div className="gm-stream-label">{t.switchesLabel}</div>
            <div className="gm-stream-chips">
              <button
                type="button"
                disabled={homeRowOnly}
                className={`px-btn ${!homeRowOnly && useCase ? 'px-btn-sky' : ''}`}
                onClick={() => setUseCase((v) => !v)}
              >
                {t.useCase}
              </button>
              <button
                type="button"
                disabled={homeRowOnly}
                className={`px-btn ${!homeRowOnly && useDigits ? 'px-btn-sky' : ''}`}
                onClick={() => setUseDigits((v) => !v)}
              >
                {t.useDigits}
              </button>
              <button
                type="button"
                disabled={homeRowOnly}
                className={`px-btn ${!homeRowOnly && weakFocus ? 'px-btn-sky' : ''}`}
                onClick={() => setWeakFocus((v) => !v)}
              >
                {t.weakFocus}
              </button>
            </div>
          </div>

          <div className="gm-stream-group">
            <div className="gm-stream-label">{t.punctLabel}</div>
            <div className="gm-stream-chips">
              {(
                [
                  ['none', t.punctNone],
                  ['basic', t.punctBasic],
                  ['dialogue', t.punctDialogue],
                  ['data', t.punctData],
                ] as const
              ).map(([lvl, label]) => (
                <button
                  key={lvl}
                  type="button"
                  disabled={homeRowOnly}
                  className={`px-btn ${!homeRowOnly && punctLevel === lvl ? 'px-btn-primary' : ''}`}
                  onClick={() => setPunctLevel(lvl)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="gm-keepsake-quote">{fmt(t.previewSummary, { flags: summaryFlags })}</div>

          <div className="gm-modal-actions">
            <button type="button" className="px-btn px-btn-green" onClick={handleStart}>
              {t.startBtn}
            </button>
            <button type="button" className="px-btn" onClick={onClose}>
              {t.cancelBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
