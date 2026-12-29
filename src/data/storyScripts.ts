import type { CharacterId, LevelDialogueScript } from '../core/types';
import { STORY_SCRIPTS_EN } from './storyScriptsEn';

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  role: string;
  accent: string;
  voicePitch: number;
}

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  tuantuan: {
    id: 'tuantuan',
    name: '团团',
    role: '森林邮局学徒',
    accent: '#3f7d47',
    voicePitch: 490,
  },
  owl: {
    id: 'owl',
    name: '霍克站长',
    role: '启程营地 · 老猫头鹰',
    accent: '#7a5230',
    voicePitch: 280,
  },
  squirrel: {
    id: 'squirrel',
    name: '栗子',
    role: '字母小径 · 松鼠信差',
    accent: '#c85b2c',
    voicePitch: 560,
  },
  sheep: {
    id: 'sheep',
    name: '绵绵',
    role: '清风草坡 · 绵羊邮童',
    accent: '#4a89bd',
    voicePitch: 520,
  },
  otter: {
    id: 'otter',
    name: '嘟嘟',
    role: '溪谷桥头 · 水獭修桥匠',
    accent: '#3d6e8c',
    voicePitch: 360,
  },
  seagull: {
    id: 'seagull',
    name: '乔乔',
    role: '长途灯塔 · 守夜海鸥',
    accent: '#b78226',
    voicePitch: 390,
  },
  fox: {
    id: 'fox',
    name: '橙子',
    role: '回声集市 · 狐狸掌柜',
    accent: '#d96528',
    voicePitch: 455,
  },
  badger: {
    id: 'badger',
    name: '墨铁',
    role: '齿轮工坊 · 獾师父',
    accent: '#574e47',
    voicePitch: 240,
  },
};

