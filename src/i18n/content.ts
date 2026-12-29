import type { BgmTrackId } from '../audio/bgmTracks';
import { FINGER_LABELS_ZH } from '../core/keyboardMap';
import type {
  ArchivePassage,
  CharacterId,
  FingerId,
  LevelDef,
  SkinId,
  StageConfig,
} from '../core/types';
import type { Locale } from './messages';

interface StageEnText {
  gameName: string;
  gameBadge: string;
  gameSubtitle: string;
  stealthName: string;
  stealthSubtitle: string;
  focusSummary: string;
  targetWordsRange: string;
}

const STAGE_EN: Record<number, StageEnText> = {
  0: {
    gameName: 'Camp Start',
    gameBadge: 'CAMP',
    gameSubtitle: 'Rest your hands on the home row and send your very first postcard',
    stealthName: 'Home Row',
    stealthSubtitle: 'Home-row placement and short two-letter drills',
    focusSummary: 'Home row asdfjkl; · Lowercase · No punct · 12–20w',
    targetWordsRange: '12–20w',
  },
  1: {
    gameName: 'Pine Trail',
    gameBadge: 'TRAIL',
    gameSubtitle: 'Meet all 26 letters along the forest trail with easy short words',
    stealthName: 'Core Words',
    stealthSubtitle: 'High-frequency lowercase short-word fluency',
    focusSummary: 'All 26 letters (3–5 char) · Lowercase · No punct · 18–26w',
    targetWordsRange: '18–26w',
  },
  2: {
    gameName: 'Breeze Hill',
    gameBadge: 'HILL',
    gameSubtitle: 'Link words into gentle sentences with capital starts and periods',
    stealthName: 'Short Memos',
    stealthSubtitle: 'Short sentences with basic capitalization and periods',
    focusSummary: 'Short sentences · Capitals · Period & light comma · 28–40w',
    targetWordsRange: '28–40w',
  },
  3: {
    gameName: 'Brook Bridge',
    gameBadge: 'BRIDGE',
    gameSubtitle: 'Train tricky j/z/q/x/k letters and mid-sentence capitals',
    stealthName: 'Terminology',
    stealthSubtitle: 'Proper nouns and low-frequency j/z/q/x/k drills',
    focusSummary: 'Mid-line caps + weak keys j/z/q/x/k · 35–58w',
    targetWordsRange: '35–58w',
  },
  4: {
    gameName: 'Lighthouse',
    gameBadge: 'LIGHT',
    gameSubtitle: 'Read two words ahead and carry a long letter to shore steadily',
    stealthName: 'Long Drafts',
    stealthSubtitle: '550–900 char endurance paragraphs and look-ahead rhythm',
    focusSummary: '550–900 char long paragraphs · Endurance · Light punct',
    targetWordsRange: '100–130w',
  },
  5: {
    gameName: 'Echo Market',
    gameBadge: 'MARKET',
    gameSubtitle: 'Master quotes, question marks, and exclamations in lively mail',
    stealthName: 'Transcripts',
    stealthSubtitle: 'Dialogue-heavy punctuation and frequent Shift chords',
    focusSummary: 'Quotes & marks " \' ? ! : ; () - · Frequent Shift',
    targetWordsRange: '48–60w',
  },
  6: {
    gameName: 'Gear Shop',
    gameBadge: 'GEARS',
    gameSubtitle: 'Stamp digits, percents, currency, times, and version tags',
    stealthName: 'Data Briefs',
    stealthSubtitle: 'Numbers, currency, percentages, timestamps, and versions',
    focusSummary: 'Digits 0–9 · % $ # / decimals · Years & versions',
    targetWordsRange: '42–58w',
  },
};

export function getStageText(stage: StageConfig, locale: Locale): StageEnText {
  if (locale === 'en' && STAGE_EN[stage.id]) return STAGE_EN[stage.id];
  return {
    gameName: stage.gameName,
    gameBadge: stage.gameBadge,
    gameSubtitle: stage.gameSubtitle,
    stealthName: stage.stealthName,
    stealthSubtitle: stage.stealthSubtitle,
    focusSummary: stage.focusSummary,
    targetWordsRange: stage.targetWordsRange,
  };
}

