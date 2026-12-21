// Trilingual (English, हिन्दी, 简体中文) copy, plain-sentence renderer,
// step narrator, and 6-visit curriculum definitions for Tack's River.

export const LANGS = Object.freeze(["en", "hi", "zh"]);

export const PDF_BY_LANG = Object.freeze({
  en: "./printables/river-paper-en.pdf",
  hi: "./printables/river-paper-hi.pdf",
  zh: "./printables/river-paper-zh-Hans.pdf",
});

export const UI_TEXT = Object.freeze({
  en: {
    langName: "English",
    breadcrumb: "← Algorithmic Thinking",
    badge: "Rung 2 · World 1 · Ages 6–9 & Families",
    title: "Tack’s River — Breakfast Across the River",
    frontPitch:
      "Bring six warm pancakes to the brass bell. Tack obeys your cards, acting one space ahead.",
    printableBtn: "Paper Kit (PDF)",
    visitsLabel: "Six River Visits",
    bankLabel: "Bank",
    bellLabel: "Bell",
    nextBadge: "Next",
    spaceWord: "Space",
    waterWord: "Water",
    plankWord: "Plank",
    islandWord: "Frog Island",
    bellWord: "Brass Bell",
    windRun: "Wind & Run",
    pauseRun: "Pause",
    stepBack: "◀ Back",
    stepFwd: "Step ▶",
    rewindMistake: "↺ Rewind to Mistake",
    resetRun: "Reset River",
    calmOn: "Calm Step: On",
    calmOff: "Calm Step: Off",
    soundOn: "Sound: On",
    soundOff: "Sound: Off",
    lookInsideBtn: "Look Inside (Words & Python)",
    hideInsideBtn: "Hide Look Inside",
    workshopTitle: "Tack’s Instruction Strip",
    openPaletteBtn: "+ Add More Cards",
    closePaletteBtn: "Hide Card Drawer",
    paletteTitle: "Snap a Card into Target Slot",
    targetSlotPrefix: "Target slot:",
    slotTop: "Main Strip",
    slotLoop: "Inside Loop",
    slotYes: "Inside Yes Path",
    slotNo: "Inside Otherwise Path",
    addHereMain: "+ Add to Main Strip",
    addHereLoop: "+ Inside Loop",
    addHereYes: "+ Inside Yes",
    addHereNo: "+ Inside Otherwise",
    emptyStrip: "No cards yet — open the card drawer below to snap one in.",
    emptyBranch: "(Do nothing on this path)",
    selectedCardTools: "Selected Card:",
    moveUp: "↑ Up",
    moveDown: "↓ Down",
    deleteCard: "✕ Remove",
    undoEdit: "↶ Undo Card Edit",
    resetCards: "Restore Visit Cards",
    cycleLoopHint: "Tap loop header to switch Count ↔ Until",
    cycleIfHint: "Tap question to switch Water ↔ Island",
    cardLay: "Lay a plank",
    cardStep: "Step forward",
    cardServe: "Serve one space ahead",
    paletteLay: "+ Lay Plank",
    paletteStep: "+ Step",
    paletteServe: "+ Serve",
    paletteLoop: "+ Loop",
    paletteIf: "+ If / Otherwise",
    repeatTotal: (n) => (n === 1 ? "Do 1 time in total" : `Do ${n} times in total`),
    untilDry: "Until dry land is next",
    untilBell: "Until the bell is next",
    ifWater: "If water is next",
    ifIsland: "If island is next",
    yesLabel: "Yes:",
    elseLabel: "Otherwise:",
    rivetsLabel: (done, total) => `Rivets stamped: ${done} / ${total}`,
    predictPrompt: "First: tap the space where Tack’s feet will stop—then hit Wind & Run!",
    predictClear: "Clear guess",
    predictedAt: (label) => `Your guess: ${label} — now hit Wind & Run!`,
    predictHit: (label) => `Spot on! You guessed ${label}, and Tack stopped right there.`,
    predictMiss: (guessed, actual) =>
      `Productive surprise! You guessed ${guessed}, and Tack stopped at ${actual}. Step back to see why!`,
    sweepBtn: "Test Against All 511 Rivers",
    sweepAllPass: "511 / 511 rivers crossed! Your rule handles every water, island, and zero-water river.",
    sweepFail: (passed, mapStr) =>
      `Passed ${passed} of 511 rivers, but broke on ${mapStr}. Load that river to see why!`,
    loadCounterRiver: "Load River That Broke It",
    lookWordsTitle: "Plain Words",
    lookPythonTitle: "Real 10-Line Python",
    liveVars: (pos, ahead, passes, actions) =>
      `pos = ${pos}  |  ahead(pos) = "${ahead}"  |  passes = ${passes}  |  actions = ${actions}`,
    shareTitle: "Offline River Code & Bookmark (RIVER1)",
    shareApply: "Load Code",
    shareSave: "Save Bookmark",
    shareLoadSaved: "Load Saved",
    shareClear: "Clear Saved",
    shareSavedMsg: "Saved locally on this device (zero network).",
    shareLoadedSavedMsg: "Loaded your saved river bookmark.",
    shareNoSavedMsg: "No saved bookmark on this device yet.",
    shareClearedMsg: "Cleared local river history.",
    shareBadMsg: "Code must start with RIVER1- and use valid river tokens.",
    foolHeader: "Fool the Grown-Up — Counterexample River Maker",
    foolChooseTitle: "1. Pick a Grown-Up Rule to Test (or Lock Your Own):",
    foolLockOwn: "Lock Current Strip & Pass Device",
    foolUnlockEdit: "Unlock Cards to Edit Rule",
    foolLockedNotice:
      "Rule locked! Outcome preview is hidden. Reshape the river below, tap where Tack will fail, then wind the key!",
    foolMapTitle: "2. Shape the River (48px Touch Bar or Tap Tiles Directly):",
    tilePrev: "◀ Prev Space",
    tileNext: "Next Space ▶",
    tileToggleWater: "Make Water (~)",
    tileToggleIsland: "Place Frog Island",
    tileAdd: "+ Space",
    tileRemove: "− Space",
    tilePredictBtn: "🎯 Predict Trouble Here",
    tileSelectedInfo: (idx, total, kind) =>
      total === 0
        ? "0 travel spaces (Bell is right next to Bank)"
        : `Editing Space ${idx + 1} of ${total}: ${kind}`,
    foolPredictNotice: (where) =>
      where === null
        ? "First: tap 🎯 (or tap a river space / Bell) where you predict Tack will stop—then wind the key!"
        : `Trouble predicted at ${where}. Wind the key to test your river!`,
    foolNeedPredictMsg:
      "Predict first! Tap the river space or Brass Bell (or 🎯) where Tack will stop, then wind the key.",
    foolWinBanner: (matched) =>
      matched
        ? "Counterexample found—and you nailed the exact trouble spot! You broke the grown-up’s rule!"
        : "Counterexample found! Your river defeated the grown-up’s rule!",
    foolSurvivedBanner:
      "This rule crossed your river and rang the bell! Reshape the tiles or river length to hunt for a blind spot.",
    foolUnbreakableBanner:
      "Unbreakable Rule Verified! It crossed your river AND passes all 511 possible short rivers—no counterexample can trap this program!",
    ribbitBubble: "*ribbit-burp!*",
    bonkBubble: "*BONK!*",
    splashBubble: "*SPLASH!*",
  },
  hi: {
    langName: "हिन्दी",
    breadcrumb: "← एल्गोरिदमिक सोच",
    badge: "पायदान 2 · दुनिया 1 · उम्र 6–9 और परिवार",
    title: "टैक की नदी — नदी पार गरम नाश्ता",
    frontPitch:
      "पीतल की घंटी तक छह गरम पैनकेक पहुँचाओ। टैक आपके कार्ड मानकर ठीक आगे काम करता है।",
    printableBtn: "कागज़ी खेल (PDF)",
    visitsLabel: "नदी के छह पड़ाव",
    bankLabel: "किनारा",
    bellLabel: "घंटी",
    nextBadge: "ठीक आगे",
    spaceWord: "जगह",
    waterWord: "पानी",
    plankWord: "तख़्ता",
    islandWord: "मेंढक टापू",
    bellWord: "पीतल घंटी",
    windRun: "चाबी भरो और चलाओ",
    pauseRun: "रोको",
    stepBack: "◀ पीछे",
    stepFwd: "कदम ▶",
    rewindMistake: "↺ गलती पर लौटो",
    resetRun: "नदी रीसेट",
    calmOn: "शांत कदम: चालू",
    calmOff: "शांत कदम: बंद",
    soundOn: "आवाज़: चालू",
    soundOff: "आवाज़: बंद",
    lookInsideBtn: "अंदर देखो (शब्द और Python)",
    hideInsideBtn: "अंदर देखो छुपाएँ",
    workshopTitle: "टैक की निर्देश पट्टी",
    openPaletteBtn: "+ और कार्ड जोड़ें",
    closePaletteBtn: "कार्ड दराज़ छुपाएँ",
    paletteTitle: "चुनी जगह में कार्ड जोड़ें",
    targetSlotPrefix: "जगह:",
    slotTop: "मुख्य पट्टी",
    slotLoop: "लूप के अंदर",
    slotYes: "हाँ वाले रास्ते में",
    slotNo: "वरना वाले रास्ते में",
    addHereMain: "+ मुख्य पट्टी में जोड़ें",
    addHereLoop: "+ लूप के अंदर",
    addHereYes: "+ हाँ में जोड़ें",
    addHereNo: "+ वरना में जोड़ें",
    emptyStrip: "अभी कोई कार्ड नहीं — नीचे कार्ड दराज़ खोलकर लगाएँ।",
    emptyBranch: "(इस रास्ते पर कुछ न करो)",
    selectedCardTools: "चुना कार्ड:",
    moveUp: "↑ ऊपर",
    moveDown: "↓ नीचे",
    deleteCard: "✕ हटाएँ",
    undoEdit: "↶ पिछला बदलाव वापस",
    resetCards: "शुरुआती कार्ड लाएँ",
    cycleLoopHint: "गिनती ↔ आने तक बदलने के लिए लूप दबाएँ",
    cycleIfHint: "पानी ↔ टापू बदलने के लिए सवाल दबाएँ",
    cardLay: "ठीक आगे तख़्ता रखो",
    cardStep: "ठीक आगे एक कदम बढ़ो",
    cardServe: "ठीक आगे गरम नाश्ता परोसो",
    paletteLay: "+ तख़्ता रखो",
    paletteStep: "+ कदम बढ़ो",
    paletteServe: "+ नाश्ता परोसो",
    paletteLoop: "+ लूप",
    paletteIf: "+ अगर / वरना",
    repeatTotal: (n) => `कुल ${n} बार करो`,
    untilDry: "ठीक आगे सूखी ज़मीन आने तक",
    untilBell: "ठीक आगे घंटी आने तक",
    ifWater: "अगर ठीक आगे पानी है",
    ifIsland: "अगर ठीक आगे टापू है",
    yesLabel: "हाँ:",
    elseLabel: "वरना:",
    rivetsLabel: (done, total) => `कीलें बंद: ${done} / ${total}`,
    predictPrompt: "पहले: उस जगह पर टैप करो जहाँ टैक के पैर रुकेंगे—फिर चाबी भरो और चलाओ!",
    predictClear: "निशान हटाएँ",
    predictedAt: (label) => `आपका अनुमान: ${label} — अब चाबी भरो और चलाओ!`,
    predictHit: (label) => `बिल्कुल सही! आपने ${label} चुना था और टैक वहीं रुका।`,
    predictMiss: (guessed, actual) =>
      `दिलचस्प मोड़! आपने ${guessed} सोचा था, पर टैक ${actual} पर रुका। पीछे जाकर देखो क्यों!`,
    sweepBtn: "सभी 511 नदियों पर परखो",
    sweepAllPass: "511 / 511 नदियाँ पार! आपका नियम हर पानी और टापू पर काम करता है।",
    sweepFail: (passed, mapStr) =>
      `511 में से ${passed} नदियाँ पार, पर ${mapStr} पर नियम अटक गया!`,
    loadCounterRiver: "वह नदी खोलो जहाँ नियम टूटा",
    lookWordsTitle: "सीधे शब्द",
    lookPythonTitle: "असली 10-लाइन Python",
    liveVars: (pos, ahead, passes, actions) =>
      `pos = ${pos}  |  ahead(pos) = "${ahead}"  |  चक्कर = ${passes}  |  कदम = ${actions}`,
    shareTitle: "ऑफ़लाइन नदी कोड और बुकमार्क (RIVER1)",
    shareApply: "कोड खोलो",
    shareSave: "बुकमार्क सहेजो",
    shareLoadSaved: "सहेजा खोलो",
    shareClear: "इतिहास मिटाओ",
    shareSavedMsg: "इस डिवाइस पर सुरक्षित (बिना इंटरनेट)।",
    shareLoadedSavedMsg: "सहेजा गया नदी बुकमार्क खोल दिया गया।",
    shareNoSavedMsg: "अभी इस डिवाइस पर कोई सहेजा बुकमार्क नहीं है।",
    shareClearedMsg: "सहेजा गया इतिहास मिटा दिया गया।",
    shareBadMsg: "कोड RIVER1- से शुरू होना चाहिए।",
    foolHeader: "बड़ों को चकमा दो — नियम तोड़ने वाली नदी बनाओ",
    foolChooseTitle: "1. परखने के लिए कोई नियम चुनो (या अपना नियम लॉक करो):",
    foolLockOwn: "नियम लॉक करो और फ़ोन पास करो",
    foolUnlockEdit: "नियम बदलने के लिए खोलो",
    foolLockedNotice:
      "नियम लॉक है! नतीजा छुपा दिया गया है। नीचे नदी बदलो, गलती की जगह चुनो, और चाबी भरो!",
    foolMapTitle: "2. नदी बदलो (बड़े बटन या सीधे नदी पर टैप करें):",
    tilePrev: "◀ पिछली जगह",
    tileNext: "अगली जगह ▶",
    tileToggleWater: "पानी बनाओ (~)",
    tileToggleIsland: "मेंढक टापू रखो",
    tileAdd: "+ जगह बढ़ाओ",
    tileRemove: "− जगह घटाओ",
    tilePredictBtn: "🎯 यहाँ गड़बड़ होगी",
    tileSelectedInfo: (idx, total, kind) =>
      total === 0
        ? "0 पानी की जगह (घंटी किनारे के ठीक आगे है)"
        : `जगह ${idx + 1} / ${total}: ${kind}`,
    foolPredictNotice: (where) =>
      where === null
        ? "पहले: जहाँ टैक रुकेगा या फँसेगा वहाँ नदी पर या 🎯 दबाओ—फिर चाबी भरो!"
        : `अनुमान: ${where} पर गड़बड़ होगी। अब चाबी भरो!`,
    foolNeedPredictMsg:
      "पहले अनुमान लगाओ! नदी की जगह या पीतल घंटी (या 🎯) दबाओ जहाँ टैक रुकेगा, फिर चाबी भरो।",
    foolWinBanner: (matched) =>
      matched
        ? "कमाल! आपने नियम भी तोड़ा और ठीक वही जगह पहचानी!"
        : "शाबाश! आपकी बनाई नदी ने बड़ों का नियम तोड़ दिया!",
    foolSurvivedBanner:
      "इस नदी पर नियम कामयाब रहा और घंटी बज गई! टापू की जगह या नदी की लंबाई बदलकर कमज़ोर कड़ी ढूँढो।",
    foolUnbreakableBanner:
      "अटूट नियम प्रमाणित! इसने आपकी नदी भी पार की और सभी 511 संभव नदियों पर भी सफल है—कोई भी नदी इसे नहीं फँसा सकती!",
    ribbitBubble: "*टर्र-डकार!*",
    bonkBubble: "*ठक!*",
    splashBubble: "*छपाक!*",
  },
  zh: {
    langName: "简体中文",
    breadcrumb: "← 算法思维",
    badge: "第 2 阶 · 世界 1 · 6–9 岁与家庭共玩",
    title: "塔克的河 — 把热松饼送到对岸",
    frontPitch:
      "把六块热松饼送到铜铃码头——发条海狸塔克只按指令卡操作下一格。",
    printableBtn: "纸面套装 (PDF)",
    visitsLabel: "六次过河探索",
    bankLabel: "左岸",
    bellLabel: "铜铃",
    nextBadge: "下一格",
    spaceWord: "第",
    waterWord: "河水",
    plankWord: "木板",
    islandWord: "青蛙小岛",
    bellWord: "铜铃码头",
    windRun: "上发条运行",
    pauseRun: "暂停",
    stepBack: "◀ 退一步",
    stepFwd: "走一步 ▶",
    rewindMistake: "↺ 退回出错处",
    resetRun: "重置小河",
    calmOn: "平静步进：开",
    calmOff: "平静步进：关",
    soundOn: "音效：开",
    soundOff: "音效：关",
    lookInsideBtn: "看看里面（句子与 Python）",
    hideInsideBtn: "收起代码对照",
    workshopTitle: "塔克的指令条",
    openPaletteBtn: "+ 添加更多指令卡",
    closePaletteBtn: "收起卡片抽屉",
    paletteTitle: "点卡片扣入当前位置",
    targetSlotPrefix: "放入位置：",
    slotTop: "主指令条",
    slotLoop: "循环里面",
    slotYes: "“是”分支里",
    slotNo: "“否则”分支里",
    addHereMain: "+ 放入主指令条",
    addHereLoop: "+ 放入循环里",
    addHereYes: "+ 放入“是”",
    addHereNo: "+ 放入“否则”",
    emptyStrip: "还没有指令卡——点开下方卡片抽屉扣进来吧。",
    emptyBranch: "（这一路什么也不做）",
    selectedCardTools: "已选卡片：",
    moveUp: "↑ 上移",
    moveDown: "↓ 下移",
    deleteCard: "✕ 删除",
    undoEdit: "↶ 撤销修改",
    resetCards: "恢复本关卡片",
    cycleLoopHint: "点击循环标题切换：次数 ↔ 直到",
    cycleIfHint: "点击条件切换：河水 ↔ 小岛",
    cardLay: "在下一格铺木板",
    cardStep: "向下一格走一步",
    cardServe: "向下一格端早餐",
    paletteLay: "+ 铺木板",
    paletteStep: "+ 走一步",
    paletteServe: "+ 端早餐",
    paletteLoop: "+ 循环",
    paletteIf: "+ 如果 / 否则",
    repeatTotal: (n) => `一共做 ${n} 次`,
    untilDry: "直到下一格是干地",
    untilBell: "直到下一格是铜铃",
    ifWater: "如果下一格是水",
    ifIsland: "如果下一格是小岛",
    yesLabel: "是：",
    elseLabel: "否则：",
    rivetsLabel: (done, total) => `已扣铜铆钉：${done} / ${total}`,
    predictPrompt: "第一步：先点一下你猜塔克最后会停在哪一格——再点“上发条运行”！",
    predictClear: "清除猜测",
    predictedAt: (label) => `你的猜测：${label} —— 快点“上发条运行”验证！`,
    predictHit: (label) => `猜对啦！你猜 ${label}，塔克正巧停在那里。`,
    predictMiss: (guessed, actual) =>
      `意想不到的发现！你猜 ${guessed}，但塔克停在了 ${actual}。退一步看看为什么！`,
    sweepBtn: "一口气测试全部 511 条河",
    sweepAllPass: "511 / 511 条河全部通过！不管是全水、多岛还是零格河都能稳稳送达铜铃！",
    sweepFail: (passed, mapStr) =>
      `511 条河里通过了 ${passed} 条，但在 ${mapStr} 出错了！`,
    loadCounterRiver: "打开出错的那条河",
    lookWordsTitle: "大白话步骤",
    lookPythonTitle: "真实 10 行 Python",
    liveVars: (pos, ahead, passes, actions) =>
      `pos = ${pos}  |  ahead(pos) = "${ahead}"  |  循环轮数 = ${passes}  |  动作数 = ${actions}`,
    shareTitle: "离线小河代码与书签 (RIVER1)",
    shareApply: "读取代码",
    shareSave: "保存书签",
    shareLoadSaved: "读取书签",
    shareClear: "清除记录",
    shareSavedMsg: "已保存在本机（完全离线）。",
    shareLoadedSavedMsg: "已读取本机保存的小河书签。",
    shareNoSavedMsg: "本机还没有已保存的书签。",
    shareClearedMsg: "已清除本机保存记录。",
    shareBadMsg: "代码需要以 RIVER1- 开头。",
    foolHeader: "难住大人 — 反例小河设计器",
    foolChooseTitle: "1. 选一条大人规则来检验（或锁定你自己的规则）：",
    foolLockOwn: "锁定当前规则并递给对方",
    foolUnlockEdit: "解锁卡片继续修改",
    foolLockedNotice:
      "规则已锁定！结果剧透已隐藏。请改动下面的河道、点出塔克会在哪儿出错，再拧紧发条！",
    foolMapTitle: "2. 改造小河（大按钮或直接点击河面格子）：",
    tilePrev: "◀ 上一格",
    tileNext: "下一格 ▶",
    tileToggleWater: "改成河水 (~)",
    tileToggleIsland: "放上青蛙小岛",
    tileAdd: "+ 加宽一格",
    tileRemove: "− 缩短一格",
    tilePredictBtn: "🎯 猜塔克在这儿出错",
    tileSelectedInfo: (idx, total, kind) =>
      total === 0
        ? "0 格河面（铜铃就在左岸下一格）"
        : `正在编辑第 ${idx + 1} / ${total} 格：${kind}`,
    foolPredictNotice: (where) =>
      where === null
        ? "第一步：先点河面格子、铜铃或 🎯 猜塔克会在哪儿停下——再拧发条验证！"
        : `已猜在 ${where} 出错。快拧发条揭晓吧！`,
    foolNeedPredictMsg:
      "请先猜位置！点一下河面格子、铜铃码头（或 🎯）标出塔克停下的地方，再拧发条运行。",
    foolWinBanner: (matched) =>
      matched
        ? "找到反例啦——而且你连出错位置都猜得分毫不差！大人的规则被攻破了！"
        : "成功找到反例！你设计的小河难住了大人的规则！",
    foolSurvivedBanner:
      "这条规则顺利过了河并敲响铜铃！换一种小岛分布或河道长度，继续寻找它的盲点吧。",
    foolUnbreakableBanner:
      "无懈可击的通用规则！它不仅通过了你的小河，还能通过全部 511 条可能的小河——没有任何反例能难住它！",
    ribbitBubble: "*呱—打嗝!*",
    bonkBubble: "*咚!*",
    splashBubble: "*扑通!*",
  },
});

