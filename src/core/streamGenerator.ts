import {
  EN_ACRONYMS_ALNUM,
  EN_ACRONYMS_ALPHA,
  EN_CONTRACTIONS,
  GENERAL_EN_WORDS,
} from '../data/generalWords';
import type { KeyStatsMap, StreamOptions } from './types';

// Strictly drawn from home-row letters a, s, d, f, j, k, l (lowercase, no punctuation)
export const HOME_ROW_TOKENS: readonly string[] = [
  'aa',
  'ss',
  'dd',
  'ff',
  'jj',
  'kk',
  'll',
  'as',
  'ad',
  'da',
  'fa',
  'ja',
  'ka',
  'la',
  'sa',
  'df',
  'jk',
  'lk',
  'add',
  'all',
  'ask',
  'dad',
  'fad',
  'lad',
  'sad',
  'fall',
  'lass',
  'asks',
  'lads',
  'dads',
  'flask',
  'salad',
  'salsa',
];

export function buildWeakScoreMap(
  keyStats?: KeyStatsMap,
  bigramStats?: KeyStatsMap
): { charBoost: Record<string, number>; biBoost: Record<string, number> } {
  const charBoost: Record<string, number> = Object.create(null);
  const biBoost: Record<string, number> = Object.create(null);

  if (keyStats) {
    for (const k of Object.keys(keyStats)) {
      const st = keyStats[k];
      if (!st) continue;
      const tot = (st.hit || 0) + (st.err || 0);
      if (tot >= 2 && (st.err || 0) > 0 && /^[A-Za-z]$/.test(k)) {
        const lk = k.toLowerCase();
        const rate = st.err / tot;
        charBoost[lk] = Math.max(charBoost[lk] || 0, Math.min(2.5, rate * 6));
      }
    }
  }
  if (bigramStats) {
    for (const bi of Object.keys(bigramStats)) {
      const st = bigramStats[bi];
      if (!st) continue;
      const tot = (st.hit || 0) + (st.err || 0);
      if (tot >= 2 && (st.err || 0) > 0) {
        const rate = st.err / tot;
        biBoost[bi.toLowerCase()] = Math.min(3.0, rate * 8);
      }
    }
  }
  return { charBoost, biBoost };
}