export const STORY_SCRIPTS: readonly LevelDialogueScript[] = [
  // ================= STAGE 0: 启程营地 · 霍克站长 =================
  {
    levelId: 's0-l1',
    npc: 'owl',
    intro: [
      { speaker: 'owl', text: '咕呜——出大事啦，团团！昨晚一阵怪风，把总站的七个邮袋全都吹跑了！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '哇啊？！我昨天才刚戴上实习邮差帽耶！', emotion: 'alert' },
      { speaker: 'owl', text: '别慌，先深呼吸。你把两根食指轻轻放在 F 和 J 的凸点上，像小鸟落回树枝一样。', emotion: 'think' },
      { speaker: 'tuantuan', text: '找到凸点啦，手腕好像稳一点了！', emotion: 'sparkle' },
      { speaker: 'owl', text: '好孩子，这第一封热身信就在帐篷门口，慢慢敲、敲准了，就能重新封口盖戳。', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'owl', text: '咚！第一枚营地邮戳落得干干净净，一点也不急躁！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '原来不用盯死倒计时，手指真的会自己记住位置！', emotion: 'happy' },
    ],
    failLine: { speaker: 'owl', text: '咕呜，慢一点点没关系，先把小手放回 F 和 J，准确率满 85% 就能盖戳啦。', emotion: 'heart' },
  },
  {
    levelId: 's0-l2',
    npc: 'owl',
    intro: [
      { speaker: 'owl', text: '风把木屋里的短词标签吹散了，好在全是基准行的老熟人。', emotion: 'think' },
      { speaker: 'tuantuan', text: '收到！保证不让空格键孤单着！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'owl', text: '节奏真均匀，连篝火都跟着你噼啪打拍子哩。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '嘿嘿，接下来还有什么词条？', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'owl', text: '别急着冲速度，稳稳看准下一个字母，我们再试一遍就好。', emotion: 'think' },
  },
  {
    levelId: 's0-l3',
    npc: 'owl',
    intro: [
      { speaker: 'owl', text: '咦，这张沙拉采购单也是被风刮进邮袋的……爸爸还要多加莎莎酱？', emotion: 'think' },
      { speaker: 'tuantuan', text: '哈哈，管它是不是菜单，先帮他工工整整抄好再说！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'owl', text: '抄完我都饿了……记好了，打字和拌沙拉一样，稳当才好吃。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '站长这比喻也太朴实了！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'owl', text: '没关系，错字按退格就能擦掉，稳住手指再抄一次吧。', emotion: 'heart' },
  },
  {
    levelId: 's0-l4',
    npc: 'owl',
    intro: [
      { speaker: 'owl', text: '营地最后一封固定信件啦，送完就能准备往字母小径出发了。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '第一张明信片，我一定盖得漂漂亮亮的！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'owl', text: '哼哼，基准行基本功已经扎下小根芽咯。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '那我们现在能背上邮袋出发了吗？', emotion: 'alert' },
    ],
    failLine: { speaker: 'owl', text: '差一点就能扎好邮袋啦，放轻松再敲一遍就好。', emotion: 'think' },
  },
  {
    levelId: 's0-l5',
    npc: 'owl',
    intro: [
      { speaker: 'owl', text: '等等！刚要封口，风又把几张草稿纸吹乱顺序了，正好做个不背题的小抽检！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '哇，每次打开内容都不一样？那可得睁大眼睛啦！', emotion: 'think' },
      { speaker: 'owl', text: '没错，真本事不怕换顺序。通过这关，第一个营地邮袋就归你保管！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'owl', text: '漂亮！首个「启程营地邮袋」正式扎口完毕，交给团团！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '太棒啦！我拿到第一个找回来的邮袋了！', emotion: 'heart' },
      { speaker: 'owl', text: '往前走是「字母小径」，听说栗子那只急性子松鼠已经急得绕树转圈咯。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '我这就出发帮她收拾残局！', emotion: 'happy' },
    ],
    failLine: { speaker: 'owl', text: '随机抽检本来就考验眼神，歇口气，慢一点再试一定行！', emotion: 'heart' },
  },

  // ================= STAGE 1: 字母小径 · 栗子 =================
  {
    levelId: 's1-l1',
    npc: 'squirrel',
    intro: [
      { speaker: 'squirrel', text: '团团救命呀——！我抱着松果跑太快，整个字母袋在松林里炸开花了！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '哇，满地都是 sun、tree、bird……你这是撒了多少短词啊！', emotion: 'alert' },
      { speaker: 'squirrel', text: '嘿嘿，还好都是 3 到 5 个字母的小家伙，没有标点也没有大写！', emotion: 'happy' },
      { speaker: 'tuantuan', text: '看底部键盘的彩色手指分区，正好趁机认识全部 26 个字母朋友。', emotion: 'sparkle' },
      { speaker: 'squirrel', text: '拜托你啦！我先蹲旁边剥颗松果给你喊加油！', emotion: 'heart' },
    ],
    outro: [
      { speaker: 'squirrel', text: '哇塞！你的手速比我扒拉松果壳还利索！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '呼，先收好这一小袋，后面的信纸还散在小径那边呢。', emotion: 'happy' },
    ],
    failLine: { speaker: 'squirrel', text: '呜哇别急，连我也常把左爪右爪打结，慢慢来重新捡一次！', emotion: 'heart' },
  },
  {
    levelId: 's1-l2',
    npc: 'squirrel',
    intro: [
      { speaker: 'squirrel', text: '这堆是邮差背包的清单，钢笔墨水差点全掉进苔藓里！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '交给我，我把这些词一个个塞回干爽的信封里。', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'squirrel', text: '墨水一滴没漏，还香喷喷的呢！', emotion: 'happy' },
      { speaker: 'tuantuan', text: '你的鼻子可真灵。', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'squirrel', text: '差一点点就能封口啦，先看看彩色键盘再试一轮！', emotion: 'think' },
  },
  {
    levelId: 's1-l3',
    npc: 'squirrel',
    intro: [
      { speaker: 'squirrel', text: '接下来是森林居民点名册，小鹿青蛙狐狸猫头鹰全混在一起啦。', emotion: 'think' },
      { speaker: 'tuantuan', text: '正好跟大家一一打声招呼！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'squirrel', text: '一只都没漏掉！等邮局修好我要请大家开坚果派对！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '算我一份！', emotion: 'heart' },
    ],
    failLine: { speaker: 'squirrel', text: '哎呀小鹿蹦得太快了，再点一次名册吧！', emotion: 'think' },
  },
  {
    levelId: 's1-l4',
    npc: 'squirrel',
    intro: [
      { speaker: 'squirrel', text: '糟糕，角落里藏着 q、j、z、x 几个最爱躲猫猫的字母词！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '躲哪儿我都能按亮它，看招！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'squirrel', text: '26 个字母全员归队，一颗不差！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '手指伸展到上下排也越来越顺畅啦。', emotion: 'happy' },
    ],
    failLine: { speaker: 'squirrel', text: '那几个冷门字母确实狡猾，慢慢瞄准就能抓到！', emotion: 'heart' },
  },
  {
    levelId: 's1-l5',
    npc: 'squirrel',
    intro: [
      { speaker: 'squirrel', text: '等等——阵风又吹来一把新叶子，上面沾着全新打乱的短词！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '哈哈，看来栗子这关的邮袋得现场分拣才能系上绳子。', emotion: 'think' },
      { speaker: 'squirrel', text: '全靠你啦，小邮差团团！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'squirrel', text: '太厉害了！「林间邮袋」满当当鼓起来咯，这颗大松果送你当谢礼！', emotion: 'heart' },
      { speaker: 'tuantuan', text: '第二个邮袋到手！谢谢栗子！', emotion: 'sparkle' },
      { speaker: 'squirrel', text: '顺着石板路往上走就是「清风草坡」，绵绵正抱着一堆风筝信发呆呢。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '我这就去帮她把信封封好！', emotion: 'happy' },
    ],
    failLine: { speaker: 'squirrel', text: '风太淘气啦，把帽子扶正再分拣一次就好！', emotion: 'heart' },
  },

  // ================= STAGE 2: 清风草坡 · 绵绵 =================
  {
    levelId: 's2-l1',
    npc: 'sheep',
    intro: [
      { speaker: 'sheep', text: '咩呜……团团早上好。风把我的早安信吹得散在草坡上了。', emotion: 'sigh' },
      { speaker: 'tuantuan', text: '绵绵别担心，我帮你把句子重新写工整！', emotion: 'happy' },
      { speaker: 'sheep', text: '这一站开始要写完整短句咯：句首得按着 Shift 变大写，结尾也别忘了句号……', emotion: 'think' },
      { speaker: 'tuantuan', text: '记住啦，左手字母配右手 Shift，右手字母配左手 Shift！', emotion: 'sparkle' },
      { speaker: 'sheep', text: '好温柔的口诀呀，那这封给小鸟的早安信就拜托你了。', emotion: 'heart' },
    ],
    outro: [
      { speaker: 'sheep', text: '啊，每个句号都像露珠一样圆滚滚的，读起来好舒服。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '连风都像跟着标点轻轻停顿了一下呢。', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'sheep', text: '慢慢来咩，句首 Shift 看橙色亮起的键盘提示就好。', emotion: 'heart' },
  },
  {
    levelId: 's2-l2',
    npc: 'sheep',
    intro: [
      { speaker: 'sheep', text: '这封是要寄给松鼠栗子的谢礼信，谢谢她送了我甜梨子。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '收到！我帮她把逗号和句号都稳稳系上。', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'sheep', text: '栗子收到一定会开心得尾巴蓬成一朵云吧。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '肯定的！', emotion: 'happy' },
    ],
    failLine: { speaker: 'sheep', text: '不用着急，像数绵羊一样稳稳再敲一遍就好咩。', emotion: 'heart' },
  },
  {
    levelId: 's2-l3',
    npc: 'sheep',
    intro: [
      { speaker: 'sheep', text: '草坡上的两只白风筝飘得好高，我把这一幕写进了信里。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '让我也跟着文字吹吹风！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'sheep', text: '好稳的呼吸节奏，风筝线一点都没缠住呢。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '短句连敲越来越顺手了！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'sheep', text: '风筝线打个小结而已，解开再来一次吧。', emotion: 'think' },
  },
  {
    levelId: 's2-l4',
    npc: 'sheep',
    intro: [
      { speaker: 'sheep', text: '太阳快落到松林后面啦，把这封夕阳信封上橙色邮戳吧。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '最后一张固定信笺，我写得工工整整！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'sheep', text: '真好看呀，好像把晚霞折进信封里了。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '准备迎接草坡的随机小风测验咯！', emotion: 'alert' },
    ],
    failLine: { speaker: 'sheep', text: '再给夕阳多留一分钟，慢慢敲准就好咩。', emotion: 'heart' },
  },
  {
    levelId: 's2-l5',
    npc: 'sheep',
    intro: [
      { speaker: 'sheep', text: '呀，微风把几张新便签翻乱了，需要团团现场拼出完整句子。', emotion: 'alert' },
      { speaker: 'tuantuan', text: '大风越吹，我的大写和小句号越稳！', emotion: 'sparkle' },
      { speaker: 'sheep', text: '那我就为你摇响草坡的小铃铛咯。', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'sheep', text: '叮铃——第三个「清风邮袋」满星密封好啦！送你一朵小雏菊书签。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '哇，香香的！下一站是那座漂亮的溪谷木桥吧？', emotion: 'sparkle' },
      { speaker: 'sheep', text: '嗯！水獭嘟嘟正在修桥呢，她嘴上爱吐槽，人其实可热心了。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '好嘞，过桥去会会技术大师！', emotion: 'happy' },
    ],
    failLine: { speaker: 'sheep', text: '没关系咩，风停下来再试一次，雏菊一直留给你。', emotion: 'heart' },
  },

  // ================= STAGE 3: 溪谷桥头 · 嘟嘟 =================
  {
    levelId: 's3-l1',
    npc: 'otter',
    intro: [
      { speaker: 'otter', text: '喂，帽子歪啦！新来的邮差？这桥板我刚换完，可别踩漏了。', emotion: 'alert' },
      { speaker: 'tuantuan', text: '嘿嘿，嘟嘟师父你好！我来找掉在溪边的第四个邮袋。', emotion: 'happy' },
      { speaker: 'otter', text: '算你走运，邮袋卡在桥墩边被我捞上来了。不过里面的稿子净是 q、z、x、j、k 这些刁钻字母！', emotion: 'think' },
      { speaker: 'otter', text: '加上句中还有专有名词大写，可不是刚才玩短句那么轻松——先打一封桥头爵士野餐让我瞧瞧真本事。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '正想活动一下无名指和小指呢，放马过来吧！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'otter', text: '啧，居然真没被 jazz 和 quiz 绊倒？……算你有点手艺！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '嘟嘟师父这是变相夸我了吧？', emotion: 'happy' },
    ],
    failLine: { speaker: 'otter', text: '哼，早就说 j/z/q/x/k 爱咬手指头啦，盯准键帽再来一回！', emotion: 'think' },
  },
  {
    levelId: 's3-l2',
    npc: 'otter',
    intro: [
      { speaker: 'otter', text: '第二封是我的修桥工具盘点单，六十颗镀锌螺栓和六角扳手可别数花眼。', emotion: 'think' },
      { speaker: 'tuantuan', text: '看我把每一颗螺母和字母都严丝合缝对上！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'otter', text: '咔哒——严丝合缝，比我锯的榫卯还齐整。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '哈哈，夸人越来越顺口啦。', emotion: 'happy' },
    ],
    failLine: { speaker: 'otter', text: '那把六角扳手确实别扭，放慢半拍就能卡准。', emotion: 'think' },
  },
  {
    levelId: 's3-l3',
    npc: 'otter',
    intro: [
      { speaker: 'otter', text: '这封是面包师 Quinn 的香料果酱邮包单，quince 和 juniper 可别拼花眼。', emotion: 'alert' },
      { speaker: 'tuantuan', text: '鼻尖好像都闻到生姜汽水和榅桲果冻香了！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'otter', text: '连冒号和撇号也没漏，不错不错，值得赏你颗鱼干薄荷糖。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '谢谢——等等，薄荷糖怎么还有鱼干味？', emotion: 'alert' },
    ],
    failLine: { speaker: 'otter', text: '手滑撒了点封蜡而已，擦干净再抄一遍吧。', emotion: 'think' },
  },
  {
    levelId: 's3-l4',
    npc: 'otter',
    intro: [
      { speaker: 'otter', text: '最后一篇是我等桥板漆干时画的河谷速写本，翠鸟、小狐狸和拉链背包全在里头。', emotion: 'think' },
      { speaker: 'tuantuan', text: '小指热身完毕，稳稳拿下！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'otter', text: '行啊，弱频字母敲得哒哒响，听得我都想多敲两颗铆钉。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '就差桥头随机抽检啦！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'otter', text: '别慌，急流边的石路本来就颠，降点速就能稳过去。', emotion: 'think' },
  },
  {
    levelId: 's3-l5',
    npc: 'otter',
    intro: [
      { speaker: 'otter', text: '等等，过桥验收！我把你的弱项字母和常用词混进了随机流里。', emotion: 'alert' },
      { speaker: 'tuantuan', text: '哇，居然还带针对性加练的吗？！', emotion: 'alert' },
      { speaker: 'otter', text: '那当然，工匠从来只补最容易松的钉子！敲完这封就把邮袋给你。', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'otter', text: '干得漂亮！第四个「桥头邮袋」归你，顺手送你一颗亮晶晶的黄铜螺母当护身符。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '过半啦！谢谢嘟嘟师父！', emotion: 'sparkle' },
      { speaker: 'otter', text: '过桥往南是「长途灯塔」，海鸥乔乔守着全森林最厚、最长的信件，记得提前预瞄下一词！', emotion: 'happy' },
      { speaker: 'tuantuan', text: '收到！保护好嗓子和手指，我这就出发！', emotion: 'happy' },
    ],
    failLine: { speaker: 'otter', text: '桥面验收不能放水，歇一口气再敲一遍一定过！', emotion: 'heart' },
  },

  // ================= STAGE 4: 长途灯塔 · 乔乔 =================
  {
    levelId: 's4-l1',
    npc: 'seagull',
    intro: [
      { speaker: 'seagull', text: '呼——海风真舒坦。欢迎来到长途灯塔，新晋邮差。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '乔乔船长好！听说这里的信……特别特别长？', emotion: 'alert' },
      { speaker: 'seagull', text: '嗯哼，第五个邮袋装的全是远方寄来的长篇故事和灯塔日志，每封足足有八百来个字符。', emotion: 'think' },
      { speaker: 'seagull', text: '别盯着单个字母跑，试着让眼睛走在手指前面半步，像望远镜先看见航线一样。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '目光预瞄！原来这就像在海上看灯塔导航。', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'seagull', text: '平稳靠岸。这么厚一篇雾夜灯塔日志，你连呼吸都没乱呢。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '敲着敲着竟然真的看见暖黄灯火扫过海雾了！', emotion: 'heart' },
    ],
    failLine: { speaker: 'seagull', text: '长航线不用一蹴而就，放松肩膀，稳住巡航速度再启程吧。', emotion: 'heart' },
  },
  {
    levelId: 's4-l2',
    npc: 'seagull',
    intro: [
      { speaker: 'seagull', text: '这封记的是通往灯塔的旧石阶——刚好提醒我们打字也要有散步的耐心。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '那我就迈开稳健的步伐出发啦。', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'seagull', text: '节奏柔和极了，像退潮时的浪花一样匀称。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '感觉耐力明显涨了一截！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'seagull', text: '长途走累了歇两秒，准星比猛冲更重要。', emotion: 'think' },
  },
  {
    levelId: 's4-l3',
    npc: 'seagull',
    intro: [
      { speaker: 'seagull', text: '对岸老港寄来的回信写满了几十年护信的经验，留神看清长句尾缀。', emotion: 'think' },
      { speaker: 'tuantuan', text: '没问题，我把望远镜擦亮盯着呢！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'seagull', text: '一丝不苟，连长难词都没溅起半点水花。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '再坚持一封固定长信咯！', emotion: 'happy' },
    ],
    failLine: { speaker: 'seagull', text: '起雾的时候放慢航速，重新稳稳读一遍就好。', emotion: 'heart' },
  },
  {
    levelId: 's4-l4',
    npc: 'seagull',
    intro: [
      { speaker: 'seagull', text: '这篇聊的是为什么长信值得慢慢写——跟你眼下的耐力训练真是绝配。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '用手指读完这封寄往北林的压轴长信！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'seagull', text: '你已经能稳稳驾驭八百字的长段航程咯。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '现在只差最后的无稿随机远航啦！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'seagull', text: '长信只是看着高大，一词一词总能走完的。', emotion: 'think' },
  },
  {
    levelId: 's4-l5',
    npc: 'seagull',
    intro: [
      { speaker: 'seagull', text: '灯塔顶上的海图刚刚刷新——超过一百个词的动态随机长流，不靠背诵看真耐力。', emotion: 'alert' },
      { speaker: 'tuantuan', text: '呼……目光放远、肩膀下沉，团团号启航！', emotion: 'sparkle' },
      { speaker: 'seagull', text: '我为你点亮灯塔的暖黄光束。', emotion: 'heart' },
    ],
    outro: [
      { speaker: 'seagull', text: '漂亮的巡航！第五个「灯塔邮袋」正式交付，这枚金色罗盘挂坠留作纪念。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '连最怕的长段落也被我驯服啦！', emotion: 'happy' },
      { speaker: 'seagull', text: '接下来北边的「回声集市」正吵得热火朝天——狐狸橙子嘴里能蹦出十个引号和问号。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '听起来手指要跳踢踏舞了，出发！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'seagull', text: '逆风稍微大了点，收半张帆再跑一次就靠岸啦。', emotion: 'heart' },
  },

  // ================= STAGE 5: 回声集市 · 橙子 =================
  {
    levelId: 's5-l1',
    npc: 'fox',
    intro: [
      { speaker: 'fox', text: '“哟！快看是谁来了？”“难道就是传闻中的小邮差团团？！”', emotion: 'alert' },
      { speaker: 'tuantuan', text: '唔哇，橙子掌柜说话怎么自带双引号和感叹号的啊！', emotion: 'alert' },
      { speaker: 'fox', text: '嘿嘿，欢迎来到全森林最喧闹的回声集市！第六个邮袋就在我摊位后头——', emotion: 'happy' },
      { speaker: 'fox', text: '不过里面全是火热的对白：引号、问号、叹号、撇号和破折号满天飞，小指和 Shift 得忙翻咯！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '看键盘亮起的橙色 Shift 就不会慌！先接下这封集市错送包裹的对白！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'fox', text: '“天哪！她的引号一个都没打歪！”——掌声有请小邮差！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '哇，刚才左手右手交替按 Shift 好过瘾啊！', emotion: 'happy' },
    ],
    failLine: { speaker: 'fox', text: '“哎呀别急！”引号最喜欢跟左小指 Shift 玩双人舞，再来一次肯定稳！', emotion: 'heart' },
  },
  {
    levelId: 's5-l2',
    npc: 'fox',
    intro: [
      { speaker: 'fox', text: '这封可是末班特快邮车的急讯，里头藏着时间冒号和一串焦急的问话！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '赶邮车讲究快准稳，看我的！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'fox', text: '赶在铜铃叮当响之前稳稳送上站台啦！', emotion: 'happy' },
      { speaker: 'tuantuan', text: '心跳都跟着剧情加快了一拍！', emotion: 'happy' },
    ],
    failLine: { speaker: 'fox', text: '下一班邮车马上进站，盯准冒号和引号再冲一次！', emotion: 'think' },
  },
  {
    levelId: 's5-l3',
    npc: 'fox',
    intro: [
      { speaker: 'fox', text: '猫头鹰奶奶在传声筒里问山那边的风向呢——别漏掉撇号和感叹号里的牵挂哟。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '“记得喝热汤，别光啃脆饼干！”这句我肯定敲得最准！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'fox', text: '听得我都想给山那头的狐狸妈妈寄一筐果酱了。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '高密度标点好像也有自己的温暖韵律呢。', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'fox', text: '传声筒风声大了点而已，重拨再聊一遍就好！', emotion: 'think' },
  },
  {
    levelId: 's5-l4',
    npc: 'fox',
    intro: [
      { speaker: 'fox', text: '茶摊雨棚下那位老獾还在吐槽第 14 道谜题呢，快帮他把原话抄完！', emotion: 'happy' },
      { speaker: 'tuantuan', text: '双连破折号和引号，准备接招！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'fox', text: '哈哈，标点节奏踩得比集市铜铃还脆！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '只剩集市收官的随机对白狂潮啦！', emotion: 'alert' },
    ],
    failLine: { speaker: 'fox', text: '第 14 道谜题确实难缠，喘口气再来一回合！', emotion: 'think' },
  },
  {
    levelId: 's5-l5',
    npc: 'fox',
    intro: [
      { speaker: 'fox', text: '“老板来一份加满标点的乱炖！”——集市刚涌来一堆新客人，全是随机冒出的对话和括号！', emotion: 'alert' },
      { speaker: 'tuantuan', text: '尽管报菜单！我把左右 Shift 都热好了！', emotion: 'sparkle' },
      { speaker: 'fox', text: '只要通过这场高标点考验，第六个邮袋立刻奉上！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'fox', text: '成交！「回声集市邮袋」打包封好！这支火漆羽毛笔送你签名用！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '已经有六个邮袋啦！只剩最后一个！', emotion: 'heart' },
      { speaker: 'fox', text: '快去东边的「齿轮工坊」吧，獾师父墨铁就差最后的数据清单重启钟楼分拣机了！', emotion: 'happy' },
      { speaker: 'tuantuan', text: '冲刺最后一站——齿轮工坊！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'fox', text: '“顾客还没走呢！”放慢半拍把括号引号收好再上桌！', emotion: 'heart' },
  },

  // ================= STAGE 6: 齿轮工坊 · 墨铁 =================
  {
    levelId: 's6-l1',
    npc: 'badger',
    intro: [
      { speaker: 'badger', text: '……哼，六个邮袋全找齐了？小家伙比我想象的能干不少。', emotion: 'think' },
      { speaker: 'tuantuan', text: '墨铁师父！我把大家托付的信都带到了，现在可以重启钟楼分拣机了吗？', emotion: 'sparkle' },
      { speaker: 'badger', text: '急什么！最后一个邮袋锁在我的工坊抽屉里，里面全是齿轮参数、金额、百分号、时间和版本号。', emotion: 'alert' },
      { speaker: 'badger', text: '机器可不像诗句，差一个小数点或 # 号就会卡齿。先核对这份采购账单！', emotion: 'think' },
      { speaker: 'tuantuan', text: '数字排和符号键全员就位，保证一丝不差！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'badger', text: '……不错。$420.50 一分不差，连 @ 邮箱和 # 编号都对上了。', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '钟楼好像轻轻响了一声“咔嗒”！', emotion: 'happy' },
    ],
    failLine: { speaker: 'badger', text: '齿轮对不准会冒火花。盯着上方数字键区提示，稳扎稳打重算一遍。', emotion: 'think' },
  },
  {
    levelId: 's6-l2',
    npc: 'badger',
    intro: [
      { speaker: 'badger', text: '这是工坊收盘的邮票盘点单，斜杠、小数点和涨跌符号挤在一块，别眨眼。', emotion: 'think' },
      { speaker: 'tuantuan', text: '小数点和百分号，交给我稳稳落位！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'badger', text: '哼，这校准精度，连钟表匠看了都得点头。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '水车转得越来越轻快啦！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'badger', text: '差半毫也是差，重新对齐刻度再试。', emotion: 'think' },
  },
  {
    levelId: 's6-l3',
    npc: 'badger',
    intro: [
      { speaker: 'badger', text: '检修单里全是版本号 v2.14.3 和弹簧刻度，分拣机就靠这份日志点火。', emotion: 'alert' },
      { speaker: 'tuantuan', text: '收到，准备核验第 412 号检修单！', emotion: 'happy' },
    ],
    outro: [
      { speaker: 'badger', text: '“零卡齿！”——听见了吗，主齿轮已经咬合上了！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '太酷了！离全森林通邮就差两步！', emotion: 'heart' },
    ],
    failLine: { speaker: 'badger', text: '日志校验未通过，深呼吸重新输入一次即可。', emotion: 'think' },
  },
  {
    levelId: 's6-l4',
    npc: 'badger',
    intro: [
      { speaker: 'badger', text: '最后一封固定账单是十月维护与班车时刻表，敲完就能拉下分拣机总闸测试了。', emotion: 'think' },
      { speaker: 'tuantuan', text: '最后一道工序，全神贯注！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'badger', text: '所有固定清单全部归档完毕。准备好了吗，新晋正式邮差？', emotion: 'happy' },
      { speaker: 'tuantuan', text: '嗯！放最后的随机点火测试吧！', emotion: 'sparkle' },
    ],
    failLine: { speaker: 'badger', text: '别急着拉闸，把最后一组数据敲准确再来。', emotion: 'think' },
  },
  {
    levelId: 's6-l5',
    npc: 'badger',
    intro: [
      { speaker: 'badger', text: '总闸旁跳出一串动态校验码：数字、金额、时间、百分比和缩写全随机混排！', emotion: 'alert' },
      { speaker: 'badger', text: '你从启程营地一路走到这里，手型、耐力、引号和数字全攒在自己指尖上了。', emotion: 'heart' },
      { speaker: 'tuantuan', text: '嗯！大家都在等钟楼再响起来——团团出发！', emotion: 'sparkle' },
    ],
    outro: [
      { speaker: 'badger', text: '叮——咚——轰隆隆！……全森林的钟楼分拣机重新转动起来了！！', emotion: 'sparkle' },
      { speaker: 'tuantuan', text: '哇啊！看窗外，彩色的信封正沿着阳光一条条飞向森林各个角落呢！', emotion: 'heart' },
      { speaker: 'badger', text: '霍克站长早托我把这枚「森林正式邮差金徽章」留给你。七个邮袋，一封没少，干得漂亮。', emotion: 'happy' },
      { speaker: 'tuantuan', text: '谢谢师父！谢谢站长、栗子、绵绵、嘟嘟、乔乔还有橙子！', emotion: 'heart' },
      { speaker: 'badger', text: '行啦，别红眼眶。想再练手随时去「拓展专题库」挑金融底稿，或者回邮路冲满 105 颗金星！', emotion: 'happy' },
    ],
    failLine: { speaker: 'badger', text: '主闸还热着呢，歇十秒钟，稳稳把这串最终校验码敲过去。', emotion: 'heart' },
  },
];

const SCRIPT_BY_LEVEL_ID = new Map<string, LevelDialogueScript>(
  STORY_SCRIPTS.map((s) => [s.levelId, s])
);

export function getLevelDialogue(levelId: string): LevelDialogueScript | undefined {
  return SCRIPT_BY_LEVEL_ID.get(levelId);
}

const SCRIPT_EN_BY_LEVEL_ID = new Map<string, LevelDialogueScript>();

export function getLocalizedLevelDialogue(
  levelId: string,
  locale: 'zh' | 'en'
): LevelDialogueScript | undefined {
  const base = SCRIPT_BY_LEVEL_ID.get(levelId);
  if (!base) return undefined;
  if (locale === 'zh') return base;
  const cached = SCRIPT_EN_BY_LEVEL_ID.get(levelId);
  if (cached) return cached;
  const en = STORY_SCRIPTS_EN[levelId];
  if (!en) return base;
  const merged: LevelDialogueScript = {
    ...base,
    intro: base.intro.map((line, i) => ({
      ...line,
      text: en.intro[i] ?? line.text,
    })),
    outro: base.outro.map((line, i) => ({
      ...line,
      text: en.outro[i] ?? line.text,
    })),
    failLine: {
      ...base.failLine,
      text: en.failLine || base.failLine.text,
    },
  };
  SCRIPT_EN_BY_LEVEL_ID.set(levelId, merged);
  return merged;
}