export const OUTCOME_COPY = Object.freeze({
  DELIVERED_TO_BELL: {
    tone: "win",
    en: {
      title: "Ding-ding! Warm pancakes delivered to the brass bell!",
      detail: "Tack stopped dry right beside the dock and handed breakfast one space ahead to the family.",
    },
    hi: {
      title: "टन-टन! गरम पैनकेक पीतल की घंटी तक पहुँच गए!",
      detail: "टैक घाट के ठीक पास सूखा रुका और ठीक आगे परिवार को गरम नाश्ता पकड़ा दिया।",
    },
    zh: {
      title: "叮铃铃！六块热松饼稳稳送达铜铃码头！",
      detail: "塔克干干爽爽地停在码头前一格，向下一格把早餐递给了对岸的一家人。",
    },
  },
  SERVED_TO_FROG: {
    tone: "funny",
    en: {
      title: "The Frog got all six pancakes! (*ribbit-burp!*)",
      detail: "Tack stopped when dry land was next—so he bowed solemnly to the island and fed the frog instead of the bell!",
    },
    hi: {
      title: "मेंढक को सारे छह गरम पैनकेक मिल गए! (*टर्र-डकार!*)",
      detail: "ठीक आगे सूखी ज़मीन देखकर टैक वहीं रुक गया—और उसने घंटी के बजाय मेंढक को गरम नाश्ता परोस दिया!",
    },
    zh: {
      title: "小青蛙独吞了全部六块松饼！（*呱—打嗝！*）",
      detail: "塔克看到下一格是干地就停下了——结果他恭恭敬敬地向小岛鞠躬，把早餐全喂了青蛙！",
    },
  },
  CAUGHT_BY_RESCUE_BOAT: {
    tone: "funny",
    en: {
      title: "Plop! The paper origami rescue boat caught the pancakes!",
      detail: "Tack served one space ahead before reaching the bell dock. Check where his loop stopped!",
    },
    hi: {
      title: "छपाक! कागज़ की बचाव नाव ने गरम पैनकेक लपक लिए!",
      detail: "घंटी तक पहुँचने से पहले ही टैक ने ठीक आगे गरम नाश्ता बढ़ा दिया। देखो लूप कहाँ रुका!",
    },
    zh: {
      title: "噗通！折纸救援小船稳稳接住了松饼！",
      detail: "塔克还没走到铜铃前就向下一格递出了餐盘。快看看循环停在了哪一格！",
    },
  },
  STEPPED_IN_WATER: {
    tone: "warn",
    en: {
      title: "Splash! Wet feet in the rescue ring!",
      detail: "Tack stepped into open water before a plank was laid on that space. Try Rewind to Mistake!",
    },
    hi: {
      title: "छपाक! बिना तख़्ते के पानी में कदम!",
      detail: "ठीक आगे तख़्ता रखने से पहले ही टैक ने खुले पानी में कदम रख दिया। कार्ड का क्रम बदलकर देखो!",
    },
    zh: {
      title: "扑通！塔克踩进水里，坐进了救生圈！",
      detail: "下一格还没铺木板，塔克就先迈步了。点“退回出错处”看看哪张卡排在了前面！",
    },
  },
  BLOCKED_LAY_ON_LAND: {
    tone: "warn",
    en: {
      title: "Bonk! You can’t lay a wooden plank on dry land or the bell!",
      detail: "Tack tried to hammer a bridge board onto solid ground. Use If water is next so he only planks water!",
    },
    hi: {
      title: "ठक! सूखी ज़मीन या घंटी पर तख़्ता नहीं रख सकते!",
      detail: "टैक ने टापू या घाट पर तख़्ता ठोकने की कोशिश की। 'अगर ठीक आगे पानी है' कार्ड आज़माओ!",
    },
    zh: {
      title: "咚！木板撞上了干地！",
      detail: "塔克想往青蛙小岛或铜铃码头上硬铺木板。加上“如果下一格是水”，让他只在河水上铺板吧！",
    },
  },
  BLOCKED_LAY_ON_PLANK: {
    tone: "warn",
    en: {
      title: "Bonk! There is already a plank right ahead!",
      detail: "Tack tried to stack two boards on the same space without stepping onto the first one.",
    },
    hi: {
      title: "ठक! ठीक आगे पहले से एक तख़्ता रखा है!",
      detail: "कदम बढ़ाए बिना टैक ने ठीक आगे उसी जगह दूसरा तख़्ता रखने की कोशिश की।",
    },
    zh: {
      title: "咚！下一格已经铺过木板啦！",
      detail: "塔克还没走上去，又想往下一格叠第二块木板。",
    },
  },
  BUMPED_BELL_DOCK: {
    tone: "warn",
    en: {
      title: "Bump! Tack walked into the bell table instead of serving!",
      detail: "Tack serves one space ahead—he never needs to step onto the bell’s square.",
    },
    hi: {
      title: "धम्म! टैक परोसने के बजाय घंटी की चौकी से टकरा गया!",
      detail: "टैक ठीक आगे परोसता है—उसे घंटी वाले खाने पर कदम रखने की ज़रूरत नहीं है।",
    },
    zh: {
      title: "哎呀！塔克撞上了铜铃餐桌！",
      detail: "塔克能向下一格递出餐盘——站在铜铃前一格就可以端早餐，不用踩上码头。",
    },
  },
  LOOP_LIMIT: {
    tone: "warn",
    en: {
      title: "Dizzy key! Tack spun 32 passes in place without reaching the stop!",
      detail: "Check your loop: did an Otherwise path do nothing on an island so Tack stayed stuck on the same tile?",
    },
    hi: {
      title: "चाबी घूमती रह गई! 32 चक्कर बाद भी टैक आगे नहीं बढ़ा!",
      detail: "देखो कहीं टापू पर 'वरना' रास्ता खाली तो नहीं रह गया जिससे टैक वहीं अटका रहा?",
    },
    zh: {
      title: "发条转晕啦！连续 32 轮原地踏步！",
      detail: "看看循环里面：遇到小岛时，“否则”分支是不是什么也没做，让塔克一直停在原地？",
    },
  },
  STOPPED_WITHOUT_SERVING: {
    tone: "warn",
    en: {
      title: "Tack’s key wound down, still holding the pancakes!",
      detail: "Add a Serve card at the end of the strip so Tack hands the tray across.",
    },
    hi: {
      title: "चाबी ख़त्म हो गई, और गरम पैनकेक टैक के हाथ में ही रह गए!",
      detail: "पट्टी के आख़िर में 'ठीक आगे गरम नाश्ता परोसो' कार्ड जोड़ो।",
    },
    zh: {
      title: "发条停了，塔克还端着松饼没送出去呢！",
      detail: "记得在指令条末尾放一张“向下一格端早餐”卡片。",
    },
  },
});

