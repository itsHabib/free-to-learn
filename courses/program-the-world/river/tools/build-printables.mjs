#!/usr/bin/env node
// Generates 1-page Letter/A4-safe vector PDFs for Tack's River (EN, HI, ZH-Hans)
// into courses/program-the-world/river/public/printables/river-paper-{en,hi,zh-Hans}.pdf

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "printables");
const PW_SPEC = process.env.PLAYWRIGHT_MODULE || "playwright";
const CHROME_BIN =
  process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function loadPlaywright() {
  if (PW_SPEC.startsWith("/") || PW_SPEC.startsWith(".")) {
    return import(pathToFileURL(PW_SPEC).href);
  }
  return import(PW_SPEC);
}

const PRINT_COPY = {
  en: {
    file: "river-paper-en.pdf",
    htmlLang: "en",
    kicker: "Free to Learn · Algorithmic Thinking (Rung 2 · Ages 6–9 & Families) · Zero Screen Required",
    title: "Tack’s River — 1-Fold Kitchen-Table Paper Kit",
    subtitle: "Program a wind-up beaver, feed a surprised frog by mistake, and design a river that breaks a grown-up’s rule!",
    steps: [
      "1. Place Tack on the Bank holding the Pancakes. Tack always checks, planks, and serves ONE space ahead (Next →).",
      "2. Player 1 lays out an Instruction Strip using the cards below (or writes a RIVER1 code). Follow every card literally!",
      "3. Fool the Grown-Up: Player 2 places 1–3 Frog Islands on Spaces 1–8 (or moves the Bell closer), predicts where Tack fails, and runs it!",
    ],
    bank: "LEFT BANK",
    bankSub: "Tack starts here",
    space: "Space",
    water: "Water (~)",
    bell: "BELL PIER",
    bellSub: "Hungry family!",
    foldLine: "▲ FOLD ONCE ALONG THIS LINE FOR STAND-UP TABLE PLAY (or use coins for planks, a leaf for the frog, and a mug for the bell!) ▼",
    tokensHeading: "Movable Table Tokens (Cut or Cover with Coins / Leaves)",
    cardsHeading: "Instruction Cards (Point in Order or Cut Out)",
    tokTack: "Tack (Wind-Up Beaver)",
    tokReach: "Acts 1 space ahead →",
    tokPancakes: "6 Warm Pancakes",
    tokBell: "Movable Bell Dock",
    tokFrog: "Frog Island + Fork",
    tokPlank: "Oak Bridge Plank",
    tokTrouble: "Trouble Spot",
    cRepeat: "Do [ 5 ] times in total",
    cUntilDry: "Until dry land is next",
    cUntilBell: "Until the bell is next",
    cIfWater: "If water is next → Yes / Otherwise",
    cLay: "Lay a plank (on Next)",
    cStep: "Step forward 1 space",
    cServe: "Serve 1 space ahead",
    footer: "Tabletop Tip: Before executing a strip, point to the exact tile where Tack will stop—then follow every card literally to check!",
  },
  hi: {
    file: "river-paper-hi.pdf",
    htmlLang: "hi",
    kicker: "Free to Learn · एल्गोरिदमिक सोच (पायदान 2 · उम्र 6–9 और परिवार) · बिना स्क्रीन का खेल",
    title: "टैक की नदी — 1-मोड़ खाने की मेज़ का कागज़ी खेल",
    subtitle: "चाबी वाले बीवर को निर्देश दो, मेंढक वाले मज़ेदार जाल को पकड़ो, और ऐसी नदी बनाओ जो बड़ों के नियम को परख दे!",
    steps: [
      "1. टैक को गरम पैनकेक के साथ बाएँ किनारे पर रखें। टैक हमेशा ठीक एक जगह आगे (ठीक आगे →) देखता, तख़्ता रखता और गरम नाश्ता परोसता है।",
      "2. खिलाड़ी 1 नीचे दिए कार्ड से निर्देश पट्टी बनाए। खिलाड़ी 2 बिना मदद किए हर कार्ड का अक्षरशः पालन करे!",
      "3. बड़ों को चकमा दो: जगह 1–8 पर मेंढक टापू रखें (या घंटी पास खिसकाएँ), पहले बताइए टैक कहाँ अटकेगा, फिर चलाकर दिखाएँ!",
    ],
    bank: "बायाँ किनारा",
    bankSub: "टैक यहाँ से शुरू",
    space: "जगह",
    water: "पानी (~)",
    bell: "पीतल घंटी",
    bellSub: "भूखा परिवार!",
    foldLine: "▲ यहाँ से एक बार मोड़ें (या कैंची के बिना सिक्कों को तख़्ता, पत्ते को टापू और कप को घंटी बनाकर खेलें!) ▼",
    tokensHeading: "मेज़ के मुहरें (काटें या सिक्के / पत्ते रखें)",
    cardsHeading: "निर्देश कार्ड (उँगली रखकर क्रम बनाएँ या काटें)",
    tokTack: "टैक (चाबी वाला बीवर)",
    tokReach: "ठीक आगे काम करता है →",
    tokPancakes: "6 गरम पैनकेक",
    tokBell: "खिसकने वाली घंटी",
    tokFrog: "मेंढक टापू + काँटा",
    tokPlank: "लकड़ी का तख़्ता",
    tokTrouble: "गड़बड़ की जगह",
    cRepeat: "कुल [ 5 ] बार करो",
    cUntilDry: "ठीक आगे सूखी ज़मीन आने तक",
    cUntilBell: "ठीक आगे घंटी आने तक",
    cIfWater: "अगर ठीक आगे पानी है → हाँ / वरना",
    cLay: "ठीक आगे तख़्ता रखो",
    cStep: "ठीक आगे एक कदम बढ़ो",
    cServe: "ठीक आगे गरम नाश्ता परोसो",
    footer: "मेज़ का नियम: चलाने से पहले उस खाने पर उँगली रखें जहाँ टैक के पैर रुकेंगे—फिर हर कार्ड का अक्षरशः पालन करके जाँचें!",
  },
  zh: {
    file: "river-paper-zh-Hans.pdf",
    htmlLang: "zh-Hans",
    kicker: "Free to Learn · 算法思维（第 2 阶 · 6–9 岁与家庭餐桌桌游） · 无需屏幕",
    title: "塔克的河 — 一折餐桌纸面游戏套装",
    subtitle: "给发条海狸排好指令卡，看看为什么青蛙会抢走六块松饼，再设计一条反例小河检验大人的程序！",
    steps: [
      "1. 把塔克和松饼放在左岸。塔克铺木板、检查地面、端早餐，永远只针对正前方相邻一格（下一格 →）。",
      "2. 玩家 1 用下方卡片排出一串规则；另一人严格照卡片执行，绝不偷偷帮忙纠错！",
      "3. 难住大人：玩家 2 在第 1–8 格任意摆放青蛙小岛（或移动铜铃位置），先指出塔克会在哪格出错，再一步步验证！",
    ],
    bank: "左岸起点",
    bankSub: "塔克站在这里",
    space: "第",
    water: "河水 (~)",
    bell: "铜铃码头",
    bellSub: "等早餐的一家人",
    foldLine: "▲ 沿此虚线对折一次即可在餐桌上开玩（免剪刀玩法：硬币当木板、树叶当小岛、杯子当铜铃！） ▼",
    tokensHeading: "可移动棋子（可剪下，也可用硬币与树叶代替）",
    cardsHeading: "指令卡（按顺序指读或剪下拼接）",
    tokTack: "发条海狸塔克",
    tokReach: "只操作下一格 →",
    tokPancakes: "6 块热松饼",
    tokBell: "可移动铜铃终点",
    tokFrog: "青蛙小岛（藏小叉）",
    tokPlank: "木板桥面",
    tokTrouble: "预测出错点",
    cRepeat: "一共做 [ 5 ] 次",
    cUntilDry: "直到下一格是干地",
    cUntilBell: "直到下一格是铜铃",
    cIfWater: "如果下一格是水 → 是 / 否则",
    cLay: "在下一格铺木板",
    cStep: "向下一格走一步",
    cServe: "向下一格端早餐",
    footer: "餐桌玩法提示：开跑前先用手指点出你猜塔克最后会停在哪一格，再严格按卡片一步步验证！",
  },
};

