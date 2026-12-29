export type Locale = 'zh' | 'en';

export const DEFAULT_LOCALE: Locale = 'zh';

export interface Messages {
  htmlLang: string;
  localeToggleLabel: string;
  localeToggleTitle: string;
  windowTitle: {
    game: string;
    word: string;
    wps: string;
  };
  game: {
    brandTitle: string;
    brandSub: string;
    brandHomeTitle: string;
    navAria: string;
    navMap: string;
    navArchive: string;
    navStats: string;
    starCounterTitle: string;
    cabinetBtnTitle: string;
    cabinetBtnAria: string;
    cabinet: {
      dialogAria: string;
      title: string;
      sub: string;
      closeAria: string;
      tabKeepsakes: string;
      tabStoryLog: string;
      collectedLabel: string;
      fullGoldTag: string;
      lockedName: string;
      bagLabel: string;
      giverLabel: string;
      progressLabel: string;
      replayOutro: string;
      replayIntro: string;
      goToStop: string;
      logHint: string;
      logSeen: string;
      logUnseen: string;
      logIntro: string;
      logOutro: string;
    };
    audioBtnAria: string;
    audioBtnTitle: string;
    audioDialogAria: string;
    audioTitle: string;
    audioPrevTitle: string;
    audioNextTitle: string;
    audioAutoActive: string;
    audioAutoReset: string;
    audioAutoTitle: string;
    bgmOn: string;
    bgmOff: string;
    sfxOn: string;
    sfxOff: string;
    bgmVolume: string;
    audioFoot: string;
    toOffice: string;
    toOfficeTitle: string;
    titleScreen: {
      bgAlt: string;
      logoTitle: string;
      logoSub: string;
      logoTag: string;
      btnStart: string;
      btnContinue: string;
      btnMap: string;
      btnArchive: string;
      btnStats: string;
      btnCabinet: string;
      progressLine: string;
      freshLine: string;
      escHint: string;
    };
    map: {
      imgAlt: string;
      signTitle: string;
      signSub: string;
      ctaPrefix: string;
      stationAria: string;
      mailbagAria: string;
      stationTag: string;
      lettersCount: string;
      passReq: string;
      star2Req: string;
      star3Req: string;
      jumpNote: string;
      jumpBtn: string;
      letterOrder: string;
      kindStream: string;
      kindFixed: string;
      bestWpm: string;
      dynamicGen: string;
      notSent: string;
      locked: string;
      retry: string;
      write: string;
      replayTitle: string;
      replayAria: string;
    };
    typing: {
      emptyText: string;
      backToMap: string;
      backNav: string;
      wpmLabel: string;
      accLabel: string;
      comboLabel: string;
      pauseBtn: string;
      resumeBtn: string;
      restartBtn: string;
      statusIme: string;
      statusPaused: string;
      statusReady: string;
      replayStory: string;
      hideTrans: string;
      showTrans: string;
      imeBanner: string;
      transPrefix: string;
      pauseTitle: string;
      pauseResumeCta: string;
    };
    keyboard: {
      aria: string;
      hintIdle: string;
      hintSpace: string;
      hintShiftRight: string;
      hintShiftLeft: string;
      hintPlain: string;
      spaceCap: string;
    };
    dialogue: {
      aria: string;
      phaseIntro: string;
      phaseOutro: string;
      phaseFail: string;
      skip: string;
      portraitAltTuantuan: string;
      tip: string;
      nextMore: string;
      nextStart: string;
      nextStamp: string;
    };
    result: {
      dialogAria: string;
      stampArchive: string;
      titlePass: string;
      titleFail: string;
      netWpm: string;
      firstAcc: string;
      elapsed: string;
      threeStarNote: string;
      nextStarPrefix: string;
      accWord: string;
      repeatCompare: string;
      nextLevel: string;
      tryAgain: string;
      backToRoute: string;
    };
    archive: {
      title: string;
      sub: string;
      badge: string;
      searchPlaceholder: string;
      filterAll: string;
      filterTodo: string;
      filterDone: string;
      listAria: string;
      cardDone: string;
      cardDoneOne: string;
      cardTodo: string;
      pillExt: string;
    };
    stats: {
      title: string;
      sub: string;
      resetBtn: string;
      resetConfirm: string;
      kpiFirstAvg: string;
      kpiFirstFoot: string;
      kpiFirstEmpty: string;
      kpiPairedGap: string;
      kpiPairedFoot: string;
      kpiPairedEmpty: string;
      kpiStreamAvg: string;
      kpiStreamFoot: string;
      kpiShiftErr: string;
      kpiShiftFoot: string;
      chartTitle: string;
      chartLegend: string;
      chartEmpty: string;
      topKeysTitle: string;
      topBigramsTitle: string;
      sampleMin: string;
      noWeakKeys: string;
      noWeakBigrams: string;
      spaceToken: string;
      errTooltip: string;
    };
  };
  stealth: {
    ribbonTabs: readonly string[];
    docTitleWord: string;
    docTitleWps: string;
    paperHeaderLeft: string;
    paperHeaderRight: string;
    paperFooterLeft: string;
    paperFooterPage: string;
    paperFooterMode: string;
    autoSaveTitle: string;
    autoSaveAria: string;
    bossKeyTitle: string;
    bossKeyAria: string;
    ribbonAria: string;
    groupDocOps: string;
    btnRestart: string;
    btnPauseToggle: string;
    btnResume: string;
    btnBackToDoc: string;
    groupLayout: string;
    themeSelectAria: string;
    themeWord: string;
    themeWps: string;
    localeSelectAria: string;
    rememberSkin: string;
    blurGuard: string;
    groupFontView: string;
    fontName: string;
    navPaneBtn: string;
    showTrans: string;
    showGlossary: string;
    groupSafety: string;
    bossKeyBtn: string;
    toGameBtn: string;
    toGameTitle: string;
    mutedChip: string;
    mutedAria: string;
    navAria: string;
    navTitle: string;
    navCloseAria: string;
    navHeading: string;
    navDecoy: string;
    navChecklist: string;
    navArchive: string;
    navStats: string;
    navTypingTitle: string;
    navTypingMeta: string;
    glossaryTitle: string;
    glossaryOn: string;
    glossaryOff: string;
    glossaryDisabled: string;
    glossaryNotFound: string;
    glossaryEmpty: string;
    summaryTitle: string;
    summaryView: string;
    summaryWpm: string;
    summaryAcc: string;
    summaryCleared: string;
    summaryStars: string;
    statusPage: string;
    statusChars: string;
    statusLang: string;
    statusMode: string;
    statusStars: string;
    statusSaved: string;
    viewLabels: {
      decoy: string;
      title: string;
      checklist: string;
      map: string;
      typing: string;
      archive: string;
      stats: string;
    };
    decoy: {
      resumeBanner: string;
      resumeBtn: string;
      kickerLeft: string;
      kickerRight: string;
      title: string;
      metaAuthor: string;
      metaDate: string;
      metaPeriod: string;
      metaClass: string;
      calloutTitle: string;
      calloutBody: string;
      h1: string;
      h1p1: string;
      h1p2: string;
      h2: string;
      h2p1: string;
      thAsset: string;
      thBench: string;
      thTactical: string;
      thDelta: string;
      thNote: string;
      totalLabel: string;
      totalNote: string;
      h3: string;
      note: string;
    };
    checklist: {
      title: string;
      sub: string;
      archiveBtn: string;
      thStage: string;
      thModule: string;
      thFocus: string;
      thLength: string;
      thStars: string;
      thProgress: string;
      thActions: string;
      lockedTag: string;
      clearedCount: string;
      expand: string;
      collapse: string;
      jumpBtn: string;
      subOrder: string;
      subItem: string;
      subType: string;
      subAttempts: string;
      subWpm: string;
      subLastAcc: string;
      subRating: string;
      subAction: string;
      recTag: string;
      streamTag: string;
      fixedTag: string;
      unfinished: string;
      inProgressTag: string;
      resumeBtn: string;
      activeBanner: string;
      lockedBtn: string;
      retryBtn: string;
      startBtn: string;
      stripTitle: string;
      stripSub: string;
      stripBtn: string;
    };
    typing: {
      emptyTitle: string;
      emptySub: string;
      goChecklist: string;
      thProgress: string;
      thWpm: string;
      thAcc: string;
      thErr: string;
      thQuick: string;
      errSummary: string;
      resetBtn: string;
      pauseBtn: string;
      resumeBtn: string;
      backBtn: string;
      spaceErrTitle: string;
      imeWarn: string;
      pausedBar: string;
      textboxAria: string;
      hintLeft: string;
      hintGlossaryOn: string;
      hintGlossaryOff: string;
      transLabel: string;
      resultAria: string;
      resultStreamDone: string;
      resultFixedDone: string;
      resultAttempt: string;
      resWpm: string;
      resAcc: string;
      resTime: string;
      resRating: string;
      resRepeat: string;
      resGapPrefix: string;
      resGapSpeed: string;
      resGapAcc: string;
      nextItem: string;
      retryItem: string;
      backList: string;
    };
    archive: {
      title: string;
      sub: string;
      backBtn: string;
      searchPlaceholder: string;
      catAria: string;
      catAll: string;
      onlyTodo: string;
      thId: string;
      thTitle: string;
      thCat: string;
      thWords: string;
      thAttempts: string;
      thFirstWpm: string;
      thBestWpm: string;
      thAction: string;
      empty: string;
      btnRetry: string;
      btnStart: string;
      charsUnit: string;
    };
    stats: {
      title: string;
      sub: string;
      kpiFirstAvg: string;
      kpiFirstSub: string;
      kpiPairedGap: string;
      kpiPairedSub: string;
      kpiStreamAvg: string;
      kpiStreamSub: string;
      kpiShiftErr: string;
      kpiShiftSub: string;
      chartTitle: string;
      chartUnit: string;
      chartEmpty: string;
      chartAria: string;
      chartEarlier: string;
      chartLatest: string;
      topKeysTitle: string;
      topBigramsTitle: string;
      thKey: string;
      thBigram: string;
      thErrTotal: string;
      thRate: string;
      noData: string;
      resetDesc: string;
      resetBtn: string;
      resetConfirmLabel: string;
      resetConfirmBtn: string;
      resetCancelBtn: string;
    };
  };
  session: {
    mainGameSubtitle: string;
    mainStealthSubtitle: string;
    streamNote: string;
    archiveGameSubtitle: string;
    archiveStealthSubtitle: string;
    customStreamTitle: string;
    customStreamNote: string;
  };
  customStream: {
    openBtnGame: string;
    openBtnStealth: string;
    dialogAria: string;
    title: string;
    sub: string;
    closeAria: string;
    scopeLabel: string;
    scopeFull: string;
    scopeHomeRow: string;
    lengthLabel: string;
    lengthUnit: string;
    switchesLabel: string;
    useCase: string;
    useDigits: string;
    weakFocus: string;
    punctLabel: string;
    punctNone: string;
    punctBasic: string;
    punctDialogue: string;
    punctData: string;
    previewSummary: string;
    startBtn: string;
    cancelBtn: string;
    homeRowHint: string;
    flagHomeRow: string;
    flagCase: string;
    flagDigits: string;
    flagWeak: string;
  };
  archivePack: {
    builtinTitle: string;
    builtinGameTitle: string;
    customBadge: string;
    packSidebarTitle: string;
    newPackBtn: string;
    newPackGameBtn: string;
    exportAllBtn: string;
    exportPackBtn: string;
    importBackupBtn: string;
    renameBtn: string;
    deletePackBtn: string;
    deletePassageBtn: string;
    deletePackConfirm: string;
    deletePassageConfirm: string;
    renamePrompt: string;
    nextPassage: string;
    customExtra: string;
    emptyCustom: string;
    emptyPackSub: string;
    backupExported: string;
    backupImported: string;
    backupEmptyExport: string;
    backupErrInvalid: string;
    backupErrEmpty: string;
    backupErrNonAscii: string;
    backupErrRead: string;
    quotaErr: string;
    packMeta: string;
  };
  importModal: {
    titleStealth: string;
    titleGame: string;
    sub: string;
    closeAria: string;
    step1Label: string;
    step2Label: string;
    packNameLabel: string;
    packNamePlaceholder: string;
    defaultPackName: string;
    uploadBtn: string;
    uploadHint: string;
    pastePlaceholder: string;
    presetLabel: string;
    presetShort: string;
    presetMedium: string;
    presetLong: string;
    stripMdLabel: string;
    mergeShortLabel: string;
    previewBtn: string;
    errEmpty: string;
    errTooLong: string;
    errTooManySegments: string;
    errFileType: string;
    errReadFile: string;
    errUtf8: string;
    errNoSegments: string;
    errNonAsciiGate: string;
    errSaveInvalid: string;
    summaryStats: string;
    oversizedSummary: string;
    oversizedBadge: string;
    nonAsciiBadge: string;
    nonAsciiBanner: string;
    fixTranslit: string;
    fixDropZh: string;
    fixStripAll: string;
    splitAtCursor: string;
    mergeNext: string;
    removeSeg: string;
    backStepBtn: string;
    saveBtn: string;
    cancelBtn: string;
    segTitleAria: string;
    segTextAria: string;
    wordsUnit: string;
    splitHint: string;
  };
  shortcuts: {
    btnAria: string;
    btnTitle: string;
    dialogAria: string;
    title: string;
    closeAria: string;
    note: string;
    items: readonly { key: string; desc: string }[];
  };
}