function pickWeightedWord(pool: readonly string[], weights: Float64Array, rng: () => number): string {
  let total = 0;
  for (let i = 0; i < pool.length; i++) total += weights[i];
  let r = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function makeDigitToken(usePunct: boolean, rng: () => number): string {
  if (!usePunct) {
    const kind = Math.floor(rng() * 3);
    if (kind === 0) return String(1990 + Math.floor(rng() * 38));
    if (kind === 1) return String(10 + Math.floor(rng() * 980));
    return String(1000 + Math.floor(rng() * 8900));
  }
  const kind = Math.floor(rng() * 8);
  if (kind === 0) return String(1998 + Math.floor(rng() * 30));
  if (kind === 1) return `${(rng() * 25 + 0.2).toFixed(1)}%`;
  if (kind === 2) return `$${Math.floor(rng() * 890) + 12}${rng() < 0.35 ? 'M' : rng() < 0.5 ? '.50' : ''}`;
  if (kind === 3) {
    const hh = String(Math.floor(rng() * 14) + 7).padStart(2, '0');
    const mm = ['00', '15', '30', '45'][Math.floor(rng() * 4)];
    return `${hh}:${mm}`;
  }
  if (kind === 4) return `#${100 + Math.floor(rng() * 899)}`;
  if (kind === 5) return (rng() * 9 + 1).toFixed(2);
  if (kind === 6) return `${rng() < 0.5 ? '+' : '-'}${Math.floor(rng() * 18) + 1}.${Math.floor(rng() * 10)}%`;
  return `v${1 + Math.floor(rng() * 4)}.${Math.floor(rng() * 12)}.${Math.floor(rng() * 9)}`;
}

export function generateStreamText(
  opts: StreamOptions,
  keyStats: KeyStatsMap = {},
  bigramStats: KeyStatsMap = {},
  rngFn: () => number = Math.random
): string {
  const rng = rngFn;
  const targetLen = Math.max(12, Math.min(140, Math.round(opts.length || 45)));

  // Home-row only mode (Stage 0)
  if (opts.homeRowOnly) {
    const out: string[] = [];
    let prev = '';
    for (let i = 0; i < targetLen; i++) {
      let tok = '';
      let tries = 0;
      do {
        tok = HOME_ROW_TOKENS[Math.floor(rng() * HOME_ROW_TOKENS.length)];
        tries++;
      } while (tok === prev && tries < 5);
      prev = tok;
      out.push(tok);
    }
    return out.join(' ');
  }

  const punctLevel = opts.punctLevel ?? (opts.usePunct ? (opts.useDigits ? 'data' : 'dialogue') : 'none');
  const allowPunct = opts.usePunct && punctLevel !== 'none';

  let pool: readonly string[] = GENERAL_EN_WORDS;
  if (opts.diff === 'easy') {
    pool = GENERAL_EN_WORDS.filter((w) => w.length <= 5);
  } else if (opts.diff === 'hard') {
    pool = GENERAL_EN_WORDS.filter((w) => w.length >= 5);
  }
  if (pool.length < 150) pool = GENERAL_EN_WORDS;

  const { charBoost, biBoost } = opts.weakFocus
    ? buildWeakScoreMap(keyStats, bigramStats)
    : { charBoost: Object.create(null) as Record<string, number>, biBoost: Object.create(null) as Record<string, number> };
  const hasWeak = Object.keys(charBoost).length > 0 || Object.keys(biBoost).length > 0;

  const weights = new Float64Array(pool.length);
  for (let i = 0; i < pool.length; i++) {
    let wt = 1.0;
    const w = pool[i];
    if (hasWeak) {
      let boost = 0;
      for (let c = 0; c < w.length; c++) {
        const cb = charBoost[w[c]];
        if (cb) boost += cb * 0.65;
        if (c + 1 < w.length) {
          const bb = biBoost[w[c] + w[c + 1]];
          if (bb) boost += bb;
        }
      }
      wt += Math.min(4.5, boost);
    }
    weights[i] = wt;
  }

  const tokens: string[] = [];
  let prevRaw = '';
  let sentPos = 0;
  let sentTarget = 7 + Math.floor(rng() * 6);
  let inQuote = false;
  let inParen = false;
  let producedDigit = false;
  let producedUpper = false;
  let producedPunct = false;

  for (let i = 0; i < targetLen; i++) {
    const isLast = i === targetLen - 1;
    const isStartOfSent = sentPos === 0;
    let tok = '';

    const forceDigit = opts.useDigits && !producedDigit && i === Math.floor(targetLen * 0.5);
    const digitChance = punctLevel === 'data' ? 0.16 : 0.11;

    if (forceDigit || (opts.useDigits && !isStartOfSent && rng() < digitChance)) {
      tok = makeDigitToken(allowPunct, rng);
      producedDigit = true;
      if (/[^A-Za-z0-9]/.test(tok)) producedPunct = true;
    } else if (opts.useCase && !isStartOfSent && rng() < 0.05) {
      const acList = opts.useDigits ? EN_ACRONYMS_ALPHA.concat(EN_ACRONYMS_ALNUM) : EN_ACRONYMS_ALPHA;
      tok = acList[Math.floor(rng() * acList.length)];
      producedUpper = true;
    } else if (allowPunct && punctLevel === 'dialogue' && rng() < 0.09) {
      tok = EN_CONTRACTIONS[Math.floor(rng() * EN_CONTRACTIONS.length)];
      producedPunct = true;
    } else {
      let tries = 0;
      do {
        tok = hasWeak ? pickWeightedWord(pool, weights, rng) : pool[Math.floor(rng() * pool.length)];
        tries++;
      } while (tok === prevRaw && tries < 4);
    }
    prevRaw = tok;

    if (opts.useCase) {
      if (isStartOfSent && /^[a-z]/.test(tok)) {
        tok = tok.charAt(0).toUpperCase() + tok.slice(1);
        producedUpper = true;
      } else if (punctLevel !== 'basic' && /^[a-z]+$/.test(tok) && rng() < 0.14) {
        tok = tok.charAt(0).toUpperCase() + tok.slice(1);
        producedUpper = true;
      } else if (opts.weakFocus && /^[a-z]+$/.test(tok) && rng() < 0.1) {
        tok = tok.charAt(0).toUpperCase() + tok.slice(1);
        producedUpper = true;
      }
      if (!producedUpper && isLast && /^[a-z]/.test(tok)) {
        tok = tok.charAt(0).toUpperCase() + tok.slice(1);
        producedUpper = true;
      }
    } else {
      tok = tok.toLowerCase();
    }

    let openWrap = '';
    let closeWrap = '';
    if (allowPunct && punctLevel === 'dialogue') {
      if (!inQuote && !inParen && !isLast && sentPos >= 2 && sentPos <= sentTarget - 3) {
        const rWrap = rng();
        if (rWrap < 0.08) {
          openWrap = '"';
          inQuote = true;
          producedPunct = true;
        } else if (rWrap < 0.12) {
          openWrap = '(';
          inParen = true;
          producedPunct = true;
        }
      } else if (inQuote && (isLast || sentPos >= sentTarget - 1 || rng() < 0.45)) {
        closeWrap = '"';
        inQuote = false;
        producedPunct = true;
      } else if (inParen && (isLast || sentPos >= sentTarget - 1 || rng() < 0.48)) {
        closeWrap = ')';
        inParen = false;
        producedPunct = true;
      }
    }

    tok = `${openWrap}${tok}${closeWrap}`;
    sentPos++;

    if (allowPunct) {
      if (isLast) {
        if (inQuote) {
          tok += '"';
          inQuote = false;
        }
        if (inParen) {
          tok += ')';
          inParen = false;
        }
        if (punctLevel === 'basic') {
          tok += '.';
        } else {
          const endR = rng();
          tok += endR < 0.2 ? '?' : endR < 0.35 ? '!' : '.';
        }
        producedPunct = true;
      } else if (sentPos >= sentTarget) {
        if (inQuote) {
          tok += '"';
          inQuote = false;
        }
        if (inParen) {
          tok += ')';
          inParen = false;
        }
        if (punctLevel === 'basic') {
          tok += '.';
        } else {
          const endR = rng();
          tok += endR < 0.2 ? '?' : endR < 0.35 ? '!' : '.';
        }
        producedPunct = true;
        sentPos = 0;
        sentTarget = 7 + Math.floor(rng() * 6);
      } else if (!openWrap && !inParen && sentPos >= 3 && sentPos <= sentTarget - 2) {
        const rp = rng();
        if (punctLevel === 'basic') {
          if (rp < 0.12) {
            tok += ',';
            producedPunct = true;
          }
        } else if (punctLevel === 'data') {
          if (rp < 0.1) {
            tok += ',';
            producedPunct = true;
          } else if (rp < 0.14) {
            tok += ':';
            producedPunct = true;
          } else if (rp < 0.18) {
            tok += ';';
            producedPunct = true;
          } else if (rp < 0.21) {
            tok += ' -';
            producedPunct = true;
          }
        } else {
          if (rp < 0.12) {
            tok += ',';
            producedPunct = true;
          } else if (rp < 0.16) {
            tok += ';';
            producedPunct = true;
          } else if (rp < 0.2) {
            tok += ':';
            producedPunct = true;
          } else if (rp < 0.24) {
            tok += ' -';
            producedPunct = true;
          }
        }
      }
      if (!producedPunct && isLast) tok += '.';
    }

    tokens.push(tok);
  }

  return tokens.join(' ').replace(/\s+/g, ' ').trim();
}