export const VISITS = Object.freeze([
  {
    id: 1,
    defaultMap: ["W", "B"],
    starterProgram: [{ op: "STEP" }, { op: "LAY" }, { op: "SERVE" }],
    presets: [],
    copy: {
      en: {
        shortTitle: "1. Wet Feet",
        title: "Visit 1 — Wet Feet (Order Matters)",
        story:
          "One water space stands between Tack and the bell. Right now Step comes before Lay a plank. Predict where Tack stops, wind the key, then tap a card to swap the order!",
        question: "Why does Tack stop on the plank instead of stepping onto the bell’s square?",
      },
      hi: {
        shortTitle: "1. गीले पैर",
        title: "पड़ाव 1 — गीले पैर (क्रम का महत्व)",
        story:
          "टैक और घंटी के बीच एक पानी की जगह है। अभी 'कदम बढ़ो' कार्ड 'तख़्ता रखो' से पहले लगा है। पहले रुकने की जगह चुनो, चाबी भरो, फिर क्रम बदलो!",
        question: "टैक घंटी वाले खाने पर चढ़ने के बजाय तख़्ते पर रुककर ही गरम नाश्ता क्यों परोसता है?",
      },
      zh: {
        shortTitle: "1. 湿脚丫",
        title: "第 1 站 — 湿脚丫（顺序很重要）",
        story:
          "塔克和铜铃之间隔着一格河水。现在“向下一格走一步”排在了“在下一格铺木板”之前。先猜塔克停在哪儿、上发条看看，再点选卡片调换顺序！",
        question: "想一想：为什么塔克站在木板上就能送达，不需要踩上铜铃那一格？",
      },
    },
  },
  {
    id: 2,
    defaultMap: ["W", "W", "W", "W", "W", "B"],
    starterProgram: [
      { op: "REPEAT", count: 5, body: [{ op: "LAY" }, { op: "STEP" }] },
      { op: "SERVE" },
    ],
    presets: [
      {
        id: "v2-5w",
        map: ["W", "W", "W", "W", "W", "B"],
        label: { en: "Normal River (5 spaces)", hi: "सामान्य नदी (5 जगह)", zh: "平时河宽（5 格）" },
      },
      {
        id: "v2-8w",
        map: ["W", "W", "W", "W", "W", "W", "W", "W", "B"],
        label: { en: "High Water! (8 spaces)", hi: "बाढ़ का पानी! (8 जगह)", zh: "涨水啦！（8 格）" },
      },
    ],
    copy: {
      en: {
        shortTitle: "2. Five Pairs",
        title: "Visit 2 — Five Pairs & High Water (Counted Loop)",
        story:
          "Five brass rivets span the loop header: each completed Lay + Step pair stamps one rivet shut. Watch it deliver across 5 spaces—then tap High Water! (8 spaces) with the same cards!",
        question: "When the river widens from 5 spaces to 8 and the cards stay untouched, where do the pancakes land?",
      },
      hi: {
        shortTitle: "2. पाँच जोड़े",
        title: "पड़ाव 2 — पाँच जोड़े और बाढ़ का पानी (गिनती वाला लूप)",
        story:
          "लूप के ऊपर 5 पीतल की कीलें हैं: हर पूरा तख़्ता + कदम जोड़ा एक कील बंद करता है। पहले 5 जगह पार करो—फिर बिना कार्ड बदले 'बाढ़ का पानी! (8 जगह)' दबाओ!",
        question: "जब नदी 5 से 8 जगह चौड़ी हो जाती है और नियम वही रहता है, तो गरम पैनकेक कहाँ गिरते हैं?",
      },
      zh: {
        shortTitle: "2. 五对动作",
        title: "第 2 站 — 五颗铜铆钉与涨水（计次循环）",
        story:
          "循环顶上有 5 颗空心铜铆钉：每完成一轮“铺木板 + 走一步”就扣紧一颗。先跑通 5 格小河——然后不改卡片，点击“涨水啦！（8 格）”，猜猜谁会接住松饼！",
        question: "河面从 5 格涨到 8 格、指令卡一动不动时，塔克会在第几格把松饼递出去？",
      },
    },
  },
  {
    id: 3,
    defaultMap: ["W", "W", "W", "W", "W", "W", "W", "W", "B"],
    starterProgram: [
      { op: "REPEAT", count: 5, body: [{ op: "LAY" }, { op: "STEP" }] },
      { op: "SERVE" },
    ],
    presets: [
      {
        id: "v3-8w",
        map: ["W", "W", "W", "W", "W", "W", "W", "W", "B"],
        label: { en: "8 Water Spaces", hi: "8 पानी की जगह", zh: "8 格河水" },
      },
      {
        id: "v3-5w",
        map: ["W", "W", "W", "W", "W", "B"],
        label: { en: "5 Water Spaces", hi: "5 पानी की जगह", zh: "5 格河水" },
      },
      {
        id: "v3-0w",
        map: ["B"],
        label: { en: "0 Water (Bell Right Next!)", hi: "0 पानी (घंटी ठीक आगे!)", zh: "0 格河水（铜铃就在下一格！）" },
      },
    ],
    copy: {
      en: {
        shortTitle: "3. Swelling River",
        title: "Visit 3 — The Swelling River (Until Stopping Rule)",
        story:
          "Changing 5 to 8 only fixes today’s flood. Tap the loop header (Do 5 times in total) to switch it to Until dry land is next—then test the exact same rule on 8 spaces, 5 spaces, AND the 0-water dock!",
        question: "Why does checking the stopping rule BEFORE the first Lay let Tack succeed even when there are 0 water spaces?",
      },
      hi: {
        shortTitle: "3. बढ़ती नदी",
        title: "पड़ाव 3 — बढ़ती-घटती नदी ('आने तक' रुकने का नियम)",
        story:
          "5 को 8 करना सिर्फ़ एक चौड़ाई पर चलता है। लूप के ऊपरी बटन को दबाकर 'ठीक आगे सूखी ज़मीन आने तक' चुनो—और इसे 8 जगह, 5 जगह और 0-पानी पर परखो!",
        question: "पहला तख़्ता रखने से पहले ठीक आगे जाँचने से 0-पानी वाली नदी पर क्या फ़ायदा होता है?",
      },
      zh: {
        shortTitle: "3. 涨落不定的河",
        title: "第 3 站 — 涨落不定的河（条件停止循环）",
        story:
          "把 5 改成 8 只能应付今天的水位。点击循环标题“一共做 5 次”，切换成“直到下一格是干地”——再用同一套卡片试试 8 格、5 格和 0 格河水！",
        question: "为什么在第一轮铺板之前先检查“下一格”，能让塔克在 0 格河水时也稳稳送达铜铃？",
      },
    },
  },
  {
    id: 4,
    defaultMap: ["W", "W", "I", "W", "W", "B"],
    starterProgram: [
      { op: "UNTIL", cond: "DRY_AHEAD", body: [{ op: "LAY" }, { op: "STEP" }] },
      { op: "SERVE" },
    ],
    presets: [
      {
        id: "v4-frog",
        map: ["W", "W", "I", "W", "W", "B"],
        label: { en: "Mid-River Frog Island", hi: "बीच नदी मेंढक टापू", zh: "河心青蛙小岛" },
      },
    ],
    copy: {
      en: {
        shortTitle: "4. Frog’s Breakfast",
        title: "Visit 4 — The Frog Gets Breakfast! (Why Dry Land Lies)",
        story:
          "A grassy island popped up in mid-river with a polite green frog! Wind the key with Until dry land is next and watch who gets all 6 pancakes. Then tap the loop header to try Until the bell is next—what bonks on Space 3?",
        question: "Why did Until dry land feed the frog, while Until the bell bonked a plank onto the grass?",
      },
      hi: {
        shortTitle: "4. मेंढक का नाश्ता",
        title: "पड़ाव 4 — मेंढक खा गया गरम नाश्ता! (सूखी ज़मीन का धोखा)",
        story:
          "बीच नदी में एक हरा टापू और छोटा काँटा लिए मेंढक आ गया है! 'ठीक आगे सूखी ज़मीन आने तक' चलाकर देखो गरम पैनकेक किसे मिलते हैं। फिर 'ठीक आगे घंटी आने तक' बदलकर देखो जगह 3 पर क्या टकराता है!",
        question: "'सूखी ज़मीन आने तक' वाले नियम ने मेंढक को क्यों खिला दिया, और 'घंटी आने तक' वाले नियम ने घास पर तख़्ता क्यों ठोक दिया?",
      },
      zh: {
        shortTitle: "4. 青蛙抢早餐",
        title: "第 4 站 — 青蛙吃掉了松饼！（为什么“干地”会骗人）",
        story:
          "河中央冒出一座草地小岛，上面坐着一只藏着小铜叉的礼貌青蛙！先运行“直到下一格是干地”看看谁吃到了松饼；再点击循环标题换成“直到下一格是铜铃”，看看第 3 格会发生什么碰撞！",
        question: "在同一条河上，“直到下一格是干地”和“直到下一格是铜铃”分别犯了哪两种完全不同的错误？",
      },
    },
  },
  {
    id: 5,
    defaultMap: ["W", "W", "I", "W", "W", "B"],
    starterProgram: [
      { op: "UNTIL", cond: "BELL_AHEAD", body: [{ op: "LAY" }, { op: "STEP" }] },
      { op: "SERVE" },
    ],
    presets: [
      {
        id: "v5-frog",
        map: ["W", "W", "I", "W", "W", "B"],
        label: { en: "Mid-River Island", hi: "बीच नदी टापू", zh: "河心小岛" },
      },
      {
        id: "v5-first",
        map: ["I", "W", "W", "B"],
        label: { en: "Island Near Bank", hi: "किनारे के पास टापू", zh: "近岸小岛" },
      },
      {
        id: "v5-multi",
        map: ["W", "I", "I", "W", "I", "W", "B"],
        label: { en: "Three Islands", hi: "तीन टापू", zh: "三座小岛" },
      },
      {
        id: "v5-zero",
        map: ["B"],
        label: { en: "Zero Water [B]", hi: "शून्य पानी [B]", zh: "零格河水 [B]" },
      },
    ],
    copy: {
      en: {
        shortTitle: "5. Keep the Island",
        title: "Visit 5 — Keep the Island (If / Otherwise Inside a Loop)",
        story:
          "Until the bell is next picks the right finish line, so now Tack needs a choice on each pass: If water is next → Lay a plank & Step; Otherwise → just Step across the frog’s grass! Build it, then test all 511 rivers!",
        question: "Can you also write a second valid rule where Step happens once AFTER the If / Otherwise join?",
      },
      hi: {
        shortTitle: "5. टापू पार करो",
        title: "पड़ाव 5 — टापू भी पार करो (लूप के अंदर अगर / वरना)",
        story:
          "'ठीक आगे घंटी आने तक' सही मंज़िल चुनता है—अब लूप के अंदर चुनाव जोड़ो: अगर ठीक आगे पानी है → तख़्ता रखो और कदम बढ़ो; वरना → सीधे टापू पर कदम बढ़ो! फिर सभी 511 नदियों पर परखो!",
        question: "क्या आप ऐसा दूसरा सही नियम भी बना सकते हैं जिसमें 'कदम बढ़ो' अगर/वरना के बाहर सिर्फ़ एक बार लिखा हो?",
      },
      zh: {
        shortTitle: "5. 跨过青蛙岛",
        title: "第 5 站 — 礼貌跨过青蛙岛（循环里的 如果 / 否则）",
        story:
          "“直到下一格是铜铃”找准了终点，现在给循环里面加上判断：如果下一格是水 → 铺木板并走一步；否则 → 直接迈步走过草地！修好后点“测试全部 511 条河”检验你的通用程序！",
        question: "你还能写出第二种同样满分的排法——只在“如果”里铺木板，把“走一步”放在分支汇合之后吗？",
      },
    },
  },
  {
    id: 6,
    defaultMap: ["W", "W", "I", "W", "W", "B"],
    starterProgram: [
      { op: "LAY" },
      { op: "STEP" },
      {
        op: "UNTIL",
        cond: "BELL_AHEAD",
        body: [
          {
            op: "IF",
            cond: "WATER_AHEAD",
            yes: [{ op: "LAY" }, { op: "STEP" }],
            no: [{ op: "STEP" }],
          },
        ],
      },
      { op: "SERVE" },
    ],
    presets: [],
    copy: {
      en: {
        shortTitle: "6. Fool Grown-Up",
        title: "Visit 6 — Fool the Grown-Up! (Counterexample Maker)",
        story:
          "Now YOU are the river designer! Pick a Grown-Up Rule below (or let Player 1 lock their own strip). Outcome spoilers stay hidden while you reshape the river, predict where Tack fails, and wind the key!",
        question: "Can you inspect a locked rule, find a river that breaks it—or prove it crosses all 511 rivers?",
      },
      hi: {
        shortTitle: "6. बड़ों को हराओ",
        title: "पड़ाव 6 — बड़ों को चकमा दो! (नियम तोड़ने वाली नदी)",
        story:
          "अब आप नदी बनाने वाले हैं! नीचे दिए बड़ों के नियमों में से एक चुनो (या खिलाड़ी 1 का नियम लॉक करो)। टापू रखकर अनुमान लगाओ कि टैक कहाँ अटकेगा, और चाबी भरकर परखो!",
        question: "क्या आप नियम पढ़कर ऐसी सबसे छोटी नदी खोज सकते हैं जहाँ वह टूट जाए—या साबित कर सकते हैं कि वह अटूट है?",
      },
      zh: {
        shortTitle: "6. 难住大人",
        title: "第 6 站 — 难住大人！（反例小河设计器）",
        story:
          "现在轮到你当出题人！挑一条下方的大人规则（或让玩家 1 锁定自编规则）。在隐藏剧透的模式下改造河道、标出你预测的出错位置，拧响发条检验它！",
        question: "读一读被锁定的指令条：你能找出让它露出破绽的最短小河，或者验证它真的无懈可击吗？",
      },
    },
  },
]);

