export interface MainLinePassage {
  readonly title: string;
  readonly text: string;
  readonly zh: string;
  readonly cat: string;
}

export const FOREST_MAIN_PASSAGES: Record<'stage3' | 'stage4' | 'stage5' | 'stage6', readonly MainLinePassage[]> = {
  stage3: [
    {
      title: '3.1 Weak-Key Check A',
      text: 'Just after dusk, Dudu and her jazzy quartet jammed beside Brook Bridge while warm lanterns flickered over the creek. Young Kip unpacked glazed quince tarts, crispy pretzels, and jars of juniper jam on a checkered blanket. Even quiet Fox Citrus relaxed in her cozy jacket, tapping quirky rhythms against an oak toolbox.',
      zh: '黄昏刚过，嘟嘟和她的爵士四重奏就在溪谷桥头即兴演奏起来，暖黄灯笼在溪水上轻轻闪烁。小伙子基普在格纹毯子上摊开釉面榅桲挞、脆椒盐卷饼和一罐罐杜松子果酱。连平日忙着吆喝的狐狸橙子也披着暖外套放松下来，敲着橡木工具箱打出古怪又轻快的节拍。',
      cat: 'weak',
    },
    {
      title: '3.2 Weak-Key Check B',
      text: 'Master Dudu keeps sixty zinc bolts, six waxed planks, and a bronze jack neatly tucked beneath Brook Bridge. Every quick check starts before dawn, when haze drifts past Juniper Bend and kingfishers skim the quiet creek. Her helper jokes that losing just one quirky hex key could delay the whole morning post express.',
      zh: '嘟嘟师父在溪谷木桥底下整齐收着六十颗镀锌螺栓、六块打蜡桥板和一台青铜千斤顶。每次快速巡检都在破晓前开始，那时薄雾正飘过杜松弯，翠鸟贴着安静的溪面掠过。她的小帮手打趣说，只要弄丢一把别扭的六角扳手，整个早班邮路就得耽误啦。',
      cat: 'weak',
    },
    {
      title: '3.3 Weak-Key Check C',
      text: "Inside the waxed parcel sat jars of zesty quince jelly, crushed juniper berries, and sparkling ginger fizz packed by Baker Quinn. He scribbled a quick card: keep the glass box upright along rocky Creekside Trail, and squeeze extra wax around each cork stopper so zero drops leak onto Tuantuan's prized mail satchel.",
      zh: '那只防水蜡纸包裹里装着面包师奎因打包的清爽榅桲果冻、压碎的杜松子和冒泡生姜汽水。他潦草地写了一张提醒卡：经过多石的溪畔小路时请把玻璃箱放正，并在每个软木塞周围多挤一点封蜡，免得漏出一滴沾污团团心爱的邮差包。',
      cat: 'weak',
    },
    {
      title: '3.4 Weak-Key Check D',
      text: 'While waiting for plank paint to dry, Dudu sketched quick ink outlines of a kingfisher, a lazy fox kit, and three jumping frogs near Oak Rapids. She marked each page with quirky X symbols for loose stones and tucked her extra pencils inside a zipper canvas knapsack before jogging back to greet the mail crew.',
      zh: '等待桥板油漆晾干时，嘟嘟在橡木急流旁用墨笔飞快勾勒出翠鸟、懒洋洋的小狐狸和三只跳跃的青蛙。她在每页用醒目的 X 记号标出松动石块，然后把备用铅笔塞进拉链帆布背包里，小跑回去迎接邮路队伍。',
      cat: 'weak',
    },
  ],
  stage4: [
    {
      title: '4.1 Long Draft A',
      text: 'Tonight thick autumn fog rolled over the cliffs just before sunset, erasing the pine ridge and hiding every bend along the coastal post road. From the high lantern room, I poured fresh oil, polished the brass reflector, and sent a steady amber beam sweeping out across the pale mist. Down below, two tired owls carrying late parcels shouted up to say that the warm light kept them centered above the steep drop. A keeper learns quickly that rushing never clears a foggy sky. Steady turns, clean glass, and calm eyes on the horizon bring every stray traveler safely to the door.',
      zh: '今晚日落前，浓重的秋雾漫过峭壁，抹去了松林山脊的轮廓，也藏起了海岸邮路上的每一道拐弯。我在高高的灯室里添上新油，擦亮黄铜反光镜，让稳定的琥珀色光束缓缓扫过惨白的雾气。下方两位抱着晚点包裹的疲惫猫头鹰朝上喊话，说正是那道暖光让他们稳稳走在陡崖上方。守塔人很快就会明白，焦急永远吹不散大雾。平稳地转动、擦净玻璃、静静望向地平线，才能把每一位迷途旅人平安送到门前。',
      cat: 'long',
    },
    {
      title: '4.2 Long Draft B',
      text: 'If you hurry up the stone steps to the lighthouse with your chin tucked down, the climb feels steep, narrow, and far too long. Try slowing to a gentle walking pace instead, and the whole hillside changes shape. Halfway up sit two cedar benches beside wild rosemary bushes where couriers trade cold cider and dry socks after heavy rain. Near the top, wind-worn wooden markers record the exact year each lantern window was repaired. Good trails are never built only for speed; they respect tired boots, quiet pauses, and the pleasure of looking back across the bay.',
      zh: '如果你低着头急匆匆往灯塔的石阶上冲，这段路会显得又陡又窄，还漫长得没完没了。试着放慢成悠闲的散步节奏，整座山坡的模样都会跟着变化。半山腰迷迭香丛旁摆着两张雪松长椅，大雨过后邮差们常坐在那里交换冰苹果汁和干袜子。接近山顶处，风吹日晒的木牌记着每扇灯窗修缮的准确年份。真正的好路从来不只为了求快；它体恤疲惫的靴子、安静的歇脚时刻，以及回头眺望海湾时的欣喜。',
      cat: 'long',
    },
    {
      title: '4.3 Long Draft C',
      text: 'Dear Jojo, our harbor postmaster always reminded rookies that an envelope is a small promise sealed in paper. Before tying the final twine knot on any sack, we read each faded address twice, confirm the town mark in dry ink, and tuck soft straw pads around fragile tins of tea or honey. People outside the service imagine storms are our greatest enemy, yet most lost parcels start with one hurried glance at the sorting table. Thank you for keeping the cliff beam lit through winter squalls; every careful hand along this chain lets distant friends trust that their words still arrive.',
      zh: '亲爱的乔乔：我们港口的老站长总爱提醒新手，每一只信封都是一份封在纸里的小小承诺。给邮袋打上最后一个麻绳结之前，我们会把每一行褪色的地址再核对两遍，用干透的墨水确认镇名印记，并在易碎的茶罐和蜂蜜罐旁垫上柔软稻草。外行人总以为暴风雨是最大的敌人，其实大多数寄丢的包裹都源于分拣台上那匆忙的一瞥。谢谢你整个冬天的狂风里都守着峭壁灯火；这条接力线上的每一双细心双手，都让远方朋友相信自己的话依然能准时送达。',
      cat: 'long',
    },
    {
      title: '4.4 Long Draft D',
      text: 'Short postcards are wonderful for quick hellos, bright sketches, and news that rain finally cleared before noon. Still, there are seasons when a single sheet cannot hold what you actually need to say. Writing a long letter slows frantic thoughts into clean lines, letting you place gentle worries beside small jokes and share a whole afternoon without shouting. At first, reading or typing several hundred characters feels sluggish, much like rowing out against a morning tide. Keep your shoulders loose and breathe between sentences; before long, the words carry you smoothly to shore.',
      zh: '短小的明信片很适合说一声问好、画一张明快小速写，或者报告雨终于在正午前停了。可总有些季节，单薄的一页纸装不下你真正想说的话。写一封长信会把慌乱的思绪理成整洁的行文，让你把轻轻的担忧和小玩笑并排放在一起，不用大声喊叫也能分享一整个下午。起初阅读或输入好几百个字符会觉得吃力，就像迎着晨潮划船出海。放松肩膀、在句子之间轻轻换气，很快这些文字就会稳稳托着你滑向岸边。',
      cat: 'long',
    },
  ],
  stage5: [
    {
      title: '5.1 Transcript A',
      text: 'Wooden crates stacked high beside the stall, half marked "Honey? Jam?" in faded chalk. Citrus swore we packed light this morning, yet three baskets carried nothing except ribbon spools and spare brass bells. "Hold on!" Tuantuan laughed, taping a fresh tag. "Next market, we label every single jar before dawn!"',
      zh: '摊位旁高高码着木箱，一半上面还用褪色粉笔写着“蜂蜜？果酱？”。橙子发誓今天清晨明明轻装上阵，可不知怎么三只篮子里全是丝带卷和备用铜铃。“等等！”团团笑着贴上新标签，“下次赶集，我们天亮前就把每只罐子都标清楚！”',
      cat: 'general',
    },
    {
      title: '5.2 Transcript B',
      text: '"Did you check the cart board again?" Chestnut asked, tugging her scarf tighter against the breeze. The wooden slat flipped and moved the 18:45 Express Mail Cart to Gate 4 without a whistle. "I\'ve got both stamped bags right here--don\'t panic!" Citrus called. They raced across the cobblestones just as the brass bell chimed!',
      zh: '“你又看过班车木牌了吗？”栗子一边拉紧围巾挡风一边问。木牌咔哒一翻，没吹哨就把 18:45 的特快邮车改到了 4 号站门。“两袋盖好章的信都在我这儿——别慌！”橙子喊道。两人刚冲过鹅卵石路，铜铃就叮当响了起来！',
      cat: 'general',
    },
    {
      title: '5.3 Transcript C',
      text: '"Wait, is the wind calm over on Pine Ridge right now?" Grandma Owl called through the speaking tube. It was nearly dusk in Echo Market, while golden light spilled across her porch. We traded quick updates about Fluffy\'s new hat, jam jars, and tomorrow\'s breeze. She insisted we drink hot broth--not just crunchy biscuits!',
      zh: '“等等，松林山脊那边现在风停了吗？”猫头鹰奶奶在传声筒里问道。回声集市已近黄昏，她家门廊却还洒着金色阳光。我们飞快聊了聊绵绵的新草帽、果酱罐和明天的风向。她还不忘叮嘱我们喝点热汤——别光啃脆饼干！',
      cat: 'general',
    },
    {
      title: '5.4 Transcript D',
      text: 'The tea stall awning held two damp maps, a riddle book with half its pages folded, and a faded berry price list. An older badger chuckled at Tuantuan\'s frown. "Don\'t touch riddle fourteen--I stayed stuck on six-down for ten minutes!" he warned. Suddenly the twenty-minute rain shower didn\'t drag quite so much.',
      zh: '茶摊雨棚下放着两张潮湿的地图、一本折了一半页角的谜语书，还有一张褪色的浆果价目表。对面的老獾看见团团皱眉笑了。“别翻第十四道谜题——六号竖行卡了我整整十分钟！”他提醒道。这二十分钟的阵雨一下子没那么难熬了。',
      cat: 'general',
    },
  ],
  stage6: [
    {
      title: '6.1 Data Check A',
      text: 'PO-88412 covers 35 units of cedar sorting trays at $12.40 each (subtotal: $434.00). After a 6.5% village discount (-$28.21) and $14.71 waxed freight, total due equals $420.50 net-30 (due 2026-11-30). Please mark Ledger #4401-992-08 on stamp receipts and notify clerk@forestpost.org before 17:00.',
      zh: '采购单 PO-88412 含 35 只雪松分拣木盘，单价 12.40 美元（小计 434.00 美元）。扣除 6.5% 镇内折扣（-28.21 美元）并加上 14.71 美元防水运费后，30 天账期应付总额为 420.50 美元（到期日 2026-11-30）。邮票收据请注明账册 #4401-992-08，并于 17:00 前通知 clerk@forestpost.org。',
      cat: 'data',
    },
    {
      title: '6.2 Data Check B',
      text: 'At 16:00 Gear Shop close: Pine Green 0.50c stamps stood at 2,450 (+12.5%), Meadow Blue 1.25c at 1,080 (-4.2%), and Amber Express at 640 (+0.8%). Wax seals priced at $0.85/pc (+1.1%); twine spools $2.40/roll (+0.4%); brass rings #209/B hit $3.15/box. Total stock reserve closed at 98.4% (+0.6 pts).',
      zh: '齿轮工坊 16:00 盘点结束：松针绿 0.50 分邮票存量 2,450 张（+12.5%），草坡蓝 1.25 分存量 1,080 张（-4.2%），琥珀特快存量 640 张（+0.8%）。封蜡定价 0.85 美元/枚（+1.1%）；麻绳 2.40 美元/卷（+0.4%）；黄铜扣环 #209/B 报 3.15 美元/盒。总库存储备收于 98.4%（+0.6 个百分点）。',
      cat: 'data',
    },
    {
      title: '6.3 Data Check C',
      text: 'Repair #412 (clock-sorter v2.14.3) finished at 09:30 on 2026-10-14 with 0 gear jams. Peak throughput hit 1,480 letters/hr; missort rate held at 0.03% (down from 0.11% in v2.14.1). Spring checks: #1 = 18.4 mm, #2 = 62.7 mm, #3 = 128.5 mm. Gauge fired 2 minor notices (oil >82% cap; cleared by 10:12).',
      zh: '检修单 #412（钟楼分拣机 v2.14.3）于 2026-10-14 09:30 完成校准，卡齿 0 次。峰值吞吐达 1,480 封/小时；错分率维持在 0.03%（较 v2.14.1 的 0.11% 下降）。弹簧校验值：#1 = 18.4 毫米，#2 = 62.7 毫米，#3 = 128.5 毫米。仪表触发 2 条次要提醒（油位 >82% 上限，已于 10:12 解除）。',
      cat: 'data',
    },
    {
      title: '6.4 Data Check D',
      text: 'October upkeep totaled $1,845.00 (-14.2% vs. $2,150.00 in September). Savings broke down as: $180.00 from brass gear tuning, $85.00 from lantern oil pooling (410 L/qtr), and $40.00 from retiring 19 cracked bins. Route #07/E runs 06:15 to 19:45 daily. Target budget sits below $1,650/month ($0.04/letter).',
      zh: '十月维护支出合计 1,845.00 美元（环比九月 2,150.00 美元下降 -14.2%）。节省拆分如下：黄铜齿轮调校省 180.00 美元、灯油团购省 85.00 美元（每季 410 升）、清理 19 个破损木箱省 40.00 美元。#07/E 号邮路每日 06:15 至 19:45 运行。目标预算压至月均 1,650 美元以下（每封 0.04 美元）。',
      cat: 'data',
    },
  ],
};