function renderPrintableHTML(c) {
  const spacesHTML = Array.from({ length: 8 }, (_, idx) => {
    const label = c.htmlLang === "zh-Hans" ? `第 ${idx + 1} 格` : `${c.space} ${idx + 1}`;
    return `<div class="cell water-cell">
      <div class="cell-num">${label}</div>
      <svg viewBox="0 0 80 42" class="wave-svg">
        <path d="M 6 15 Q 20 8 34 15 T 62 15 T 74 15" fill="none" stroke="#2B5B6C" stroke-width="2"/>
        <path d="M 8 29 Q 22 22 36 29 T 64 29 T 74 29" fill="none" stroke="#2B5B6C" stroke-width="1.8" stroke-dasharray="4 3"/>
      </svg>
      <div class="cell-sub">${c.water}</div>
    </div>`;
  }).join("");

  const planksHTML = Array.from({ length: 4 }, (_, i) =>
    `<div class="token plank-tok"><strong>🪵 ${c.tokPlank} #${i + 1}</strong></div>`
  ).join("");

  return `<!doctype html>
<html lang="${c.htmlLang}">
<head>
<meta charset="utf-8">
<style>
  @page {
    size: letter landscape;
    margin: 0.28in;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: #FFFFFF;
    color: #1C1915;
    font-family: "Iowan Old Style", Palatino, Georgia, "Noto Serif Devanagari", "PingFang SC", serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .sheet {
    width: 10.35in;
    height: 7.82in;
    padding: 0.14in 0.18in;
    border: 2px solid #2C2218;
    border-radius: 10px;
    background: #FAF6EC;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .kicker {
    font-size: 8.5pt;
    font-weight: 700;
    color: #5E3A20;
    margin: 0 0 2px;
  }
  h1 {
    font-size: 16pt;
    margin: 0 0 2px;
    color: #23170B;
  }
  .subtitle {
    font-size: 9.5pt;
    margin: 0 0 6px;
    color: #3F372E;
  }
  .steps {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }
  .step-box {
    background: #FFFDF8;
    border: 1.4px solid #7A5C3D;
    border-radius: 7px;
    padding: 5px 8px;
    font-size: 8.2pt;
    line-height: 1.35;
  }
  .river-board {
    display: grid;
    grid-template-columns: 1.15fr repeat(8, 1fr) 1.2fr;
    gap: 4px;
    align-items: stretch;
    height: 1.55in;
  }
  .cell {
    border: 1.8px solid #231F1A;
    border-radius: 7px;
    padding: 5px 4px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    text-align: center;
  }
  .bank-cell {
    background: #E9D8BE;
    border-width: 2.2px;
  }
  .water-cell {
    background: #EEF7FA;
  }
  .bell-cell {
    background: #FFF2C6;
    border-width: 2.2px;
  }
  .cell-num {
    font-size: 8.5pt;
    font-weight: 800;
  }
  .cell-sub {
    font-size: 7.4pt;
    color: #3B332A;
    font-weight: 600;
  }
  .wave-svg {
    width: 100%;
    height: 36px;
  }
  .fold-bar {
    margin: 6px 0;
    padding: 4px 0;
    border-top: 2px dashed #4A3723;
    border-bottom: 2px dashed #4A3723;
    text-align: center;
    font-size: 8pt;
    font-weight: 700;
    color: #4A3723;
    letter-spacing: 0.01em;
  }
  .bottom-grid {
    display: grid;
    grid-template-columns: 1.05fr 1.15fr;
    gap: 12px;
  }
  h2 {
    font-size: 10pt;
    margin: 0 0 5px;
    color: #2C1D0E;
  }
  .tokens-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
  }
  .token {
    border: 1.6px dashed #2C2218;
    border-radius: 7px;
    background: #FFFDF8;
    padding: 5px 6px;
    font-size: 8pt;
    text-align: center;
  }
  .plank-tok {
    background: #F4E3C8;
  }
  .frog-tok {
    background: #ECF6E4;
  }
  .cards-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 5px;
  }
  .p-card {
    border: 1.8px solid #2C2218;
    border-radius: 7px;
    background: #FFFDF8;
    padding: 6px 8px;
    font-size: 8.4pt;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .p-card.loop-c {
    background: #FFF4D2;
  }
  .p-card.if-c {
    background: #E8F3F8;
    grid-column: span 2;
  }
  .footer {
    margin-top: 4px;
    font-size: 8pt;
    font-weight: 700;
    color: #4A3219;
    text-align: center;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div>
      <p class="kicker">${c.kicker}</p>
      <h1>${c.title}</h1>
      <p class="subtitle">${c.subtitle}</p>
      <div class="steps">
        <div class="step-box">${c.steps[0]}</div>
        <div class="step-box">${c.steps[1]}</div>
        <div class="step-box">${c.steps[2]}</div>
      </div>

      <div class="river-board">
        <div class="cell bank-cell">
          <div class="cell-num">${c.bank}</div>
          <svg viewBox="0 0 60 40" width="54" height="36">
            <ellipse cx="28" cy="22" rx="14" ry="12" fill="#8C5835" stroke="#23170B" stroke-width="2"/>
            <ellipse cx="11" cy="27" rx="9" ry="4" fill="#6E472B" stroke="#23170B" stroke-width="1.6"/>
            <circle cx="34" cy="12" r="7" fill="#9A633D" stroke="#23170B" stroke-width="1.8"/>
            <path d="M 38 22 L 54 22" stroke="#23170B" stroke-width="2.5"/>
          </svg>
          <div class="cell-sub">${c.bankSub}</div>
        </div>
        ${spacesHTML}
        <div class="cell bell-cell">
          <div class="cell-num">${c.bell}</div>
          <svg viewBox="0 0 60 44" width="54" height="38">
            <path d="M 18 32 L 22 14 Q 23 7 30 7 Q 37 7 38 14 L 42 32 Z" fill="#ECC94B" stroke="#23170B" stroke-width="2"/>
            <rect x="15" y="31" width="30" height="4" rx="2" fill="#C98A2C" stroke="#23170B" stroke-width="1.6"/>
            <circle cx="30" cy="37" r="3.5" fill="#7A4B12"/>
          </svg>
          <div class="cell-sub">${c.bellSub}</div>
        </div>
      </div>
    </div>

    <div class="fold-bar">${c.foldLine}</div>

    <div class="bottom-grid">
      <div>
        <h2>${c.tokensHeading}</h2>
        <div class="tokens-grid">
          <div class="token"><strong>🦫 ${c.tokTack}</strong><br>${c.tokReach}</div>
          <div class="token"><strong>🥞 ${c.tokPancakes}</strong></div>
          <div class="token"><strong>🔔 ${c.tokBell}</strong></div>
          <div class="token frog-tok"><strong>🐸 ${c.tokFrog} #1</strong></div>
          <div class="token frog-tok"><strong>🐸 ${c.tokFrog} #2</strong></div>
          <div class="token frog-tok"><strong>🐸 ${c.tokFrog} #3</strong></div>
          ${planksHTML}
          <div class="token plank-tok"><strong>🪵 ${c.tokPlank} #5–8</strong></div>
          <div class="token"><strong>🎯 ${c.tokTrouble}</strong></div>
        </div>
      </div>

      <div>
        <h2>${c.cardsHeading}</h2>
        <div class="cards-grid">
          <div class="p-card loop-c">↻ ${c.cRepeat}</div>
          <div class="p-card loop-c">🔭 ${c.cUntilDry}</div>
          <div class="p-card loop-c">🔔 ${c.cUntilBell}</div>
          <div class="p-card">🪵 ${c.cLay}</div>
          <div class="p-card if-c">⑂ ${c.cIfWater}</div>
          <div class="p-card">🐾 ${c.cStep}</div>
          <div class="p-card">🥞 ${c.cServe}</div>
        </div>
      </div>
    </div>

    <p class="footer">${c.footer}</p>
  </div>
</body>
</html>`;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const proofDir = join(__dirname, "proof");
  mkdirSync(proofDir, { recursive: true });

  const pw = await loadPlaywright();
  const browser = await pw.chromium.launch({
    executablePath: CHROME_BIN,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
  });

  const page = await browser.newPage({ viewport: { width: 1120, height: 860 } });
  for (const [key, copy] of Object.entries(PRINT_COPY)) {
    const html = renderPrintableHTML(copy);
    const htmlDebugPath = join(proofDir, `printable-${key}.html`);
    writeFileSync(htmlDebugPath, html, "utf8");

    await page.setContent(html, { waitUntil: "load" });
    const pdfPath = join(OUT_DIR, copy.file);
    await page.pdf({
      path: pdfPath,
      format: "Letter",
      landscape: true,
      printBackground: true,
      margin: { top: "0.25in", right: "0.25in", bottom: "0.25in", left: "0.25in" },
    });
    const pngPreview = join(proofDir, `printable-${key}.png`);
    await page.screenshot({ path: pngPreview, fullPage: true });
    const sz = statSync(pdfPath).size;
    console.log(`Built ${pdfPath} (${sz} bytes)`);
  }

  await browser.close();
}

await main();
