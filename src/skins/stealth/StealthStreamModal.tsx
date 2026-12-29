import React, { useState } from 'react';
import { useApp } from '../../app/AppContext';
import type { PunctLevel, StreamOptions } from '../../core/types';
import { MESSAGES, fmt } from '../../i18n';

interface StealthStreamModalProps {
  onClose: () => void;
}

const LENGTH_PRESETS = [20, 40, 60, 100] as const;

export const StealthStreamModal: React.FC<StealthStreamModalProps> = ({ onClose }) => {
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
      className="st-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.dialogAria}
      onClick={onClose}
    >
      <div className="st-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="st-modal-head">
          <div>
            <div className="st-modal-title">{t.title}</div>
            <div className="st-modal-sub">{t.sub}</div>
          </div>
          <button
            type="button"
            className="st-nav-close"
            aria-label={t.closeAria}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="st-modal-body">
          <div className="st-modal-row">
            <span className="st-modal-lbl">{t.scopeLabel}</span>
            <div className="st-modal-options">
              <button
                type="button"
                className={`st-link-btn ${!homeRowOnly ? 'is-primary' : ''}`}
                onClick={() => setHomeRowOnly(false)}
              >
                {t.scopeFull}
              </button>
              <button
                type="button"
                className={`st-link-btn ${homeRowOnly ? 'is-primary' : ''}`}
                onClick={() => setHomeRowOnly(true)}
              >
                {t.scopeHomeRow}
              </button>
            </div>
          </div>
          {homeRowOnly && <div className="st-modal-note">{t.homeRowHint}</div>}

          <div className="st-modal-row">
            <span className="st-modal-lbl">{t.lengthLabel}</span>
            <div className="st-modal-options">
              {LENGTH_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`st-link-btn ${length === n ? 'is-primary' : ''}`}
                  onClick={() => setLength(n)}
                >
                  {fmt(t.lengthUnit, { n })}
                </button>
              ))}
            </div>
          </div>

          <div className="st-modal-row">
            <span className="st-modal-lbl">{t.switchesLabel}</span>
            <div className="st-modal-options">
              <label className="st-rcheck">
                <input
                  type="checkbox"
                  disabled={homeRowOnly}
                  checked={!homeRowOnly && useCase}
                  onChange={(e) => setUseCase(e.target.checked)}
                />
                <span>{t.useCase}</span>
              </label>
              <label className="st-rcheck">
                <input
                  type="checkbox"
                  disabled={homeRowOnly}
                  checked={!homeRowOnly && useDigits}
                  onChange={(e) => setUseDigits(e.target.checked)}
                />
                <span>{t.useDigits}</span>
              </label>
              <label className="st-rcheck">
                <input
                  type="checkbox"
                  disabled={homeRowOnly}
                  checked={!homeRowOnly && weakFocus}
                  onChange={(e) => setWeakFocus(e.target.checked)}
                />
                <span>{t.weakFocus}</span>
              </label>
            </div>
          </div>

          <div className="st-modal-row">
            <span className="st-modal-lbl">{t.punctLabel}</span>
            <select
              className="st-rselect"
              disabled={homeRowOnly}
              value={homeRowOnly ? 'none' : punctLevel}
              onChange={(e) => setPunctLevel(e.target.value as PunctLevel)}
            >
              <option value="none">{t.punctNone}</option>
              <option value="basic">{t.punctBasic}</option>
              <option value="dialogue">{t.punctDialogue}</option>
              <option value="data">{t.punctData}</option>
            </select>
          </div>

          <div className="st-modal-summary">{fmt(t.previewSummary, { flags: summaryFlags })}</div>
        </div>

        <div className="st-modal-foot">
          <button type="button" className="st-link-btn" onClick={onClose}>
            {t.cancelBtn}
          </button>
          <button type="button" className="st-link-btn is-primary" onClick={handleStart}>
            {t.startBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