export const GROWNUP_CHALLENGES = Object.freeze([
  {
    id: "grownup-rule-a",
    startMap: ["W", "W", "I", "W", "W", "B"],
    program: [
      { op: "LAY" },
      { op: "STEP" },
      {
        op: "UNTIL",
        cond: "BELL_AHEAD",
        body: [
          {
            op: "IF",
            cond: "WATER_AHEAD",
            yes: [{ op: "LAY" }, { op: "STEP" }],
            no: [{ op: "STEP" }],
          },
        ],
      },
      { op: "SERVE" },
    ],
    label: {
      en: "Grown-Up Rule A · Morning Express",
      hi: "बड़ों का नियम A · सुबह की एक्सप्रेस",
      zh: "大人规则 A · 早班快车",
    },
  },
  {
    id: "grownup-rule-b",
    startMap: ["W", "W", "W", "W", "B"],
    program: [
      { op: "UNTIL", cond: "DRY_AHEAD", body: [{ op: "LAY" }, { op: "STEP" }] },
      { op: "SERVE" },
    ],
    label: {
      en: "Grown-Up Rule B · Dry-Land Stopper",
      hi: "बड़ों का नियम B · सूखी ज़मीन स्टॉप",
      zh: "大人规则 B · 见岸就停",
    },
  },
  {
    id: "grownup-rule-c",
    startMap: ["W", "W", "W", "B"],
    program: [
      {
        op: "UNTIL",
        cond: "BELL_AHEAD",
        body: [
          {
            op: "IF",
            cond: "WATER_AHEAD",
            yes: [{ op: "LAY" }, { op: "STEP" }],
            no: [],
          },
        ],
      },
      { op: "SERVE" },
    ],
    label: {
      en: "Grown-Up Rule C · Water-Only Planker",
      hi: "बड़ों का नियम C · पानी का पुल",
      zh: "大人规则 C · 见水铺板",
    },
  },
  {
    id: "grownup-rule-d",
    startMap: ["W", "I", "W", "B"],
    program: [
      {
        op: "UNTIL",
        cond: "BELL_AHEAD",
        body: [
          {
            op: "IF",
            cond: "WATER_AHEAD",
            yes: [{ op: "LAY" }, { op: "STEP" }],
            no: [{ op: "STEP" }],
          },
        ],
      },
      { op: "SERVE" },
    ],
    label: {
      en: "Grown-Up Rule D · Master Bridge?",
      hi: "बड़ों का नियम D · मास्टर पुल?",
      zh: "大人规则 D · 全能木桥？",
    },
  },
]);

