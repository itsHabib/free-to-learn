// Handcrafted 6-Chapter Crafting-Interpreters Book Content + Trilingual Front-Door/Lab/Field-Card Copy
// Grounded in Daniel Zingaro (Algorithmic Thinking 2E), Jeremy Kubica (Data Structures & Graph Algorithms
// the Fun Way), and Al Sweigart (The Recursive Book of Recursion).
// Completes the 4-Rung Algorithmic Thinking Wing ("Same Invariant, Four Doors").

export const SYSTEM_MAP_SVG = `<svg viewBox="0 0 360 332" font-family="Georgia, 'Times New Roman', serif">
  <desc>Six-stage Algorithmic Thinking graph: raw inputs enter canonical ring signatures and sliding windows, merge into memoized DAG nodes, expand across product-state vertices and min-heap trees, and converge on a 1-minimal counterexample shrinker.</desc>
  <rect x="0" y="0" width="360" height="332" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">6-Chapter State &amp; Invariant Pipeline</text>
  <circle cx="52" cy="78" r="22" fill="#E9F1FA" stroke="#184E88" stroke-width="2" />
  <text x="52" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="#184E88">1</text>
  <line x1="74" y1="78" x2="146" y2="78" stroke="#1F2328" stroke-width="2" />
  <polygon points="142,73 151,78 142,83" fill="#1F2328" />
  <circle cx="174" cy="78" r="22" fill="#E9F1FA" stroke="#184E88" stroke-width="2" />
  <text x="174" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="#184E88">2</text>
  <line x1="196" y1="78" x2="268" y2="78" stroke="#1F2328" stroke-width="2" />
  <polygon points="264,73 273,78 264,83" fill="#1F2328" />
  <circle cx="296" cy="78" r="22" fill="#FFF4DF" stroke="#7D4908" stroke-width="2" />
  <text x="296" y="83" text-anchor="middle" font-size="15" font-weight="700" fill="#7D4908">3</text>
  <text x="52" y="118" text-anchor="middle" font-size="14.5" fill="#1F2328">Ring Key</text>
  <text x="174" y="118" text-anchor="middle" font-size="14.5" fill="#1F2328">Window</text>
  <text x="296" y="118" text-anchor="middle" font-size="14.5" fill="#1F2328">DP DAG</text>

  <path d="M296 126 C296 156, 52 146, 52 178" fill="none" stroke="#57606A" stroke-width="2" stroke-dasharray="5 4" />
  <polygon points="47,174 57,174 52,183" fill="#57606A" />

  <circle cx="52" cy="208" r="22" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="52" y="213" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33">4</text>
  <line x1="74" y1="208" x2="146" y2="208" stroke="#1F2328" stroke-width="2" />
  <polygon points="142,203 151,208 142,213" fill="#1F2328" />
  <circle cx="174" cy="208" r="22" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="174" y="213" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33">5</text>
  <line x1="196" y1="208" x2="268" y2="208" stroke="#1F2328" stroke-width="2" />
  <polygon points="264,203 273,208 264,213" fill="#1F2328" />
  <circle cx="296" cy="208" r="22" fill="#FCEBEC" stroke="#9E1C23" stroke-width="2" />
  <text x="296" y="213" text-anchor="middle" font-size="15" font-weight="700" fill="#9E1C23">6</text>
  <text x="52" y="248" text-anchor="middle" font-size="14.5" fill="#1F2328">V×2^K</text>
  <text x="174" y="248" text-anchor="middle" font-size="14.5" fill="#1F2328">Min-Heap</text>
  <text x="296" y="248" text-anchor="middle" font-size="14.5" fill="#1F2328">Shrinker</text>

  <rect x="20" y="270" width="320" height="46" rx="8" fill="#FFFFFF" stroke="#165B33" stroke-width="1.5" />
  <text x="180" y="298" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33">Output: 1-Page Algorithmic Field Card</text>
</svg>`;

export const UI_STRINGS = {
  en: {
    backWing: "← Algorithmic Thinking Wing",
    eyebrow: "Rung 4 · Ages 15+ & Adults · Interactive Book & Terminal Lab",
    bookTitle: "Algorithmic Thinking Lab",
    bookSubtitle: "Signatures, State Graphs & Shrinking Counterexamples",
    whyHeading: "Why Build This?",
    whyPitch: [
      "An incident router stalls comparing 50,000 rotated telemetry packets pairwise (1.25 billion checks), a game bot gets stranded behind a locked vault door because visited[room] forgot it picked up a key, and an engineer wastes an afternoon staring at a 40-event crash log. All three failures share one root cause: the code modeled the wrong state.",
      "These exact mechanisms power Postgres hash joins, chemical & topology canonicalizers, positive-latency burst monitors, query-optimizer dynamic programming tables, capability-state pathfinders, and property-based test shrinkers. No puzzle tricks—just explicit state representations and invariants you can prove.",
    ],
    startCta: "Start Chapter 1 →",
    jumpCardCta: "1-Page Field Card ↓",
    buildHeading: "What You'll Build & Walk Away Knowing",
    buildItems: [
      "An O(N) canonical rotation-and-reflection ring deduplicator and a <= 2N monotonic sliding-window scanner.",
      "A memoized directed acyclic graph (DAG) scheduler that collapses duplicate recursive calls and reconstructs lexicographically earliest picks.",
      "A product-state (room, keysMask) breadth-first search, a binary min-heap Dijkstra router with stale-entry guards, and a 1-minimal counterexample shrinker connected directly to Rung 2 Tack's River codes.",
      "A printable 1-Page Algorithmic Field Card assembled from your own end-of-chapter engineering decisions.",
    ],
    mapHeading: "System Territory & Table of Contents",
    mapCaption: "Every chapter replaces one naive scan or false state shortcut with a verifiable invariant.",
    englishProseNote: "",
    labBadge: "Interactive Invariant Lab",
    step1Heading: "Step 1 · Commit Your Unaided Prediction",
    lockedTraceNotice: "Commit an unaided prediction above first to unlock the live step-by-step trace and first divergent decision.",
    step2Heading: "Step 2 · Replay Trace & Flip One Variable Live",
    stepPrev: "← Step",
    stepNext: "Step →",
    stepReset: "Reset",
    flipPrefix: "Live Invariant Toggle:",
    codeLangJs: "JavaScript",
    codeLangPy: "Python",
    firstDivergenceLabel: "First Divergent Decision:",
    guideHeading: "End-of-Chapter Guiding Engineering Questions",
    guideSub: "Lock each decision to update your 1-Page Algorithmic Field Card below.",
    saveToCardBtn: "Lock Answer into Field Card",
    savedBadge: "Saved to Field Card ✓",
    bridgeHeading: "Cross-Rung Counterexample Bridge (Rung 2 Tack's River → Rung 4 Shrinker)",
    bridgeIntro:
      "Paste any Rung 2 RIVER1-<map>-<cards> share code (or load a saved Tack's River bookmark) to inspect a 7-year-old's frog-island trick as an adult state-transition trace and shrink it to a 1-minimal counterexample.",
    bridgeLoadSaved: "Load Saved Bookmark",
    bridgeRunBtn: "Trace & Shrink River",
    fieldCardEyebrow: "Accumulating Engineering Artifact · 6 Chapters, 1 Sheet",
    fieldCardTitle: "1-Page Algorithmic Field Card",
    fieldCardLead:
      "Complete the guiding questions at the end of Chapters 1–6 to lock each row with your verified decision rule, or print and export this reference card offline.",
    fieldColChapter: "Mechanism",
    fieldColTrap: "Naive Failure Trap",
    fieldColInvariant: "Locked Invariant & Production Rule",
    fieldColStatus: "Status",
    statusLocked: "Verified ✓",
    statusPending: "Default (answer Ch guide to customize)",
    printCardBtn: "Print 1-Page Field Card",
    copyCardBtn: "Copy Markdown Card",
    copiedCardMsg: "Copied Field Card Markdown to clipboard.",
    cliFooterTitle: "Continue in the Native Offline Terminal Studio",
    cliFooterBody:
      "Pair this book with ./ftl learn algo-thinking, ./ftl exam algo-thinking --part a, and ./ftl jam algo-thinking --case case-1.",
  },
  hi: {
    backWing: "← एल्गोरिदमिक सोच विंग (पायदान 1–4)",
    eyebrow: "पायदान 4 · उम्र 15+ और वयस्क · इंटरैक्टिव किताब और टर्मिनल लैब",
    bookTitle: "एल्गोरिदमिक थिंकिंग लैब",
    bookSubtitle: "कैनोनिकल सिग्नेचर, स्टेट ग्राफ़ और सबसे छोटे काउंटरएग्ज़ाम्पल",
    whyHeading: "इसे क्यों बनाएँ?",
    whyPitch: [
      "50,000 घूमे हुए टेलीमेट्री पैकेट्स की आपस में तुलना करते हुए राउटर अटक जाता है (1.25 अरब जाँचें), visited[room] की अधूरी याददाश्त के कारण गेम बॉट चाबी लेकर भी दरवाज़े के पीछे फँस जाता है, और 40-इवेंट क्रैश लॉग में असली बग छिप जाता है। तीनों गलतियों की जड़ एक ही है: अधूरा स्टेट मॉडल।",
      "यही सटीक इंजन Postgres हैश-जॉइन, केमिकल और ग्राफ़-टोपोलॉजी कैनोनिकल सिग्नेचर, पॉज़िटिव-लेटेंसी बर्स्ट मॉनिटर, क्वेरी ऑप्टिमाइज़र DP तालिका, कैपेबिलिटी-स्टेट पाथफ़ाइंडर और प्रॉपर्टी-टेस्ट श्रिंकर चलाते हैं। यहाँ कोई रटने वाली पहेली नहीं—केवल साफ़ स्टेट और पक्के इनवेरिएंट हैं।",
    ],
    startCta: "अध्याय 1 शुरू करें →",
    jumpCardCta: "1-पेज फ़ील्ड कार्ड ↓",
    buildHeading: "आप क्या बनाएँगे और क्या सीखकर निकलेंगे",
    buildItems: [
      "O(N) रोटेशन+रिफ़्लेक्शन रिंग सिग्नेचर इंजन और <= 2N मोनोटोनिक टू-पॉइंटर विंडो स्कैनर।",
      "मेमोइज़्ड DAG शेड्यूलर जो दोहराए गए रिकर्शन कॉल्स को समेटता है और सबसे पहला शेड्यूल चुनता है।",
      "प्रोडक्ट-स्टेट (room, keysMask) BFS, बाइनरी मिन-हीप Dijkstra राउटर, और पायदान 2 (Tack's River) से जुड़ा 1-मिनिमल काउंटरएग्ज़ाम्पल श्रिंकर।",
      "अध्यायों के प्रश्नों से तैयार होने वाला प्रिंट-योग्य 1-पेज एल्गोरिदमिक फ़ील्ड कार्ड।",
    ],
    mapHeading: "सिस्टम मानचित्र और विषय-सूची",
    mapCaption: "हर अध्याय एक धीमी खोज या अधूरे स्टेट को पक्के इनवेरिएंट से बदलता है।",
    englishProseNote:
      "नोट: शीर्षक, विषय-सूची, इंटरैक्टिव लैब बटन और 1-पेज फ़ील्ड कार्ड हिन्दी में हैं; अध्याय का विस्तृत तकनीकी गद्य और कोड अंग्रेज़ी में रखा गया है।",
    labBadge: "इंटरैक्टिव इनवेरिएंट लैब",
    step1Heading: "चरण 1 · बिना संकेत पहले अपना अनुमान चुनें",
    lockedTraceNotice: "लाइव स्टेप-बाय-स्टेप ट्रेस और पहला अंतर देखने के लिए पहले ऊपर अपना अनुमान लॉक करें।",
    step2Heading: "चरण 2 · ट्रेस चलाएँ और लाइव कोड में एक बदलाव करें",
    stepPrev: "← पिछला कदम",
    stepNext: "अगला कदम →",
    stepReset: "रीसेट",
    flipPrefix: "लाइव इनवेरिएंट स्विच:",
    codeLangJs: "JavaScript",
    codeLangPy: "Python",
    firstDivergenceLabel: "पहला निर्णायक अंतर:",
    guideHeading: "अध्याय के मार्गदर्शक इंजीनियरिंग प्रश्न",
    guideSub: "अपना निर्णय लॉक करें ताकि नीचे आपका 1-पेज एल्गोरिदमिक फ़ील्ड कार्ड अपडेट हो जाए।",
    saveToCardBtn: "फ़ील्ड कार्ड में सेव करें",
    savedBadge: "फ़ील्ड कार्ड में सुरक्षित ✓",
    bridgeHeading: "क्रॉस-पायदान काउंटरएग्ज़ाम्पल ब्रिज (पायदान 2 Tack's River → पायदान 4)",
    bridgeIntro:
      "पायदान 2 का कोई भी RIVER1-<map>-<cards> कोड पेस्ट करें या सेव बुकमार्क लोड करें और देखें कि मेंढक-टापू वाली चाल कैसे सबसे छोटे काउंटरएग्ज़ाम्पल में सिकुड़ती है।",
    bridgeLoadSaved: "सेव बुकमार्क लोड करें",
    bridgeRunBtn: "ट्रेस और श्रिंक चलाएँ",
    fieldCardEyebrow: "संचित इंजीनियरिंग दस्तावेज़ · 6 अध्याय, 1 पन्ना",
    fieldCardTitle: "1-पेज एल्गोरिदमिक फ़ील्ड कार्ड",
    fieldCardLead:
      "अध्याय 1–6 के प्रश्नों के उत्तर लॉक करके इस प्रिंट-योग्य संदर्भ कार्ड को पूरा करें या Markdown में कॉपी करें।",
    fieldColChapter: "तंत्र (Mechanism)",
    fieldColTrap: "सामान्य गलती",
    fieldColInvariant: "पक्का इनवेरिएंट नियम",
    fieldColStatus: "स्थिति",
    statusLocked: "सत्यापित ✓",
    statusPending: "डिफ़ॉल्ट (अध्याय प्रश्न से अपडेट करें)",
    printCardBtn: "1-पेज फ़ील्ड कार्ड प्रिंट करें",
    copyCardBtn: "Markdown कार्ड कॉपी करें",
    copiedCardMsg: "फ़ील्ड कार्ड Markdown कॉपी हो गया।",
    cliFooterTitle: "ऑफ़लाइन टर्मिनल स्टूडियो में अभ्यास जारी रखें",
    cliFooterBody:
      "टर्मिनल में ./ftl learn algo-thinking, ./ftl exam algo-thinking --part a, और ./ftl jam algo-thinking --case case-1 चलाएँ।",
  },
  zh: {
    backWing: "← 算法思维馆（全部四阶）",
    eyebrow: "第 4 阶 · 15 岁+ 与成人 · 互动书与终端实验室",
    bookTitle: "算法思维实验室",
    bookSubtitle: "规范签名、状态图与最小反例收缩",
    whyHeading: "为什么要造这台机器？",
    whyPitch: [
      "告警路由器在两两比对 50,000 个旋转遥测环时卡死（12.5 亿次比较），游戏机器人捡到钥匙却因 visited[room] 撒谎而被困在门外，工程师对着 40 条崩溃日志找不到根因。这三个故障其实死于同一个病因：状态建模错了。",
      "同样的核心机制驱动着 Postgres 哈希连接、分子与拓扑同构规范器、正延迟突发监测器、查询优化器动态规划表、带权限状态寻路引擎以及属性测试反例收缩器。不靠刷题套路，只靠可验证的状态表示与不变量。",
    ],
    startCta: "开始第 1 章 →",
    jumpCardCta: "一页速查卡 ↓",
    buildHeading: "你将亲手构建并带走的能力",
    buildItems: [
      "O(N) 旋转+翻转规范签名去重器，以及 <= 2N 次指针移动的单调滑动窗口扫描器。",
      "将指数级重复递归折叠为有向无环图（DAG）并重建字典序最早方案的记忆化调度器。",
      "乘积状态 (room, keysMask) 广度优先搜索、带过期条目守卫的最小堆 Dijkstra 路由器，以及直连第 2 阶 Tack 小河代码的 1-极小反例收缩器。",
      "由你在每章末尾锁定的工程判断自动汇总生成的一页式可打印《算法实战速查卡》。",
    ],
    mapHeading: "系统全景图与章节目录",
    mapCaption: "每一章都用一个可证明的不变量替换一种平方级扫描或错误的状态捷径。",
    englishProseNote:
      "提示：导览、目录、互动实验控件与一页速查卡已切换为简体中文；六章深度技术正文与代码保持英文原版。",
    labBadge: "互动不变量实验室",
    step1Heading: "第 1 步 · 无提示先提交你的独立预测",
    lockedTraceNotice: "请先在上方提交你的独立预测，随后即可解锁逐帧状态回放与首个分歧决策点。",
    step2Heading: "第 2 步 · 逐步回放并实时翻转一个关键变量",
    stepPrev: "← 上一步",
    stepNext: "下一步 →",
    stepReset: "重置",
    flipPrefix: "实时不变量开关：",
    codeLangJs: "JavaScript",
    codeLangPy: "Python",
    firstDivergenceLabel: "首个分歧决策点：",
    guideHeading: "章末工程引导问题",
    guideSub: "锁定你的工程判断，自动写入下方的一页《算法实战速查卡》。",
    saveToCardBtn: "锁定并写入速查卡",
    savedBadge: "已写入速查卡 ✓",
    bridgeHeading: "跨阶反例桥接器（第 2 阶 Tack 小河 → 第 4 阶极小反例收缩）",
    bridgeIntro:
      "粘贴任意第 2 阶 RIVER1-<map>-<cards> 分享码（或加载本地保存的小河书签），把 7 岁孩子的青蛙小岛反例翻译为状态机轨迹并自动收缩到 1-极小反例。",
    bridgeLoadSaved: "加载已存书签",
    bridgeRunBtn: "追踪并收缩小河反例",
    fieldCardEyebrow: "渐进式工程产出物 · 六章浓缩为一页",
    fieldCardTitle: "一页算法实战速查卡",
    fieldCardLead: "完成第 1–6 章末尾的引导问题以定制每一行决策准则，支持离线打印或复制 Markdown。",
    fieldColChapter: "核心机制",
    fieldColTrap: "朴素实现陷阱",
    fieldColInvariant: "锁定不变量与生产准则",
    fieldColStatus: "状态",
    statusLocked: "已验证 ✓",
    statusPending: "默认准则（完成章末问题可定制）",
    printCardBtn: "打印一页速查卡",
    copyCardBtn: "复制 Markdown 速查卡",
    copiedCardMsg: "已复制速查卡 Markdown。",
    cliFooterTitle: "在本地离线终端工作室继续实战",
    cliFooterBody:
      "在终端运行 ./ftl learn algo-thinking、./ftl exam algo-thinking --part a 与 ./ftl jam algo-thinking --case case-1。",
  },
};

