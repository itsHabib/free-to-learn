import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const courseRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const outputDir = join(courseRoot, 'lessons', 'figures');
const check = process.argv.includes('--check');
const colors = {
  paper: '#FAF8F4',
  ink: '#17212B',
  muted: '#5E6872',
  line: '#AAB2B9',
  blue: '#D9EAF7',
  blueStrong: '#2774A6',
  green: '#DCEFD9',
  greenStrong: '#2E7D4F',
  amber: '#F7E6B5',
  amberStrong: '#9A6712',
  red: '#F5D8D2',
  redStrong: '#A94335',
};

const esc = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[char]));

function shell({ title, desc, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="420" viewBox="0 0 960 420" role="img" aria-labelledby="title desc">
  <title id="title">${esc(title)}</title>
  <desc id="desc">${esc(desc)}</desc>
  <rect width="960" height="420" fill="${colors.paper}"/>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${colors.ink}"/></marker>
  </defs>
  <style>
    text{font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;fill:${colors.ink}}
    .title{font-size:26px;font-weight:700}.label{font-size:19px;font-weight:650}.small{font-size:16px}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:17px}.muted{fill:${colors.muted}}
    .box{stroke:${colors.ink};stroke-width:2}.flow{stroke:${colors.ink};stroke-width:2.5;fill:none;marker-end:url(#arrow)}
  </style>
  <text class="title" x="48" y="44">${esc(title)}</text>
${body}
</svg>
`;
}

const figures = [
  {
    name: '01-canonical-bytes.svg',
    svg: shell({
      title: 'Object order versus canonical bytes',
      desc: 'Two JSON objects with reversed property order feed one fixed field order and produce the same signed bytes.',
      body: `  <rect class="box" x="48" y="92" width="252" height="86" rx="14" fill="${colors.blue}"/>
  <text class="label" x="174" y="124" text-anchor="middle">object one</text>
  <text class="mono" x="174" y="155" text-anchor="middle">{a:1,b:2}</text>
  <rect class="box" x="48" y="226" width="252" height="86" rx="14" fill="${colors.blue}"/>
  <text class="label" x="174" y="258" text-anchor="middle">object two</text>
  <text class="mono" x="174" y="289" text-anchor="middle">{b:2,a:1}</text>
  <path class="flow" d="M 300 135 C 360 135, 360 188, 414 188"/>
  <path class="flow" d="M 300 269 C 360 269, 360 216, 414 216"/>
  <rect class="box" x="416" y="154" width="224" height="102" rx="14" fill="${colors.amber}"/>
  <text class="label" x="528" y="188" text-anchor="middle">fixed field order</text>
  <text class="mono" x="528" y="222" text-anchor="middle">[a, b] → [1, 2]</text>
  <path class="flow" d="M 640 205 L 716 205"/>
  <rect class="box" x="718" y="154" width="194" height="102" rx="14" fill="${colors.green}"/>
  <text class="label" x="815" y="188" text-anchor="middle">signed bytes</text>
  <text class="mono" x="815" y="222" text-anchor="middle">[1,2]</text>
  <text class="small muted" x="480" y="360" text-anchor="middle">Meaning chooses the bytes. Property arrival order does not.</text>`,
    }),
  },
  {
    name: '02-atomic-transition.svg',
    svg: shell({
      title: 'One complete state update',
      desc: 'A valid transfer updates both balances and the sender nonce together, while a replay leaves state unchanged.',
      body: `  <rect class="box" x="48" y="108" width="230" height="172" rx="14" fill="${colors.blue}"/>
  <text class="label" x="163" y="143" text-anchor="middle">before</text>
  <text class="mono" x="78" y="184">a: balance 10</text>
  <text class="mono" x="78" y="216">a: nonce 3</text>
  <text class="mono" x="78" y="248">b: balance 2</text>
  <path class="flow" d="M 278 194 L 390 194"/>
  <rect class="box" x="392" y="122" width="176" height="144" rx="14" fill="${colors.amber}"/>
  <text class="label" x="480" y="158" text-anchor="middle">transfer</text>
  <text class="mono" x="480" y="196" text-anchor="middle">a → b: 7</text>
  <text class="mono" x="480" y="230" text-anchor="middle">nonce 3</text>
  <path class="flow" d="M 568 194 L 680 194"/>
  <rect class="box" x="682" y="108" width="230" height="172" rx="14" fill="${colors.green}"/>
  <text class="label" x="797" y="143" text-anchor="middle">after</text>
  <text class="mono" x="712" y="184">a: balance 3</text>
  <text class="mono" x="712" y="216">a: nonce 4</text>
  <text class="mono" x="712" y="248">b: balance 9</text>
  <rect class="box" x="306" y="324" width="348" height="54" rx="12" fill="${colors.red}"/>
  <text class="small" x="480" y="358" text-anchor="middle">Replay nonce 3 → reject; no fields change</text>`,
    }),
  },
  {
    name: '03-merkle-proof.svg',
    svg: shell({
      title: 'A proof is tied to one state root',
      desc: 'A leaf and two sibling hashes rebuild yesterday’s root, but do not prove today’s changed account value.',
      body: `  <rect class="box" x="48" y="150" width="172" height="82" rx="14" fill="${colors.blue}"/>
  <text class="label" x="134" y="183" text-anchor="middle">account c</text>
  <text class="mono" x="134" y="211" text-anchor="middle">balance 8</text>
  <path class="flow" d="M 220 191 L 304 191"/>
  <rect class="box" x="306" y="118" width="214" height="146" rx="14" fill="${colors.amber}"/>
  <text class="label" x="413" y="153" text-anchor="middle">proof path</text>
  <text class="mono" x="413" y="190" text-anchor="middle">nearby value D</text>
  <text class="mono" x="413" y="224" text-anchor="middle">nearby value AB</text>
  <path class="flow" d="M 520 191 L 604 191"/>
  <rect class="box" x="606" y="150" width="306" height="82" rx="14" fill="${colors.green}"/>
  <text class="label" x="759" y="183" text-anchor="middle">yesterday&apos;s root matches</text>
  <text class="small" x="759" y="211" text-anchor="middle">the historical claim is authentic</text>
  <rect class="box" x="290" y="316" width="380" height="58" rx="12" fill="${colors.red}"/>
  <text class="small" x="480" y="351" text-anchor="middle">Today c = 3 → old proof is genuine but stale</text>`,
    }),
  },
  {
    name: '04-mempool-dependency.svg',
    svg: shell({
      title: 'Earlier input can become ready later',
      desc: 'A future nonce waits on the first pass, then becomes ready after the earlier nonce advances state.',
      body: `  <text class="label" x="88" y="106">input order</text>
  <rect class="box" x="48" y="130" width="234" height="70" rx="12" fill="${colors.amber}"/>
  <text class="mono" x="165" y="173" text-anchor="middle">a nonce 1</text>
  <rect class="box" x="48" y="226" width="234" height="70" rx="12" fill="${colors.green}"/>
  <text class="mono" x="165" y="269" text-anchor="middle">a nonce 0</text>
  <path class="flow" d="M 282 261 L 402 261"/>
  <rect class="box" x="404" y="214" width="204" height="94" rx="14" fill="${colors.green}"/>
  <text class="label" x="506" y="250" text-anchor="middle">pass one</text>
  <text class="small" x="506" y="280" text-anchor="middle">accept nonce 0</text>
  <path class="flow" d="M 506 214 C 506 160, 350 162, 284 164"/>
  <path class="flow" d="M 608 261 L 724 261"/>
  <rect class="box" x="726" y="214" width="186" height="94" rx="14" fill="${colors.blue}"/>
  <text class="label" x="819" y="250" text-anchor="middle">pass two</text>
  <text class="small" x="819" y="280" text-anchor="middle">accept nonce 1</text>
  <text class="small muted" x="480" y="366" text-anchor="middle">Selection repeats because accepted work can make earlier input valid.</text>`,
    }),
  },
  {
    name: '05-block-validation.svg',
    svg: shell({
      title: 'Check a block before selection',
      desc: 'An advertised height of one thousand conflicts with its parent at height four, so validation rejects it before comparison.',
      body: `  <rect class="box" x="48" y="132" width="224" height="132" rx="14" fill="${colors.green}"/>
  <text class="label" x="160" y="169" text-anchor="middle">checked parent</text>
  <text class="mono" x="160" y="207" text-anchor="middle">height 4</text>
  <text class="mono" x="160" y="239" text-anchor="middle">state root R4</text>
  <path class="flow" d="M 272 198 L 382 198"/>
  <rect class="box" x="384" y="108" width="250" height="180" rx="14" fill="${colors.red}"/>
  <text class="label" x="509" y="148" text-anchor="middle">proposed child</text>
  <text class="mono" x="509" y="188" text-anchor="middle">claims height 1000</text>
  <text class="mono" x="509" y="222" text-anchor="middle">parent height 4</text>
  <text class="small" x="509" y="256" text-anchor="middle">expected height is 5</text>
  <path class="flow" d="M 634 198 L 744 198"/>
  <rect class="box" x="746" y="132" width="166" height="132" rx="14" fill="${colors.amber}"/>
  <text class="label" x="829" y="176" text-anchor="middle">selection</text>
  <text class="small" x="829" y="210" text-anchor="middle">never sees</text>
  <text class="small" x="829" y="238" text-anchor="middle">this claim</text>
  <text class="small muted" x="480" y="354" text-anchor="middle">Untrusted height cannot buy priority.</text>`,
    }),
  },
  {
    name: '06-fork-choice.svg',
    svg: shell({
      title: 'The same records select the same head',
      desc: 'Two nodes receive equal-height records in opposite orders, then both choose the smaller block identifier.',
      body: `  <rect class="box" x="48" y="102" width="248" height="102" rx="14" fill="${colors.blue}"/>
  <text class="label" x="172" y="138" text-anchor="middle">node X arrival</text>
  <text class="mono" x="172" y="174" text-anchor="middle">height 3: f, then a</text>
  <rect class="box" x="48" y="242" width="248" height="102" rx="14" fill="${colors.blue}"/>
  <text class="label" x="172" y="278" text-anchor="middle">node Y arrival</text>
  <text class="mono" x="172" y="314" text-anchor="middle">height 3: a, then f</text>
  <path class="flow" d="M 296 153 C 356 153, 356 205, 416 205"/>
  <path class="flow" d="M 296 293 C 356 293, 356 241, 416 241"/>
  <rect class="box" x="418" y="168" width="230" height="112" rx="14" fill="${colors.amber}"/>
  <text class="label" x="533" y="207" text-anchor="middle">selection rule</text>
  <text class="small" x="533" y="242" text-anchor="middle">height, then smaller ID</text>
  <path class="flow" d="M 648 224 L 744 224"/>
  <rect class="box" x="746" y="168" width="166" height="112" rx="14" fill="${colors.green}"/>
  <text class="label" x="829" y="210" text-anchor="middle">both select</text>
  <text class="mono" x="829" y="247" text-anchor="middle">ID a</text>
  <text class="small muted" x="480" y="370" text-anchor="middle">Arrival order changes. The selected head does not.</text>`,
    }),
  },
  {
    name: '07-quorum-overlap.svg',
    svg: shell({
      title: 'Two quorums must overlap',
      desc: 'Two groups of three among four validators share two identities, so one honest overlap blocks conflicting certificates under the stated fault bound.',
      body: `  <circle cx="370" cy="220" r="142" fill="${colors.blue}" stroke="${colors.blueStrong}" stroke-width="3"/>
  <circle cx="590" cy="220" r="142" fill="${colors.amber}" fill-opacity="0.82" stroke="${colors.amberStrong}" stroke-width="3"/>
  <text class="label" x="302" y="116" text-anchor="middle">quorum X</text>
  <text class="label" x="658" y="116" text-anchor="middle">quorum Y</text>
  <text class="mono" x="282" y="225" text-anchor="middle">a</text>
  <text class="mono" x="360" y="292" text-anchor="middle">c</text>
  <text class="mono" x="480" y="190" text-anchor="middle">b</text>
  <text class="mono" x="480" y="260" text-anchor="middle">d</text>
  <text class="small" x="678" y="225" text-anchor="middle">same two</text>
  <text class="small muted" x="480" y="382" text-anchor="middle">Three of four plus three of four means at least two shared voters.</text>`,
    }),
  },
  {
    name: '08-reorganization.svg',
    svg: shell({
      title: 'Rebuild from the winning branch',
      desc: 'The abandoned branch transaction is gathered, the winning state is selected, and every candidate is revalidated before returning to the ready pool.',
      body: `  <rect class="box" x="48" y="112" width="216" height="88" rx="14" fill="${colors.red}"/>
  <text class="label" x="156" y="147" text-anchor="middle">old branch</text>
  <text class="small" x="156" y="176" text-anchor="middle">a nonce 0 → b</text>
  <rect class="box" x="48" y="248" width="216" height="88" rx="14" fill="${colors.green}"/>
  <text class="label" x="156" y="283" text-anchor="middle">winning branch</text>
  <text class="small" x="156" y="312" text-anchor="middle">a nonce 0 → c</text>
  <path class="flow" d="M 264 156 C 350 156, 350 198, 416 198"/>
  <path class="flow" d="M 264 292 C 350 292, 350 246, 416 246"/>
  <rect class="box" x="418" y="164" width="228" height="116" rx="14" fill="${colors.amber}"/>
  <text class="label" x="532" y="204" text-anchor="middle">revalidate</text>
  <text class="small" x="532" y="238" text-anchor="middle">against winning state</text>
  <path class="flow" d="M 646 222 L 742 222"/>
  <rect class="box" x="744" y="112" width="168" height="88" rx="14" fill="${colors.red}"/>
  <text class="label" x="828" y="147" text-anchor="middle">drop</text>
  <text class="small" x="828" y="176" text-anchor="middle">stale nonce 0</text>
  <rect class="box" x="744" y="248" width="168" height="88" rx="14" fill="${colors.green}"/>
  <text class="label" x="828" y="283" text-anchor="middle">keep ready</text>
  <text class="small" x="828" y="312" text-anchor="middle">eligible candidates</text>`,
    }),
  },
  {
    name: '09-crash-restart.svg',
    svg: shell({
      title: 'Persist before a vote becomes visible',
      desc: 'A vote for X is written to durable history before it is sent, so a crash cannot make a later conflicting Y look new.',
      body: `  <rect class="box" x="48" y="164" width="168" height="104" rx="14" fill="${colors.blue}"/>
  <text class="label" x="132" y="204" text-anchor="middle">request</text>
  <text class="mono" x="132" y="241" text-anchor="middle">height 7: X</text>
  <path class="flow" d="M 216 216 L 310 216"/>
  <rect class="box" x="312" y="164" width="168" height="104" rx="14" fill="${colors.green}"/>
  <text class="label" x="396" y="204" text-anchor="middle">persist</text>
  <text class="small" x="396" y="241" text-anchor="middle">journal remembers X</text>
  <path class="flow" d="M 480 216 L 574 216"/>
  <rect class="box" x="576" y="164" width="144" height="104" rx="14" fill="${colors.amber}"/>
  <text class="label" x="648" y="204" text-anchor="middle">send X</text>
  <text class="small" x="648" y="241" text-anchor="middle">peers can see it</text>
  <path class="flow" d="M 720 216 L 814 216"/>
  <rect class="box" x="816" y="164" width="96" height="104" rx="14" fill="${colors.red}"/>
  <text class="label" x="864" y="204" text-anchor="middle">crash</text>
  <text class="small" x="864" y="241" text-anchor="middle">restart</text>
  <path d="M 864 268 L 864 326 L 396 326 L 396 270" stroke="${colors.ink}" stroke-width="2.5" fill="none" marker-end="url(#arrow)"/>
  <text class="small muted" x="630" y="360" text-anchor="middle">Recovered journal blocks conflicting Y.</text>`,
    }),
  },
];

await mkdir(outputDir, { recursive: true });
const problems = [];

for (const figure of figures) {
  const path = join(outputDir, figure.name);
  if (check) {
    let existing = '';
    try { existing = await readFile(path, 'utf8'); } catch { problems.push(`${figure.name}: missing`); continue; }
    if (existing !== figure.svg) problems.push(`${figure.name}: generated bytes differ`);
    if (!existing.includes(`fill="${colors.paper}"`)) problems.push(`${figure.name}: missing ${colors.paper} background`);
    if (!/<desc id="desc">[^<]+<\/desc>/.test(existing)) problems.push(`${figure.name}: missing nonempty desc`);
  } else {
    await writeFile(path, figure.svg);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`${check ? 'Verified' : 'Generated'} ${figures.length} deterministic lesson figures.`);
}