export function spaceLabel(idx, lang) {
  if (lang === "zh") return `第 ${idx + 1} 格`;
  if (lang === "hi") return `जगह ${idx + 1}`;
  return `Space ${idx + 1}`;
}

export function cellName(code, lang) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  if (code === "W") return t.waterWord;
  if (code === "P") return t.plankWord;
  if (code === "I") return t.islandWord;
  if (code === "B") return t.bellWord;
  return "—";
}

export function toPlainSentences(program, lang) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const rows = [];
  const push = (path, indent, text) => {
    rows.push({ line: rows.length + 1, path, indent, text });
  };

  const startText =
    lang === "hi"
      ? "बाएँ किनारे से शुरू करो (6 गरम पैनकेक के साथ)"
      : lang === "zh"
        ? "从左岸出发（端着 6 块热松饼）"
        : "Start on the left bank holding 6 warm pancakes.";
  push("start", 0, startText);

  const walk = (list, prefix, indent) => {
    if (!list || list.length === 0) {
      push(prefix ? `${prefix}.empty` : "empty", indent, t.emptyBranch);
      return;
    }
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const path = prefix ? `${prefix}.${i}` : `${i}`;
      if (c.op === "LAY") push(path, indent, t.cardLay);
      else if (c.op === "STEP") push(path, indent, t.cardStep);
      else if (c.op === "SERVE") push(path, indent, t.cardServe);
      else if (c.op === "REPEAT") {
        push(path, indent, `${t.repeatTotal(c.count)}:`);
        walk(c.body, `${path}.body`, indent + 1);
      } else if (c.op === "UNTIL") {
        push(path, indent, `${c.cond === "BELL_AHEAD" ? t.untilBell : t.untilDry}:`);
        walk(c.body, `${path}.body`, indent + 1);
      } else if (c.op === "IF") {
        push(path, indent, `${c.cond === "WATER_AHEAD" ? t.ifWater : t.ifIsland}:`);
        walk(c.yes, `${path}.yes`, indent + 1);
        if (c.no && c.no.length > 0) {
          push(`${path}.else`, indent, t.elseLabel);
          walk(c.no, `${path}.no`, indent + 1);
        }
      }
    }
  };

  walk(program, "", 0);
  return rows;
}