const LEVEL_GAME_EN: Record<string, string> = {
  's0-l1': 'Tent Knock-Knock',
  's0-l2': 'Cabin Short Words',
  's0-l3': 'Camp Salad List',
  's0-l4': 'First Postcard',
  's0-l5': 'Camp Quiz Stream',
  's1-l1': 'Pinecone Pouch',
  's1-l2': 'Postman Satchel',
  's1-l3': 'Forest Friends',
  's1-l4': 'Quick Little Steps',
  's1-l5': 'Trail Quiz Stream',
  's2-l1': 'Meadow Morning',
  's2-l2': 'Note to Squirrel',
  's2-l3': 'Clouds & Kites',
  's2-l4': 'Sunset Mailbox',
  's2-l5': 'Hill Quiz Stream',
  's3-l1': 'Bridge Jazz Picnic',
  's3-l2': 'Bridge Toolbox Check',
  's3-l3': 'Jam & Spice Parcel',
  's3-l4': 'Creekside Sketchbook',
  's3-l5': 'Bridge Quiz Stream',
  's4-l1': 'Foggy Tower Log',
  's4-l2': 'Old Stone Trail Note',
  's4-l3': 'Harbor Friend Reply',
  's4-l4': 'Winter Letter North',
  's4-l5': 'Tower Quiz Stream',
  's5-l1': 'Mixed-Up Market Box',
  's5-l2': 'Last Mail Cart Call',
  's5-l3': 'Call Across Ridge',
  's5-l4': 'Rainy Tea Stall Chat',
  's5-l5': 'Market Quiz Stream',
  's6-l1': 'Postage & Timber Bill',
  's6-l2': 'Stamp Stock Sheet',
  's6-l3': 'Sorter Repair Log',
  's6-l4': 'Route Budget & Times',
  's6-l5': 'Shop Quiz Stream',
};

const LEVEL_STEALTH_EN: Record<string, string> = {
  's0-l1': '0.1 Home Row A',
  's0-l2': '0.2 Home Row Words',
  's0-l3': '0.3 Phrase Check',
  's0-l4': '0.4 Home Row Recap',
  's0-l5': '0.5 Home Row Stream',
  's1-l1': '1.1 Core Words A',
  's1-l2': '1.2 Core Words B',
  's1-l3': '1.3 Core Words C',
  's1-l4': '1.4 Pangram Words',
  's1-l5': '1.5 Core Word Stream',
  's2-l1': '2.1 Short Memo A',
  's2-l2': '2.2 Short Memo B',
  's2-l3': '2.3 Short Memo C',
  's2-l4': '2.4 Short Memo D',
  's2-l5': '2.5 Sentence Stream',
  's3-l1': '3.1 Weak-Key Check A',
  's3-l2': '3.2 Weak-Key Check B',
  's3-l3': '3.3 Weak-Key Check C',
  's3-l4': '3.4 Weak-Key Check D',
  's3-l5': '3.5 Weak-Key Stream',
  's4-l1': '4.1 Long Draft A',
  's4-l2': '4.2 Long Draft B',
  's4-l3': '4.3 Long Draft C',
  's4-l4': '4.4 Long Draft D',
  's4-l5': '4.5 Endurance Stream',
  's5-l1': '5.1 Transcript A',
  's5-l2': '5.2 Transcript B',
  's5-l3': '5.3 Transcript C',
  's5-l4': '5.4 Transcript D',
  's5-l5': '5.5 Dialogue Stream',
  's6-l1': '6.1 Data Check A',
  's6-l2': '6.2 Data Check B',
  's6-l3': '6.3 Data Check C',
  's6-l4': '6.4 Data Check D',
  's6-l5': '6.5 Data Stream',
};

