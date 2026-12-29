import React, { useRef, useState } from 'react';
import { useApp } from '../../app/AppContext';
import { MAX_TITLE_LEN } from '../../app/packsStorage';
import { useDialogFocusTrap } from '../../app/useDialogFocusTrap';
import { useImportWizard } from '../../app/useImportWizard';
import type { SplitPreset } from '../../core/types';
import { MESSAGES, fmt } from '../../i18n';

interface StealthImportModalProps {
  onClose: () => void;
  onComplete: (packId: string) => void;
}

export const StealthImportModal: React.FC<StealthImportModalProps> = ({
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
          ? '检测到您已手动编辑或拆分过段落。剔除含中文行将重新切分并覆盖这些改动，是否继续？'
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
      className="st-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.titleStealth}
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="st-modal-card st-import-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="st-modal-head">
          <div>
            <div className="st-modal-title">{t.titleStealth}</div>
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

        <div className="st-import-steps">
          <span className={`st-import-step ${wizard.step === 1 ? 'is-active' : ''}`}>
            {t.step1Label}
          </span>
          <span className="st-import-step-sep">›</span>
          <span className={`st-import-step ${wizard.step === 2 ? 'is-active' : ''}`}>
            {t.step2Label}
          </span>
        </div>

        {wizard.step === 1 ? (
          <>
            <div className="st-modal-body st-import-body">
              <div className="st-modal-row">
                <label htmlFor="st-import-pack-name" className="st-modal-lbl">
                  {t.packNameLabel}
                </label>
                <input
                  ref={packNameInputRef}
                  id="st-import-pack-name"
                  type="text"
                  className="st-search-input"
                  maxLength={MAX_TITLE_LEN}
                  placeholder={t.packNamePlaceholder}
                  value={wizard.packTitle}
                  onChange={(e) => wizard.setPackTitle(e.target.value)}
                />
              </div>

              <div className="st-modal-row">
                <span className="st-modal-lbl">UTF-8</span>
                <div className="st-modal-options">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    className="st-link-btn"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {t.uploadBtn}
                  </button>
                  <span className="st-import-hint">{t.uploadHint}</span>
                </div>
              </div>

              <textarea
                className="st-import-textarea"
                aria-label={t.pastePlaceholder}
                placeholder={t.pastePlaceholder}
                value={wizard.rawText}
                onChange={(e) => wizard.setRawText(e.target.value)}
                spellCheck={false}
              />

              <div className="st-modal-row">
                <label htmlFor="st-import-preset" className="st-modal-lbl">
                  {t.presetLabel}
                </label>
                <div className="st-modal-options">
                  <select
                    id="st-import-preset"
                    className="st-rselect"
                    value={wizard.preset}
                    onChange={(e) => wizard.setPreset(e.target.value as SplitPreset)}
                  >
                    <option value="short">{t.presetShort}</option>
                    <option value="medium">{t.presetMedium}</option>
                    <option value="long">{t.presetLong}</option>
                  </select>
                  <label className="st-rcheck">
                    <input
                      type="checkbox"
                      checked={wizard.stripMarkdown}
                      onChange={(e) => wizard.setStripMarkdown(e.target.checked)}
                    />
                    <span>{t.stripMdLabel}</span>
                  </label>
                  <label className="st-rcheck">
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
                <div className="st-alert is-err" role="alert">
                  {wizard.error}
                </div>
              )}
            </div>

            <div className="st-modal-foot">
              <button type="button" className="st-link-btn" onClick={onClose}>
                {t.cancelBtn}
              </button>
              <button
                type="button"
                className="st-link-btn is-primary"
                disabled={uploading}
                onClick={() => wizard.generatePreview()}
              >
                {t.previewBtn}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="st-modal-body st-import-body">
              <div className="st-import-summary">
                <span>
                  {fmt(t.summaryStats, {
                    segs: wizard.segments.length,
                    words: wizard.totalWords,
                  })}
                  {wizard.oversizedCount > 0
                    ? fmt(t.oversizedSummary, { count: wizard.oversizedCount })
                    : ''}
                </span>
                <span className="st-import-hint">{t.splitHint}</span>
              </div>

              {wizard.allIssues.length > 0 && (
                <div className="st-alert is-warn" role="alert">
                  <div className="st-alert-text">
                    {fmt(t.nonAsciiBanner, {
                      count: wizard.allIssues.length,
                      sample: wizard.issueSample,
                    })}
                  </div>
                  <div className="st-alert-actions">
                    <button
                      type="button"
                      className="st-link-btn"
                      onClick={() => wizard.applyTransliterate()}
                    >
                      {t.fixTranslit}
                    </button>
                    <button
                      type="button"
                      className="st-link-btn"
                      onClick={handleDropZhClick}
                    >
                      {t.fixDropZh}
                    </button>
                    <button
                      type="button"
                      className="st-link-btn"
                      onClick={() => wizard.applyStripRemaining()}
                    >
                      {t.fixStripAll}
                    </button>
                  </div>
                </div>
              )}

              {wizard.error && (
                <div className="st-alert is-err" role="alert">
                  {wizard.error}
                </div>
              )}

              <div className="st-seg-list">
                {wizard.segments.map((seg, idx) => (
                  <div
                    key={seg.tempId}
                    className={`st-seg-card ${seg.nonAsciiIssues.length > 0 ? 'has-issue' : ''}`}
                  >
                    <div className="st-seg-head">
                      <input
                        type="text"
                        className="st-seg-title-input"
                        aria-label={t.segTitleAria}
                        maxLength={MAX_TITLE_LEN}
                        value={seg.title}
                        onChange={(e) =>
                          wizard.handleEditSegment(seg.tempId, { title: e.target.value })
                        }
                      />
                      <div className="st-seg-badges">
                        <span className="st-tag">{fmt(t.wordsUnit, { n: seg.wordCount })}</span>
                        {seg.isOversized && (
                          <span className="st-tag is-warn">{t.oversizedBadge}</span>
                        )}
                        {seg.nonAsciiIssues.length > 0 && (
                          <span className="st-tag is-err">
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
                      className="st-seg-textarea"
                      aria-label={t.segTextAria}
                      value={seg.text}
                      onChange={(e) =>
                        wizard.handleEditSegment(seg.tempId, { text: e.target.value })
                      }
                      spellCheck={false}
                    />

                    <div className="st-seg-actions">
                      <button
                        type="button"
                        className="st-link-btn"
                        onClick={() => {
                          const el = textRefs.current.get(seg.tempId);
                          wizard.handleSplitAtCursor(seg.tempId, el?.selectionStart ?? 0);
                        }}
                      >
                        {t.splitAtCursor}
                      </button>
                      <button
                        type="button"
                        className="st-link-btn"
                        disabled={idx === wizard.segments.length - 1}
                        onClick={() => wizard.handleMergeNext(seg.tempId)}
                      >
                        {t.mergeNext}
                      </button>
                      <button
                        type="button"
                        className="st-link-btn is-danger"
                        onClick={() => wizard.handleDeleteSegment(seg.tempId)}
                      >
                        {t.removeSeg}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="st-modal-foot">
              <button
                type="button"
                className="st-link-btn"
                onClick={() => wizard.goBackToStep1()}
              >
                {t.backStepBtn}
              </button>
              <button type="button" className="st-link-btn" onClick={onClose}>
                {t.cancelBtn}
              </button>
              <button
                type="button"
                className="st-link-btn is-primary"
                disabled={!wizard.canSave}
                onClick={() => wizard.handleSave()}
              >
                {t.saveBtn}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