export function describeSnapshot(snap, lang) {
  const nextLabel = cellName(snap.observedCell, lang);
  const hereLabel =
    snap.pos < 0
      ? (UI_TEXT[lang] || UI_TEXT.en).bankLabel
      : `${spaceLabel(snap.pos, lang)} (${cellName(snap.cells[snap.pos], lang)})`;

  if (snap.outcome) {
    if (lang === "hi") {
      return `कदम ${snap.stepIndex}: टैक की जगह = ${hereLabel} · ठीक आगे = ${nextLabel}`;
    }
    if (lang === "zh") {
      return `第 ${snap.stepIndex} 步：塔克位置 = ${hereLabel} · 下一格 = ${nextLabel}`;
    }
    return `Step ${snap.stepIndex}: Tack at ${hereLabel} · Next inspected = ${nextLabel}`;
  }

  if (snap.phase === "start") {
    if (lang === "hi") return `तैयार: टैक किनारे पर है। ठीक आगे है — ${nextLabel}।`;
    if (lang === "zh") return `准备就绪：塔克站在左岸，下一格是「${nextLabel}」。`;
    return `Ready on the bank: one space ahead (Next) is ${nextLabel}.`;
  }

  if (snap.phase === "test") {
    if (snap.op === "REPEAT") {
      const localDone =
        snap.rivetsByPath && snap.rivetsByPath[snap.activePath] !== undefined
          ? snap.rivetsByPath[snap.activePath]
          : snap.rivetsFilled;
      if (snap.condResult) {
        if (lang === "hi") return `लूप चक्कर ${localDone + 1}: अंदर के कार्ड चलाओ।`;
        if (lang === "zh") return `计次循环第 ${localDone + 1} 轮：开始执行里面的卡片。`;
        return `Counted loop trip ${localDone + 1}: running the cards inside.`;
      }
      if (lang === "hi") return `लूप पूरा हुआ (${localDone} कीलें बंद) — अगले कार्ड पर चलो।`;
      if (lang === "zh") return `计次循环已完成（${localDone} 颗铜铆钉扣紧），继续下一张卡。`;
      return `All ${localDone} counted trips complete — moving past the loop.`;
    }
    if (snap.op === "UNTIL") {
      const ruleName =
        snap.cond === "BELL_AHEAD"
          ? UI_TEXT[lang].untilBell
          : UI_TEXT[lang].untilDry;
      if (snap.condResult) {
        if (lang === "hi") return `जाँच (${ruleName}): ठीक आगे ${nextLabel} है — हाँ, आ गया! लूप यहाँ रुकता है।`;
        if (lang === "zh") return `检查（${ruleName}）：下一格是「${nextLabel}」——满足停止条件，离开循环！`;
        return `Check (${ruleName}): Next is ${nextLabel} — Yes! Exiting the loop.`;
      }
      if (lang === "hi") return `जाँच (${ruleName}): ठीक आगे ${nextLabel} है — अभी नहीं, चक्कर ${snap.passes} चलाओ।`;
      if (lang === "zh") return `检查（${ruleName}）：下一格是「${nextLabel}」——还没到，进入第 ${snap.passes} 轮！`;
      return `Check (${ruleName}): Next is ${nextLabel} — Not yet, starting pass ${snap.passes}.`;
    }
    if (snap.op === "IF") {
      const q =
        snap.cond === "WATER_AHEAD"
          ? UI_TEXT[lang].ifWater
          : UI_TEXT[lang].ifIsland;
      if (snap.condResult) {
        if (lang === "hi") return `सवाल (${q}): ठीक आगे ${nextLabel} है — हाँ वाला रास्ता लिया।`;
        if (lang === "zh") return `判断（${q}）：下一格是「${nextLabel}」——为真，走“是”分支。`;
        return `Question (${q}): Next is ${nextLabel} — Yes, taking the Yes path.`;
      }
      if (lang === "hi") return `सवाल (${q}): ठीक आगे ${nextLabel} है — नहीं, 'वरना' वाला रास्ता लिया।`;
      if (lang === "zh") return `判断（${q}）：下一格是「${nextLabel}」——为假，走“否则”分支。`;
      return `Question (${q}): Next is ${nextLabel} — No, taking the Otherwise path.`;
    }
  }

  if (snap.phase === "action") {
    if (snap.op === "LAY") {
      if (lang === "hi") return `तख़्ता रखा: ठीक आगे जगह ${snap.observedIndex + 1} के पानी पर पुल बन गया।`;
      if (lang === "zh") return `铺木板：在下一格（第 ${snap.observedIndex + 1} 格）河水上架好了木板。`;
      return `Laid a plank onto Space ${snap.observedIndex + 1}.`;
    }
    if (snap.op === "STEP") {
      if (lang === "hi") return `कदम बढ़ाया: टैक जगह ${snap.pos + 1} (${cellName(snap.cells[snap.pos], lang)}) पर आ गया।`;
      if (lang === "zh") return `走一步：塔克踏上了第 ${snap.pos + 1} 格（${cellName(snap.cells[snap.pos], lang)}）。`;
      return `Stepped onto Space ${snap.pos + 1} (${cellName(snap.cells[snap.pos], lang)}).`;
    }
  }

  return "";
}