export const CHAPTERS = [
  {
    id: "chapter-1",
    num: 1,
    codeLabel: "Ch. 01",
    title: {
      en: "Canonical Signatures vs. O(N²) Pair Scans",
      hi: "कैनोनिकल सिग्नेचर बनाम O(N²) जोड़ी-जाँच",
      zh: "规范签名 vs. O(N²) 两两扫描",
    },
    tocBlurb: {
      en: "Collapse 1.25 billion pairwise ring checks into 50,000 O(N) rotation-and-reflection hash lookups.",
      hi: "1.25 अरब जोड़ी-तुलनाओं को 50,000 तेज़ O(N) हैश लुकअप में बदलें।",
      zh: "用旋转+翻转字典序最小签名把 12.5 亿次比对降为 50,000 次哈希查找。",
    },
    bookAnchor: "Grounded in Daniel Zingaro (Algorithmic Thinking 2E, Ch. 1 Snowflakes) · 4-Rung Habit 1: Representation",
    openingParagraphs: [
      "Suppose an edge collector receives 50,000 four-spoke telemetry rings. It must flag identical physical loops. Comparing every pair takes 1.25 billion checks. Instead, compute one canonical signature per ring across its rotation and reflection equivalence class. Inserting each signature into a hash table finishes in 50,000 steps.",
      "Trace R0 = [1, 2, 4, 3], R1 = [1, 4, 2, 3], and R2 = [3, 4, 2, 1]. Check all four rotations and four reversed reflections. Both R0 and mirrored R2 map to smallest key \"1,2,4,3\", catching duplicate pair [0, 2] immediately.",
    ],
    workedFigureSvg: `<svg viewBox="0 0 360 292" font-family="Georgia, 'Times New Roman', serif">
  <desc>Geometric diagram of two 4-spoke circular rings R0 [1,2,4,3] and mirrored-and-rotated R2 [3,4,2,1] separated by a mirror-and-turn axis, both mapping via arrows into shared hash bucket 1,2,4,3.</desc>
  <rect x="0" y="0" width="360" height="292" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">Ch 1 · Two Mirrored 4-Spoke Rings</text>
  <!-- Left Ring R0 [1,2,4,3] clockwise N,E,S,W -->
  <circle cx="88" cy="112" r="38" fill="none" stroke="#184E88" stroke-width="2.5" />
  <circle cx="88" cy="74" r="13" fill="#FFFFFF" stroke="#184E88" stroke-width="1.8" />
  <text x="88" y="79" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">1</text>
  <circle cx="126" cy="112" r="13" fill="#FFFFFF" stroke="#184E88" stroke-width="1.8" />
  <text x="126" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">2</text>
  <circle cx="88" cy="150" r="13" fill="#FFFFFF" stroke="#184E88" stroke-width="1.8" />
  <text x="88" y="155" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">4</text>
  <circle cx="50" cy="112" r="13" fill="#FFFFFF" stroke="#184E88" stroke-width="1.8" />
  <text x="50" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">3</text>
  <text x="88" y="182" text-anchor="middle" font-size="14.5" font-weight="700" fill="#184E88">R0 [1,2,4,3]</text>

  <!-- Mirror + quarter-turn axis -->
  <line x1="180" y1="54" x2="180" y2="172" stroke="#9E1C23" stroke-width="2" stroke-dasharray="5 4" />
  <text x="180" y="48" text-anchor="middle" font-size="14.5" fill="#9E1C23">mirror + 90°</text>

  <!-- Right Ring R2 [3,4,2,1] reflected -->
  <circle cx="272" cy="112" r="38" fill="none" stroke="#7D4908" stroke-width="2.5" />
  <circle cx="272" cy="74" r="13" fill="#FFFFFF" stroke="#7D4908" stroke-width="1.8" />
  <text x="272" y="79" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">3</text>
  <circle cx="310" cy="112" r="13" fill="#FFFFFF" stroke="#7D4908" stroke-width="1.8" />
  <text x="310" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">4</text>
  <circle cx="272" cy="150" r="13" fill="#FFFFFF" stroke="#7D4908" stroke-width="1.8" />
  <text x="272" y="155" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">2</text>
  <circle cx="234" cy="112" r="13" fill="#FFFFFF" stroke="#7D4908" stroke-width="1.8" />
  <text x="234" y="117" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">1</text>
  <text x="272" y="182" text-anchor="middle" font-size="14.5" font-weight="700" fill="#7D4908">R2 [3,4,2,1]</text>

  <!-- Converging hash arrows into shared canonical bucket -->
  <path d="M96 190 L152 224" stroke="#165B33" stroke-width="2.2" />
  <polygon points="147,226 156,227 152,219" fill="#165B33" />
  <path d="M264 190 L208 224" stroke="#165B33" stroke-width="2.2" />
  <polygon points="208,219 204,227 213,226" fill="#165B33" />

  <rect x="44" y="228" width="272" height="48" rx="8" fill="#E8F5EC" stroke="#165B33" stroke-width="1.8" />
  <text x="180" y="257" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33" font-family="ui-monospace, Menlo, monospace">Bucket &quot;1,2,4,3&quot; → [0, 2]</text>
</svg>`,
    workedCaption: "Worked trace: R0 and mirrored R2 collide in bucket \"1,2,4,3\" without scanning pairs.",
    lab: {
      kind: "signature",
      rings: [
        [2, 5, 1, 4],
        [1, 5, 2, 3],
        [4, 1, 5, 2],
        [2, 4, 5, 1],
      ],
      scenarioSummary: "Input rings: #0 [2,5,1,4], #1 [1,5,2,3], #2 [4,1,5,2], #3 [2,4,5,1]",
      predictionPrompt:
        "With rotation-ONLY hashing (allowReflection = false), what duplicatePair and distinctBuckets will the scanner report on the 4 rings above?",
      choices: [
        { id: "A", text: "duplicatePair: [0, 2], distinctBuckets: 3" },
        { id: "B", text: "duplicatePair: [0, 3], distinctBuckets: 3" },
        { id: "C", text: "duplicatePair: null, distinctBuckets: 4" },
      ],
      correctChoice: "C",
      predictionWhy:
        "Ring #2 [4,1,5,2] is the mirror reversal of #0 [2,5,1,4], so rotation-only gives #0 key \"1,4,2,5\" and #2 key \"1,5,2,4\"—missing the duplicate completely! Ring #3 [2,4,5,1] places 1 opposite 4 rather than adjacent to 4, so it is genuinely distinct under both rotation and reflection. Flip allowReflection = true below to watch #2 snap into bucket \"1,4,2,5\" and detect pair [0, 2].",
      flipOffLabel: "allowReflection = false (Bug: rotation only)",
      flipOnLabel: "allowReflection = true (Fix: full dihedral D_k)",
      jsOff: `function ringKey(r, allowReflection = false) {
  let best = null;
  for (let s = 0; s < r.length; s++) {
    const fwd = r.map((_, i) => r[(s + i) % r.length]).join(",");
    if (best === null || fwd < best) best = fwd;
    // Bug: reflection disabled, mirrored rings split buckets
  }
  return best;
}`,
      jsOn: `function ringKey(r, allowReflection = true) {
  let best = null;
  for (let s = 0; s < r.length; s++) {
    const fwd = r.map((_, i) => r[(s + i) % r.length]).join(",");
    const rev = r.map((_, i) => r[(s - i + r.length) % r.length]).join(",");
    for (const cand of allowReflection ? [fwd, rev] : [fwd])
      if (best === null || cand < best) best = cand;
  }
  return best;
}`,
      pyOff: `def ring_key(r, allow_reflection=False):
    k = len(r)
    cands = [tuple(r[(s + i) % k] for i in range(k)) for s in range(k)]
    # Bug: mirrored orientation omitted
    return min(cands)`,
      pyOn: `def ring_key(r, allow_reflection=True):
    k = len(r)
    cands = [tuple(r[(s + i) % k] for i in range(k)) for s in range(k)]
    if allow_reflection:
        cands += [tuple(r[(s - i) % k] for i in range(k)) for s in range(k)]
    return min(cands)`,
    },
    deepDiveParagraphs: [
      "A canonical signature needs two properties: completeness and soundness. Completeness means every equivalent ring yields the exact same key. Soundness means non-equivalent rings never collide. Sorting digits like [1, 2, 3, 4] is complete for rotations and reflections, yet it breaks soundness. Ring [1, 3, 2, 4] has different spoke adjacency, yet it sorts to [1, 2, 3, 4] and creates a false duplicate.",
      "Minimizing across all k rotations and k reflections preserves spoke adjacency. Each ring takes only O(k²) work. Across N = 50,000 four-spoke rings, total runtime stays linear in N instead of quadratic.",
    ],
    fourRungAside:
      "Same Invariant, Four Doors: In Rung 1 Moon Café, a child checks one spoon per bowl [1,1,1] before serving; here, we normalize symmetry before hashing so equivalent rings share one bucket.",
    guideQuestions: [
      {
        id: "ch1-q1",
        prompt:
          "Why does sorting a ring's spoke values (e.g. ring.slice().sort().join(',')) fail as a canonical signature even though rotated and reflected duplicates share the same sorted digits?",
        conceptAnchors: ["soundness", "completeness", "adjacency", "false duplicate"],
        options: [
          {
            label: "Sorting violates soundness: non-equivalent four-spoke rings like [1,2,4,3] and [1,4,2,3] have different cyclic spoke adjacency yet collide on the exact same sorted key.",
            cardRule: "Canonical key = min over 2k rotations + reflections (never multiset sort, which breaks adjacency soundness).",
          },
          {
            label: "Sorting violates completeness because reversing a mirrored ring alters its numeric spoke values on flip.",
            cardRule: "Check spoke multiset equality first, then verify cyclic adjacency.",
          },
          {
            label: "Sorting increases runtime across N four-spoke rings to quadratic O(N²).",
            cardRule: "Avoid per-ring sorting to prevent quadratic pair comparisons.",
          },
        ],
        bestIndex: 0,
        synthesis:
          "Sorting preserves multiset completeness but destroys cyclic adjacency soundness, merging genuinely distinct topologies into false collisions.",
      },
      {
        id: "ch1-q2",
        prompt:
          "If hardware sensors bolt each ring face-up so physical flipping is impossible—only clockwise rotation can occur—how must your canonical signature generator change?",
        conceptAnchors: ["equivalence class", "rotations", "reflections", "soundness"],
        options: [
          {
            label: "Keep mirror reflections enabled anyway because folding a larger symmetry group into fewer hash buckets saves memory without ever producing false duplicate collisions on chiral hardware.",
            cardRule: "Always fold reflections into ring keys regardless of physical symmetry.",
          },
          {
            label: "Minimize over the k forward rotations only; including reflections when flipping is impossible merges distinct chiral twins.",
            cardRule: "Match the key generator strictly to the domain's true equivalence group (k rotations if oriented, 2k if flippable).",
          },
          {
            label: "Fall back to pairwise O(N²) scanning because canonical keys require reflection.",
            cardRule: "Use O(N) canonical keys for D_k rings and pairwise scans for C_k rings.",
          },
        ],
        bestIndex: 1,
        synthesis:
          "Your canonicalizer must match the exact symmetry group of the problem: over-normalizing merges distinct oriented objects, while under-normalizing splits duplicates.",
      },
    ],
    fieldCardRow: {
      slotId: "ch1",
      aspect: {
        en: "1 · Canonical Signature",
        hi: "1 · कैनोनिकल सिग्नेचर",
        zh: "1 · 规范签名去重",
      },
      naiveTrap: "O(N²) pairwise comparison or unsound multiset sort()",
      defaultInvariant:
        "Normalize each item to the lexicographically smallest member of its exact symmetry group (2k rotations + reflections) for O(N) Map lookup.",
    },
  },

  {
    id: "chapter-2",
    num: 2,
    codeLabel: "Ch. 02",
    title: {
      en: "Monotonic Sliding Windows & Loop Invariants",
      hi: "मोनोटोनिक स्लाइडिंग विंडो और लूप इनवेरिएंट",
      zh: "单调滑动窗口与循环不变量",
    },
    tocBlurb: {
      en: "Find shortest threshold bursts in <= 2N pointer moves—and prove why one negative delta breaks it.",
      hi: "<= 2N पॉइंटर चालों में सबसे छोटी विंडो खोजें और देखें कि नेगेटिव संख्या इसे क्यों तोड़ती है।",
      zh: "在 <= 2N 次指针移动内锁定最短达标窗口，并构造打破单调性的负数反例。",
    },
    bookAnchor: "Grounded in Zingaro & Kubica Loop Invariants · 4-Rung Habit 2: Stopping Loops & Boundaries",
    openingParagraphs: [
      "Consider positive packet latencies nums = [4, 7, 2, 9, 5] and burst threshold target = 11. We want the shortest contiguous window with sum >= 11. Scanning all pairs takes O(N²). A two-pointer window keeps one loop invariant: every start index before left already recorded its shortest valid window. That holds because all entries are strictly positive.",
      "Trace it step by step. At right = 1, [4, 7] sums to 11 (minLen = 2), so left advances to 1. At right = 3, [7, 2, 9] shrinks to [2, 9] = 11 in <= 2N pointer moves.",
    ],
    workedFigureSvg: `<svg viewBox="0 0 360 284" font-family="Georgia, 'Times New Roman', serif">
  <desc>Array tape [4, 7, 2, 9, 5] with green bracket spanning [0..1] = 11 and blue bracket spanning [2..3] = 11, illustrating monotonic forward-only left and right pointers versus negative-number counterexample [6, -4, 11].</desc>
  <rect x="0" y="0" width="360" height="284" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">Ch 2 · Array Tape &amp; Sliding Calipers</text>
  <text x="16" y="46" font-size="14.5" fill="#57606A">target = 11 · pointers move right &lt;= 2N times</text>

  <!-- 5 array cells -->
  <rect x="25" y="76" width="56" height="46" rx="6" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="53" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2328">4</text>
  <rect x="87" y="76" width="56" height="46" rx="6" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="115" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2328">7</text>
  <rect x="149" y="76" width="56" height="46" rx="6" fill="#E9F1FA" stroke="#184E88" stroke-width="2" />
  <text x="177" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2328">2</text>
  <rect x="211" y="76" width="56" height="46" rx="6" fill="#E9F1FA" stroke="#184E88" stroke-width="2" />
  <text x="239" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2328">9</text>
  <rect x="273" y="76" width="56" height="46" rx="6" fill="#FFFFFF" stroke="#D0C8B8" stroke-width="1.5" />
  <text x="301" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#57606A">5</text>

  <!-- Upper caliper [0..1] = 11 -->
  <path d="M28 70 V60 H140 V70" fill="none" stroke="#165B33" stroke-width="2.2" />
  <text x="84" y="144" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">[4,7]=11 (len 2)</text>

  <!-- Lower caliper [2..3] = 11 -->
  <path d="M152 128 V138 H264 V128" fill="none" stroke="#184E88" stroke-width="2.2" />
  <text x="232" y="164" text-anchor="middle" font-size="14.5" font-weight="700" fill="#184E88">[2,9]=11 (len 2)</text>

  <!-- Forward pointer arrow -->
  <line x1="36" y1="184" x2="316" y2="184" stroke="#1F2328" stroke-width="2" />
  <polygon points="312,179 322,184 312,189" fill="#1F2328" />
  <text x="180" y="204" text-anchor="middle" font-size="14.5" fill="#1F2328">left &amp; right never back up when nums[i] &gt; 0</text>

  <rect x="20" y="218" width="320" height="50" rx="8" fill="#FCEBEC" stroke="#9E1C23" stroke-width="1.5" />
  <text x="180" y="249" text-anchor="middle" font-size="14.5" font-weight="700" fill="#9E1C23" font-family="ui-monospace, Menlo, monospace">Break: [6, -4, 11] halts before [11]</text>
</svg>`,
    workedCaption: "Worked trace: positive entries guarantee shrinking left never hides a shorter future window.",
    lab: {
      kind: "window",
      nums: [3, 4, 5, 2, 7, 5],
      target: 12,
      scenarioSummary: "Input latencies: [3, 4, 5, 2, 7, 5], threshold target = 12",
      predictionPrompt:
        "If the shrink condition has an off-by-one bug (`while (sum > target)` instead of `sum >= target`), what shortest window does it return on `[3, 4, 5, 2, 7, 5]` for `target = 12`?",
      choices: [
        { id: "A", text: "minLen: 2, range: [4, 5]" },
        { id: "B", text: "minLen: 3, range: [2, 4]" },
        { id: "C", text: "minLen: null, range: null" },
      ],
      correctChoice: "B",
      predictionWhy:
        "Both `[3, 4, 5]` and `[7, 5]` hit `sum === 12` right on the boundary! Strict `sum > 12` refuses to shrink or record either exact-threshold window, returning length 3 (`[5, 2, 7]`, sum 14) instead of optimal length 2 (`[7, 5]`). Flip `sum >= target` below to watch `[4, 5]` lock in 11 pointer moves.",
      flipOffLabel: "while (sum > target)  (Bug: strict > misses boundary)",
      flipOnLabel: "while (sum >= target) (Fix: inclusive threshold)",
      jsOff: `let left = 0, sum = 0, best = Infinity;
for (let right = 0; right < nums.length; right++) {
  sum += nums[right];
  while (sum > target) { // Bug: misses exact sum === target
    best = Math.min(best, right - left + 1);
    sum -= nums[left++];
  }
}`,
      jsOn: `let left = 0, sum = 0, best = Infinity;
for (let right = 0; right < nums.length; right++) {
  sum += nums[right];
  while (sum >= target) { // Invariant: all nums[i] > 0
    best = Math.min(best, right - left + 1);
    sum -= nums[left++];
  }
}`,
      pyOff: `left = total = 0
for right, x in enumerate(nums):
    total += x
    while total > target:  # Bug: skips exact boundary
        best = min(best, right - left + 1)
        total -= nums[left]; left += 1`,
      pyOn: `left = total = 0
for right, x in enumerate(nums):
    total += x
    while total >= target:  # Valid when all nums[i] > 0
        best = min(best, right - left + 1)
        total -= nums[left]; left += 1`,
    },
    deepDiveParagraphs: [
      "Why is discarding left permanently safe? Suppose [left..right] first reaches sum >= target. Because every number is positive, advancing right only creates longer windows. Thus left never needs to be revisited. Both left++ and right++ move forward at most N times, capping total work at 2N.",
      "Now inject one negative delta: nums = [5, -4, 10] with target = 10. At right = 2, total sum is 11 >= 10 (len = 3). Dropping 5 lowers the sum to 6 < 10 and stops the loop early. It never crosses -4 to find [10] (len = 1)! Negative entries break monotonic sums and require a monotonic prefix-sum deque.",
    ],
    fourRungAside:
      "Same Invariant, Four Doors: Rung 2's Swelling River taught why fixed `Repeat 5` breaks when width changes and why `Until bell_ahead` checks the boundary before every step; Ch 2 proves the two-pointer stopping boundary mathematically.",
    guideQuestions: [
      {
        id: "ch2-q1",
        prompt:
          "On `nums = [5, -4, 10]` with `target = 10`, why does the standard `while (sum >= target)` two-pointer loop fail to discover the 1-element window `[10]`?",
        conceptAnchors: ["negative", "monotonic", "prefix-sum deque", "5, -4, 10"],
        options: [
          {
            label: "Negative deltas cause IEEE-754 integer underflow inside the outer pointer loop, preventing right from advancing to index 2 unless negative latency entries are clamped to zero first.",
            cardRule: "Clamp negative latency deltas to zero before running a two-pointer scan.",
          },
          {
            label: "The inner shrink loop executes more than 2N iterations whenever any array element carries a negative sign.",
            cardRule: "Cap while-loop iterations at 2N when scanning signed deltas.",
          },
          {
            label: "At right = 2 (sum 11), dropping 5 leaves [-4, 10] (sum 6 < 10), halting the while loop before left crosses -4 to reach [10].",
            cardRule: "Require strictly positive weights (nums[i] > 0) for two-pointer sum shrinking; switch to a monotonic prefix-sum deque if negative deltas exist.",
          },
        ],
        bestIndex: 2,
        synthesis:
          "Negative elements destroy sum monotonicity: dropping `-4` *increases* window sum, so stopping as soon as `sum < target` prematurely hides `[10]`.",
      },
      {
        id: "ch2-q2",
        prompt:
          "Why does a nested `while (sum >= target)` inside a `for (right = 0..N-1)` loop execute in `O(N)` time rather than `O(N²)` on positive inputs?",
        conceptAnchors: ["2N", "left++", "right++", "never needs to be revisited"],
        options: [
          {
            label: "Monotonicity: left and right only increment from 0 to N, capping total moves at <= 2N.",
            cardRule: "Prove O(N) amortized bounds via potential/monotonic counters: left++ <= N and right++ <= N => <= 2N operations.",
          },
          {
            label: "Because the inner while loop can execute at most one single left-pointer shrink step during each outer right-pointer iteration across the array.",
            cardRule: "Limit inner shrink steps to one per outer right advance.",
          },
          {
            label: "Because random positive latency distributions guarantee an expected window width of O(log N), keeping inner shrink work sub-linear even though worst-case positive inputs still take O(N²).",
            cardRule: "Rely on average-case window length O(log N) for linear throughput.",
          },
        ],
        bestIndex: 0,
        synthesis:
          "An individual iteration can shrink `left` many steps, but `left` never moves backward—so across the entire scan `left` advances at most `N` times.",
      },
    ],
    fieldCardRow: {
      slotId: "ch2",
      aspect: {
        en: "2 · Monotonic Window",
        hi: "2 · मोनोटोनिक विंडो",
        zh: "2 · 单调滑动窗口",
      },
      naiveTrap: "Off-by-one `>` boundary or running two-pointer shrink on negative deltas",
      defaultInvariant:
        "Verify nums[i] > 0 monotonicity first, test inclusive `sum >= target`, and bound runtime by monotonic pointer increments (<= 2N moves).",
    },
  },

  {
    id: "chapter-3",
    num: 3,
    codeLabel: "Ch. 03",
    title: {
      en: "Recursion Trees Collapsing into Memoization & DP",
      hi: "रिकर्शन ट्री से मेमोइज़ेशन और DP DAG",
      zh: "递归树折叠为记忆化 DAG 与动态规划",
    },
    tocBlurb: {
      en: "Turn exponential 0/1 branching trees into O(N · B) DAG tables and reconstruct exact lex-first schedules.",
      hi: "दोहराए गए रिकर्शन सब-ट्री को मेमोइज़्ड DAG तालिका में समेटें।",
      zh: "消除重复 (idx, rem) 子树调用并确定性重建字典序最早的最优方案。",
    },
    bookAnchor: "Grounded in Daniel Zingaro (Ch. 2–3) & Al Sweigart (Recursive Book of Recursion) · 4-Rung Habit 3: Branching & Subproblems",
    openingParagraphs: [
      "An incident responder has budget B = 4 slots and four tasks: T0(2,5), T1(2,5), T2(1,3), and T3(1,2). Unmemoized recursion branches on skip versus take at every task. It makes 27 calls because \"skip T0, take T1\" and \"take T0, skip T1\" both hit state (idx = 2, rem = 2). Naive code re-solves that suffix twice.",
      "Memoization caches each (idx, rem) pair in a lookup table. The tree collapses into a 16-state directed acyclic graph (DAG) and picks lexicographically earliest schedule [0, 1] (gain = 10).",
    ],
    workedFigureSvg: `<svg viewBox="0 0 360 296" font-family="Georgia, 'Times New Roman', serif">
  <desc>Comparison between a branching recursion tree duplicating node (2,2) and a diamond memoized DAG where skip-T0-take-T1 and take-T0-skip-T1 merge into one shared (idx=2, rem=2) vertex.</desc>
  <rect x="0" y="0" width="360" height="296" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">Ch 3 · Tree Split vs. Diamond DP DAG</text>
  <text x="16" y="46" font-size="14.5" fill="#57606A">Two prefixes converge on shared suffix (2, 2)</text>

  <!-- Root (0, 4) -->
  <rect x="132" y="58" width="96" height="34" rx="17" fill="#FFFFFF" stroke="#1F2328" stroke-width="2" />
  <text x="180" y="80" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328" font-family="ui-monospace, Menlo, monospace">(0, rem=4)</text>

  <!-- Left & Right edges from root -->
  <line x1="154" y1="92" x2="86" y2="128" stroke="#184E88" stroke-width="2" />
  <line x1="206" y1="92" x2="274" y2="128" stroke="#7D4908" stroke-width="2" />
  <text x="92" y="112" text-anchor="middle" font-size="14.5" fill="#184E88">skip T0</text>
  <text x="268" y="112" text-anchor="middle" font-size="14.5" fill="#7D4908">take T0</text>

  <!-- Level 1 nodes -->
  <rect x="30" y="128" width="104" height="34" rx="17" fill="#E9F1FA" stroke="#184E88" stroke-width="1.8" />
  <text x="82" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="#184E88" font-family="ui-monospace, Menlo, monospace">(1, rem=4)</text>

  <rect x="226" y="128" width="104" height="34" rx="17" fill="#FFF4DF" stroke="#7D4908" stroke-width="1.8" />
  <text x="278" y="150" text-anchor="middle" font-size="15" font-weight="700" fill="#7D4908" font-family="ui-monospace, Menlo, monospace">(1, rem=2)</text>

  <!-- Diamond convergence into shared DAG state (2, 2) -->
  <line x1="96" y1="162" x2="158" y2="202" stroke="#165B33" stroke-width="2.4" />
  <polygon points="152,204 162,205 158,196" fill="#165B33" />
  <line x1="264" y1="162" x2="202" y2="202" stroke="#165B33" stroke-width="2.4" />
  <polygon points="202,196 198,205 208,204" fill="#165B33" />
  <text x="94" y="190" text-anchor="middle" font-size="14.5" fill="#165B33">take T1</text>
  <text x="266" y="190" text-anchor="middle" font-size="14.5" fill="#165B33">skip T1</text>

  <rect x="112" y="204" width="136" height="38" rx="19" fill="#E8F5EC" stroke="#165B33" stroke-width="2.4" />
  <text x="180" y="228" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33" font-family="ui-monospace, Menlo, monospace">(2, rem=2) ×1</text>

  <text x="180" y="272" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">27 tree calls → 16 DAG states · pick [0, 1]</text>
</svg>`,
    workedCaption: "Worked trace: caching `(idx, rem)` folds duplicate subtrees from 27 calls down to 16 unique states.",
    lab: {
      kind: "dp",
      budget: 4,
      items: [
        { cost: 2, gain: 5 },
        { cost: 2, gain: 5 },
        { cost: 2, gain: 5 },
        { cost: 1, gain: 2 },
        { cost: 1, gain: 2 },
      ],
      scenarioSummary: "Budget = 4 · Tasks: #0(2,5), #1(2,5), #2(2,5), #3(1,2), #4(1,2)",
      predictionPrompt:
        "On these 5 tasks with budget 4, three pairs (`[0,1]`, `[0,2]`, `[1,2]`) tie at `maxGain = 10`. If tie-breaking forgets equal-gain comparison (`take.gain > skip.gain` only), which schedule wins and how many naive calls collapse into unique `(idx, rem)` states?",
      choices: [
        { id: "A", text: "Buggy tie-break picks [1, 2]; 44 naive calls collapse into 19 unique memo states" },
        { id: "B", text: "Buggy tie-break picks [0, 1]; 32 naive calls collapse into 32 unique memo states" },
        { id: "C", text: "Buggy tie-break picks [0, 3, 4]; 44 naive calls collapse into 10 unique memo states" },
      ],
      correctChoice: "A",
      predictionWhy:
        "Because `solve(idx + 1, rem)` (skipping item 0) runs first and already reaches `gain = 10` via `[1, 2]`, strict `take.gain > skip.gain` rejects taking item 0 on a 10-vs-10 tie! Meanwhile, 44 unmemoized calls (`1+2+4+7+11+19`) collapse into just 19 unique `(idx, rem)` states. Flip `lexTieBreak = true` below to watch `[0, 1]` win deterministically.",
      flipOffLabel: "lexTieBreak = false (Bug: strict > drops earlier index on ties)",
      flipOnLabel: "lexTieBreak = true  (Fix: lex-earliest [idx, ...sub] wins ties)",
      jsOff: `function solve(idx, rem) {
  const key = idx + ":" + rem;
  if (memo.has(key)) return memo.get(key);
  if (idx === items.length) return { gain: 0, pick: [] };
  let best = solve(idx + 1, rem);
  if (items[idx].cost <= rem) {
    const sub = solve(idx + 1, rem - items[idx].cost);
    const take = { gain: items[idx].gain + sub.gain, pick: [idx, ...sub.pick] };
    if (take.gain > best.gain) best = take; // Bug: loses [0,1] to [1,2]
  }
  return memo.set(key, best).get(key);
}`,
      jsOn: `function solve(idx, rem) {
  const key = idx + ":" + rem;
  if (memo.has(key)) return memo.get(key);
  if (idx === items.length) return { gain: 0, pick: [] };
  let best = solve(idx + 1, rem);
  if (items[idx].cost <= rem) {
    const sub = solve(idx + 1, rem - items[idx].cost);
    const take = { gain: items[idx].gain + sub.gain, pick: [idx, ...sub.pick] };
    if (take.gain > best.gain || (take.gain === best.gain && cmp(take.pick, best.pick) < 0)) best = take;
  }
  return memo.set(key, best).get(key);
}`,
      pyOff: `def solve(idx, rem):
    if (idx, rem) in memo: return memo[(idx, rem)]
    if idx == len(items): return (0, [])
    best = solve(idx + 1, rem)
    if items[idx].cost <= rem:
        g, pick = solve(idx + 1, rem - items[idx].cost)
        cand = (items[idx].gain + g, [idx] + pick)
        if cand[0] > best[0]: best = cand  # Bug: tie drops idx
    memo[(idx, rem)] = best; return best`,
      pyOn: `def solve(idx, rem):
    if (idx, rem) in memo: return memo[(idx, rem)]
    if idx == len(items): return (0, [])
    best = solve(idx + 1, rem)
    if items[idx].cost <= rem:
        g, pick = solve(idx + 1, rem - items[idx].cost)
        cand = (items[idx].gain + g, [idx] + pick)
        if cand[0] > best[0] or (cand[0] == best[0] and cand[1] < best[1]):
            best = cand
    memo[(idx, rem)] = best; return best`,
    },
    deepDiveParagraphs: [
      "What belongs inside a memoization key? Include only the coordinates that constrain future choices. Keying by idx alone is wrong because rem = 2 and rem = 0 allow different tasks. Putting the chosen-prefix history inside idx:rem:prefix breaks DAG merging and explodes back to O(2^N) keys!",
      "Lexicographic tie-breaking also exhibits optimal substructure. Prepending idx to two suffixes preserves their lexicographic order. Because item gains are positive gain >= 1, any tied skip suffix starts at some j >= idx + 1. Thus taking idx wins immediately because idx < j.",
    ],
    fourRungAside:
      "Same Invariant, Four Doors: Rung 2's `If water_ahead / Else` split one river step into two clean branches; Ch 3 chains `N` binary forks and merges every branch that lands on the same `(idx, rem)` coordinates.",
    guideQuestions: [
      {
        id: "ch3-q1",
        prompt:
          "What happens if an engineer keys the memo table by `idx:rem:chosenIndices.join(',')` instead of `idx:rem`?",
        conceptAnchors: ["chosen-prefix", "idx:rem", "O(2^N)", "merging"],
        options: [
          {
            label: "It corrupts maxGain totals whenever two distinct prefixes arrive at the same task index with equal remaining budget, causing downstream suffix gains to be added into the memo cache twice.",
            cardRule: "Exclude history from DP keys solely to prevent wrong gain totals.",
          },
          {
            label: "maxGain stays right, but distinct prefixes at (idx, rem) miss the cache, restoring O(2^N).",
            cardRule: "Include ONLY future-constraining state (idx, rem) in the DP key; history prefixes prevent DAG merging and restore O(2^N) blowup.",
          },
          {
            label: "It cuts peak memory usage in half by eliminating suffix pick array allocations and storing reconstruction metadata directly inside V8's internal string intern pool.",
            cardRule: "Store full chosen history inside the DP key to save reconstruction time.",
          },
        ],
        bestIndex: 1,
        synthesis:
          "A DP state is a Markov boundary: once `(idx, rem)` is fixed, *how* you spent earlier budget cannot change which suffix of `idx..N-1` is optimal.",
      },
      {
        id: "ch3-q2",
        prompt:
          "When items all have positive gain (`gain >= 1`) and `skip = solve(idx + 1, rem)` ties in total gain with `take = [idx, ...sub]`, why does `take` always win a lexicographically-earliest index tie-break?",
        conceptAnchors: ["optimal substructure", "idx < j", "positive gain", "lexicographic"],
        options: [
          {
            label: "Because taking `idx` always yields fewer total items than skipping `idx`.",
            cardRule: "Break DP gain ties by choosing the schedule with fewest items.",
          },
          {
            label: "Because `solve(idx + 1, rem - cost)` visits fewer recursive states than `solve(idx + 1, rem)` during memoization.",
            cardRule: "Break DP ties by selecting whichever branch hit the memo cache first.",
          },
          {
            label: "Because positive gains imply any tied `skip` schedule is non-empty with `skip.pick[0] >= idx + 1 > idx`, making `take` (`[idx, ...]`) lexicographically smaller at position 0.",
            cardRule: "For deterministic lex-earliest DP reconstruction with gain > 0, prefer `take` over `skip` on equal gain (`idx < skip[0]`).",
          },
        ],
        bestIndex: 2,
        synthesis:
          "With positive item gains, a tied `skip` schedule of `gain > 0` must contain at least one index `j >= idx + 1`, so `[idx, ...]` wins immediately at the first element `idx < j`.",
      },
    ],
    fieldCardRow: {
      slotId: "ch3",
      aspect: {
        en: "3 · Memoized DP Key",
        hi: "3 · मेमोइज़्ड DP कुंजी",
        zh: "3 · 记忆化状态键",
      },
      naiveTrap: "Under-keying (`idx` only) or over-keying (`idx:rem:prefix` → O(2^N))",
      defaultInvariant:
        "Key memo tables strictly on minimal future-affecting coordinates `(idx, rem)` and break equal-gain ties deterministically via optimal substructure.",
    },
  },

  {
    id: "chapter-4",
    num: 4,
    codeLabel: "Ch. 04",
    title: {
      en: "State-Space BFS Where visited[node] Lies",
      hi: "स्टेट-स्पेस BFS: जब visited[node] झूठ बोले",
      zh: "状态空间 BFS：当 visited[node] 撒谎时",
    },
    tocBlurb: {
      en: "Lift graph vertices from `room` to `(room, keysMask)` when backtracking with new capability is optimal.",
      hi: "चाबी या स्थिति बदलने पर नोड को (room, keysMask) में उठाकर सही सबसे छोटा रास्ता खोजें।",
      zh: "当携带新钥匙折返是唯一最短路时，将顶点提升为乘积状态 (room, keysMask)。",
    },
    bookAnchor: "Grounded in Daniel Zingaro (Knight/State BFS) & Jeremy Kubica (Graph Algorithms the Fun Way) · 4-Rung Habit 4: Search & State",
    openingParagraphs: [
      "Picture a 4-room vault starting at Room 0 with goal Room 3. Corridors 0 ↔ 1 are open, and Room 1 holds Key 1. Door 0 → 2 requires Key 1, while 2 → 3 is open. Naive BFS marks visited[0] = true at start and walks 0 → 1. It then refuses 1 → 0 because visited[0] is true, falsely reporting null!",
      "Room 0 empty-handed (0, 0) and Room 0 holding Key 1 (0, 1) are different vertices. Lifting state to (room, keysMask) finds (0,0) → (1,1) → (0,1) → (2,1) → (3,1) in 4 steps.",
    ],
    workedFigureSvg: `<svg viewBox="0 0 360 300" font-family="Georgia, 'Times New Roman', serif">
  <desc>Top row shows room-only graph where 1-&gt;0 hits red X at visited[0]; bottom row shows lifted product-state vertices (0,0)-&gt;(1,1)-&gt;(0,1)-&gt;(2,1)-&gt;(3,1) reaching Goal 3 in 4 hops.</desc>
  <rect x="0" y="0" width="360" height="300" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">Ch 4 · Room Graph vs. Lifted (v, mask)</text>

  <!-- Top: Room-only visited[0] trap -->
  <text x="16" y="54" font-size="14.5" font-weight="700" fill="#9E1C23">Room-only visited[0] blocks return with key:</text>
  <circle cx="56" cy="92" r="20" fill="#FCEBEC" stroke="#9E1C23" stroke-width="2" />
  <text x="56" y="97" text-anchor="middle" font-size="15" font-weight="700" fill="#9E1C23">0</text>
  <path d="M76 84 H146" stroke="#1F2328" stroke-width="2" />
  <polygon points="142,79 151,84 142,89" fill="#1F2328" />
  <circle cx="172" cy="92" r="20" fill="#FFF4DF" stroke="#7D4908" stroke-width="2" />
  <text x="172" y="97" text-anchor="middle" font-size="15" font-weight="700" fill="#7D4908">1+k</text>
  <path d="M152 102 H84" stroke="#9E1C23" stroke-width="2" stroke-dasharray="4 3" />
  <text x="114" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="#9E1C23">✗ seen[0]</text>

  <circle cx="288" cy="92" r="20" fill="#FFFFFF" stroke="#D0C8B8" stroke-width="2" stroke-dasharray="4 3" />
  <text x="288" y="97" text-anchor="middle" font-size="15" fill="#57606A">2→3</text>

  <!-- Bottom: Lifted (room, mask) 5-vertex path -->
  <text x="16" y="164" font-size="14.5" font-weight="700" fill="#165B33">Product-state (room, mask) unlocks 0→2:</text>
  <rect x="14" y="184" width="54" height="36" rx="8" fill="#FFFFFF" stroke="#165B33" stroke-width="1.8" />
  <text x="41" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1F2328">0,0</text>
  <line x1="68" y1="202" x2="82" y2="202" stroke="#165B33" stroke-width="2" />

  <rect x="82" y="184" width="54" height="36" rx="8" fill="#FFF4DF" stroke="#7D4908" stroke-width="1.8" />
  <text x="109" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="#7D4908">1,1</text>
  <line x1="136" y1="202" x2="150" y2="202" stroke="#165B33" stroke-width="2" />

  <rect x="150" y="184" width="54" height="36" rx="8" fill="#E8F5EC" stroke="#165B33" stroke-width="2.2" />
  <text x="177" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">0,1</text>
  <line x1="204" y1="202" x2="218" y2="202" stroke="#165B33" stroke-width="2" />

  <rect x="218" y="184" width="54" height="36" rx="8" fill="#E8F5EC" stroke="#165B33" stroke-width="1.8" />
  <text x="245" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">2,1</text>
  <line x1="272" y1="202" x2="286" y2="202" stroke="#165B33" stroke-width="2" />

  <rect x="286" y="184" width="58" height="36" rx="8" fill="#E8F5EC" stroke="#165B33" stroke-width="2.4" />
  <text x="315" y="207" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">3,1</text>

  <text x="180" y="256" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">(0,1) ≠ (0,0) · 4 unit hops · |V| × 2^K states</text>
</svg>`,
    workedCaption: "Worked trace: revisiting Room 0 with `mask = 1` is progress, not a cycle.",
    lab: {
      kind: "state_bfs",
      spec: {
        kind: "state_bfs",
        rooms: 5,
        roomKeys: [0, 1, 2, 0, 0],
        edges: [
          [0, 1, 0],
          [1, 0, 0],
          [0, 2, 1],
          [2, 0, 0],
          [0, 4, 3],
          [2, 3, 0],
          [3, 4, 0],
        ],
        goal: 4,
      },
      scenarioSummary:
        "5 Rooms (Goal = 4) · Room 1 has Key 1, Room 2 has Key 2 · Edges: 0↔1(open), 0→2(needs Key 1), 2→0(open), 0→4(needs Keys 1+2 = mask 3), 2→3→4(open)",
      predictionPrompt:
        "Compare `visited[room]` vs. product-state `(room, keysMask)` on this 5-room vault: what step counts do naive `visited[room]` and true `(room, keysMask)` BFS report to reach Room 4?",
      choices: [
        { id: "A", text: "Naive visited[room]: null · Product-state (room, mask): 5 steps" },
        { id: "B", text: "Naive visited[room]: 6 steps · Product-state (room, mask): 3 steps" },
        { id: "C", text: "Naive visited[room]: null · Product-state (room, mask): null" },
      ],
      correctChoice: "A",
      predictionWhy:
        "At step 1, the explorer enters Room 1 and picks up Key 1 (`mask = 1`), but `1 → 0` is blocked by `visited[0] = true`, stranding naive BFS with `null`! Lifting state to `(room, keysMask)` walks `(0,0) → (1,1) → (0,1) → (2,3) → (0,3) → (4,3)` (or `(2,3) → (3,3) → (4,3)`) in exactly `5` unit hops.",
      flipOffLabel: "stateKey = `${v}`            (Bug: room-only visited)",
      flipOnLabel: "stateKey = `${v}:${nextMask}` (Fix: product-state BFS)",
      jsOff: `const seen = new Set(["0"]);
const q = [[0, roomKeys[0], 0]];
for (let h = 0; h < q.length; h++) {
  const [u, mask, steps] = q[h];
  if (u === goal) return steps;
  for (const [v, req] of adj[u]) {
    if ((mask & req) === req && !seen.has(String(v))) { // Bug!
      seen.add(String(v));
      q.push([v, mask | roomKeys[v], steps + 1]);
    }
  }
}`,
      jsOn: `const start = roomKeys[0], seen = new Set(["0:" + start]);
const q = [[0, start, 0]];
for (let h = 0; h < q.length; h++) {
  const [u, mask, steps] = q[h];
  if (u === goal) return steps;
  for (const [v, req] of adj[u]) {
    const next = mask | roomKeys[v], key = v + ":" + next;
    if ((mask & req) === req && !seen.has(key)) { seen.add(key); q.push([v, next, steps + 1]); }
  }
}`,
      pyOff: `seen = {0}
q = deque([(0, room_keys[0], 0)])
while q:
    u, mask, d = q.popleft()
    if u == goal: return d
    for v, req in adj[u]:
        if (mask & req) == req and v not in seen:  # Bug!
            seen.add(v); q.append((v, mask | room_keys[v], d + 1))`,
      pyOn: `seen = {(0, room_keys[0])}
q = deque([(0, room_keys[0], 0)])
while q:
    u, mask, d = q.popleft()
    if u == goal: return d
    for v, req in adj[u]:
        nxt = mask | room_keys[v]
        if (mask & req) == req and (v, nxt) not in seen:
            seen.add((v, nxt)); q.append((v, nxt, d + 1))`,
    },
    deepDiveParagraphs: [
      "Whenever traversal collects keys or permissions, a physical room ID is no longer a full vertex. The real graph is the product V × State. Every legal step still costs 1 hop, so a FIFO queue on (room, keysMask) finds the shortest path.",
      "Always audit your state budget up front. With |V| rooms and K binary keys in a bitmask, keysMask spans 2^K values, giving |V| · 2^K states. Six keys across 1,000 rooms is 64,000 states. Forty keys hits 2^40 and requires pruning instead.",
    ],
    fourRungAside:
      "Same Invariant, Four Doors: Rung 1's Moon Bus refuses to roll until `Kit_in AND drum_in`, and Rung 3's Crystal Pad tracks `(pos, prevPos)` to block standing-still exploits—both lift state so the rule stops lying.",
    guideQuestions: [
      {
        id: "ch4-q1",
        prompt:
          "Instead of `visited[room]`, a teammate proposes deleting `visited` altogether and capping BFS at `|V| - 1` steps (the simple-path bound). Why does that fail even on our 4-room key vault?",
        conceptAnchors: ["4 steps", "|V| · 2^K", "product", "FIFO"],
        options: [
          {
            label: "FIFO queues lose layer-by-layer shortest-path ordering whenever `visited` is omitted, exploring deep corridors first.",
            cardRule: "Convert state graphs to spanning trees before running BFS.",
          },
          {
            label: "Because `0 → 1 → 0 → 2 → 3` traverses 6 directed corridors on our 4-room vault.",
            cardRule: "Cap unvisited BFS depth at `|V| + 2` edges.",
          },
          {
            label: "Capping depth at `|V| - 1 = 3` cuts off our valid `4`-step path `0 → 1 → 0 → 2 → 3` (up to `|V| · 2^K - 1`), while uncapped BFS without `visited` loops `0 ↔ 1` forever if the goal is unreachable and branches exponentially on general cyclic vaults.",
            cardRule: "Never drop `visited` or cap steps at `|V| - 1`; deduplicate on the exact product state `(node, capabilityMask)`.",
          },
        ],
        bestIndex: 2,
        synthesis:
          "On our 4-room vault, capping depth at `|V| - 1 = 3` truncates the valid `4`-step route `0 → 1 → 0 → 2 → 3`, while uncapped BFS without `visited` never terminates when a goal is unreachable (looping `0 ↔ 1` forever) and explodes exponentially on general cyclic graphs.",
      },
      {
        id: "ch4-q2",
        prompt:
          "With `R` rooms, `E` corridors, and `K` collectable boolean keys stored in an integer bitmask, how many product states can BFS enqueue in the worst case?",
        conceptAnchors: ["|V| · 2^K", "bitmask", "2^K", "states"],
        options: [
          {
            label: "At most `R + 2^K` total states because room coordinates and collected key bitmasks are stored in two separate, non-interacting hash tables.",
            cardRule: "Bound state-space BFS memory by `O(|V| + 2^K)`.",
          },
          {
            label: "At most `R · 2^K` states (`E · 2^K` edges), fast for `K <= 10` while `K = 40` needs pruning.",
            cardRule: "Audit `|V| × 2^K` product-state cardinality up front before committing to bitmask BFS.",
          },
          {
            label: "At most `R · K!` states because bitwise OR inside `mask | roomKeys[v]` records the exact permutation sequence in which keys were collected across every intermediate corridor.",
            cardRule: "Include key-collection permutation order inside the bitmask.",
          },
        ],
        bestIndex: 1,
        synthesis:
          "Bitwise OR (`mask | roomKeys[v]`) forgets the permutation order in which keys were picked up, collapsing `K!` orders into `2^K` bitmasks (`R · 2^K` states).",
      },
    ],
    fieldCardRow: {
      slotId: "ch4",
      aspect: {
        en: "4 · Product-State BFS",
        hi: "4 · प्रोडक्ट-स्टेट BFS",
        zh: "4 · 乘积状态图 BFS",
      },
      naiveTrap: "Marking `visited[node]` when edges depend on keys, parity, or cooldowns",
      defaultInvariant:
        "Lift vertices to `(node, capabilityMask)` using order-independent bitmasks, and verify `|V| × 2^K` fits memory before search.",
    },
  },

  {
    id: "chapter-5",
    num: 5,
    codeLabel: "Ch. 05",
    title: {
      en: "Binary Heaps & Weighted Dijkstra (When Fewest Hops Loses)",
      hi: "बाइनरी हीप और वेटेड Dijkstra (जब कम कदम महँगे पड़ें)",
      zh: "二叉最小堆与加权 Dijkstra（当最少跳数落败时）",
    },
    tocBlurb: {
      en: "Replace hop-counting FIFO queues with min-heap priority extraction and stale-entry guards.",
      hi: "कम हॉप्स के धोखे से बचें—मिन-हीप और stale-entry गार्ड से सबसे सस्ता रास्ता लॉक करें।",
      zh: "用最小堆优先级弹出与 `d > dist[u]` 过期守卫锁定非负权图的最短路。",
    },
    bookAnchor: "Grounded in Jeremy Kubica (Data Structures & Graph Algorithms the Fun Way) & Zingaro Ch. 4 · 4-Rung Habit 4: Cost & Frontiers",
    openingParagraphs: [
      "Suppose Node 0 has a 1-hop link 0 → 3 costing 18 ms. It also has a 3-hop fiber path 0 → 1 (2) → 2 (2) → 3 (1) costing 5 ms. Unweighted FIFO BFS settles Node 3 on the first hop at cost = 18. Fewest hops pays 3.6× too much!",
      "Dijkstra orders the frontier in a binary min-heap by cumulative cost. It pops (0,0), (1,2), (2,4), and (3,5) first. Later it skips stale entry (3,18) using if (d > dist[u]) continue.",
    ],
    workedFigureSvg: `<svg viewBox="0 0 360 298" font-family="Georgia, 'Times New Roman', serif">
  <desc>Weighted 4-node router graph showing heavy 1-hop top arc 0-&gt;3 (cost 18) versus 3-hop bottom path 0-&gt;1-&gt;2-&gt;3 (cost 2+2+1 = 5), paired with a binary min-heap popping (3,5) ahead of stale (3,18).</desc>
  <rect x="0" y="0" width="360" height="298" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">Ch 5 · Weighted Graph &amp; Min-Heap</text>

  <!-- Direct heavy 1-hop arc 0 -> 3 (cost 18) -->
  <path d="M52 104 Q180 34 308 104" fill="none" stroke="#9E1C23" stroke-width="2.4" stroke-dasharray="6 4" />
  <text x="180" y="58" text-anchor="middle" font-size="15" font-weight="700" fill="#9E1C23">1 hop: +18 ms (BFS trap)</text>

  <!-- 3-hop cheap fiber path 0 -> 1 -> 2 -> 3 (2 + 2 + 1 = 5) -->
  <line x1="72" y1="122" x2="124" y2="152" stroke="#165B33" stroke-width="2.6" />
  <line x1="160" y1="158" x2="204" y2="158" stroke="#165B33" stroke-width="2.6" />
  <line x1="240" y1="152" x2="290" y2="122" stroke="#165B33" stroke-width="2.6" />
  <text x="90" y="154" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">+2</text>
  <text x="182" y="150" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">+2</text>
  <text x="272" y="154" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33">+1</text>

  <!-- 4 router nodes -->
  <circle cx="52" cy="114" r="20" fill="#FFFFFF" stroke="#1F2328" stroke-width="2" />
  <text x="52" y="119" text-anchor="middle" font-size="15" font-weight="700" fill="#1F2328">0</text>
  <circle cx="142" cy="158" r="19" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="142" y="163" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33">1</text>
  <circle cx="222" cy="158" r="19" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="222" y="163" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33">2</text>
  <circle cx="308" cy="114" r="20" fill="#E8F5EC" stroke="#165B33" stroke-width="2.5" />
  <text x="308" y="119" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33">3</text>

  <!-- Mini binary heap at bottom -->
  <line x1="180" y1="220" x2="112" y2="256" stroke="#1F2328" stroke-width="1.8" />
  <line x1="180" y1="220" x2="248" y2="256" stroke="#9E1C23" stroke-width="1.8" stroke-dasharray="4 3" />
  <rect x="134" y="196" width="92" height="32" rx="16" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="180" y="217" text-anchor="middle" font-size="14.5" font-weight="700" fill="#165B33" font-family="ui-monospace, Menlo, monospace">pop (3, 5)</text>

  <rect x="46" y="248" width="116" height="32" rx="16" fill="#E9F1FA" stroke="#184E88" stroke-width="1.5" />
  <text x="104" y="269" text-anchor="middle" font-size="14.5" fill="#184E88">dist[3] = 5</text>

  <rect x="194" y="248" width="132" height="32" rx="16" fill="#FCEBEC" stroke="#9E1C23" stroke-width="1.5" />
  <text x="260" y="269" text-anchor="middle" font-size="14.5" fill="#9E1C23">skip (3, 18)</text>
</svg>`,
    workedCaption: "Worked trace: min-heap pops `(3, 5)` before `(3, 18)` and discards `(3, 18)` on sight.",
    lab: {
      kind: "dijkstra",
      spec: {
        kind: "dijkstra",
        nodes: 5,
        edges: [
          [0, 4, 18],
          [0, 1, 2],
          [0, 2, 6],
          [1, 2, 2],
          [2, 3, 1],
          [3, 4, 1],
          [1, 4, 9],
        ],
        goal: 4,
      },
      scenarioSummary:
        "Nodes 0..4 (Goal = 4) · Edges: 0→4(18), 0→1(2), 0→2(6), 1→2(2), 2→3(1), 3→4(1), 1→4(9)",
      predictionPrompt:
        "Compare unweighted hop-BFS vs. min-heap Dijkstra on this 5-node network: what path cost to Node 4 does each pick, and how many stale heap entries (`d > dist[u]`) does lazy min-heap Dijkstra skip?",
      choices: [
        { id: "A", text: "Hop-BFS picks [0, 4] (cost 18) · Min-heap Dijkstra picks [0, 1, 2, 3, 4] (cost 6) and skips 3 stale heap entries" },
        { id: "B", text: "Hop-BFS picks [0, 1, 4] (cost 11) · Min-heap Dijkstra picks [0, 2, 3, 4] (cost 8) and skips 0 stale entries" },
        { id: "C", text: "Both pick [0, 1, 2, 3, 4] (cost 6) because Dijkstra never pushes a node into the heap twice" },
      ],
      correctChoice: "A",
      predictionWhy:
        "Hop-BFS grabs direct edge `0 → 4` (`cost = 18`). Lazy min-heap Dijkstra initially pushes `(2, 6)` and `(4, 18)` from Node 0, then relaxes `(2, 4)` and `(4, 11)` from Node 1, and finally relaxes `(4, 6)` along `[0, 1, 2, 3, 4]`. Later, `(2, 6)`, `(4, 11)`, and `(4, 18)` pop after better distances were already settled—all 3 are cleanly discarded by `if (d > dist[u]) continue`!",
      flipOffLabel: "useWeights = false (Bug: FIFO fewest-hops ignores latency)",
      flipOnLabel: "useWeights = true  (Fix: Min-Heap + d > dist[u] stale guard)",
      jsOff: `const seen = Array(n).fill(false); seen[0] = true;
const q = [[0, 0]]; // Bug: FIFO hop order marks seen[v] on push!
while (q.length) {
  const [u, cost] = q.shift();
  if (u === goal) return cost;
  for (const [v, w] of adj[u])
    if (!seen[v]) { seen[v] = true; q.push([v, cost + w]); }
}`,
      jsOn: `const dist = Array(n).fill(Infinity); dist[0] = 0;
const heap = new MinHeap((a, b) => a.d - b.d);
heap.push({ u: 0, d: 0 });
while (heap.size) {
  const { u, d } = heap.pop();
  if (d > dist[u]) continue; // Stale-entry guard!
  for (const [v, w] of adj[u])
    if (d + w < dist[v]) { dist[v] = d + w; heap.push({ u: v, d: dist[v] }); }
}`,
      pyOff: `seen = {0}; q = deque([(0, 0)])
while q:
    u, cost = q.popleft()  # Bug: settles first hop arrival!
    if u == goal: return cost
    for v, w in adj[u]:
        if v not in seen:
            seen.add(v); q.append((v, cost + w))`,
      pyOn: `dist = [inf] * n; dist[0] = 0; pq = [(0, 0)]
while pq:
    d, u = heapq.heappop(pq)
    if d > dist[u]: continue  # Skip stale worse heap entry
    for v, w in adj[u]:
        if d + w < dist[v]:
            dist[v] = d + w; heapq.heappush(pq, (dist[v], v))`,
    },
    deepDiveParagraphs: [
      "Two bugs break handwritten Dijkstra code. First, never mark visited[v] at enqueue time. In weighted graphs, a node's cost is final only when popped from the min-heap. Second, lazy heaps push fresh pairs on relaxation, so if (d > dist[u]) continue must discard stale duplicates.",
      "Why must every edge satisfy w >= 0? Popped finality assumes remaining heap nodes cannot undercut an already popped node. On 0 → 1 (5), 0 → 2 (2), and negative edge 1 → 2 (-10), settled-set Dijkstra locks Node 2 at cost 2 and misses cost = -5 via 0 → 1 → 2, while lazy heaps lose polynomial bounds and can re-pop vertices exponentially!",
    ],
    fourRungAside:
      "Same Invariant, Four Doors: Rung 3's Lava-Toll Maze let 12-year-olds lure a step-counting bot across three expensive lava tiles while Dijkstra took the longer free corridor—the exact same frontier math.",
    guideQuestions: [
      {
        id: "ch5-q1",
        prompt:
          "Why is marking a neighbor `visited[v] = true` at enqueue time valid in unweighted BFS (Ch 4) yet fatal in weighted Dijkstra (Ch 5)?",
        conceptAnchors: ["enqueue", "popped", "final", "w >= 0"],
        options: [
          {
            label: "Unit weights make first FIFO discovery optimal; with varying `w >= 0`, later multi-hop paths can undercut early heavy edges until heap pop.",
            cardRule: "In weighted Dijkstra, settle finality at min-heap POP (`if (d > dist[u]) continue`), never at neighbor PUSH.",
          },
          {
            label: "Binary heaps sort elements randomly until all edges have been inserted.",
            cardRule: "Insert all graph edges into the min-heap before popping any vertex.",
          },
          {
            label: "Marking `visited[v]` at enqueue time remains exact for all positive edge weights `w > 0` and only misroutes traffic when zero-weight or negative-weight cycles exist in the graph.",
            cardRule: "Use enqueue-time visited flags whenever all edge weights are positive.",
          },
        ],
        bestIndex: 0,
        synthesis:
          "Unit weights keep discovery order identical to cost order; non-uniform weights separate discovery from optimality until `v` rises to the top of the min-heap.",
      },
      {
        id: "ch5-q2",
        prompt:
          "On the 3-node graph `0 → 1 (cost 5)`, `0 → 2 (cost 2)`, `1 → 2 (cost -10)`, what happens if you run standard settled-set Dijkstra (refusing to re-pop settled nodes)?",
        conceptAnchors: ["negative", "popped finality", "0 → 1 → 2", "cost = -5"],
        options: [
          {
            label: "It enters an infinite loop even though the 3-node graph is a DAG.",
            cardRule: "Use cycle detection to make settled-set Dijkstra exact on negative edges.",
          },
          {
            label: "Adding `+10` uniformly to every edge weight preserves all multi-hop shortest-path rankings and fixes Dijkstra.",
            cardRule: "Shift negative edge weights by `+maxNeg` so multi-hop and 1-hop paths tie fairly.",
          },
          {
            label: "It pops Node 2 first at cost 2 and marks Node 2 permanently settled, missing `0 → 1 → 2` (`5 + (-10) = -5`) because negative edge `-10` violated popped finality.",
            cardRule: "Verify `w >= 0` on every edge before running Dijkstra; use Bellman-Ford or Johnson potentials when negative edges exist.",
          },
        ],
        bestIndex: 2,
        synthesis:
          "Negative edges allow a later, more expensive frontier node (`1` at cost `5`) to undercut an already-popped node (`2` at cost `2`). (And adding `+10` per edge unfairly penalizes 2-hop paths by `+20` vs `+10`!)",
      },
    ],
    fieldCardRow: {
      slotId: "ch5",
      aspect: {
        en: "5 · Weighted Heap & Guard",
        hi: "5 · वेटेड हीप और गार्ड",
        zh: "5 · 最小堆与过期守卫",
      },
      naiveTrap: "Fewest-hops BFS on weighted links, push-time `visited`, or `w < 0` edges",
      defaultInvariant:
        "Require `w >= 0`, order frontier by cumulative cost in a binary min-heap, and guard every pop with `if (d > dist[u]) continue`.",
    },
  },

  {
    id: "chapter-6",
    num: 6,
    codeLabel: "Ch. 06",
    title: {
      en: "Property Testing & 1-Minimal Shrinking Counterexamples",
      hi: "प्रॉपर्टी टेस्टिंग और 1-मिनिमल काउंटरएग्ज़ाम्पल श्रिंकर",
      zh: "属性测试与 1-极小反例自动收缩",
    },
    tocBlurb: {
      en: "Distill noisy crash arrays—and Rung-2 Tack's River codes—down to irreducible 1-minimal proofs.",
      hi: "बड़े क्रैश लॉग और पायदान 2 के Tack's River कोड को सबसे छोटे पक्के सबूत में सिकोड़ें।",
      zh: "将嘈杂崩溃输入与第 2 阶 Tack 小河代码自动蒸馏为删掉任一元素即通过的 1-极小证明。",
    },
    bookAnchor: "Completes the 4-Rung Counterexample Spine (QuickCheck / Zeller Delta Debugging) · Habit 5: Counterexamples",
    openingParagraphs: [
      "Random fuzzing catches subtle bugs, but raw crash logs are noisy. Batch [4, 2, 6, 1, 8] breaks greedy [4, 3, 1] coin change against an exact DP oracle. Nobody wants to trace five amounts by hand. A deletion shrinker removes one element at a time inside while (changed), keeping any drop that still fails.",
      "Watch [4, 2, 6, 1, 8] shrink. Dropping 4 and 2 still fails. Dropping 6 passes, so 6 stays. Dropping 1 and 8 leaves 1-minimal [6] (4+1+1 vs 3+3).",
    ],
    workedFigureSvg: `<svg viewBox="0 0 360 296" font-family="Georgia, 'Times New Roman', serif">
  <desc>Five-cell fuzz input [4, 2, 6, 1, 8] with diagonal strike lines deleting noise elements 4, 2, 1, and 8, converging via downward arrow to 1-minimal single-cell witness [6] and Rung-2 RIVER1-IB.</desc>
  <rect x="0" y="0" width="360" height="296" rx="10" fill="#F6F2E8" stroke="#D0C8B8" stroke-width="1.5" />

  <text x="16" y="26" font-size="16" font-weight="700" fill="#1F2328">Ch 6 · 1-Minimal Deletion Lattice</text>
  <text x="16" y="46" font-size="14.5" fill="#57606A">Strike every item whose removal still fails</text>

  <!-- 5 input cells [4, 2, 6, 1, 8] -->
  <rect x="24" y="64" width="54" height="44" rx="6" fill="#FCEBEC" stroke="#9E1C23" stroke-width="1.6" />
  <text x="51" y="92" text-anchor="middle" font-size="16" fill="#57606A">4</text>
  <line x1="30" y1="102" x2="72" y2="70" stroke="#9E1C23" stroke-width="2.2" />

  <rect x="88" y="64" width="54" height="44" rx="6" fill="#FCEBEC" stroke="#9E1C23" stroke-width="1.6" />
  <text x="115" y="92" text-anchor="middle" font-size="16" fill="#57606A">2</text>
  <line x1="94" y1="102" x2="136" y2="70" stroke="#9E1C23" stroke-width="2.2" />

  <rect x="152" y="60" width="56" height="52" rx="8" fill="#E8F5EC" stroke="#165B33" stroke-width="2.6" />
  <text x="180" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#165B33">6</text>

  <rect x="218" y="64" width="54" height="44" rx="6" fill="#FCEBEC" stroke="#9E1C23" stroke-width="1.6" />
  <text x="245" y="92" text-anchor="middle" font-size="16" fill="#57606A">1</text>
  <line x1="224" y1="102" x2="266" y2="70" stroke="#9E1C23" stroke-width="2.2" />

  <rect x="282" y="64" width="54" height="44" rx="6" fill="#FCEBEC" stroke="#9E1C23" stroke-width="1.6" />
  <text x="309" y="92" text-anchor="middle" font-size="16" fill="#57606A">8</text>
  <line x1="288" y1="102" x2="330" y2="70" stroke="#9E1C23" stroke-width="2.2" />

  <!-- Arrow down to 1-minimal [6] -->
  <line x1="180" y1="114" x2="180" y2="148" stroke="#165B33" stroke-width="2.4" />
  <polygon points="174,144 186,144 180,154" fill="#165B33" />

  <rect x="26" y="158" width="308" height="46" rx="8" fill="#E8F5EC" stroke="#165B33" stroke-width="2" />
  <text x="180" y="187" text-anchor="middle" font-size="15" font-weight="700" fill="#165B33" font-family="ui-monospace, Menlo, monospace">1-Minimal: [6] (4+1+1 vs 3+3)</text>

  <!-- Cross-Rung river cell shrink [W,W,I,B] -> [I,B] -->
  <rect x="26" y="220" width="308" height="54" rx="8" fill="#E9F1FA" stroke="#184E88" stroke-width="1.6" />
  <text x="180" y="253" text-anchor="middle" font-size="15" font-weight="700" fill="#184E88" font-family="ui-monospace, Menlo, monospace">Rung 2: [W,W,I,B] → [I,B] (frog)</text>
</svg>`,
    workedCaption: "Worked trace: every element remaining in a 1-minimal witness is load-bearing.",
    lab: {
      kind: "shrink",
      bug: "lex_sort",
      xs: [7, 10, 4, 2, 1],
      scenarioSummary:
        "Bug under test: JavaScript `[...xs].sort()` (UTF-16 string order) vs numeric `(a,b) => a - b` on `[7, 10, 4, 2, 1]`",
      predictionPrompt:
        "When our deterministic left-to-right deletion shrinker (`i = 0 .. cur.length - 1`, restarting after each accepted deletion) minimizes `[7, 10, 4, 2, 1]` for `lex_sort`, what 1-minimal array does it return?",
      choices: [
        { id: "A", text: "Shrunk witness: [10] (length 1)" },
        { id: "B", text: "Shrunk witness: [10, 2] (length 2)" },
        { id: "C", text: "Shrunk witness: [10, 1] (length 2)" },
      ],
      correctChoice: "B",
      predictionWhy:
        "Any 1-element array sorts identically, so at least 2 numbers must survive. Deleting `7` and `4` leaves `[10, 2, 1]`. Next, trying to delete `2` tests `[10, 1]`—which *passes* because `'1' < '10'` agrees with `1 < 10`! So `2` is kept, `1` is deleted, and `[10, 2]` (`'10' < '2'` vs `10 > 2`) emerges as the exact 1-minimal proof.",
      flipOffLabel: "enableShrink = false (Raw 5-item fuzz crash)",
      flipOnLabel: "enableShrink = true  (Fix: 1-minimal deletion loop)",
      jsOff: `function reportFailure(xs, fails) {
  if (!fails(xs)) return null;
  // Bug: dumps raw 5-element fuzz failure on the engineer
  return { shrunk: [...xs], isOneMinimal: false };
}`,
      jsOn: `function shrinkOneMinimal(xs, fails) {
  if (!fails(xs)) return null;
  let cur = [...xs], changed = true;
  while (changed && cur.length > 1) {
    changed = false;
    for (let i = 0; i < cur.length; i++) {
      const next = cur.filter((_, j) => j !== i);
      if (fails(next)) { cur = next; changed = true; break; }
    }
  }
  return { shrunk: cur, isOneMinimal: true };
}`,
      pyOff: `def report_failure(xs, fails):
    if not fails(xs): return None
    # Bug: unminimized fuzz crash
    return list(xs)`,
      pyOn: `def shrink_one_minimal(xs, fails):
    if not fails(xs): return None
    cur, changed = list(xs), True
    while changed and len(cur) > 1:
        changed = False
        for i in range(len(cur)):
            nxt = cur[:i] + cur[i + 1:]
            if fails(nxt): cur, changed = nxt, True; break
    return cur`,
    },
    deepDiveParagraphs: [
      "What does 1-minimal under deletion guarantee? First, fails(cur) holds. Second, for every index i, fails(cur without i) is false. Removing any single surviving item makes the bug disappear! Wrapping the scan in while (changed) ensures shifted indices never leave redundant noise behind.",
      "Try the Cross-Rung Bridge below with Tack's Rung-2 code RIVER1-WWIB-UdoLScV on [W, W, I, B]. The shrinker drops both W tiles to reach RIVER1-IB-UdoLScV ([I, B]). There a 0-pass loop immediately feeds all six pancakes to the frog!",
    ],
    fourRungAside:
      "Same Invariant, Four Doors: From sliding one spoon away from Dad at age 3 (Rung 1), placing one frog island on Tack's River at age 7 (Rung 2), and crafting an `ARENA-...` trap at age 12 (Rung 3) to automated 1-minimal shrinking in production!",
    guideQuestions: [
      {
        id: "ch6-q1",
        prompt:
          "Why must a 1-minimal deletion shrinker restart its `while (changed)` scan after accepting deletions rather than making only a single pass from `i = 0` to `cur.length - 1`?",
        conceptAnchors: ["1-minimal", "while (changed)", "every index", "fails(cur without i)"],
        options: [
          {
            label: "Restarting `while (changed)` mathematically guarantees finding the globally smallest minimum-cardinality failing subset across every possible non-monotonic or coupled predicate.",
            cardRule: "Use 1-minimal deletion to guarantee global minimum subset size on all predicates.",
          },
          {
            label: "Single-pass deletion can skip shifted items or newly redundant noise, leaving non-minimal output.",
            cardRule: "Loop `while (changed)` until a full scan over `0..cur.length - 1` finds zero failing single-element deletions (verified 1-minimal).",
          },
          {
            label: "Single-pass left-to-right deletion loops cannot reduce any failing array down to a 1-element witness unless the failing element sits at index 0.",
            cardRule: "Restart deletion loops only when target witness length is 1.",
          },
        ],
        bestIndex: 1,
        synthesis:
          "1-minimality is a local fixed-point invariant (`∀i, ¬fails(cur \\ {i})`): restarting until a full pass makes zero progress proves no single remaining item is redundant.",
      },
      {
        id: "ch6-q2",
        prompt:
          "When shrinking `RIVER1-WWIB-UdoLScV` (`Until dry_ahead: Lay, Step; Serve`), why does the shrinker keep `I` and `B` (`RIVER1-IB-UdoLScV`) instead of shrinking all the way to `[B]`?",
        conceptAnchors: ["RIVER1-IB-UdoLScV", "[I, B]", "0-pass", "frog"],
        options: [
          {
            label: "On `[B]`, `dry_ahead` is already the bell so `Serve` succeeds (no bug!); keeping `I` before `B` preserves `SERVED_TO_FROG`.",
            cardRule: "Every shrink candidate must satisfy both `requires(cand)` validity AND `fails(cand)` failure preservation—never shrink away the failure itself.",
          },
          {
            label: "Because `[B]` is syntactically illegal in Rung 2's river format.",
            cardRule: "Enforce `map.length >= 2` during counterexample shrinking.",
          },
          {
            label: "Because evaluating `Until dry_ahead` when Tack spawns directly in front of terminal Bell `[B]` triggers 32 empty loop passes and aborts with `LOOP_LIMIT` instead of `SERVED_TO_FROG`.",
            cardRule: "Stop shrinking whenever loop-limit guards fire.",
          },
        ],
        bestIndex: 0,
        synthesis:
          "On `[B]`, \"dry land\" *is* the bell dock, so the buggy rule happens to succeed by accident! `[I, B]` is the exact 1-minimal proof separating \"dry land\" (`I` or `B`) from \"bell\" (`B`).",
      },
    ],
    fieldCardRow: {
      slotId: "ch6",
      aspect: {
        en: "6 · 1-Minimal Counterexample",
        hi: "6 · 1-मिनिमल काउंटरएग्ज़ाम्पल",
        zh: "6 · 1-极小反例收缩",
      },
      naiveTrap: "Debugging raw 40-item fuzz dumps or shrinking without checking `requires && fails`",
      defaultInvariant:
        "Pair every fast solver with a tiny reference/property oracle, shrink failing inputs until `∀i ¬fails(x \\ {i})`, and lock the 1-minimal witness as a regression test.",
    },
  },
];