export function getLevelTitle(level: LevelDef, skin: SkinId, locale: Locale): string {
  if (locale === 'zh') {
    return skin === 'game' ? level.gameTitle : level.stealthTitle;
  }
  if (skin === 'game') {
    return LEVEL_GAME_EN[level.id] ?? level.gameTitle;
  }
  return LEVEL_STEALTH_EN[level.id] ?? level.stealthTitle;
}

const CHARACTER_EN: Record<CharacterId, { name: string; role: string }> = {
  tuantuan: { name: 'Tuantuan', role: 'Apprentice Courier' },
  owl: { name: 'Chief Hawke', role: 'Camp Start · Owl' },
  squirrel: { name: 'Chestnut', role: 'Pine Trail · Squirrel' },
  sheep: { name: 'Fluffy', role: 'Breeze Hill · Sheep' },
  otter: { name: 'Dudu', role: 'Brook Bridge · Otter' },
  seagull: { name: 'Jojo', role: 'Lighthouse · Seagull' },
  fox: { name: 'Citrus', role: 'Echo Market · Fox' },
  badger: { name: 'Ironink', role: 'Gear Shop · Badger' },
};

export function getCharacterText(
  id: CharacterId,
  zhName: string,
  zhRole: string,
  locale: Locale
): { name: string; role: string } {
  if (locale === 'en') return CHARACTER_EN[id];
  return { name: zhName, role: zhRole };
}

const BGM_EN: Record<BgmTrackId, { name: string; sceneLabel: string }> = {
  map: { name: 'Morning Route', sceneLabel: 'Overworld Map' },
  dialogue: { name: 'Forest Tea', sceneLabel: 'Story Scene' },
  desk: { name: 'Ink & Paper', sceneLabel: 'Archive Desk' },
  stats: { name: 'Pocket Watch', sceneLabel: 'Stats Ledger' },
  stage0: { name: 'Campfire Glow', sceneLabel: '0 Camp Start' },
  stage1: { name: 'Pine Breeze', sceneLabel: '1 Pine Trail' },
  stage2: { name: 'Hill Kites', sceneLabel: '2 Breeze Hill' },
  stage3: { name: 'Brook Chimes', sceneLabel: '3 Brook Bridge' },
  stage4: { name: 'Beacon Light', sceneLabel: '4 Lighthouse' },
  stage5: { name: 'Market Bells', sceneLabel: '5 Echo Market' },
  stage6: { name: 'Gear Musicbox', sceneLabel: '6 Gear Shop' },
};

export function getBgmTrackText(
  id: BgmTrackId,
  zhName: string,
  zhSceneLabel: string,
  locale: Locale
): { name: string; sceneLabel: string } {
  if (locale === 'en') return BGM_EN[id];
  return { name: zhName, sceneLabel: zhSceneLabel };
}

const CAT_LABELS: Record<Locale, Record<ArchivePassage['cat'], string>> = {
  zh: {
    finance: '金融研报',
    general: '综合阅读',
    tech: '科技产业',
    data: '数据快讯',
    long: '长稿耐力',
    weak: '弱键强化',
    custom: '自定义',
  },
  en: {
    finance: 'Finance',
    general: 'General',
    tech: 'Tech',
    data: 'Data',
    long: 'Long',
    weak: 'Weak Keys',
    custom: 'Custom',
  },
};

export function getArchiveCatLabel(cat: ArchivePassage['cat'], locale: Locale): string {
  return CAT_LABELS[locale][cat];
}

const FINGER_LABELS_EN: Record<FingerId, string> = {
  'L-pinky': 'L. Pinky',
  'L-ring': 'L. Ring',
  'L-middle': 'L. Middle',
  'L-index': 'L. Index',
  thumb: 'Thumb',
  'R-index': 'R. Index',
  'R-middle': 'R. Middle',
  'R-ring': 'R. Ring',
  'R-pinky': 'R. Pinky',
};

export function getFingerLabel(finger: FingerId, locale: Locale): string {
  return locale === 'en' ? FINGER_LABELS_EN[finger] : FINGER_LABELS_ZH[finger];
}

export interface DecoyAllocationRow {
  asset: string;
  benchmark: string;
  tactical: string;
  delta: string;
  note: string;
}

