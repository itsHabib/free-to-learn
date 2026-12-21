(function () {
  "use strict";

  const UI = {
    en: {
      skip: "Skip to the four playable worlds",
      backAlgo: "← Algorithmic Thinking (4 Doors)",
      eyebrow: "Rung 1 · Ages 3–5 · Pre-Reader Touch, Voice & Kitchen Table",
      title: "Knock Twice with Kit, Plum & Dot",
      lead:
        "“Hi! I’m Kit!” Every world runs 100% offline with spoken character voices, calm silence for real thinking time, and a 1-page printable game you can play tonight with three spoons, three cups, and a folded kitchen towel.",
      ideaHeading: "What Algorithmic Idea Your Child Is Practicing",
      playBtn: "Play Touch Game →",
      pdfBtn: "Printable PDF",
      p1Title: "1. Calm Silence Before the Answer",
      p1Body:
        "Every prompt leaves unhurried space—no countdown timers, no buzzers—so your child can scan, point, and notice the broken invariant themselves.",
      p2Title: "2. Screen to Kitchen Table",
      p2Body:
        "The signature move is “Fool Your Grown-Up”: turn off the screen, slide one real spoon or flip one cup, and let your 3-year-old test you.",
      p3Title: "3. Trilingual from Day One",
      p3Body:
        "Switch anytime between English, Hindi, and Mandarin—each game and printable sheet speaks and reads natively with zero ads or accounts.",
      nextTitle: "Ready to snap multi-step rule cards together?",
      nextSub: "Step through Door 2 (Ages 6–9) to program Tack the wind-up beaver across Frog Island.",
      nextCta: "Door 2 · Tack’s River →",
      footAlgo: "← All 4 Algorithmic Thinking Doors",
      footNote: "Free to Learn Kids · 100% Free & Offline",
      footSchool: "Free to Learn School Home →",
    },
    hi: {
      skip: "चारों खेलों पर जाएँ",
      backAlgo: "← एल्गोरिदमिक सोच (चारों दरवाज़े)",
      eyebrow: "चरण 1 · उम्र 3–5 · स्पर्श, आवाज़ और घर की मेज़ के खेल",
      title: "किट्टू, गोलू और बिंदु की दुनिया",
      lead:
        "“नमस्ते! मैं किट्टू!” चारों खेल 100% ऑफ़लाइन चलते हैं—प्यारी आवाज़ों, सोचने के शांत समय, और 1-पन्ने की प्रिंट PDF के साथ जिसे आप आज ही घर के चम्मच, कप और तौलिए से खेल सकते हैं।",
      ideaHeading: "आपका बच्चा कौन-सी एल्गोरिदमिक आदत सीख रहा है",
      playBtn: "खेल शुरू करें →",
      pdfBtn: "प्रिंट PDF खोलें",
      p1Title: "1. जवाब से पहले सोचने का शांत समय",
      p1Body:
        "कोई टाइमर या बज़र नहीं—हर सवाल के बाद शांत समय ताकि बच्चा खुद देखकर गड़बड़ी पहचान सके।",
      p2Title: "2. स्क्रीन से खाने की मेज़ तक",
      p2Body:
        "असली मज़ा ‘बड़ों को चकमा दो’ में है: स्क्रीन बंद करें, एक चम्मच या कप बदलें, और बच्चे को आपकी परीक्षा लेने दें।",
      p3Title: "3. पहले दिन से तीन भाषाएँ",
      p3Body:
        "अंग्रेज़ी, हिन्दी और चीनी में एक ही क्लिक में बदलें—बिना किसी विज्ञापन या लॉगिन के।",
      nextTitle: "कई कदमों वाले नियम कार्ड जोड़ने के लिए तैयार?",
      nextSub: "दरवाज़ा 2 (उम्र 6–9) खोलें और चाबी वाले ऊदबिलाव टैक को नदी पार कराएँ।",
      nextCta: "दरवाज़ा 2 · टैक की नदी →",
      footAlgo: "← चारों एल्गोरिदमिक दरवाज़े",
      footNote: "Free to Learn Kids · 100% मुफ़्त और ऑफ़लाइन",
      footSchool: "Free to Learn स्कूल होम →",
    },
    "zh-Hans": {
      skip: "跳到四个互动世界",
      backAlgo: "← 算法思维（全部四扇门）",
      eyebrow: "第 1 阶 · 3–5 岁 · 零识字触控、原声配音与餐桌游戏",
      title: "奇奇、团团和点点的敲两下世界",
      lead:
        "“嗨！我是奇奇！”四个互动世界 100% 离线运行——自带角色原声、留给孩子观察思考的安静停顿，以及一页就能打印的餐桌游戏纸，拿家里的三把勺子、三个杯子和一条毛巾就能接着玩。",
      ideaHeading: "孩子正在练习的核心算法思想",
      playBtn: "进入触控游戏 →",
      pdfBtn: "餐桌打印纸 PDF",
      p1Title: "1. 揭晓答案前的安静思考期",
      p1Body:
        "没有倒计时，也没有刺耳错音——每次提问后都留出从容空间，让孩子自己观察并指出哪里不对劲。",
      p2Title: "2. 从屏幕走到家里的餐桌",
      p2Body:
        "招牌玩法是“考考家里的大人”：关掉屏幕，偷偷挪一把真勺子或倒扣一个杯子，让孩子来当小考官。",
      p3Title: "3. 英 · 印 · 中三语自由切换",
      p3Body:
        "游戏配音与餐桌打印纸均支持三语一键切换，零广告、零追踪、无需注册。",
      nextTitle: "准备好拼接多步指令卡了吗？",
      nextSub: "推开第 2 扇门（6–9 岁），给发条海狸塔克编排过河送松饼的程序。",
      nextCta: "第 2 阶 · 塔克的小河 →",
      footAlgo: "← 返回算法思维四扇门",
      footNote: "Free to Learn Kids · 100% 免费与离线",
      footSchool: "Free to Learn 学校首页 →",
    },
  };

  const WORLDS = [
    {
      id: "cafe",
      pdfPrefix: "paper",
      ep: { en: "World 1", hi: "खेल 1", "zh-Hans": "世界 1" },
      habit: {
        en: "1-to-1 Bijection",
        hi: "1-से-1 मिलान (Bijection)",
        "zh-Hans": "一一对应 (1-to-1 Bijection)",
      },
      title: {
        en: "Moon Café — Who Needs a Spoon?",
        hi: "चाँद कैफ़े — किसे चम्मच चाहिए?",
        "zh-Hans": "月亮咖啡馆 — 谁还没有小勺子？",
      },
      story: {
        en: "Three bowls of warm soup steam at Moon Café, and Kit is drumming with TWO spoons while Dot pats her empty mat! Spot who needs a spoon and restore a fair [1, 1, 1] table.",
        hi: "चाँद कैफ़े में तीन कटोरी गरम सूप तैयार है, पर किट्टू दो चम्मचों से ढोल बजा रहा है और बिंदु की जगह खाली है! पहचानो किसे चम्मच चाहिए।",
        "zh-Hans": "月亮咖啡馆端上三碗热汤，奇奇拿两把勺子当鼓槌敲，点点的餐垫却空着！找出谁缺小勺子，让三张餐垫恢复 [1, 1, 1]。",
      },
      idea: {
        en: "1-to-1 Bijection ([1, 1, 1] Invariant): Pairing 3 friends with 3 spoons so total count stays conserved and zero slots starve while another holds two.",
        hi: "1-से-1 मिलान ([1, 1, 1] नियम): 3 दोस्तों और 3 चम्मचों का ऐसा मिलान जहाँ कुल गिनती वही रहे और कोई जगह 0 न रहे जबकि दूसरी पर 2 हों।",
        "zh-Hans": "一一对应双射（[1, 1, 1] 不变量）：把 3 位朋友和 3 把勺子精准配对——总数守恒，不会有人拿 2 把而另一人拿 0 把。",
      },
      table: {
        en: "Kitchen table tonight: Lay out 3 napkins and 3 real spoons. Have your child close their eyes, slide 1 spoon over, then swap roles so they trick you!",
        hi: "आज मेज़ पर: 3 नैपकिन और 3 असली चम्मच रखें। एक चम्मच खिसकाएँ और फिर बारी बदलें ताकि बच्चा आपको चकमा दे सके!",
        "zh-Hans": "今晚餐桌玩法：摆好 3 张餐巾和 3 把真勺子，偷偷挪动 1 把让孩子找，再换孩子出题考考大人！",
      },
    },
    {
      id: "cups",
      pdfPrefix: "paper",
      ep: { en: "World 2", hi: "खेल 2", "zh-Hans": "世界 2" },
      habit: {
        en: "Orientation State",
        hi: "दिशा की स्थिति (Orientation State)",
        "zh-Hans": "方向状态 (Orientation State)",
      },
      title: {
        en: "Nice Hat, Little Cup!",
        hi: "अरे वाह, कप-टोपी!",
        "zh-Hans": "好可爱的杯子帽！",
      },
      story: {
        en: "Warm cocoa is ready to pour—open top faces up! Wait… why is Dot wearing her striped cup upside-down like a wobbly hat? Flip every cup upright before pouring.",
        hi: "गरम कोको तैयार है—कप का खुला मुँह ऊपर होना चाहिए! अरे… बिंदु ने अपना कप उल्टा करके टोपी क्यों बना ली? कोको डालने से पहले हर कप सीधा पलटो।",
        "zh-Hans": "热可可准备开倒啦——杯口朝上才能接住！咦，点点怎么把条纹杯倒扣在头上当帽子？快把每个倒扣的杯子翻正。",
      },
      idea: {
        en: "Orientation State (UP vs. DOWN Boolean State): Counting three cups isn’t enough—pouring cocoa checks each item’s state variable (upright === true) first.",
        hi: "दिशा की स्थिति (सीधा बनाम उल्टा): सिर्फ़ तीन कप गिनना काफ़ी नहीं—कोको डालने से पहले हर कप की स्थिति (सीधा === सच) जाँचना ज़रूरी है।",
        "zh-Hans": "方向状态（朝上 vs 倒扣布尔状态）：光数出三个杯子还不够——执行“倒可可”前必须检查每个对象的状态（朝上 === 真）。",
      },
      table: {
        en: "Kitchen table tonight: Line up 3 plastic or paper cups, flip one upside-down behind a menu, and ask “Ready to pour?”",
        hi: "आज मेज़ पर: 3 कप रखें, एक कप उल्टा पलटें और पूछें—“क्या अब इनमें पानी/दूध डाल सकते हैं?”",
        "zh-Hans": "今晚餐桌玩法：排开 3 个水杯，悄悄把其中一个倒扣过来，问孩子：“现在能倒水了吗？”",
      },
    },
    {
      id: "kit",
      pdfPrefix: "tickets",
      ep: { en: "World 3", hi: "खेल 3", "zh-Hans": "世界 3" },
      habit: {
        en: "Spatial Search",
        hi: "स्थानिक खोज (Spatial Search)",
        "zh-Hans": "空间搜索 (Spatial Search)",
      },
      title: {
        en: "Where’s Kit?",
        hi: "किट्टू कहाँ है?",
        "zh-Hans": "奇奇在哪儿？",
      },
      story: {
        en: "Plum covers both eyes on the cozy yellow bus while Kit tiptoes under the red velvet seat! Eliminate hiding spots (under, inside, beside) to find our drummer.",
        hi: "गोलू बस में आँखें ढक लेता है और किट्टू दबे पाँव लाल सीट के नीचे छुप जाता है! अलग-अलग ठिकानों (नीचे, अंदर, बगल में) को जाँचकर किट्टू को ढूँढो।",
        "zh-Hans": "团团在黄色小巴里捂住眼睛，奇奇悄悄钻进红绒座椅底下躲起来啦！按方位逐一排查藏身处找出小鼓手。",
      },
      idea: {
        en: "Spatial Search & Elimination: Modeling hidden state across distinct locations (under / inside / beside) and ruling out checked spots without repeating guesses.",
        hi: "स्थानिक खोज और छँटाई: अलग-अलग जगहों (नीचे / अंदर / पास) में छुपी स्थिति का अंदाज़ा लगाना और जाँची हुई जगह दोबारा न दोहराना।",
        "zh-Hans": "空间搜索与排除法：在离散候选位置（底下 / 里面 / 旁边）中追踪隐藏状态，排除已查过的位置，不重复盲猜。",
      },
      table: {
        en: "Kitchen table tonight: Fold a kitchen towel as the bus seat and hide a shiny spoon underneath, on top, or beside it!",
        hi: "आज मेज़ पर: मुड़े तौलिए को बस की सीट बनाएँ और चमकीले चम्मच को उसके नीचे, ऊपर या बगल में छुपाकर खेलें!",
        "zh-Hans": "今晚餐桌玩法：把叠好的毛巾当巴士座椅，把亮晶晶的小勺藏在毛巾底下、上面或旁边轮流捉迷藏！",
      },
    },
    {
      id: "ride",
      pdfPrefix: "paper",
      ep: { en: "World 4", hi: "खेल 4", "zh-Hans": "世界 4" },
      habit: {
        en: "Conjunctive Preconditions: Kit AND Drum",
        hi: "संयुक्त शर्त: किट्टू और ढोल",
        "zh-Hans": "合取前置条件：奇奇 且 小鼓",
      },
      title: {
        en: "Wait for Kit! Can the Bus Go?",
        hi: "किट्टू के लिए रुको! अब चलें?",
        "zh-Hans": "等等奇奇！小巴能开了吗？",
      },
      story: {
        en: "Plum is at the wheel of the Moon Bus, and Kit’s drum is aboard—wait, Kit is still waving on the sidewalk! Next show, Kit hops on but his drum is outside!",
        hi: "गोलू बस चलाने को तैयार है और ढोल अंदर है—अरे रुको, किट्टू बाहर हाथ हिला रहा है! अगले शो में किट्टू अंदर है पर ढोल बाहर छूट गया!",
        "zh-Hans": "团团握好方向盘，小鼓已经在车上——等等，奇奇还在路边挥手！下一场演出奇奇上了车，小鼓却落在外面啦！",
      },
      idea: {
        en: "Conjunctive Preconditions (Kit_in AND drum_in): A real launch guard requires EVERY part of an AND condition to be true—one half true still means Wait!",
        hi: "संयुक्त पूर्व-शर्त (किट्टू_अंदर AND ढोल_अंदर): चलने से पहले दोनों शर्तों का एक साथ सच होना ज़रूरी है—एक भी छूटा तो ‘रुको!’",
        "zh-Hans": "合取前置条件（奇奇在车上 AND 小鼓在车上）：逻辑“与”要求两个条件同时为真——只满足一半也必须先按下“等一等”！",
      },
      table: {
        en: "Kitchen table tonight: Use a towel as the Moon Bus, a spoon as Kit, and a cup as his drum. Leave one outside and ask your driver: “Wait or Go?”",
        hi: "आज मेज़ पर: तौलिए को बस, चम्मच को किट्टू और कप को ढोल बनाएँ। किसी एक को बाहर रखकर नन्हे ड्राइवर से पूछें: “रुको या चलो?”",
        "zh-Hans": "今晚餐桌玩法：毛巾当巴士、勺子当奇奇、杯子当小鼓。故意留一样在毛巾外，问小司机：“该走还是等一等？”",
      },
    },
  ];

  const VALID_LANGS = ["en", "hi", "zh-Hans"];
  const STORAGE_KEY = "ftl.algo.lang";

  function detectLang() {
    const hash = location.hash.slice(1).split("/")[0];
    if (VALID_LANGS.includes(hash)) return hash;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (VALID_LANGS.includes(saved)) return saved;
    } catch (_) {}
    return "en";
  }

  let lang = detectLang();

  function el(id) {
    return document.getElementById(id);
  }

  function render() {
    const t = UI[lang];
    document.documentElement.lang = lang;

    el("skipLink").textContent = t.skip;
    el("backAlgoLink").textContent = t.backAlgo;
    el("backAlgoLink").href = `../index.html#${lang}`;
    el("kidsEyebrow").textContent = t.eyebrow;
    el("kidsTitle").textContent = t.title;
    el("kidsLead").textContent = t.lead;

    el("p1Title").textContent = t.p1Title;
    el("p1Body").textContent = t.p1Body;
    el("p2Title").textContent = t.p2Title;
    el("p2Body").textContent = t.p2Body;
    el("p3Title").textContent = t.p3Title;
    el("p3Body").textContent = t.p3Body;

    el("nextRungTitle").textContent = t.nextTitle;
    el("nextRungSub").textContent = t.nextSub;
    el("nextRungLink").textContent = t.nextCta;
    el("nextRungLink").href = `../river/index.html#${lang}`;
    el("footAlgo").textContent = t.footAlgo;
    el("footAlgo").href = `../index.html#${lang}`;
    el("footNote").textContent = t.footNote;
    el("footSchool").textContent = t.footSchool;

    for (const btn of document.querySelectorAll(".lang-btn")) {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    }

    const grid = el("worldsGrid");
    while (grid.firstChild) grid.removeChild(grid.firstChild);

    for (const w of WORLDS) {
      const gameHref = `${w.id}/index.html#${lang}`;
      const pdfHref = `${w.id}/${w.pdfPrefix}-${lang}.pdf`;
      const thumbSrc = `${w.id}/thumbnail-${lang}.jpg`;

      const card = document.createElement("article");
      card.className = "world-card";

      const thumbLink = document.createElement("a");
      thumbLink.className = "world-thumb-link";
      thumbLink.href = gameHref;
      const img = document.createElement("img");
      img.src = thumbSrc;
      img.alt = w.title[lang];
      thumbLink.appendChild(img);

      const body = document.createElement("div");
      body.className = "world-body";

      const badges = document.createElement("div");
      badges.className = "world-badges";
      const epSpan = document.createElement("span");
      epSpan.className = "ep-badge";
      epSpan.textContent = w.ep[lang];
      const habitSpan = document.createElement("span");
      habitSpan.className = "habit-badge";
      habitSpan.textContent = w.habit[lang];
      badges.append(epSpan, habitSpan);

      const h2 = document.createElement("h2");
      h2.textContent = w.title[lang];

      const story = document.createElement("p");
      story.className = "world-story";
      story.textContent = w.story[lang];

      const ideaBox = document.createElement("div");
      ideaBox.className = "algo-idea-box";
      const ideaLabel = document.createElement("span");
      ideaLabel.className = "algo-idea-label";
      ideaLabel.textContent = t.ideaHeading;
      const ideaText = document.createElement("p");
      ideaText.className = "algo-idea-text";
      ideaText.textContent = w.idea[lang];
      const tableTip = document.createElement("p");
      tableTip.className = "table-tip";
      tableTip.textContent = w.table[lang];
      ideaBox.append(ideaLabel, ideaText, tableTip);

      const buttons = document.createElement("div");
      buttons.className = "world-buttons";
      const playLink = document.createElement("a");
      playLink.className = "btn-play";
      playLink.href = gameHref;
      playLink.textContent = t.playBtn;

      const pdfLink = document.createElement("a");
      pdfLink.className = "btn-pdf";
      pdfLink.href = pdfHref;
      pdfLink.target = "_blank";
      pdfLink.rel = "noopener";
      pdfLink.textContent = t.pdfBtn;

      buttons.append(playLink, pdfLink);
      body.append(badges, h2, story, ideaBox, buttons);
      card.append(thumbLink, body);
      grid.appendChild(card);
    }
  }

  for (const btn of document.querySelectorAll(".lang-btn")) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (!VALID_LANGS.includes(next)) return;
      lang = next;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {}
      try {
        history.replaceState(null, "", `#${next}`);
      } catch (_) {}
      render();
    });
  }

  render();
})();
