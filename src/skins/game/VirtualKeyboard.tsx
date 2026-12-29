import React from 'react';
import { useApp } from '../../app/AppContext';
import { KEYBOARD_ROWS, getKeyGuidance } from '../../core/keyboardMap';
import type { FingerId } from '../../core/types';
import { MESSAGES, fmt, getFingerLabel } from '../../i18n';
import { PixelArrowDown } from './PixelSprites';

interface VirtualKeyboardProps {
  nextChar: string | null;
  pressedCode?: string | null;
  wrongCode?: string | null;
  lastWrong?: boolean;
}

const LEGEND_ITEMS: readonly { finger: FingerId; color: string }[] = [
  { finger: 'L-pinky', color: '#e8cdc2' },
  { finger: 'L-ring', color: '#ebdcb2' },
  { finger: 'L-middle', color: '#dce3b8' },
  { finger: 'L-index', color: '#c5e0c6' },
  { finger: 'thumb', color: '#ede1ca' },
  { finger: 'R-index', color: '#c3dbe8' },
  { finger: 'R-middle', color: '#dce3b8' },
  { finger: 'R-ring', color: '#ebdcb2' },
  { finger: 'R-pinky', color: '#e8cdc2' },
];

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  nextChar,
  pressedCode = null,
  wrongCode = null,
  lastWrong = false,
}) => {
  const { persisted } = useApp();
  const locale = persisted.prefs.locale;
  const t = MESSAGES[locale].game.keyboard;
  const info = nextChar !== null ? getKeyGuidance(nextChar) : null;
  const activeGuidance = info && !info.isUnknown ? info : null;

  const targetCode = activeGuidance?.code ?? '';
  const shiftTargetCode =
    activeGuidance?.shiftSide === 'left'
      ? 'ShiftLeft'
      : activeGuidance?.shiftSide === 'right'
        ? 'ShiftRight'
        : '';

  let hintText = t.hintIdle;
  if (nextChar === ' ') {
    hintText = t.hintSpace;
  } else if (activeGuidance) {
    const fingerName = getFingerLabel(activeGuidance.finger, locale);
    if (activeGuidance.shiftSide === 'right') {
      hintText = fmt(t.hintShiftRight, { finger: fingerName, key: activeGuidance.label });
    } else if (activeGuidance.shiftSide === 'left') {
      hintText = fmt(t.hintShiftLeft, { finger: fingerName, key: activeGuidance.label });
    } else {
      hintText = fmt(t.hintPlain, { finger: fingerName, key: activeGuidance.label });
    }
  }

  return (
    <section
      className="gm-kb-tray px-rivets"
      aria-label={t.aria}
      data-testid="virtual-keyboard"
    >
      <div className="gm-kb-hint-row">
        <div className={`gm-kb-hint ${shiftTargetCode ? 'has-shift' : ''}`}>
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              background: shiftTargetCode ? '#d96528' : '#3f7d47',
              border: '1px solid #2b1a10',
            }}
          />
          <span>{hintText}</span>
        </div>
      </div>

      <div className="gm-kb-rows">
        {KEYBOARD_ROWS.map((row, rowIdx) => {
          const isSpaceRow = row.length === 1 && row[0].code === 'Space';
          return (
            <div key={rowIdx} className="gm-kb-row">
              {isSpaceRow && (
                <div className="gm-kb-spacer" style={{ flexGrow: 3.75 }} aria-hidden="true" />
              )}
              {row.map((key) => {
                const isTarget = targetCode === key.code;
                const isShiftTarget = shiftTargetCode === key.code;
                const isPressed = pressedCode === key.code;
                const isWrongPressed = wrongCode === key.code && !isTarget;
                const needsShiftHighlight = isTarget && Boolean(shiftTargetCode);

                const cls = [
                  'gm-key',
                  `fz-${key.finger}`,
                  key.isModifier ? 'is-mod' : '',
                  key.shiftLabel ? 'has-shift-sym' : '',
                  isTarget ? 'is-target' : '',
                  isShiftTarget ? 'is-shift-target' : '',
                  needsShiftHighlight ? 'is-shift-needed' : '',
                  isTarget && lastWrong ? 'is-wrong-hint' : '',
                  isWrongPressed ? 'is-wrong-pressed' : '',
                  isPressed ? 'is-pressed' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <div
                    key={key.code}
                    data-code={key.code}
                    className={cls}
                    style={{ flexGrow: key.width ?? 1 }}
                  >
                    {isTarget && (
                      <span className="gm-key-arrow">
                        <PixelArrowDown size={11} />
                      </span>
                    )}
                    {key.shiftLabel && (
                      <span className="gm-key-shift-sym">{key.shiftLabel}</span>
                    )}
                    <span className="gm-key-main">
                      {key.code === 'Space' ? t.spaceCap : key.label}
                    </span>
                    {(key.code === 'KeyF' || key.code === 'KeyJ') && (
                      <span className="gm-key-bump" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
              {isSpaceRow && (
                <div className="gm-kb-spacer" style={{ flexGrow: 4.75 }} aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      <div className="gm-kb-legend" aria-hidden="true">
        {LEGEND_ITEMS.map((item) => (
          <span key={item.finger} className="gm-legend-item">
            <span className="gm-legend-swatch" style={{ background: item.color }} />
            <span>{getFingerLabel(item.finger, locale)}</span>
          </span>
        ))}
      </div>
    </section>
  );
};
