import type { FingerId, KeyGuidance, ShiftSide } from './types';

export interface KeyCapDef {
  code: string;
  label: string;
  shiftLabel?: string;
  width?: number; // flex units relative to 1u key
  finger: FingerId;
  isModifier?: boolean;
}

export const FINGER_LABELS_ZH: Record<FingerId, string> = {
  'L-pinky': '左小指',
  'L-ring': '左无名指',
  'L-middle': '左中指',
  'L-index': '左食指',
  thumb: '拇指',
  'R-index': '右食指',
  'R-middle': '右中指',
  'R-ring': '右无名指',
  'R-pinky': '右小指',
};

export const KEYBOARD_ROWS: readonly (readonly KeyCapDef[])[] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', finger: 'L-pinky' },
    { code: 'Digit1', label: '1', shiftLabel: '!', finger: 'L-pinky' },
    { code: 'Digit2', label: '2', shiftLabel: '@', finger: 'L-ring' },
    { code: 'Digit3', label: '3', shiftLabel: '#', finger: 'L-middle' },
    { code: 'Digit4', label: '4', shiftLabel: '$', finger: 'L-index' },
    { code: 'Digit5', label: '5', shiftLabel: '%', finger: 'L-index' },
    { code: 'Digit6', label: '6', shiftLabel: '^', finger: 'R-index' },
    { code: 'Digit7', label: '7', shiftLabel: '&', finger: 'R-index' },
    { code: 'Digit8', label: '8', shiftLabel: '*', finger: 'R-middle' },
    { code: 'Digit9', label: '9', shiftLabel: '(', finger: 'R-ring' },
    { code: 'Digit0', label: '0', shiftLabel: ')', finger: 'R-pinky' },
    { code: 'Minus', label: '-', shiftLabel: '_', finger: 'R-pinky' },
    { code: 'Equal', label: '=', shiftLabel: '+', finger: 'R-pinky' },
    { code: 'Backspace', label: 'Backspace', width: 2, finger: 'R-pinky', isModifier: true },
  ],
  [
    { code: 'Tab', label: 'Tab', width: 1.5, finger: 'L-pinky', isModifier: true },
    { code: 'KeyQ', label: 'Q', finger: 'L-pinky' },
    { code: 'KeyW', label: 'W', finger: 'L-ring' },
    { code: 'KeyE', label: 'E', finger: 'L-middle' },
    { code: 'KeyR', label: 'R', finger: 'L-index' },
    { code: 'KeyT', label: 'T', finger: 'L-index' },
    { code: 'KeyY', label: 'Y', finger: 'R-index' },
    { code: 'KeyU', label: 'U', finger: 'R-index' },
    { code: 'KeyI', label: 'I', finger: 'R-middle' },
    { code: 'KeyO', label: 'O', finger: 'R-ring' },
    { code: 'KeyP', label: 'P', finger: 'R-pinky' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', finger: 'R-pinky' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', finger: 'R-pinky' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', width: 1.5, finger: 'R-pinky' },
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 1.75, finger: 'L-pinky', isModifier: true },
    { code: 'KeyA', label: 'A', finger: 'L-pinky' },
    { code: 'KeyS', label: 'S', finger: 'L-ring' },
    { code: 'KeyD', label: 'D', finger: 'L-middle' },
    { code: 'KeyF', label: 'F', finger: 'L-index' },
    { code: 'KeyG', label: 'G', finger: 'L-index' },
    { code: 'KeyH', label: 'H', finger: 'R-index' },
    { code: 'KeyJ', label: 'J', finger: 'R-index' },
    { code: 'KeyK', label: 'K', finger: 'R-middle' },
    { code: 'KeyL', label: 'L', finger: 'R-ring' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', finger: 'R-pinky' },
    { code: 'Quote', label: "'", shiftLabel: '"', finger: 'R-pinky' },
    { code: 'Enter', label: 'Enter', width: 2.25, finger: 'R-pinky', isModifier: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 2.25, finger: 'L-pinky', isModifier: true },
    { code: 'KeyZ', label: 'Z', finger: 'L-pinky' },
    { code: 'KeyX', label: 'X', finger: 'L-ring' },
    { code: 'KeyC', label: 'C', finger: 'L-middle' },
    { code: 'KeyV', label: 'V', finger: 'L-index' },
    { code: 'KeyB', label: 'B', finger: 'L-index' },
    { code: 'KeyN', label: 'N', finger: 'R-index' },
    { code: 'KeyM', label: 'M', finger: 'R-index' },
    { code: 'Comma', label: ',', shiftLabel: '<', finger: 'R-middle' },
    { code: 'Period', label: '.', shiftLabel: '>', finger: 'R-ring' },
    { code: 'Slash', label: '/', shiftLabel: '?', finger: 'R-pinky' },
    { code: 'ShiftRight', label: 'Shift', width: 2.75, finger: 'R-pinky', isModifier: true },
  ],
  [
    { code: 'Space', label: 'Space', width: 6.5, finger: 'thumb', isModifier: true },
  ],
];

const CHAR_MAP = new Map<string, { code: string; finger: FingerId; shifted: boolean; label: string }>();

for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    if (key.code === 'Space') {
      CHAR_MAP.set(' ', { code: 'Space', finger: 'thumb', shifted: false, label: 'Space' });
      continue;
    }
    if (key.isModifier) continue;
    if (key.code.startsWith('Key')) {
      const upper = key.label.toUpperCase();
      const lower = key.label.toLowerCase();
      CHAR_MAP.set(lower, { code: key.code, finger: key.finger, shifted: false, label: lower });
      CHAR_MAP.set(upper, { code: key.code, finger: key.finger, shifted: true, label: upper });
    } else {
      CHAR_MAP.set(key.label, { code: key.code, finger: key.finger, shifted: false, label: key.label });
      if (key.shiftLabel) {
        CHAR_MAP.set(key.shiftLabel, {
          code: key.code,
          finger: key.finger,
          shifted: true,
          label: key.shiftLabel,
        });
      }
    }
  }
}

export function isShiftedChar(ch: string): boolean {
  const entry = CHAR_MAP.get(ch);
  return entry ? entry.shifted : false;
}

export function oppositeShiftSide(finger: FingerId): ShiftSide {
  if (finger === 'thumb') return null;
  return finger.startsWith('L-') ? 'right' : 'left';
}

export function getKeyGuidance(ch: string): KeyGuidance {
  const entry = CHAR_MAP.get(ch);
  if (!entry) {
    return {
      code: '',
      finger: 'thumb',
      shiftSide: null,
      label: ch,
      isUnknown: true,
    };
  }
  return {
    code: entry.code,
    finger: entry.finger,
    shiftSide: entry.shifted ? oppositeShiftSide(entry.finger) : null,
    label: entry.label,
  };
}
