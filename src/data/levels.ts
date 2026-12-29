import type { LevelDef } from '../core/types';
import { FOREST_MAIN_PASSAGES } from './forestMainPassages';

const ORIGINAL_LEVELS: readonly LevelDef[] = [
  // Stage 0: Home Row (strictly a, s, d, f, j, k, l and space, lowercase, no punct, 12-20 words)
  {
    id: 's0-l1',
    stageId: 0,
    order: 1,
    kind: 'fixed',
    gameTitle: '帐篷敲敲门',
    stealthTitle: '0.1 基准指位 A',
    text: 'aa ss dd ff jj kk ll as df jk as df jk al la sa fa ja ka',
    zh: '基准行基础按键热身：左右手食指分别轻靠在 f 和 j 的凸起定位点上。',
    sourceTag: 'original',
  },
  {
    id: 's0-l2',
    stageId: 0,
    order: 2,
    kind: 'fixed',
    gameTitle: '木屋短词条',
    stealthTitle: '0.2 基准双字词',
    text: 'as ad dad sad lad ask all add fad fall dad ask all sad lad as',
    zh: '用基准行字母拼出的高频短词练习，保持均匀节奏与轻快空格。',
    sourceTag: 'original',
  },
  {
    id: 's0-l3',
    stageId: 0,
    order: 3,
    kind: 'fixed',
    gameTitle: '营地沙拉单',
    stealthTitle: '0.3 基准词组校检',
    text: 'dad ask a lad add salsa a sad lass fall flask salad ask dad all add',
    zh: '爸爸问男孩，加一点莎莎酱；一位小姑娘、秋季、水壶与沙拉组合练习。',
    sourceTag: 'original',
  },
  {
    id: 's0-l4',
    stageId: 0,
    order: 4,
    kind: 'fixed',
    gameTitle: '第一张明信片',
    stealthTitle: '0.4 基准行综合',
    text: 'all lads ask dad add a flask salad fall sad lass as dad asks all lads',
    zh: '所有孩子请爸爸添一壶水与一份沙拉，用稳定的基准行手型完成首站收官。',
    sourceTag: 'original',
  },
  {
    id: 's0-l5',
    stageId: 0,
    order: 5,
    kind: 'stream',
    gameTitle: '营地随机测验',
    stealthTitle: '0.5 基准行抽检流',
    streamOpts: {
      length: 16,
      useCase: false,
      useDigits: false,
      usePunct: false,
      weakFocus: false,
      homeRowOnly: true,
      punctLevel: 'none',
      diff: 'easy',
    },
  },

  // Stage 1: Full 26 letters, short words (3-5 chars mainly), lowercase, no punct, 18-26 words
  {
    id: 's1-l1',
    stageId: 1,
    order: 1,
    kind: 'fixed',
    gameTitle: '松果小袋子',
    stealthTitle: '1.1 常用短词 A',
    text: 'sun tree wind path leaf bird warm sky hill rock pond fish boat map home camp tent bell',
    zh: '太阳、树、风、小路、叶子、小鸟、温暖、天空、山丘、岩石、池塘、小鱼、小船、地图与营地。',
    sourceTag: 'original',
  },
  {
    id: 's1-l2',
    stageId: 1,
    order: 2,
    kind: 'fixed',
    gameTitle: '邮差背包',
    stealthTitle: '1.2 常用短词 B',
    text: 'mail bag card stamp note pen ink book page desk lamp cup tea milk cake pear plum mint rain',
    zh: '邮件、背包、卡片、邮戳、便签、钢笔、墨水、书本、书页、书桌、台灯、茶杯与雨水。',
    sourceTag: 'original',
  },
  {
    id: 's1-l3',
    stageId: 1,
    order: 3,
    kind: 'fixed',
    gameTitle: '林间朋友',
    stealthTitle: '1.3 常用短词 C',
    text: 'fox owl deer frog bear wolf duck ant bee kid boy girl mom dad pal aunt grin play walk jump',
    zh: '狐狸、猫头鹰、小鹿、青蛙、小熊、小狼、鸭子、蚂蚁、蜜蜂以及林间玩耍的朋友们。',
    sourceTag: 'original',
  },
  {
    id: 's1-l4',
    stageId: 1,
    order: 4,
    kind: 'fixed',
    gameTitle: '快慢小脚步',
    stealthTitle: '1.4 全字母覆盖词',
    text: 'read draw sing pack send stop turn left next back very good blue gold quiz jazz cozy box exit fix jump',
    zh: '阅读、画画、唱歌、打包、寄送、左转，并悄悄覆盖了 q、j、z、x 等全部 26 个字母。',
    sourceTag: 'original',
  },
  {
    id: 's1-l5',
    stageId: 1,
    order: 5,
    kind: 'stream',
    gameTitle: '小径随机测验',
    stealthTitle: '1.5 基础短词抽检流',
    streamOpts: {
      length: 22,
      useCase: false,
      useDigits: false,
      usePunct: false,
      weakFocus: false,
      homeRowOnly: false,
      punctLevel: 'none',
      diff: 'easy',
    },
  },

  // Stage 2: Simple complete short sentences, sentence-start cap, only '.' and sparse ',' (28-40 words)
  {
    id: 's2-l1',
    stageId: 2,
    order: 1,
    kind: 'fixed',
    gameTitle: '草坡早安信',
    stealthTitle: '2.1 简短便签 A',
    text: 'Good morning, little bird. The grass is soft and warm today. A blue sky sits above the green hill. Pack your bag, take a small map, and walk down the path to see our new pond.',
    zh: '早上好，小鸟。今天的草地柔软又温暖，蓝天挂在青山上。背好包，带上小地图，沿着小路去看我们的新池塘吧。',
    sourceTag: 'original',
  },
  {
    id: 's2-l2',
    stageId: 2,
    order: 2,
    kind: 'fixed',
    gameTitle: '寄给松鼠的信',
    stealthTitle: '2.2 简短便签 B',
    text: 'Dear friend, thank you for the sweet pears. I placed them in a neat basket on the wooden table. Rain fell last night, so the forest smells fresh and clean. Please visit my house soon.',
    zh: '亲爱的朋友，谢谢你送的甜梨。我把它们整齐放在木桌的篮子里。昨夜下了雨，森林闻起来清新又干净，欢迎很快来做客。',
    sourceTag: 'original',
  },
  {
    id: 's2-l3',
    stageId: 2,
    order: 3,
    kind: 'fixed',
    gameTitle: '云朵与风筝',
    stealthTitle: '2.3 简短便签 C',
    text: 'A gentle breeze blows across the open field. Two white kites float high near the soft clouds. Children run slowly, hold the thin string, and wave at the postman who rides his red bike.',
    zh: '微风拂过开阔的草场，两只白色风筝高高飘在云朵旁。孩子们轻轻跑着，握住细线，向骑着红色单车的邮差挥手。',
    sourceTag: 'original',
  },
  {
    id: 's2-l4',
    stageId: 2,
    order: 4,
    kind: 'fixed',
    gameTitle: '夕阳小邮筒',
    stealthTitle: '2.4 简短便签 D',
    text: 'The sun sinks low behind the quiet pine trees. I fold my neat letter, seal the paper envelope, and press a bright orange stamp on top. Every slow, steady line brings this card closer home.',
    zh: '太阳缓缓落在安静的松林后。我折好工整的信纸，封上信封，再盖上一枚明亮的橙色邮戳。每一行稳健的输入都让这封信离家更近。',
    sourceTag: 'original',
  },
  {
    id: 's2-l5',
    stageId: 2,
    order: 5,
    kind: 'stream',
    gameTitle: '草坡随机测验',
    stealthTitle: '2.5 短句标点抽检流',
    streamOpts: {
      length: 34,
      useCase: true,
      useDigits: false,
      usePunct: true,
      weakFocus: false,
      homeRowOnly: false,
      punctLevel: 'basic',
      diff: 'easy',
    },
  },
];