export const MESSAGES: Record<Locale, Messages> = {
  zh: {
    htmlLang: 'zh-CN',
    localeToggleLabel: 'EN',
    localeToggleTitle: '切换界面语言为 English',
    windowTitle: {
      game: '森林邮局 · 送信之旅',
      word: '2026年度宏观研究报告 - 办公文档模式 1',
      wps: '2026年度宏观研究报告 - 办公文档模式 2',
    },
    game: {
      brandTitle: '森林邮局 · 送信之旅',
      brandSub: '16-BIT 打字驿站',
      brandHomeTitle: '回到森林邮路地图',
      navAria: '邮局导航',
      navMap: '邮路地图',
      navArchive: '拓展专题库',
      navStats: '邮局统计',
      starCounterTitle: '主线总星数',
      cabinetBtnTitle: '打开邮袋信物收集柜与剧情回忆录',
      cabinetBtnAria: '邮袋信物收集柜',
      cabinet: {
        dialogAria: '邮袋信物收集柜',
        title: '邮袋信物展柜',
        sub: '集齐七站收官信件，点亮全部居民纪念信物与剧情回忆',
        closeAria: '关闭收集柜',
        tabKeepsakes: '信物展柜',
        tabStoryLog: '剧情回忆录',
        collectedLabel: '已找回 {count} / 7',
        fullGoldTag: '满星金印',
        lockedName: '未解锁',
        bagLabel: '对应邮袋：',
        giverLabel: '赠送居民：',
        progressLabel: '本阶进度：{cleared}/{total} 封 · ★ {stars}/{max}',
        replayOutro: '回看赠礼回音',
        replayIntro: '回看开场剧情',
        goToStop: '前往本驿站',
        logHint: '点击任意已触发过的剧情即可重温（也可随时补看未读开场）',
        logSeen: '已解锁',
        logUnseen: '可预读',
        logIntro: '开场',
        logOutro: '回音',
      },
      audioBtnAria: '音乐与音效设置',
      audioBtnTitle: '音乐 (BGM) 与按键音效 (SFX) 设置',
      audioDialogAria: '音频设置',
      audioTitle: '邮局音频台',
      audioPrevTitle: '试听上一首',
      audioNextTitle: '试听下一首',
      audioAutoActive: '自动 · {scene}',
      audioAutoReset: '恢复自动',
      audioAutoTitle: '恢复自动随场景切换曲目',
      bgmOn: '配乐 开',
      bgmOff: '配乐 关',
      sfxOn: '音效 开',
      sfxOff: '音效 关',
      bgmVolume: '配乐音量 {vol}%',
      audioFoot: '共 11 首场景曲（地图/剧情/专题/统计 + 7 驿站专属曲）；点 ◀ ▶ 可即时试听，切回办公模式自动硬性全静音。',
      toOffice: '返回办公文档',
      toOfficeTitle: '一键切回办公文档模式 (Esc)',
      titleScreen: {
        bgAlt: '团团在森林木屋邮局里整理信件',
        logoTitle: 'Forest Post',
        logoSub: '森林邮局 · 送信之旅',
        logoTag: '16-BIT TYPING',
        btnStart: '开始送信',
        btnContinue: '继续送信',
        btnMap: '邮路地图',
        btnArchive: '拓展书袋',
        btnStats: '邮局统计',
        btnCabinet: '信物柜',
        progressLine: '已收集 {stars} / {max} 星 · 信物 {keepsakes} / 7',
        freshLine: '7 座森林驿站 · 35 封英文信件等你寄出',
        escHint: '按 Esc 秒切「办公文档」伪装',
      },
      map: {
        imgAlt: '森林邮路 16-bit 像素地图',
        signTitle: '森林邮路地图 · 7 站送信之旅',
        signSub: '已寄出 {cleared} / {total} 封 · 点击任意空地驿站打开信件袋',
        ctaPrefix: '继续送信：{stage} · {level}',
        stationAria: '驿站 {id} {name}，已得 {stars} 星',
        mailbagAria: '{name}信件袋',
        stationTag: '驿站 {id} · {badge}',
        lettersCount: '★ {stars}/{max} · {cleared}/{total} 封',
        passReq: '1★ 通关: {acc}% 准',
        star2Req: '2★: {wpm} WPM / {acc}%',
        star3Req: '3★: {wpm} WPM / {acc}%',
        jumpNote: '本驿站尚未按顺序抵达。若已有盲打基础，可直接解锁本阶起步（不会伪造前置星级）。',
        jumpBtn: '直接跳至本阶起步',
        letterOrder: '第 {order} 封',
        kindStream: '随机测验',
        kindFixed: '固定信件',
        bestWpm: '最佳 {wpm}',
        dynamicGen: '动态生成',
        notSent: '未寄出',
        locked: '待解锁',
        retry: '再寄一次',
        write: '写这封信',
        replayTitle: '回看本关剧情对话',
        replayAria: '回看{title}剧情',
      },
      typing: {
        emptyText: '还没有打开信件哦',
        backToMap: '返回邮路地图',
        backNav: '← 邮路',
        wpmLabel: 'WPM',
        accLabel: '准',
        comboLabel: '连击',
        pauseBtn: '暂停 F2',
        resumeBtn: '继续 F2',
        restartBtn: '重寄',
        statusIme: '⚠ 输入法提醒',
        statusPaused: '⏸ 已暂停寄信',
        statusReady: '● 英文输入已就绪 · 点击信纸空白处继续输入',
        replayStory: '重看剧情',
        hideTrans: '隐藏译文',
        showTrans: '显示译文',
        imeBanner: '请切换到英文输入法哦～（中文字符不会计入错误率）',
        transPrefix: '译文参考：',
        pauseTitle: '信件暂存在桌面啦',
        pauseResumeCta: '继续送信 (F2)',
      },
      keyboard: {
        aria: '像素机械键盘指法提示',
        hintIdle: '准备好了就开始敲下第一个字母吧',
        hintSpace: '双拇指轻按 空格键',
        hintShiftRight: '按住 右侧 Shift（右小指） + {finger}按 {key}',
        hintShiftLeft: '按住 左侧 Shift（左小指） + {finger}按 {key}',
        hintPlain: '{finger}按 {key}',
        spaceCap: 'Space 空格',
      },
      dialogue: {
        aria: '{name}对话',
        phaseIntro: '开场对话',
        phaseOutro: '送信回音',
        phaseFail: '暖心打气',
        skip: '跳过剧情 ▸▸',
        portraitAltTuantuan: '团团',
        tip: '点击对话框或按 Space / Enter 继续',
        nextMore: '继续 ▼',
        nextStart: '开始写信 ▼',
        nextStamp: '盖戳结算 ▼',
      },
      result: {
        dialogAria: '邮戳结算结果',
        stampArchive: '专题邮戳',
        titlePass: '信件已加盖邮戳寄出！',
        titleFail: '差一点点，再试一次就稳啦！',
        netWpm: '净速度 (WPM)',
        firstAcc: '首次准确率',
        elapsed: '用时',
        threeStarNote: '太棒啦！本封信已盖上三星金色邮戳，手感很稳哦！',
        nextStarPrefix: '距 {star}★ 还差：',
        accWord: '准确率',
        repeatCompare: '同篇对比：初见 {first} WPM → 本次 {curr} WPM（{diff} WPM）',
        nextLevel: '寄下一封 →',
        tryAgain: '再试一次',
        backToRoute: '返回邮路',
      },
      archive: {
        title: '拓展专题库 · 100 篇金融底稿',
        sub: '拓展库 · 不计入主线星级 · 已练 {done} / {total} 篇',
        badge: '自由练习',
        searchPlaceholder: '搜索标题或英文关键词...',
        filterAll: '全部 ({count})',
        filterTodo: '未练习',
        filterDone: '已练习 ({count})',
        listAria: '金融底稿列表',
        cardDone: '已练 {attempts} 次 · 最佳 {best} WPM · 初见 {first} WPM',
        cardDoneOne: '已练 {attempts} 次 · 最佳 {best} WPM · 初见 {first} WPM',
        cardTodo: '{len} 字符 · 尚未练习',
        pillExt: '拓展',
      },
      stats: {
        title: '邮局统计档案',
        sub: '优先追踪真实初见水平与同篇配对熟稿差，避免背诵错觉',
        resetBtn: '重置统计',
        resetConfirm: '确认清空全部统计?',
        kpiFirstAvg: '初见均速',
        kpiFirstFoot: '已初见 {count} 篇 · 均准 {acc}%',
        kpiFirstEmpty: '尚无初见记录',
        kpiPairedGap: '同篇配对熟稿差',
        kpiPairedFoot: '已重寄 {count} 篇 (仅统计≥2次)',
        kpiPairedEmpty: '重刷任意固定信件后显示',
        kpiStreamAvg: '随机测验均速',
        kpiStreamFoot: '共完成 {count} 次随机测验',
        kpiShiftErr: 'Shift 漏按率',
        kpiShiftFoot: '累计大写/符号键 {count} 次',
        chartTitle: '近 24 次送信速度走势',
        chartLegend: '■ 固定信件(绿) · ■ 随机测验(蓝) · ■ 拓展库(橙)',
        chartEmpty: '寄出第一封信后，这里就会记录你的像素速度曲线～',
        topKeysTitle: '易错按键 Top 10',
        topBigramsTitle: '易错双键组合 Top 8',
        sampleMin: '采样 ≥3 次',
        noWeakKeys: '暂无高频易错按键记录',
        noWeakBigrams: '暂无高频易错组合记录',
        spaceToken: '空格',
        errTooltip: '错 {err}/{total}',
      },
    },
    stealth: {
      ribbonTabs: ['文件', '开始', '插入', '设计', '布局', '引用', '审阅', '视图'],
      docTitleWord: '2026年度宏观研究报告 - 办公文档模式 1',
      docTitleWps: '2026年度宏观研究报告 - 办公文档模式 2',
      paperHeaderLeft: '2026年第四季度宏观经济形势与资产配置策略报告',
      paperHeaderRight: 'RES-2026-Q412 · 内部审阅',
      paperFooterLeft: '作者：User · 2026年12月2日',
      paperFooterPage: '第 {page} 页',
      paperFooterMode: '静音 · 办公模式',
      autoSaveTitle: '自动保存已开启',
      autoSaveAria: '自动保存',
      bossKeyTitle: '一键切文 (Esc)',
      bossKeyAria: '一键切回报告正文',
      ribbonAria: '文档工具栏',
      groupDocOps: '文档操作',
      btnRestart: '重新开始',
      btnPauseToggle: '暂停/继续',
      btnResume: '继续',
      btnBackToDoc: '返回正文',
      groupLayout: '版式与偏好',
      themeSelectAria: '办公软件样式',
      themeWord: '办公文档模式 1',
      themeWps: '办公文档模式 2',
      localeSelectAria: '界面语言',
      rememberSkin: '记住上次皮肤',
      blurGuard: '失焦自动切文',
      groupFontView: '字体与视图',
      fontName: '等线',
      navPaneBtn: '导航窗格',
      showTrans: '译文对照',
      showGlossary: '悬停查词',
      groupSafety: '安全与模式',
      bossKeyBtn: '一键切文 (Esc)',
      toGameBtn: '森林邮局皮',
      toGameTitle: '切换为游戏皮肤 (森林邮局)',
      mutedChip: '静音',
      mutedAria: '当前处于静音状态',
      navAria: '文档导航窗格',
      navTitle: '导航',
      navCloseAria: '关闭导航窗格',
      navHeading: '标题',
      navDecoy: '一、宏观报告正文',
      navChecklist: '二、校录清单',
      navArchive: '三、拓展专题库',
      navStats: '四、统计分析',
      navTypingTitle: '正在校录：{title}',
      navTypingMeta: '进度 {pct}% · {wpm} WPM',
      glossaryTitle: '离线词典',
      glossaryOn: '已启用',
      glossaryOff: '已关闭',
      glossaryDisabled: '已在功能区关闭悬停查词。',
      glossaryNotFound: '词库未收录 “{word}”。',
      glossaryEmpty: '在校录正文中悬停或点击英文单词查看离线释义。',
      summaryTitle: '文档摘要',
      summaryView: '当前视图',
      summaryWpm: '实时速率',
      summaryAcc: '准确率',
      summaryCleared: '已通关',
      summaryStars: '总星数',
      statusPage: '第 {page} 页，共 5 页',
      statusChars: '{curr} / {total} 字符',
      statusLang: '简体中文(中国)',
      statusMode: '静音 · 办公模式',
      statusStars: '总星数 {stars}/{max}',
      statusSaved: 'typing_journey_state_v1 已自动保存',
      viewLabels: {
        decoy: '报告正文',
        title: '报告正文',
        checklist: '校录清单',
        map: '校录清单',
        typing: '正在校录',
        archive: '拓展专题库',
        stats: '统计分析',
      },
      decoy: {
        resumeBanner: '已切换至正文预览。按 Esc 可继续刚才的审阅进度。',
        resumeBtn: '继续刚才的审阅进度',
        kickerLeft: '宏观与大类资产研究部 · 内部审阅稿',
        kickerRight: '报告编号：RES-2026-Q412',
        title: '2026年第四季度宏观经济形势与资产配置策略报告',
        metaAuthor: '撰写人：User',
        metaDate: '成稿日期：2026年12月2日',
        metaPeriod: '报告周期：2026年第四季度（内部示范底稿）',
        metaClass: '密级：内部参阅',
        calloutTitle: '核心观点摘要',
        calloutBody:
          '展望四季度及明年初，全球经济仍处于增长动能分化与利率预期再校准的过渡阶段。基准情景下，内部政策以稳预期、优结构和托底内需为主线，货币环境维持中性偏宽，资产配置宜延续“稳健票息打底、权益结构均衡、适度保留黄金对冲”的防守反击框架，避免对单一宏观路径进行过度押注。',
        h1: '一、全球宏观环境与通胀路径研判',
        h1p1:
          '从主要经济体高频景气度来看，制造业周期呈现温和修复与区域分化并存的特征。服务业价格粘性虽较此前高点有所缓和，但劳动力市场供给约束及贸易成本变动仍令核心通胀回落斜率存在不确定性。在此背景下，海外央行货币政策调整更强调数据依赖与节奏审慎，利率中枢短期内难言快速单边下行，跨国资本流动对利差与财政预期变化的敏感度保持高位。',
        h1p2:
          '国内方面，生产端与外需韧性对整体增速形成支撑，而居民消费意愿与民间投资修复仍需政策合力持续呵护。财政端重点关注存量资金盘活与重点领域支出落地效率，货币端则兼顾流动性充裕、融资成本平稳与汇率预期管理。综合名义增长与物价走势，广谱利率低位运行格局仍具一定持续性，但在阶段性宽信用预期升温时，债券市场长端波动可能随之放大。',
        h2: '二、大类资产配置框架与久期策略',
        h2p1:
          '结合宏观状态映射与风险预算约束，本报告建议以基准组合为锚，执行小幅度的战术性偏离。固定收益部分保持略超配姿态，采用哑铃与中短端票息结合的久期分布，一方面获取相对确定的持有期收益，另一方面借助中长端利率债对冲潜在的权益回撤。权益配置维持中性权重，优先筛选自由现金流扎实、估值具备安全边际且治理结构稳健的标的。',
        thAsset: '资产类别',
        thBench: '基准权重',
        thTactical: '战术配置',
        thDelta: '偏离度',
        thNote: '配置逻辑（示意）',
        totalLabel: '合计',
        totalNote: '各分项权重合计严格平衡（示例配置表）',
        h3: '三、主要风险提示与情景应对',
        note: '备注：本页权重与研判表述为内部示范模板内容，不构成任何具体证券买卖或投资建议。',
      },
      checklist: {
        title: '二、阶段校录任务清单（Stages 0–6）',
        sub: '每阶段含 4 项固定底稿与 1 项动态随机流测验；1★ 达标线 ≥85%，2★/3★ 对应各阶段速率与准确率要求。',
        archiveBtn: '拓展专题库（{done}/{total}）',
        thStage: '阶段',
        thModule: '模块名称 / 说明',
        thFocus: '训练重点',
        thLength: '篇幅',
        thStars: '星级标准',
        thProgress: '完成进度',
        thActions: '操作',
        lockedTag: '待解锁',
        clearedCount: '{cleared}/{total} 项',
        expand: '展开明细',
        collapse: '收起明细',
        jumpBtn: '跳至本阶起步',
        subOrder: '序号',
        subItem: '审阅项',
        subType: '类型',
        subAttempts: '次数',
        subWpm: '初见 / 最佳 WPM',
        subLastAcc: '末次准确率',
        subRating: '评级',
        subAction: '操作',
        recTag: '建议当前',
        streamTag: '动态随机流',
        fixedTag: '固定底稿',
        unfinished: '未完成',
        inProgressTag: '进行中 {pct}%',
        resumeBtn: '继续校录',
        activeBanner: '当前有未完成的校录进度：{title}（{pct}%，{curr}/{total} 字符）',
        lockedBtn: '未解锁',
        retryBtn: '再次校录',
        startBtn: '开始审阅',
        stripTitle: '拓展专题库 · 100 篇金融底稿',
        stripSub: '涵盖宏观利率、信用利差、资本开支与量化因子等英文摘要底稿（已完成 {done} / {total} 篇）。',
        stripBtn: '打开拓展专题库',
      },
      typing: {
        emptyTitle: '校录工作区',
        emptySub: '当前未选择审阅项，请先从校录清单或拓展专题库选取底稿。',
        goChecklist: '前往校录清单',
        thProgress: '当前进度',
        thWpm: '实时速率 WPM',
        thAcc: '首次准确率',
        thErr: '退格 / 错字',
        thQuick: '快捷操作',
        errSummary: '当前错 {err} · 误击 {wrong}',
        resetBtn: '重置本节 Ctrl+Enter',
        pauseBtn: '暂停 F2',
        resumeBtn: '继续 F2',
        backBtn: '返回清单',
        spaceErrTitle: '此处漏按或误按空格',
        imeWarn: '请切换为英文输入法',
        pausedBar: '当前已暂停，按 F2 或点击“继续 F2”恢复计时；直接键入也可继续校录。',
        textboxAria: '英文底稿校录区',
        hintLeft: '点击正文区域即可聚焦开始输入；按 Backspace 可退格修正，按 Esc 可快速切回报告正文。',
        hintGlossaryOn: '悬停或点击英文单词可在左侧离线词典查看释义',
        hintGlossaryOff: '悬停查词已关闭',
        transLabel: '中文译文参考',
        resultAria: '本节完成摘要',
        resultStreamDone: '随机流测验已完成',
        resultFixedDone: '本节校录已完成',
        resultAttempt: '第 {count} 次记录',
        resWpm: '速率：',
        resAcc: '首次准确率：',
        resTime: '用时：',
        resRating: '评定：',
        resRepeat: '同篇配对对比：初见基准 {firstWpm} WPM（{firstAcc}%）→ 本次 {dWpm} WPM（{dAcc}%）',
        resGapPrefix: '距 {star}★ 尚差：',
        resGapSpeed: ' 速率 {wpm} WPM',
        resGapAcc: ' 准确率 {acc}%',
        nextItem: '下一项',
        retryItem: '再校一遍',
        backList: '返回清单',
      },
      archive: {
        title: '三、拓展专题库 · 100 篇金融底稿',
        sub: '已完成 {done} / {total} 篇 · 当前筛选 {shown} 篇 · 点击任意行打开校录视图',
        backBtn: '返回校录清单',
        searchPlaceholder: '搜索编号、英文标题、中文摘要或关键词...',
        catAria: '底稿类别筛选',
        catAll: '全部类别',
        onlyTodo: '仅未练',
        thId: '编号',
        thTitle: '底稿标题与摘要',
        thCat: '类别',
        thWords: '词数',
        thAttempts: '次数',
        thFirstWpm: '初见 WPM',
        thBestWpm: '最佳 WPM',
        thAction: '操作',
        empty: '未找到匹配的底稿条目。',
        btnRetry: '重校',
        btnStart: '校录',
        charsUnit: '{count} 词',
      },
      stats: {
        title: '四、校录效能统计分析',
        sub: '统计口径区分初见成绩、同篇配对熟稿差与动态随机流测验；拓展专题库已完成 {done} / {total} 篇。',
        kpiFirstAvg: '初见均速',
        kpiFirstSub: '均准 {acc} · 样本 {count} 篇',
        kpiPairedGap: '同篇配对熟稿差',
        kpiPairedSub: '末次差 {last} · 配对 {count} 篇',
        kpiStreamAvg: '随机流测验均速',
        kpiStreamSub: '近10次均准 {acc} · 总计 {count} 次',
        kpiShiftErr: 'Shift 漏按率',
        kpiShiftSub: '累计触键 {count} 次（≥3 次显示）',
        chartTitle: '近期校录速率趋势（最近 {count} 次）',
        chartUnit: '单位：WPM',
        chartEmpty: '暂无完成记录。完成任一审阅项或拓展底稿后将自动绘制趋势折线。',
        chartAria: '最近 24 次校录速率趋势图',
        chartEarlier: '较早记录',
        chartLatest: '最新记录',
        topKeysTitle: '错键 Top 10（样本 ≥3）',
        topBigramsTitle: '易错 Bigram Top 8（样本 ≥3）',
        thKey: '按键',
        thBigram: '双键组合',
        thErrTotal: '错误 / 总计',
        thRate: '错误率',
        noData: '暂无足够样本',
        resetDesc: '清除操作将重置关卡进度、星级、近期历史及键位统计，偏好设置予以保留。',
        resetBtn: '清空统计记录',
        resetConfirmLabel: '确认清空全部记录？',
        resetConfirmBtn: '确认清空',
        resetCancelBtn: '取消',
      },
    },
    session: {
      mainGameSubtitle: '{stage} · 第 {order} 封',
      mainStealthSubtitle: '{stage} · 审阅项 {order}',
      streamNote: '动态随机流测验：每次开局重新组合生成，杜绝背诵熟稿红利。',
      archiveGameSubtitle: '拓展专题库 · 金融研报底稿',
      archiveStealthSubtitle: '拓展专题库 · 历史金融底稿',
      customStreamTitle: '自定义随机流',
      customStreamNote: '自由练习流：独立计入随机测验与错键统计，不影响主线星级。',
    },
    customStream: {
      openBtnGame: '自定义流',
      openBtnStealth: '自定义随机流',
      dialogAria: '自定义随机流练习设置',
      title: '自定义随机流练习',
      sub: '自由组合词长、大小写、数字、标点与弱键强化（不计入主线星级）',
      closeAria: '关闭自定义随机流',
      scopeLabel: '字母范围',
      scopeFull: '全 26 字母',
      scopeHomeRow: '仅基准行 asdfjkl;',
      lengthLabel: '词数长度',
      lengthUnit: '{n} 词',
      switchesLabel: '附加选项',
      useCase: '大小写 Shift',
      useDigits: '数字 0–9',
      weakFocus: '弱键加权强化',
      punctLabel: '标点密度',
      punctNone: '无标点',
      punctBasic: '基础 (. ,)',
      punctDialogue: '对话 (" \' ? ! : ; -)',
      punctData: '数据 (% $ # / : v)',
      previewSummary: '本次配置：{flags}',
      startBtn: '生成并开始',
      cancelBtn: '取消',
      homeRowHint: '仅基准行模式固定为全小写、无数字、无标点，适合稳固手型。',
      flagHomeRow: '基准行',
      flagCase: '大小写',
      flagDigits: '数字',
      flagWeak: '弱键强化',
    },
    archivePack: {
      builtinTitle: '金融研报底稿',
      builtinGameTitle: '金融研报袋',
      customBadge: '自定义',
      packSidebarTitle: '文库包',
      newPackBtn: '+ 导入文稿',
      newPackGameBtn: '+ 装入新信笺',
      exportAllBtn: '导出 JSON',
      exportPackBtn: '导出',
      importBackupBtn: '导入 JSON',
      renameBtn: '重命名',
      deletePackBtn: '删包',
      deletePassageBtn: '删除',
      deletePackConfirm: '确认删除「{title}」及其 {count} 段练习记录？（全局错键统计将保留）',
      deletePassageConfirm: '确认删除「{title}」？',
      renamePrompt: '输入新的包名称',
      nextPassage: '下一段 →',
      customExtra: ' · 自定义 {done}/{total}',
      emptyCustom: '暂无自定义段，点击右上角导入',
      emptyPackSub: '选择左侧或上方文库包，或导入新的英文文本。',
      backupExported: '已导出 {count} 个自定义包',
      backupImported: '已导入 {count} 个自定义包',
      backupEmptyExport: '当前没有可导出的自定义包',
      backupErrInvalid: '备份文件格式无效（需要 typing-journey-pack-v1 JSON）',
      backupErrEmpty: '备份文件里没有可导入的包',
      backupErrNonAscii: '备份包含无法键入的非 ASCII 字符，已拒绝导入',
      backupErrRead: '读取备份文件失败，请确认文件为 UTF-8 编码',
      quotaErr: '本地存储空间不足，未覆盖旧数据；请先导出备份或删除旧包。',
      packMeta: '{done} / {total} 已练',
    },
    importModal: {
      titleStealth: '导入自定义练习文稿',
      titleGame: '装入新信笺',
      sub: '支持粘贴或上传 UTF-8 编码的 .txt / .md 文件，自动清洗并按句界切分。',
      closeAria: '关闭导入窗口',
      step1Label: '1. 输入与切分',
      step2Label: '2. 清洗与微调',
      packNameLabel: '文库包名称',
      packNamePlaceholder: '例如：Q4 宏观研报摘录',
      defaultPackName: '自定义练习 #{n}',
      uploadBtn: '读取 .txt / .md',
      uploadHint: '仅支持 UTF-8 纯文本（上限 200,000 字符）',
      pastePlaceholder: '在这里粘贴英文研报、新闻、论文段落或读书笔记...',
      presetLabel: '目标篇幅',
      presetShort: '短段（40–70词）',
      presetMedium: '标准（80–130词）',
      presetLong: '长段（150–250词）',
      stripMdLabel: 'Markdown 去噪',
      mergeShortLabel: '合并过短段落',
      previewBtn: '生成切分预览',
      errEmpty: '请先粘贴文本或上传 .txt / .md 文件',
      errTooLong: '文本超过 200,000 字符上限，请分批导入',
      errTooManySegments: '切分后超过 500 段上限，请调大目标篇幅或分批导入',
      errFileType: '仅支持 .txt 或 .md 文件',
      errReadFile: '读取文件失败，请检查文件是否可读后重试',
      errUtf8: '文件不是有效的 UTF-8 编码，请先另存为 UTF-8 后重试',
      errNoSegments: '未切分出有效段落，请检查文本内容',
      errNonAsciiGate: '仍存在无法键入的非 ASCII 字符，请先一键修复或手动修改',
      errSaveInvalid: '保存失败：请检查包名、段数、字数及纯 ASCII 要求',
      summaryStats: '共 {segs} 段 · {words} 词',
      oversizedSummary: ' · {count} 段偏长',
      oversizedBadge: '偏长',
      nonAsciiBadge: '{n} 个非 ASCII',
      nonAsciiBanner: '检测到 {count} 种非 ASCII 字符：{sample}',
      fixTranslit: '转换已知符号',
      fixDropZh: '剔除含中文行',
      fixStripAll: '移除残留非 ASCII',
      splitAtCursor: '从光标拆开',
      mergeNext: '合并下段',
      removeSeg: '删除本段',
      backStepBtn: '← 返回修改',
      saveBtn: '保存并导入',
      cancelBtn: '取消',
      segTitleAria: '段落标题',
      segTextAria: '段落正文',
      wordsUnit: '{n} 词',
      splitHint: '在正文框内点击要拆分的位置后再点“从光标拆开”',
    },
    shortcuts: {
      btnAria: '快捷键一览',
      btnTitle: '快捷键帮助 (?)',
      dialogAria: '快捷键一览表',
      title: '快捷键一览',
      closeAria: '关闭快捷键一览',
      note: '注：打字进行中不会劫持 ? 键，避免影响对话与标点输入；点顶栏 ? 随时查看。',
      items: [
        { key: 'Esc', desc: '一键切回办公文档 / 恢复刚才进度' },
        { key: 'F2', desc: '暂停 / 继续当前计时' },
        { key: 'Ctrl + Enter', desc: '重开本节 / 重新生成随机流' },
        { key: 'Backspace', desc: '退格修正（保留首次真实准确率，改对处显示琥珀下划线）' },
        { key: 'Alt + 1', desc: '返回 邮路地图 / 报告正文' },
        { key: 'Alt + 2', desc: '打开 邮局统计 / 校录清单' },
        { key: 'Space / Enter', desc: '剧情对话推进或跳过当前打字动画' },
        { key: '?', desc: '打开 / 关闭本面板（非打字状态可用）' },
      ],
    },
  },
  en: {
    htmlLang: 'en',
    localeToggleLabel: '中',
    localeToggleTitle: 'Switch UI language to Chinese',
    windowTitle: {
      game: 'Forest Post Office · Typing Journey',
      word: '2026_Macro_Research_Report - Office-style Document 1',
      wps: '2026_Macro_Research_Report - Office-style Document 2',
    },
    game: {
      brandTitle: 'Forest Post Office',
      brandSub: '16-BIT TYPING',
      brandHomeTitle: 'Return to overworld map',
      navAria: 'Post office navigation',
      navMap: 'Post Map',
      navArchive: 'Archive',
      navStats: 'Stats',
      starCounterTitle: 'Total story stars',
      cabinetBtnTitle: 'Open Postbag Keepsake Cabinet & Story Log',
      cabinetBtnAria: 'Keepsake cabinet',
      cabinet: {
        dialogAria: 'Postbag keepsake cabinet',
        title: 'Keepsake Cabinet',
        sub: 'Clear each station\'s 5th letter to collect all seven resident gifts and memories',
        closeAria: 'Close cabinet',
        tabKeepsakes: 'Keepsakes',
        tabStoryLog: 'Story Log',
        collectedLabel: 'Collected {count} / 7',
        fullGoldTag: '15/15 Gold',
        lockedName: 'Locked',
        bagLabel: 'Postbag: ',
        giverLabel: 'Gift from: ',
        progressLabel: 'Stop progress: {cleared}/{total} letters · ★ {stars}/{max}',
        replayOutro: 'Replay Gift Scene',
        replayIntro: 'Replay Opening',
        goToStop: 'Go to Stop',
        logHint: 'Replay any chapter\'s opening or reply dialogue right from the log',
        logSeen: 'Seen',
        logUnseen: 'Preview',
        logIntro: 'Intro',
        logOutro: 'Reply',
      },
      audioBtnAria: 'Music and SFX settings',
      audioBtnTitle: 'Music (BGM) & SFX settings',
      audioDialogAria: 'Audio settings',
      audioTitle: 'Audio Desk',
      audioPrevTitle: 'Previous track',
      audioNextTitle: 'Next track',
      audioAutoActive: 'Auto · {scene}',
      audioAutoReset: 'Auto Mode',
      audioAutoTitle: 'Resume scene-based music switching',
      bgmOn: 'BGM On',
      bgmOff: 'BGM Off',
      sfxOn: 'SFX On',
      sfxOff: 'SFX Off',
      bgmVolume: 'BGM Volume {vol}%',
      audioFoot: '11 tracks (map/story/archive/stats + 7 stations). Use ◀ ▶ to preview; Office Mode hard-mutes audio.',
      toOffice: 'Office Mode',
      toOfficeTitle: 'Switch back to Office-style Document (Esc)',
      titleScreen: {
        bgAlt: 'Tuantuan sorting letters inside the wooden forest post cabin',
        logoTitle: 'Forest Post',
        logoSub: 'Mail Journey',
        logoTag: '16-BIT TYPING',
        btnStart: 'Start Journey',
        btnContinue: 'Continue',
        btnMap: 'Post Map',
        btnArchive: 'Archive',
        btnStats: 'Stats',
        btnCabinet: 'Keepsakes',
        progressLine: '{stars} / {max} Stars · {keepsakes} / 7 Keepsakes',
        freshLine: '7 forest stations · 35 English letters await',
        escHint: 'Press Esc for instant Office Mode disguise',
      },
      map: {
        imgAlt: 'Forest Post 16-bit pixel overworld map',
        signTitle: 'Forest Post Map · 7-Stop Route',
        signSub: 'Sent {cleared} / {total} · Click any station to open its mailbag',
        ctaPrefix: 'Continue: {stage} · {level}',
        stationAria: 'Station {id} {name}, {stars} stars earned',
        mailbagAria: '{name} mailbag',
        stationTag: 'Stop {id} · {badge}',
        lettersCount: '★ {stars}/{max} · {cleared}/{total}',
        passReq: '1★ Pass: {acc}%',
        star2Req: '2★: {wpm} WPM / {acc}%',
        star3Req: '3★: {wpm} WPM / {acc}%',
        jumpNote: 'This stop has not been reached in order yet. Skip ahead if you already touch-type (no prior stars are faked).',
        jumpBtn: 'Jump Here',
        letterOrder: 'Letter {order}',
        kindStream: 'Quiz Stream',
        kindFixed: 'Letter',
        bestWpm: 'Best {wpm}',
        dynamicGen: 'Dynamic',
        notSent: 'Unread',
        locked: 'Locked',
        retry: 'Resend',
        write: 'Write',
        replayTitle: 'Replay story dialogue',
        replayAria: 'Replay story for {title}',
      },
      typing: {
        emptyText: 'No letter is open yet.',
        backToMap: 'Back to Map',
        backNav: '← Map',
        wpmLabel: 'WPM',
        accLabel: 'Acc',
        comboLabel: 'Combo',
        pauseBtn: 'Pause F2',
        resumeBtn: 'Resume F2',
        restartBtn: 'Retry',
        statusIme: '⚠ IME Notice',
        statusPaused: '⏸ Paused',
        statusReady: '● English input ready · Click paper to focus',
        replayStory: 'Replay',
        hideTrans: 'Hide CN',
        showTrans: 'Show CN',
        imeBanner: 'Please switch to an English keyboard layout (non-ASCII keys are ignored).',
        transPrefix: 'Ref (CN): ',
        pauseTitle: 'Letter waiting on desk',
        pauseResumeCta: 'Resume (F2)',
      },
      keyboard: {
        aria: 'Pixel keyboard finger guide',
        hintIdle: 'Press the first key whenever you are ready',
        hintSpace: 'Tap Space with either thumb',
        hintShiftRight: 'Hold Right Shift (R. Pinky) + {finger}: {key}',
        hintShiftLeft: 'Hold Left Shift (L. Pinky) + {finger}: {key}',
        hintPlain: '{finger}: {key}',
        spaceCap: 'Space',
      },
      dialogue: {
        aria: '{name} dialogue',
        phaseIntro: 'Opening',
        phaseOutro: 'Reply',
        phaseFail: 'Pep Talk',
        skip: 'Skip ▸▸',
        portraitAltTuantuan: 'Tuantuan',
        tip: 'Click box or press Space / Enter',
        nextMore: 'Next ▼',
        nextStart: 'Start ▼',
        nextStamp: 'Stamp ▼',
      },
      result: {
        dialogAria: 'Postal stamp result',
        stampArchive: 'ARCHIVE',
        titlePass: 'Stamped and dispatched!',
        titleFail: 'So close — give it one more go!',
        netWpm: 'Net WPM',
        firstAcc: 'First-Try Acc',
        elapsed: 'Time',
        threeStarNote: 'Three golden stars! Smooth and steady hands.',
        nextStarPrefix: 'To {star}★:',
        accWord: 'Acc',
        repeatCompare: 'Repeat check: 1st {first} WPM → Now {curr} WPM ({diff} WPM)',
        nextLevel: 'Next Letter →',
        tryAgain: 'Try Again',
        backToRoute: 'Back to Map',
      },
      archive: {
        title: 'Extension Archive · 100 Finance Briefs',
        sub: 'Bonus library · Separate from story stars · {done} / {total} completed',
        badge: 'Free Play',
        searchPlaceholder: 'Search titles or English keywords...',
        filterAll: 'All ({count})',
        filterTodo: 'Unread',
        filterDone: 'Done ({count})',
        listAria: 'Finance brief archive list',
        cardDone: '{attempts} runs · Best {best} WPM · 1st {first} WPM',
        cardDoneOne: '{attempts} run · Best {best} WPM · 1st {first} WPM',
        cardTodo: '{len} chars · Not practiced',
        pillExt: 'Bonus',
      },
      stats: {
        title: 'Post Office Stats',
        sub: 'Tracks true first-try pace and paired repeat gap to avoid memorization bias',
        resetBtn: 'Reset Stats',
        resetConfirm: 'Confirm reset?',
        kpiFirstAvg: 'First-Try Avg',
        kpiFirstFoot: '{count} letters · Avg Acc {acc}%',
        kpiFirstEmpty: 'No first-try runs yet',
        kpiPairedGap: 'Paired Repeat Gap',
        kpiPairedFoot: '{count} repeated letters (≥2 runs)',
        kpiPairedEmpty: 'Shown after retrying a letter',
        kpiStreamAvg: 'Quiz Stream Avg',
        kpiStreamFoot: '{count} random streams completed',
        kpiShiftErr: 'Shift Miss Rate',
        kpiShiftFoot: '{count} shifted keys logged',
        chartTitle: 'Last 24 Runs WPM',
        chartLegend: '■ Story (Green) · ■ Stream (Blue) · ■ Archive (Orange)',
        chartEmpty: 'Send your first letter to start plotting speed history.',
        topKeysTitle: 'Top 10 Error Keys',
        topBigramsTitle: 'Top 8 Error Bigrams',
        sampleMin: 'Min 3 hits',
        noWeakKeys: 'Not enough error data yet',
        noWeakBigrams: 'Not enough bigram data yet',
        spaceToken: 'Space',
        errTooltip: 'Err {err}/{total}',
      },
    },
    stealth: {
      ribbonTabs: ['File', 'Home', 'Insert', 'Design', 'Layout', 'References', 'Review', 'View'],
      docTitleWord: '2026_Macro_Research_Report - Office-style Document 1',
      docTitleWps: '2026_Macro_Research_Report - Office-style Document 2',
      paperHeaderLeft: 'Q4 2026 Macroeconomic Outlook & Asset Allocation Strategy',
      paperHeaderRight: 'RES-2026-Q412 · Internal Review',
      paperFooterLeft: 'Author: User · Dec 2, 2026',
      paperFooterPage: 'Page {page}',
      paperFooterMode: 'Muted · Office Mode',
      autoSaveTitle: 'AutoSave is on',
      autoSaveAria: 'AutoSave',
      bossKeyTitle: 'Boss Key (Esc)',
      bossKeyAria: 'Switch back to decoy report',
      ribbonAria: 'Document toolbar',
      groupDocOps: 'Document',
      btnRestart: 'Restart',
      btnPauseToggle: 'Pause',
      btnResume: 'Resume',
      btnBackToDoc: 'Report',
      groupLayout: 'Layout & Prefs',
      themeSelectAria: 'Office theme',
      themeWord: 'Office-style Document 1',
      themeWps: 'Office-style Document 2',
      localeSelectAria: 'UI language',
      rememberSkin: 'Remember skin',
      blurGuard: 'Blur hide',
      groupFontView: 'Font & View',
      fontName: 'Calibri',
      navPaneBtn: 'Nav Pane',
      showTrans: 'CN Ref',
      showGlossary: 'Glossary',
      groupSafety: 'Mode',
      bossKeyBtn: 'Hide (Esc)',
      toGameBtn: 'Post Skin',
      toGameTitle: 'Switch to Forest Post Office skin',
      mutedChip: 'Muted',
      mutedAria: 'Audio is muted',
      navAria: 'Document navigation pane',
      navTitle: 'Navigation',
      navCloseAria: 'Close navigation pane',
      navHeading: 'Headings',
      navDecoy: '1. Macro Report',
      navChecklist: '2. Review List',
      navArchive: '3. Archive',
      navStats: '4. Analytics',
      navTypingTitle: 'Reviewing: {title}',
      navTypingMeta: '{pct}% · {wpm} WPM',
      glossaryTitle: 'Offline Glossary',
      glossaryOn: 'On',
      glossaryOff: 'Off',
      glossaryDisabled: 'Hover lookup is turned off in the ribbon.',
      glossaryNotFound: 'No entry found for "{word}".',
      glossaryEmpty: 'Hover or click an English word while typing to look it up.',
      summaryTitle: 'Summary',
      summaryView: 'View',
      summaryWpm: 'Live WPM',
      summaryAcc: 'Accuracy',
      summaryCleared: 'Cleared',
      summaryStars: 'Stars',
      statusPage: 'Page {page} of 5',
      statusChars: '{curr} / {total} chars',
      statusLang: 'English (US)',
      statusMode: 'Muted · Office Mode',
      statusStars: 'Stars {stars}/{max}',
      statusSaved: 'typing_journey_state_v1 saved',
      viewLabels: {
        decoy: 'Report',
        title: 'Report',
        checklist: 'Checklist',
        map: 'Checklist',
        typing: 'Reviewing',
        archive: 'Archive',
        stats: 'Analytics',
      },
      decoy: {
        resumeBanner: 'Switched to report preview. Press Esc to resume your review session.',
        resumeBtn: 'Resume review',
        kickerLeft: 'Macro & Multi-Asset Research · Internal Draft',
        kickerRight: 'Doc ID: RES-2026-Q412',
        title: 'Q4 2026 Macroeconomic Outlook & Asset Allocation Strategy',
        metaAuthor: 'Author: User',
        metaDate: 'Date: Dec 2, 2026',
        metaPeriod: 'Period: Q4 2026 (Internal Template)',
        metaClass: 'Classification: Internal Only',
        calloutTitle: 'Executive Summary',
        calloutBody:
          'Heading into Q4 and early next year, the global economy remains in a transition phase marked by divergent growth momentum and ongoing rate-path recalibration. Under our base case, domestic policy prioritizes stable expectations, structural upgrades, and domestic demand support, keeping monetary conditions neutral to modestly accommodative. We favor a balanced carry-and-hedge posture rather than concentrated bets on a single macro scenario.',
        h1: '1. Global Macro Environment & Inflation Path',
        h1p1:
          'High-frequency indicators across major economies point to mild manufacturing stabilization alongside widening regional divergence. Services price stickiness has eased from prior peaks, yet labor supply constraints and shifting trade costs keep the disinflation slope uncertain. Central banks abroad therefore emphasize data dependence and measured pacing, making rapid, one-way rate cuts unlikely in the near term.',
        h1p2:
          'Domestically, production output and resilient external demand continue to cushion headline growth, while household consumption and private capex rely on steady policy follow-through. Fiscal priorities center on deploying existing balances efficiently, while monetary policy balances ample liquidity, stable financing costs, and FX expectations. Broad rates are likely to remain low overall, though long-end volatility may rise whenever credit-easing expectations build.',
        h2: '2. Multi-Asset Allocation & Duration Strategy',
        h2p1:
          'Anchored to our strategic benchmark and risk budget, we recommend modest tactical tilts. Within fixed income, we stay slightly overweight using a barbell paired with short-to-intermediate carry to secure predictable holding-period returns while hedging equity drawdowns. Equity exposure remains neutral, favoring durable free cash flow, reasonable valuation buffers, and sound governance.',
        thAsset: 'Asset Class',
        thBench: 'Benchmark',
        thTactical: 'Tactical',
        thDelta: 'Active',
        thNote: 'Rationale (Illustrative)',
        totalLabel: 'Total',
        totalNote: 'All allocation weights sum strictly to 100% (sample table)',
        h3: '3. Key Risks & Scenario Responses',
        note: 'Disclaimer: Figures and views on this page are illustrative internal template content and do not constitute investment advice.',
      },
      checklist: {
        title: '2. Staged Proofreading Checklist (Stages 0–6)',
        sub: 'Each stage includes 4 fixed drafts and 1 dynamic random stream; 1★ pass ≥85%, with stage-specific 2★/3★ targets.',
        archiveBtn: 'Archive ({done}/{total})',
        thStage: 'Stage',
        thModule: 'Module / Description',
        thFocus: 'Focus',
        thLength: 'Length',
        thStars: 'Targets',
        thProgress: 'Progress',
        thActions: 'Action',
        lockedTag: 'Locked',
        clearedCount: '{cleared}/{total} done',
        expand: 'Expand',
        collapse: 'Collapse',
        jumpBtn: 'Jump Here',
        subOrder: 'ID',
        subItem: 'Item',
        subType: 'Type',
        subAttempts: 'Runs',
        subWpm: '1st / Best WPM',
        subLastAcc: 'Last Acc',
        subRating: 'Rating',
        subAction: 'Action',
        recTag: 'Next',
        streamTag: 'Stream',
        fixedTag: 'Fixed',
        unfinished: 'Pending',
        inProgressTag: 'Active {pct}%',
        resumeBtn: 'Resume',
        activeBanner: 'In-progress session: {title} ({pct}%, {curr}/{total} chars)',
        lockedBtn: 'Locked',
        retryBtn: 'Retry',
        startBtn: 'Start',
        stripTitle: 'Extension Archive · 100 Finance Briefs',
        stripSub: 'English research abstracts covering rates, credit spreads, capex, and quant factors ({done} / {total} completed).',
        stripBtn: 'Open Archive',
      },
      typing: {
        emptyTitle: 'Review Workspace',
        emptySub: 'No draft selected yet. Choose one from the Checklist or Archive.',
        goChecklist: 'Go to Checklist',
        thProgress: 'Progress',
        thWpm: 'Live WPM',
        thAcc: 'First-Try Acc',
        thErr: 'Errors / Misses',
        thQuick: 'Quick Actions',
        errSummary: 'Err {err} · Miss {wrong}',
        resetBtn: 'Reset Ctrl+Enter',
        pauseBtn: 'Pause F2',
        resumeBtn: 'Resume F2',
        backBtn: 'Back',
        spaceErrTitle: 'Missed or wrong space here',
        imeWarn: 'Please switch to English input',
        pausedBar: 'Paused. Press F2 or click "Resume F2" to continue timing.',
        textboxAria: 'English draft typing area',
        hintLeft: 'Click the draft area to focus; Backspace corrects mistakes, Esc returns to the report.',
        hintGlossaryOn: 'Hover or click an English word to view definitions in the sidebar.',
        hintGlossaryOff: 'Hover lookup is off.',
        transLabel: 'Chinese Reference',
        resultAria: 'Session summary',
        resultStreamDone: 'Random stream completed',
        resultFixedDone: 'Review completed',
        resultAttempt: 'Run #{count}',
        resWpm: 'Speed: ',
        resAcc: 'First-Try Acc: ',
        resTime: 'Time: ',
        resRating: 'Rating: ',
        resRepeat: 'Paired repeat: 1st {firstWpm} WPM ({firstAcc}%) → Now {dWpm} WPM ({dAcc}%)',
        resGapPrefix: 'To {star}★:',
        resGapSpeed: ' +{wpm} WPM',
        resGapAcc: ' +{acc}% Acc',
        nextItem: 'Next',
        retryItem: 'Retry',
        backList: 'Back',
      },
      archive: {
        title: '3. Extension Archive · 100 Finance Briefs',
        sub: '{done} / {total} completed · {shown} shown · Click any row to start',
        backBtn: 'Back to Checklist',
        searchPlaceholder: 'Search ID, English title, or keywords...',
        catAria: 'Filter by category',
        catAll: 'All Categories',
        onlyTodo: 'Unread only',
        thId: 'ID',
        thTitle: 'Title & Preview',
        thCat: 'Category',
        thWords: 'Words',
        thAttempts: 'Runs',
        thFirstWpm: '1st WPM',
        thBestWpm: 'Best WPM',
        thAction: 'Action',
        empty: 'No matching briefs found.',
        btnRetry: 'Retry',
        btnStart: 'Open',
        charsUnit: '{count}w',
      },
      stats: {
        title: '4. Proofreading Analytics',
        sub: 'Separates first-try baselines, paired repeat gaps, and dynamic streams; Archive progress {done} / {total}.',
        kpiFirstAvg: 'First-Try Avg',
        kpiFirstSub: 'Acc {acc} · {count} items',
        kpiPairedGap: 'Paired Repeat Gap',
        kpiPairedSub: 'Last {last} · {count} pairs',
        kpiStreamAvg: 'Stream Quiz Avg',
        kpiStreamSub: 'Last 10 Acc {acc} · {count} runs',
        kpiShiftErr: 'Shift Miss Rate',
        kpiShiftSub: '{count} hits (shown at ≥3)',
        chartTitle: 'Recent Typing Speed (Last {count} runs)',
        chartUnit: 'Unit: WPM',
        chartEmpty: 'No completed runs yet. Finish any item to plot your trend.',
        chartAria: 'Recent 24 runs WPM chart',
        chartEarlier: 'Earlier',
        chartLatest: 'Latest',
        topKeysTitle: 'Top 10 Error Keys (n ≥ 3)',
        topBigramsTitle: 'Top 8 Error Bigrams (n ≥ 3)',
        thKey: 'Key',
        thBigram: 'Bigram',
        thErrTotal: 'Err / Total',
        thRate: 'Rate',
        noData: 'Insufficient data',
        resetDesc: 'Resetting clears progress, stars, history, and key stats while preserving preferences.',
        resetBtn: 'Clear Stats',
        resetConfirmLabel: 'Clear all records?',
        resetConfirmBtn: 'Confirm',
        resetCancelBtn: 'Cancel',
      },
    },
    session: {
      mainGameSubtitle: '{stage} · Letter {order}',
      mainStealthSubtitle: '{stage} · Item {order}',
      streamNote: 'Dynamic random stream: regenerated every run to prevent memorization bias.',
      archiveGameSubtitle: 'Extension Archive · Finance Brief',
      archiveStealthSubtitle: 'Extension Archive · Finance Draft',
      customStreamTitle: 'Custom Stream',
      customStreamNote: 'Free drill stream: tracked in Stream & key stats without affecting story stars.',
    },
    customStream: {
      openBtnGame: 'Custom',
      openBtnStealth: 'Custom Stream',
      dialogAria: 'Custom random stream settings',
      title: 'Custom Stream Drill',
      sub: 'Combine length, uppercase, digits, punctuation, and weak-key weighting (separate from story stars)',
      closeAria: 'Close custom stream dialog',
      scopeLabel: 'Key Scope',
      scopeFull: 'All 26 Letters',
      scopeHomeRow: 'Home Row (asdfjkl;)',
      lengthLabel: 'Word Count',
      lengthUnit: '{n}w',
      switchesLabel: 'Options',
      useCase: 'Uppercase Shift',
      useDigits: 'Digits 0–9',
      weakFocus: 'Weak-Key Focus',
      punctLabel: 'Punctuation',
      punctNone: 'None',
      punctBasic: 'Basic (. ,)',
      punctDialogue: 'Dialogue (" \' ? ! : ; -)',
      punctData: 'Data (% $ # / : v)',
      previewSummary: 'Config: {flags}',
      startBtn: 'Generate & Start',
      cancelBtn: 'Cancel',
      homeRowHint: 'Home-row mode stays lowercase with no digits or punctuation for posture warmup.',
      flagHomeRow: 'Home Row',
      flagCase: 'Caps',
      flagDigits: 'Digits',
      flagWeak: 'Weak Focus',
    },
    archivePack: {
      builtinTitle: 'Finance Research',
      builtinGameTitle: 'Research Pouch',
      customBadge: 'Custom',
      packSidebarTitle: 'Packs',
      newPackBtn: '+ Import Text',
      newPackGameBtn: '+ Add Letters',
      exportAllBtn: 'Export JSON',
      exportPackBtn: 'Export',
      importBackupBtn: 'Import JSON',
      renameBtn: 'Rename',
      deletePackBtn: 'Delete Pack',
      deletePassageBtn: 'Delete',
      deletePackConfirm: 'Delete "{title}" and its {count} passage records? (Global key error stats are kept.)',
      deletePassageConfirm: 'Delete "{title}"?',
      renamePrompt: 'Enter a new pack name',
      nextPassage: 'Next Passage →',
      customExtra: ' · Custom {done}/{total}',
      emptyCustom: 'No passages yet. Import text to start.',
      emptyPackSub: 'Pick a pack or import new English text.',
      backupExported: 'Exported {count} custom pack(s)',
      backupImported: 'Imported {count} custom pack(s)',
      backupEmptyExport: 'No custom packs to export',
      backupErrInvalid: 'Invalid backup format (expected typing-journey-pack-v1 JSON)',
      backupErrEmpty: 'No packs found in backup file',
      backupErrNonAscii: 'Backup contains non-ASCII characters and was rejected',
      backupErrRead: 'Failed to read backup file. Ensure it is UTF-8 encoded.',
      quotaErr: 'Local storage quota exceeded. Existing data was kept; export or delete old packs first.',
      packMeta: '{done} / {total} done',
    },
    importModal: {
      titleStealth: 'Import Custom Text',
      titleGame: 'Add Custom Letters',
      sub: 'Paste or upload a UTF-8 .txt / .md file for ASCII cleanup and sentence-aware splitting.',
      closeAria: 'Close import dialog',
      step1Label: '1. Input & Split',
      step2Label: '2. Review & Tune',
      packNameLabel: 'Pack Name',
      packNamePlaceholder: 'e.g. Q4 Macro Excerpts',
      defaultPackName: 'Custom Pack #{n}',
      uploadBtn: 'Upload .txt / .md',
      uploadHint: 'UTF-8 plain text only (up to 200,000 chars)',
      pastePlaceholder: 'Paste English reports, articles, excerpts, or notes here...',
      presetLabel: 'Chunk Size',
      presetShort: 'Short (40–70w)',
      presetMedium: 'Medium (80–130w)',
      presetLong: 'Long (150–250w)',
      stripMdLabel: 'Strip Markdown',
      mergeShortLabel: 'Merge short paragraphs',
      previewBtn: 'Generate Preview',
      errEmpty: 'Paste text or upload a .txt / .md file first.',
      errTooLong: 'Text exceeds the 200,000-character limit. Please split into smaller batches.',
      errTooManySegments: 'Exceeds the 500-passage limit. Use a larger chunk size or split into batches.',
      errFileType: 'Only .txt or .md files are supported.',
      errReadFile: 'Failed to read file. Check file permissions and retry.',
      errUtf8: 'File is not valid UTF-8. Please re-save as UTF-8 and retry.',
      errNoSegments: 'No valid passages produced. Please check the text.',
      errNonAsciiGate: 'Non-ASCII characters remain. Repair or edit them before saving.',
      errSaveInvalid: 'Save failed: verify pack title, passage count, length, and pure ASCII text.',
      summaryStats: '{segs} passages · {words} words',
      oversizedSummary: ' · {count} oversized',
      oversizedBadge: 'Oversized',
      nonAsciiBadge: '{n} non-ASCII',
      nonAsciiBanner: 'Found {count} non-ASCII char(s): {sample}',
      fixTranslit: 'Convert Symbols',
      fixDropZh: 'Drop Chinese Lines',
      fixStripAll: 'Strip Remaining',
      splitAtCursor: 'Split at Cursor',
      mergeNext: 'Merge Next',
      removeSeg: 'Delete',
      backStepBtn: '← Back',
      saveBtn: 'Save & Import',
      cancelBtn: 'Cancel',
      segTitleAria: 'Passage title',
      segTextAria: 'Passage text',
      wordsUnit: '{n}w',
      splitHint: 'Place cursor inside the passage text, then click "Split at Cursor"',
    },
    shortcuts: {
      btnAria: 'Keyboard shortcuts',
      btnTitle: 'Keyboard shortcuts (?)',
      dialogAria: 'Keyboard shortcuts guide',
      title: 'Keyboard Shortcuts',
      closeAria: 'Close shortcuts guide',
      note: 'Note: ? is never hijacked during active typing so punctuation works cleanly; click ? anytime.',
      items: [
        { key: 'Esc', desc: 'Hide to Office Mode / resume prior session' },
        { key: 'F2', desc: 'Pause / resume timer' },
        { key: 'Ctrl + Enter', desc: 'Restart level / regenerate stream' },
        { key: 'Backspace', desc: 'Fix typo (keeps first-try acc; marks amber underline)' },
        { key: 'Alt + 1', desc: 'Switch to Post Map / Report' },
        { key: 'Alt + 2', desc: 'Switch to Stats / Checklist' },
        { key: 'Space / Enter', desc: 'Advance story dialogue' },
        { key: '?', desc: 'Toggle this guide (when not actively typing)' },
      ],
    },
  },
};

export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_m, k: string) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}
