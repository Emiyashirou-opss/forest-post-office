import type { CharacterId, LevelProgress } from '../core/types';
import type { Locale } from '../i18n/messages';

export type KeepsakeId =
  | 'stamp'
  | 'pinecone'
  | 'daisy'
  | 'nut'
  | 'compass'
  | 'quill'
  | 'badge';

export interface KeepsakeDef {
  stageId: number;
  id: KeepsakeId;
  unlockLevelId: string;
  giverId: CharacterId;
  accent: string;
  zh: {
    name: string;
    bagName: string;
    quote: string;
    unlockHint: string;
  };
  en: {
    name: string;
    bagName: string;
    quote: string;
    unlockHint: string;
  };
}

export const KEEPSAKES: readonly KeepsakeDef[] = [
  {
    stageId: 0,
    id: 'stamp',
    unlockLevelId: 's0-l5',
    giverId: 'owl',
    accent: '#2f855a',
    zh: {
      name: '营地邮戳',
      bagName: '启程营地邮袋',
      quote: '“漂亮！首个「启程营地邮袋」正式扎口完毕，交给团团！”',
      unlockHint: '通关驿站 0 第 5 封「营地随机测验」解锁',
    },
    en: {
      name: 'Camp Postmark',
      bagName: 'Camp Start Postbag',
      quote: '"Splendid! The Camp Start Postbag is sealed tight and officially in your care!"',
      unlockHint: 'Clear Stop 0 Letter 5 (Camp Quiz Stream) to unlock',
    },
  },
  {
    stageId: 1,
    id: 'pinecone',
    unlockLevelId: 's1-l5',
    giverId: 'squirrel',
    accent: '#c85b2c',
    zh: {
      name: '大松果',
      bagName: '林间邮袋',
      quote: '“「林间邮袋」满当当鼓起来咯，这颗大松果送你当谢礼！”',
      unlockHint: '通关驿站 1 第 5 封「小径随机测验」解锁',
    },
    en: {
      name: 'Big Pinecone',
      bagName: 'Pine Trail Postbag',
      quote: '"The Pine Trail Postbag is plump and full — take this big pinecone as a thank-you!"',
      unlockHint: 'Clear Stop 1 Letter 5 (Trail Quiz Stream) to unlock',
    },
  },
  {
    stageId: 2,
    id: 'daisy',
    unlockLevelId: 's2-l5',
    giverId: 'sheep',
    accent: '#4a89bd',
    zh: {
      name: '雏菊书签',
      bagName: '清风邮袋',
      quote: '“叮铃——第三个「清风邮袋」满星密封好啦！送你一朵小雏菊书签。”',
      unlockHint: '通关驿站 2 第 5 封「草坡随机测验」解锁',
    },
    en: {
      name: 'Daisy Bookmark',
      bagName: 'Breeze Hill Postbag',
      quote: '"Ding-a-ling! The Breeze Hill Postbag is sealed! Please keep this daisy bookmark."',
      unlockHint: 'Clear Stop 2 Letter 5 (Hill Quiz Stream) to unlock',
    },
  },
  {
    stageId: 3,
    id: 'nut',
    unlockLevelId: 's3-l5',
    giverId: 'otter',
    accent: '#3d6e8c',
    zh: {
      name: '黄铜螺母',
      bagName: '桥头邮袋',
      quote: '“第四个「桥头邮袋」归你，顺手送你一颗亮晶晶的黄铜螺母当护身符。”',
      unlockHint: '通关驿站 3 第 5 封「桥头随机测验」解锁',
    },
    en: {
      name: 'Brass Nut Charm',
      bagName: 'Brook Bridge Postbag',
      quote: '"The Brook Bridge Postbag is yours — take this shiny brass nut as a lucky charm."',
      unlockHint: 'Clear Stop 3 Letter 5 (Bridge Quiz Stream) to unlock',
    },
  },
  {
    stageId: 4,
    id: 'compass',
    unlockLevelId: 's4-l5',
    giverId: 'seagull',
    accent: '#b78226',
    zh: {
      name: '金色罗盘',
      bagName: '灯塔邮袋',
      quote: '“漂亮的巡航！第五个「灯塔邮袋」正式交付，这枚金色罗盘挂坠留作纪念。”',
      unlockHint: '通关驿站 4 第 5 封「灯塔随机测验」解锁',
    },
    en: {
      name: 'Golden Compass',
      bagName: 'Lighthouse Postbag',
      quote: '"Splendid voyage! The Lighthouse Postbag is yours — keep this golden compass pendant."',
      unlockHint: 'Clear Stop 4 Letter 5 (Tower Quiz Stream) to unlock',
    },
  },
  {
    stageId: 5,
    id: 'quill',
    unlockLevelId: 's5-l5',
    giverId: 'fox',
    accent: '#d96528',
    zh: {
      name: '火漆羽毛笔',
      bagName: '回声集市邮袋',
      quote: '“成交！「回声集市邮袋」打包封好！这支火漆羽毛笔送你签名用！”',
      unlockHint: '通关驿站 5 第 5 封「集市随机测验」解锁',
    },
    en: {
      name: 'Wax-Seal Quill',
      bagName: 'Echo Market Postbag',
      quote: '"Sold! The Echo Market Postbag is wrapped tight — take this wax-seal quill!"',
      unlockHint: 'Clear Stop 5 Letter 5 (Market Quiz Stream) to unlock',
    },
  },
  {
    stageId: 6,
    id: 'badge',
    unlockLevelId: 's6-l5',
    giverId: 'badger',
    accent: '#8c6218',
    zh: {
      name: '正式金徽章',
      bagName: '齿轮工坊邮袋',
      quote: '“霍克站长早托我把这枚「森林正式邮差金徽章」留给你。七个邮袋，一封没少。”',
      unlockHint: '通关驿站 6 第 5 封「工坊随机测验」解锁',
    },
    en: {
      name: 'Official Gold Badge',
      bagName: 'Gear Shop Postbag',
      quote: '"Chief Hawke left this Official Gold Courier Badge for you. Seven bags, not one lost."',
      unlockHint: 'Clear Stop 6 Letter 5 (Shop Quiz Stream) to unlock',
    },
  },
];

export interface KeepsakeStatus {
  def: KeepsakeDef;
  unlocked: boolean;
  stageStars: number;
  stageMaxStars: number;
  stageCleared: number;
  stageTotal: number;
  isFullGold: boolean;
}

export function getKeepsakeStatuses(
  progress: Record<string, LevelProgress>
): KeepsakeStatus[] {
  return KEEPSAKES.map((def) => {
    const finale = progress[def.unlockLevelId];
    const unlocked = Boolean(finale && finale.stars >= 1);
    let stageStars = 0;
    let stageCleared = 0;
    const stageTotal = 5;
    for (let order = 1; order <= stageTotal; order++) {
      const p = progress[`s${def.stageId}-l${order}`];
      if (p && p.stars >= 1) {
        stageCleared += 1;
        stageStars += p.stars;
      }
    }
    return {
      def,
      unlocked,
      stageStars,
      stageMaxStars: stageTotal * 3,
      stageCleared,
      stageTotal,
      isFullGold: stageStars === stageTotal * 3,
    };
  });
}

export function getKeepsakeText(def: KeepsakeDef, locale: Locale) {
  return locale === 'en' ? def.en : def.zh;
}
