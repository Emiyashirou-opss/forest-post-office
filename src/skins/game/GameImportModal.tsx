import React, { useRef, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { MAX_TITLE_LEN } from '../../app/packsStorage';
import { useDialogFocusTrap } from '../../app/useDialogFocusTrap';
import { useImportWizard } from '../../app/useImportWizard';
import type { SplitPreset } from '../../core/types';
import { MESSAGES, fmt } from '../../i18n';

interface GameImportModalProps {
  onClose: () => void;
  onComplete: (packId: string) => void;
}

export const GameImportModal: React.FC<GameImportModalProps> = ({
  onClose,
  onComplete,
}) => {
  const { persisted, customPacks, importCustomPack } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].importModal;

  const modalRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const packNameInputRef = useRef<HTMLInputElement | null>(null);
  const textRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());
  const [uploading, setUploading] = useState(false);

  useDialogFocusTrap(modalRef, packNameInputRef);

  const wizard = useImportWizard({
    locale,
    defaultPackSeq: customPacks.length + 1,
    onSave: (title, preset, items) => {
      const res = importCustomPack(title, preset, items);
      if (!res.ok) return res;
      return { ok: true, packId: res.pack.id };
    },
    onComplete,
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.currentTarget;
    const file = inputEl.files?.[0];
    if (!file) {
      inputEl.value = '';
      return;
    }
    setUploading(true);
    try {
      await wizard.handleFileUpload(file);
    } finally {
      setUploading(false);
      inputEl.value = '';
    }
  };

  const handleDropZhClick = () => {
    if (wizard.hasManualEdits) {
      const msg =
        locale === 'zh'
          ? '检测到你已手动修改或拆分过信笺。剔除含中文行将重新切分并覆盖这些改动，是否继续？'
          : 'You have manual edits or splits in the preview. Dropping Chinese lines will re-split and overwrite those edits. Continue?';
      if (!window.confirm(msg)) return;
    }
    wizard.applyDropChineseLines();
  };

  const handleBackdropClick = () => {
    if (wizard.step === 1 && !wizard.rawText.trim()) {
      onClose();
    }
  };

  return (
    <div
      className="gm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.titleGame}
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="px-parch-panel px-rivets gm-import-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-airmail-strip" />
        <div className="gm-cabinet-head">
          <div>
            <h2 className="gm-cabinet-title">{t.titleGame}</h2>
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

        <div className="gm-import-steps">
          <span className={`gm-import-step ${wizard.step === 1 ? 'is-active' : ''}`}>
            {t.step1Label}
          </span>
          <span className="gm-import-step-sep">▸</span>
          <span className={`gm-import-step ${wizard.step === 2 ? 'is-active' : ''}`}>
            {t.step2Label}
          </span>
        </div>

        {wizard.step === 1 ? (
          <>
            <div className="gm-import-body">
              <div className="gm-stream-group">
                <label htmlFor="gm-import-pack-name" className="gm-stream-label">
                  {t.packNameLabel}
                </label>
                <input
                  ref={packNameInputRef}
                  id="gm-import-pack-name"
                  type="text"
                  className="gm-px-input"
                  maxLength={MAX_TITLE_LEN}
                  placeholder={t.packNamePlaceholder}
                  value={wizard.packTitle}
                  onChange={(e) => wizard.setPackTitle(e.target.value)}
                />
              </div>

              <div className="gm-stream-group">
                <div className="gm-import-upload-row">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    className="px-btn px-btn-sky"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {t.uploadBtn}
                  </button>
                  <span className="gm-import-hint">{t.uploadHint}</span>
                </div>
                <textarea
                  className="gm-import-textarea"
                  aria-label={t.pastePlaceholder}
                  placeholder={t.pastePlaceholder}
                  value={wizard.rawText}
                  onChange={(e) => wizard.setRawText(e.target.value)}
                  spellCheck={false}
                />
              </div>

              <div className="gm-import-opts-row">
                <div className="gm-import-preset-box">
                  <label htmlFor="gm-import-preset" className="gm-stream-label">
                    {t.presetLabel}
                  </label>
                  <select
                    id="gm-import-preset"
                    className="gm-px-select"
                    value={wizard.preset}
                    onChange={(e) => wizard.setPreset(e.target.value as SplitPreset)}
                  >
                    <option value="short">{t.presetShort}</option>
                    <option value="medium">{t.presetMedium}</option>
                    <option value="long">{t.presetLong}</option>
                  </select>
                </div>
                <div className="gm-import-checks">
                  <label className="gm-px-check">
                    <input
                      type="checkbox"
                      checked={wizard.stripMarkdown}
                      onChange={(e) => wizard.setStripMarkdown(e.target.checked)}
                    />
                    <span>{t.stripMdLabel}</span>
                  </label>
                  <label className="gm-px-check">
                    <input
                      type="checkbox"
                      checked={wizard.mergeShort}
                      onChange={(e) => wizard.setMergeShort(e.target.checked)}
                    />
                    <span>{t.mergeShortLabel}</span>
                  </label>
                </div>
              </div>

              {wizard.error && (
                <div className="gm-alert is-err" role="alert">
                  {wizard.error}
                </div>
              )}
            </div>

            <div className="gm-import-foot">
              <button
                type="button"
                className="px-btn px-btn-green"
                disabled={uploading}
                onClick={() => wizard.generatePreview()}
              >
                {t.previewBtn}
              </button>
              <button type="button" className="px-btn" onClick={onClose}>
                {t.cancelBtn}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="gm-import-body">
              <div className="gm-import-summary">
                <span>
                  {fmt(t.summaryStats, {
                    segs: wizard.segments.length,
                    words: wizard.totalWords,
                  })}
                  {wizard.oversizedCount > 0
                    ? fmt(t.oversizedSummary, { count: wizard.oversizedCount })
                    : ''}
                </span>
                <span className="gm-import-hint">{t.splitHint}</span>
              </div>

              {wizard.allIssues.length > 0 && (
                <div className="gm-alert is-warn" role="alert">
                  <div className="gm-alert-text">
                    {fmt(t.nonAsciiBanner, {
                      count: wizard.allIssues.length,
                      sample: wizard.issueSample,
                    })}
                  </div>
                  <div className="gm-alert-actions">
                    <button
                      type="button"
                      className="px-btn px-btn-sm"
                      onClick={() => wizard.applyTransliterate()}
                    >
                      {t.fixTranslit}
                    </button>
                    <button
                      type="button"
                      className="px-btn px-btn-sm"
                      onClick={handleDropZhClick}
                    >
                      {t.fixDropZh}
                    </button>
                    <button
                      type="button"
                      className="px-btn px-btn-sm"
                      onClick={() => wizard.applyStripRemaining()}
                    >
                      {t.fixStripAll}
                    </button>
                  </div>
                </div>
              )}

              {wizard.error && (
                <div className="gm-alert is-err" role="alert">
                  {wizard.error}
                </div>
              )}

              <div className="gm-seg-list">
                {wizard.segments.map((seg, idx) => (
                  <div
                    key={seg.tempId}
                    className={`gm-seg-card ${seg.nonAsciiIssues.length > 0 ? 'has-issue' : ''}`}
                  >
                    <div className="gm-seg-head">
                      <input
                        type="text"
                        className="gm-px-input gm-seg-title-input"
                        aria-label={t.segTitleAria}
                        maxLength={MAX_TITLE_LEN}
                        value={seg.title}
                        onChange={(e) =>
                          wizard.handleEditSegment(seg.tempId, { title: e.target.value })
                        }
                      />
                      <div className="gm-seg-badges">
                        <span className="gm-kind-pill">{fmt(t.wordsUnit, { n: seg.wordCount })}</span>
                        {seg.isOversized && (
                          <span className="gm-kind-pill is-warn">{t.oversizedBadge}</span>
                        )}
                        {seg.nonAsciiIssues.length > 0 && (
                          <span className="gm-kind-pill is-err">
                            {fmt(t.nonAsciiBadge, { n: seg.nonAsciiIssues.length })}
                          </span>
                        )}
                      </div>
                    </div>

                    <textarea
                      ref={(el) => {
                        if (el) textRefs.current.set(seg.tempId, el);
                        else textRefs.current.delete(seg.tempId);
                      }}
                      className="gm-seg-textarea"
                      aria-label={t.segTextAria}
                      value={seg.text}
                      onChange={(e) =>
                        wizard.handleEditSegment(seg.tempId, { text: e.target.value })
                      }
                      spellCheck={false}
                    />

                    <div className="gm-seg-actions">
                      <button
                        type="button"
                        className="px-btn px-btn-sm px-btn-sky"
                        onClick={() => {
                          const el = textRefs.current.get(seg.tempId);
                          wizard.handleSplitAtCursor(seg.tempId, el?.selectionStart ?? 0);
                        }}
                      >
                        {t.splitAtCursor}
                      </button>
                      <button
                        type="button"
                        className="px-btn px-btn-sm"
                        disabled={idx === wizard.segments.length - 1}
                        onClick={() => wizard.handleMergeNext(seg.tempId)}
                      >
                        {t.mergeNext}
                      </button>
                      <button
                        type="button"
                        className="px-btn px-btn-sm px-btn-primary"
                        onClick={() => wizard.handleDeleteSegment(seg.tempId)}
                      >
                        {t.removeSeg}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="gm-import-foot">
              <button
                type="button"
                className="px-btn"
                onClick={() => wizard.goBackToStep1()}
              >
                {t.backStepBtn}
              </button>
              <button
                type="button"
                className="px-btn px-btn-green"
                disabled={!wizard.canSave}
                onClick={() => wizard.handleSave()}
              >
                {t.saveBtn}
              </button>
              <button type="button" className="px-btn" onClick={onClose}>
                {t.cancelBtn}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
