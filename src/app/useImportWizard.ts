import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MAX_IMPORT_CHARS,
  SPLIT_PRESETS,
  countWords,
  deleteSegment,
  detectNonAsciiIssues,
  dropChineseLines,
  mergeWithNext,
  normalizeSegmentText,
  normalizeText,
  splitIntoPassages,
  splitSegmentAt,
  stripRemainingNonAscii,
  transliterateKnownSymbols,
  updateSegment,
  type NonAsciiIssue,
  type PreviewSegment,
} from '../core/textProcessor';
import { containsNonAscii } from '../core/typingEngine';
import type { SplitPreset } from '../core/types';
import { MESSAGES, fmt, type Locale } from '../i18n';
import { MAX_BACKUP_ITEMS_PER_PACK, MAX_TITLE_LEN } from './packsStorage';

const VALID_FILE_EXT_RE = /\.(txt|md)$/i;
const MARKDOWN_EXT_RE = /\.md$/i;
const MAX_UPLOAD_BYTES = MAX_IMPORT_CHARS * 4;
const ISSUE_SAMPLE_LIMIT = 12;

export interface UseImportWizardOptions {
  locale: Locale;
  defaultPackSeq: number;
  onSave: (
    title: string,
    preset: SplitPreset,
    items: Array<{ title: string; text: string }>
  ) => { ok: true; packId: string } | { ok: false; reason: 'quota' | 'invalid' };
  onComplete: (packId: string) => void;
}

export interface UseImportWizardResult {
  step: 1 | 2;
  packTitle: string;
  setPackTitle: (value: string) => void;
  resolvedTitle: string;
  rawText: string;
  setRawText: (value: string) => void;
  preset: SplitPreset;
  setPreset: (value: SplitPreset) => void;
  stripMarkdown: boolean;
  setStripMarkdown: (value: boolean) => void;
  mergeShort: boolean;
  setMergeShort: (value: boolean) => void;
  segments: PreviewSegment[];
  hasManualEdits: boolean;
  error: string | null;
  setError: (value: string | null) => void;
  totalWords: number;
  oversizedCount: number;
  allIssues: NonAsciiIssue[];
  issueSample: string;
  canSave: boolean;
  handleFileUpload: (file: File) => Promise<void>;
  generatePreview: () => boolean;
  applyTransliterate: () => void;
  applyDropChineseLines: () => void;
  applyStripRemaining: () => void;
  handleEditSegment: (tempId: string, patch: { title?: string; text?: string }) => void;
  handleDeleteSegment: (tempId: string) => void;
  handleMergeNext: (tempId: string) => void;
  handleSplitAtCursor: (tempId: string, cursorPos: number) => void;
  handleSave: () => void;
  goBackToStep1: () => void;
}