export function getDecoyAllocationRows(locale: Locale): readonly DecoyAllocationRow[] {
  if (locale === 'en') {
    return [
      { asset: 'Domestic Rates', benchmark: '35%', tactical: '38%', delta: '+3%', note: 'Longer duration to hedge softer nominal growth' },
      { asset: 'IG Credit', benchmark: '20%', tactical: '20%', delta: '0%', note: 'Short-to-mid carry; avoid lower-tier credit drift' },
      { asset: 'Onshore Core Equities', benchmark: '20%', tactical: '20%', delta: '0%', note: 'Tilt toward steady cash flow and reliable dividends' },
      { asset: 'HK & Global Equities', benchmark: '10%', tactical: '9%', delta: '-1%', note: 'Diversified exposure against external rate repricing' },
      { asset: 'Gold & Commodities', benchmark: '5%', tactical: '6%', delta: '+1%', note: 'Buffer against FX swings and geopolitical noise' },
      { asset: 'Cash & Money Market', benchmark: '10%', tactical: '7%', delta: '-3%', note: 'Keep dry powder for pullback rebalancing' },
    ];
  }
  return [
    { asset: '国内利率债', benchmark: '35%', tactical: '38%', delta: '+3%', note: '配置中长端久期对冲名义增长偏弱风险' },
    { asset: '高等级信用债', benchmark: '20%', tactical: '20%', delta: '0%', note: '以中短期骑乘票息为主，严控下沉资质' },
    { asset: 'A 股核心资产', benchmark: '20%', tactical: '20%', delta: '0%', note: '关注现金流稳定、分红可预期与盈利韧性板块' },
    { asset: '港股及海外权益', benchmark: '10%', tactical: '9%', delta: '-1%', note: '维持分散化配置，防范外部利率再定价波动' },
    { asset: '黄金与大宗商品', benchmark: '5%', tactical: '6%', delta: '+1%', note: '作为地缘及汇率波动情景下的对冲底仓' },
    { asset: '现金及货币工具', benchmark: '10%', tactical: '7%', delta: '-3%', note: '保留适度流动性以便在回调窗口灵活再平衡' },
  ];
}

export function getDecoyRisks(locale: Locale): readonly { title: string; body: string }[] {
  if (locale === 'en') {
    return [
      {
        title: 'External inflation rebound & rate repricing: ',
        body: 'Energy supply shocks or trade friction could push core prices higher and keep overseas yields elevated, pressuring equity valuations.',
      },
      {
        title: 'Slower domestic demand recovery: ',
        body: 'If housing and consumption recover more gradually than expected, raise defensive duration weight and trim cyclical equity beta.',
      },
      {
        title: 'Upside policy surprise & style rotation: ',
        body: 'Stronger-than-expected fiscal easing could weigh on long-end bonds; maintain cash buffers to rebalance into rotating equity leaders.',
      },
      {
        title: 'Geopolitical shocks & FX volatility: ',
        body: 'Sudden events tend to drive sharp risk-off moves; keep modest gold and liquid cash-equivalent holdings as shock absorbers.',
      },
    ];
  }
  return [
    {
      title: '外部通胀反弹与利率再定价风险：',
      body: '若能源供给扰动或贸易壁垒推升核心物价，海外长端利率可能再度上行，进而对全球风险资产估值形成折价压力。',
    },
    {
      title: '国内需求修复节奏不及预期：',
      body: '若地产及消费端改善斜率偏缓，需适度提高利率债久期防御比重，并控制周期性权益敞口。',
    },
    {
      title: '政策落地超预期与风格切换风险：',
      body: '若增量财政或产业政策强度高于市场一致预期，长端利率可能面临回调，组合应预留再平衡现金以应对权益风格切换。',
    },
    {
      title: '地缘摩擦与跨境流动性波动：',
      body: '突发事件易引发短期避险情绪脉冲，建议维持适度黄金及高流动性货币工具仓位作为缓冲垫。',
    },
  ];
}