function buildForestStage(
  stageId: number,
  passages: readonly { title: string; text: string; zh: string; cat: string }[],
  gameTitles: readonly [string, string, string, string, string],
  stealthTitles: readonly [string, string, string, string, string],
  sourceTag: 'weak' | 'long' | 'general' | 'data',
  streamOpts: NonNullable<LevelDef['streamOpts']>
): LevelDef[] {
  const fixed: LevelDef[] = passages.map((p, idx) => ({
    id: `s${stageId}-l${idx + 1}`,
    stageId,
    order: idx + 1,
    kind: 'fixed',
    gameTitle: gameTitles[idx],
    stealthTitle: stealthTitles[idx],
    text: p.text,
    zh: p.zh,
    sourceTag,
  }));
  fixed.push({
    id: `s${stageId}-l5`,
    stageId,
    order: 5,
    kind: 'stream',
    gameTitle: gameTitles[4],
    stealthTitle: stealthTitles[4],
    streamOpts,
  });
  return fixed;
}

export const LEVELS: readonly LevelDef[] = [
  ...ORIGINAL_LEVELS,
  ...buildForestStage(
    3,
    FOREST_MAIN_PASSAGES.stage3,
    ['桥头爵士野餐', '修桥工具盘点', '香料果酱邮包', '河谷速写本', '桥头随机测验'],
    ['3.1 弱频校核 A', '3.2 弱频校核 B', '3.3 弱频校核 C', '3.4 弱频校核 D', '3.5 弱频字母抽检流'],
    'weak',
    {
      length: 48,
      useCase: true,
      useDigits: false,
      usePunct: true,
      weakFocus: true,
      punctLevel: 'basic',
      diff: 'medium',
    }
  ),
  ...buildForestStage(
    4,
    FOREST_MAIN_PASSAGES.stage4,
    ['雾夜灯塔日志', '旧邮路石阶记', '远港老友回信', '寄往北林的长信', '灯塔随机测验'],
    ['4.1 长稿审阅 A', '4.2 长稿审阅 B', '4.3 长稿审阅 C', '4.4 长稿审阅 D', '4.5 长稿耐力抽检流'],
    'long',
    {
      length: 105,
      useCase: true,
      useDigits: false,
      usePunct: true,
      weakFocus: true,
      punctLevel: 'basic',
      diff: 'medium',
    }
  ),
  ...buildForestStage(
    5,
    FOREST_MAIN_PASSAGES.stage5,
    ['集市错送包裹', '末班邮车急讯', '山那边来信', '雨夜茶摊闲聊', '集市随机测验'],
    ['5.1 对话校录 A', '5.2 对话校录 B', '5.3 对话校录 C', '5.4 对话校录 D', '5.5 高标点对话抽检流'],
    'general',
    {
      length: 55,
      useCase: true,
      useDigits: false,
      usePunct: true,
      weakFocus: true,
      punctLevel: 'dialogue',
      diff: 'medium',
    }
  ),
  ...buildForestStage(
    6,
    FOREST_MAIN_PASSAGES.stage6,
    ['邮资木料账单', '全年邮票盘点', '分拣机检修单', '七站班车时刻', '工坊随机测验'],
    ['6.1 数据核对 A', '6.2 数据核对 B', '6.3 数据核对 C', '6.4 数据核对 D', '6.5 数据符号抽检流'],
    'data',
    {
      length: 50,
      useCase: true,
      useDigits: true,
      usePunct: true,
      weakFocus: true,
      punctLevel: 'data',
      diff: 'medium',
    }
  ),
];

export function getLevelById(id: string): LevelDef | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function getLevelsForStage(stageId: number): LevelDef[] {
  return LEVELS.filter((l) => l.stageId === stageId).sort((a, b) => a.order - b.order);
}