export function useImportWizard({
  locale,
  defaultPackSeq,
  onSave,
  onComplete,
}: UseImportWizardOptions): UseImportWizardResult {
  const t = MESSAGES[locale].importModal;
  const quotaErr = MESSAGES[locale].archivePack.quotaErr;

  const [step, setStep] = useState<1 | 2>(1);
  const [packTitle, setPackTitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [preset, setPreset] = useState<SplitPreset>('medium');
  const [stripMarkdown, setStripMarkdown] = useState(false);
  const [mergeShort, setMergeShort] = useState(true);
  const [segments, setSegments] = useState<PreviewSegment[]>([]);
  const [hasManualEdits, setHasManualEdits] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadSeqRef = useRef(0);
  const segmentsRef = useRef<PreviewSegment[]>([]);
  const workingNormalizedRef = useRef('');
  const messagesRef = useRef(MESSAGES[locale]);

  useEffect(() => {
    messagesRef.current = MESSAGES[locale];
  }, [locale]);

  useEffect(() => {
    return () => {
      uploadSeqRef.current += 1;
    };
  }, []);

  const commitSegments = useCallback((next: PreviewSegment[]) => {
    segmentsRef.current = next;
    setSegments(next);
  }, []);

  const handleRawTextChange = useCallback((value: string) => {
    uploadSeqRef.current += 1;
    setRawText(value);
  }, []);

  const resolvedTitle = useMemo(() => {
    const fallback = fmt(t.defaultPackName, { n: defaultPackSeq }).slice(0, MAX_TITLE_LEN);
    const trimmed = packTitle.trim();
    if (!trimmed) {
      return fallback;
    }
    return trimmed.slice(0, MAX_TITLE_LEN).trim() || fallback;
  }, [defaultPackSeq, packTitle, t.defaultPackName]);

  const totalWords = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.wordCount, 0),
    [segments]
  );

  const oversizedCount = useMemo(
    () => segments.reduce((sum, seg) => sum + (seg.isOversized ? 1 : 0), 0),
    [segments]
  );

  const allIssues = useMemo(() => {
    const counts = new Map<string, NonAsciiIssue>();
    for (const seg of segments) {
      for (const issue of seg.nonAsciiIssues) {
        const existing = counts.get(issue.char);
        if (existing) {
          existing.count += issue.count;
        } else {
          counts.set(issue.char, {
            char: issue.char,
            codePoint: issue.codePoint,
            count: issue.count,
          });
        }
      }
    }
    return Array.from(counts.values());
  }, [segments]);

  const issueSample = useMemo(() => {
    const items = allIssues
      .slice(0, ISSUE_SAMPLE_LIMIT)
      .map((issue) => `${issue.char} (${issue.codePoint})`);
    const joined = items.join(', ');
    return allIssues.length > ISSUE_SAMPLE_LIMIT ? `${joined}…` : joined;
  }, [allIssues]);

  const canSave = useMemo(
    () =>
      segments.length > 0 &&
      segments.length <= MAX_BACKUP_ITEMS_PER_PACK &&
      allIssues.length === 0 &&
      segments.every((seg) => {
        const len = normalizeSegmentText(seg.text).length;
        return len > 0 && len <= MAX_IMPORT_CHARS;
      }),
    [allIssues.length, segments]
  );

  const splitFromNormalized = useCallback(
    (normalized: string, clearOnEmpty = false): boolean => {
      if (!normalized) {
        if (clearOnEmpty) {
          commitSegments([]);
        }
        setError(t.errNoSegments);
        return false;
      }
      if (normalized.length > MAX_IMPORT_CHARS) {
        setError(t.errTooLong);
        return false;
      }
      const segs = splitIntoPassages(normalized, preset, {
        mergeShort,
        titlePrefix: resolvedTitle,
      });
      if (segs.length === 0) {
        if (clearOnEmpty) {
          commitSegments([]);
        }
        setError(t.errNoSegments);
        return false;
      }
      if (segs.length > MAX_BACKUP_ITEMS_PER_PACK) {
        setError(t.errTooManySegments);
        return false;
      }
      commitSegments(segs);
      setError(null);
      setStep(2);
      return true;
    },
    [commitSegments, mergeShort, preset, resolvedTitle, t.errNoSegments, t.errTooLong, t.errTooManySegments]
  );

  const handleFileUpload = useCallback(async (file: File): Promise<void> => {
    const seq = ++uploadSeqRef.current;
    const mime = file.type.toLowerCase();
    const isMarkdown = MARKDOWN_EXT_RE.test(file.name) || mime === 'text/markdown';
    const isValidType =
      VALID_FILE_EXT_RE.test(file.name) ||
      mime === 'text/plain' ||
      mime === 'text/markdown';
    if (!isValidType) {
      setError(messagesRef.current.importModal.errFileType);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(messagesRef.current.importModal.errTooLong);
      return;
    }

    let buf: ArrayBuffer;
    try {
      buf = await file.arrayBuffer();
    } catch {
      if (seq !== uploadSeqRef.current) {
        return;
      }
      setError(messagesRef.current.importModal.errReadFile);
      return;
    }

    if (seq !== uploadSeqRef.current) {
      return;
    }

    let decoded: string;
    try {
      decoded = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    } catch {
      setError(messagesRef.current.importModal.errUtf8);
      return;
    }

    if (decoded.length > MAX_IMPORT_CHARS) {
      setError(messagesRef.current.importModal.errTooLong);
      return;
    }

    setRawText(decoded);
    setError(null);
    setStripMarkdown(isMarkdown);
    setPackTitle((prev) => {
      if (prev.trim()) {
        return prev;
      }
      const derived = file.name.replace(VALID_FILE_EXT_RE, '').trim().slice(0, MAX_TITLE_LEN);
      return derived || prev;
    });
  }, []);

  const generatePreview = useCallback((): boolean => {
    uploadSeqRef.current += 1;
    if (!rawText.trim()) {
      setError(t.errEmpty);
      return false;
    }
    if (rawText.length > MAX_IMPORT_CHARS) {
      setError(t.errTooLong);
      return false;
    }
    const normalized = normalizeText(rawText, { stripMarkdown });
    const ok = splitFromNormalized(normalized);
    if (ok) {
      workingNormalizedRef.current = normalized;
      setHasManualEdits(false);
    }
    return ok;
  }, [rawText, splitFromNormalized, stripMarkdown, t.errEmpty, t.errTooLong]);

  const transformSegments = useCallback(
    (transform: (text: string) => string) => {
      const next = segmentsRef.current
        .map((seg) => updateSegment([seg], seg.tempId, { text: transform(seg.text) })[0])
        .filter((seg) => seg.text.trim().length > 0);
      commitSegments(next);
      setError(next.length === 0 ? t.errNoSegments : null);
    },
    [commitSegments, t.errNoSegments]
  );

  const applyTransliterate = useCallback(() => {
    workingNormalizedRef.current = transliterateKnownSymbols(workingNormalizedRef.current);
    transformSegments(transliterateKnownSymbols);
  }, [transformSegments]);

  const applyDropChineseLines = useCallback(() => {
    // Re-split from line-preserving workingNormalizedRef (never mutating rawText) so prior
    // transliteration/stripping survives, single newlines stay intact, markdown isn't stripped
    // twice, and Step 1 retains the user's original source text.
    const cleaned = dropChineseLines(workingNormalizedRef.current);
    const ok = splitFromNormalized(cleaned, true);
    if (ok) {
      workingNormalizedRef.current = cleaned;
      setHasManualEdits(false);
    } else if (!cleaned) {
      workingNormalizedRef.current = '';
      setHasManualEdits(false);
    }
  }, [splitFromNormalized]);

  const applyStripRemaining = useCallback(() => {
    workingNormalizedRef.current = stripRemainingNonAscii(workingNormalizedRef.current);
    transformSegments(stripRemainingNonAscii);
  }, [transformSegments]);

  const handleEditSegment = useCallback(
    (tempId: string, patch: { title?: string; text?: string }) => {
      const prev = segmentsRef.current;
      const next = prev.map((seg) => {
        if (seg.tempId !== tempId) {
          return seg;
        }
        const nextTitle = patch.title !== undefined ? patch.title : seg.title;
        if (patch.text === undefined) {
          return nextTitle === seg.title ? seg : { ...seg, title: nextTitle };
        }
        const wordCount = countWords(patch.text);
        return {
          ...seg,
          title: nextTitle,
          text: patch.text,
          wordCount,
          nonAsciiIssues: detectNonAsciiIssues(patch.text),
          isOversized: wordCount > SPLIT_PRESETS[seg.preset].maxWords,
        };
      });
      const changed = next.some((seg, idx) => {
        const oldSeg = prev[idx];
        return !oldSeg || seg.title !== oldSeg.title || seg.text !== oldSeg.text;
      });
      if (changed) {
        commitSegments(next);
        setHasManualEdits(true);
      }
    },
    [commitSegments]
  );

  const handleDeleteSegment = useCallback(
    (tempId: string) => {
      const prev = segmentsRef.current;
      const next = deleteSegment(prev, tempId);
      if (next.length !== prev.length) {
        commitSegments(next);
        setHasManualEdits(true);
      }
    },
    [commitSegments]
  );

  const handleMergeNext = useCallback(
    (tempId: string) => {
      const prev = segmentsRef.current;
      const next = mergeWithNext(prev, tempId);
      if (next.length !== prev.length) {
        commitSegments(next);
        setHasManualEdits(true);
      }
    },
    [commitSegments]
  );

  const handleSplitAtCursor = useCallback(
    (tempId: string, cursorPos: number) => {
      const prev = segmentsRef.current;
      if (prev.length >= MAX_BACKUP_ITEMS_PER_PACK) {
        setError(t.errTooManySegments);
        return;
      }
      const next = splitSegmentAt(prev, tempId, cursorPos);
      if (next.length !== prev.length) {
        commitSegments(next);
        setHasManualEdits(true);
      }
    },
    [commitSegments, t.errTooManySegments]
  );

  const handleSave = useCallback(() => {
    const currentSegments = segmentsRef.current;
    if (currentSegments.length === 0) {
      setError(t.errNoSegments);
      return;
    }
    if (currentSegments.length > MAX_BACKUP_ITEMS_PER_PACK) {
      setError(t.errTooManySegments);
      return;
    }

    const cleanedItems: Array<{ title: string; text: string }> = [];
    for (let i = 0; i < currentSegments.length; i += 1) {
      const seg = currentSegments[i];
      const clean = normalizeSegmentText(seg.text);
      if (!clean) {
        setError(t.errNoSegments);
        return;
      }
      if (clean.length > MAX_IMPORT_CHARS) {
        setError(t.errTooLong);
        return;
      }
      if (containsNonAscii(clean)) {
        setError(t.errNonAsciiGate);
        return;
      }
      cleanedItems.push({
        title: seg.title.trim().slice(0, MAX_TITLE_LEN) || `Part ${i + 1}`,
        text: clean,
      });
    }

    const res = onSave(resolvedTitle, preset, cleanedItems);
    if (!res.ok) {
      setError(res.reason === 'quota' ? quotaErr : t.errSaveInvalid);
      return;
    }

    setError(null);
    onComplete(res.packId);
  }, [
    onComplete,
    onSave,
    preset,
    quotaErr,
    resolvedTitle,
    t.errNoSegments,
    t.errNonAsciiGate,
    t.errSaveInvalid,
    t.errTooLong,
    t.errTooManySegments,
  ]);

  const goBackToStep1 = useCallback(() => {
    setStep(1);
    setError(null);
  }, []);

  return {
    step,
    packTitle,
    setPackTitle,
    resolvedTitle,
    rawText,
    setRawText: handleRawTextChange,
    preset,
    setPreset,
    stripMarkdown,
    setStripMarkdown,
    mergeShort,
    setMergeShort,
    segments,
    hasManualEdits,
    error,
    setError,
    totalWords,
    oversizedCount,
    allIssues,
    issueSample,
    canSave,
    handleFileUpload,
    generatePreview,
    applyTransliterate,
    applyDropChineseLines,
    applyStripRemaining,
    handleEditSegment,
    handleDeleteSegment,
    handleMergeNext,
    handleSplitAtCursor,
    handleSave,
    goBackToStep1,
  };
}
