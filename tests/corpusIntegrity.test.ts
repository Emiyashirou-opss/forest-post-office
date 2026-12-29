import { describe, expect, it } from 'vitest';
import { FINANCE_ARCHIVE } from '../src/data/financeArchive';
import { GENERAL_EN_WORDS } from '../src/data/generalWords';
import { LEVELS, getLevelsForStage } from '../src/data/levels';
import { STAGES } from '../src/data/stages';

describe('corpus integrity', () => {
  it('defines 7 stages (0..6) with 4 fixed + 1 stream quiz each (35 levels total)', () => {
    expect(STAGES).toHaveLength(7);
    expect(LEVELS).toHaveLength(35);
    for (let s = 0; s <= 6; s++) {
      const stageLevels = getLevelsForStage(s);
      expect(stageLevels).toHaveLength(5);
      expect(stageLevels.filter((l) => l.kind === 'fixed')).toHaveLength(4);
      expect(stageLevels.filter((l) => l.kind === 'stream')).toHaveLength(1);
    }
  });

  it('enforces pure ASCII and unique titles across all main-line levels and 100 finance archive items', () => {
    expect(FINANCE_ARCHIVE).toHaveLength(100);
    expect(GENERAL_EN_WORDS.length).toBeGreaterThanOrEqual(2700);

    const mainGameTitles = new Set<string>();
    const mainStealthTitles = new Set<string>();
    for (const lvl of LEVELS) {
      expect(mainGameTitles.has(lvl.gameTitle)).toBe(false);
      expect(mainStealthTitles.has(lvl.stealthTitle)).toBe(false);
      mainGameTitles.add(lvl.gameTitle);
      mainStealthTitles.add(lvl.stealthTitle);
      if (lvl.kind === 'fixed') {
        expect(lvl.text).toBeTruthy();
        expect(/^[\x20-\x7E]+$/.test(lvl.text!)).toBe(true);
      }
    }

    const finTitles = new Set<string>();
    for (const p of FINANCE_ARCHIVE) {
      expect(finTitles.has(p.title)).toBe(false);
      finTitles.add(p.title);
      expect(/^[\x20-\x7E]+$/.test(p.title)).toBe(true);
      expect(/^[\x20-\x7E]+$/.test(p.text)).toBe(true);
    }
  });

  it('matches resistance features per stage', () => {
    for (const lvl of getLevelsForStage(0).filter((l) => l.kind === 'fixed')) {
      expect(lvl.text!).toMatch(/^[asdfjkl ]+$/);
      const words = lvl.text!.split(' ');
      expect(words.length).toBeGreaterThanOrEqual(12);
      expect(words.length).toBeLessThanOrEqual(20);
    }
    for (const lvl of getLevelsForStage(1).filter((l) => l.kind === 'fixed')) {
      expect(lvl.text!).toMatch(/^[a-z ]+$/);
      const words = lvl.text!.split(' ');
      expect(words.length).toBeGreaterThanOrEqual(18);
      expect(words.length).toBeLessThanOrEqual(26);
    }
    for (const lvl of getLevelsForStage(2).filter((l) => l.kind === 'fixed')) {
      expect(lvl.text!).toMatch(/^[A-Za-z., ]+$/);
      const words = lvl.text!.split(' ');
      expect(words.length).toBeGreaterThanOrEqual(28);
      expect(words.length).toBeLessThanOrEqual(42);
    }
    for (const lvl of getLevelsForStage(3).filter((l) => l.kind === 'fixed')) {
      const weakCount = (lvl.text!.match(/[jzqxk]/gi) || []).length;
      expect(weakCount).toBeGreaterThanOrEqual(14);
    }
    for (const lvl of getLevelsForStage(4).filter((l) => l.kind === 'fixed')) {
      expect(lvl.text!.length).toBeGreaterThanOrEqual(550);
      expect(lvl.text!.length).toBeLessThanOrEqual(900);
    }
    for (const lvl of getLevelsForStage(5).filter((l) => l.kind === 'fixed')) {
      const punct = (lvl.text!.match(/["'?!:;()\-]/g) || []).length;
      expect(punct).toBeGreaterThanOrEqual(6);
    }
    for (const lvl of getLevelsForStage(6).filter((l) => l.kind === 'fixed')) {
      const digits = (lvl.text!.match(/[0-9]/g) || []).length;
      const dataSym = (lvl.text!.match(/[%$#\/]/g) || []).length;
      expect(digits).toBeGreaterThanOrEqual(40);
      expect(dataSym).toBeGreaterThanOrEqual(4);
    }
  });
});
