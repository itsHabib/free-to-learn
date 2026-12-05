const ns = 'http://www.w3.org/2000/svg';
function shape(tag, attrs) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}
const rect = (x,y,width,height,cls,rx = 2) => shape('rect', {x,y,width,height,rx,class:cls});
const line = (x1,y1,x2,y2,cls = 'pen') => shape('line', {x1,y1,x2,y2,class:cls});
const label = (x,y,words,cls = '') => {
  const node = shape('text', {x,y,class:cls,'text-anchor':'middle'});
  node.textContent = words;
  return node;
};

function receipts(svg, count) {
  for (const x of [28, 207]) {
    svg.append(rect(x+8,20,108,100,'sheet-back'),rect(x+4,24,108,100,'sheet'),rect(x,28,108,100,'sheet'));
    svg.append(label(x+54,51,x === 28 ? 'ORDERS' : 'RECEIPTS','sheet-title'),line(x+12,58,x+96,58));
    for (let n = 0; n < 4; n++) {
      const y = 69 + n * 14;
      svg.append(rect(x+12,y-3,7,7,x === 28 && (n === 1 || count === 1e6) ? 'flag' : 'box'),line(x+28,y,x+82-(n%2)*16,y,'rule'));
    }
  }
  svg.append(line(151,82,196,82,'route'),shape('path',{d:'M187 73l9 9-9 9',class:'arrow'}));
}
function pages(svg, percent) {
  svg.append(label(179,23,'STORAGE PAGES','sheet-title'));
  // Each illustrated page holds twenty independently scattered rows.
  const pageHitRate = 1 - (1 - percent / 100) ** 20;
  const marked = Math.max(1, Math.round(20 * pageHitRate));
  for (let i = 0; i < 20; i++) {
    const x = 34 + (i % 10)*29, y = 43 + Math.floor(i/10)*37;
    svg.append(rect(x,y,23,29,((i*7)%20 < marked) ? 'flag' : 'sheet'),line(x+4,y+9,x+18,y+9,'rule'),line(x+4,y+15,x+15,y+15,'rule'));
  }
  svg.append(label(179,141,'A sample of the pages on disk','caption'));
}
function seller(svg, percent) {
  svg.append(label(174,21,'100,000 ORDERS','sheet-title'));
  for (let i = 0; i < 100; i++) {
    const x = 24 + (i % 20)*15.7, y = 38 + Math.floor(i/20)*15;
    svg.append(rect(x,y,11,11,i < percent ? 'flag' : 'box',1));
  }
  svg.append(label(180,140,'Each square represents 1,000 orders','caption'));
}
function cars(svg, percent) {
  const actual = Math.round(10000 * percent / 100);
  svg.append(rect(31,27,286,64,'sheet'),label(174,52,'10,000 LUXURY CARS','sheet-title'));
  svg.append(rect(45,65,258,12,'box'),rect(45,65,Math.max(0.5,258 * percent/100),12,'flag'));
  svg.append(line(175,92,175,106,'route'),label(175,131,actual.toLocaleString('en-US') + ' also German','caption'));
}
function routeMap(svg, percent) {
  const cards = [['Buyers','10%',89,38],['Items',percent+'%',269,38],['Carriers','all',89,124],['Boxes','all',269,124]];
  for (const [, ,x,y] of cards) svg.append(line(179,82,x,y,'rule'));
  for (const [name, share,x,y] of cards) {
    svg.append(rect(x-42,y-21,84,44,'sheet'),label(x,y-3,name,'link-label'),label(x,y+17,share));
  }
  svg.append(rect(142,65,75,33,'flag'),label(179,87,'Orders','link-label'));
}

const figures = [
  [receipts,'Each order has a receipt with the same order number. Flagged orders are marked in orange.'],
  [pages,'Orange pages hold matches. Follow one bookmark per match, even to a page already visited. Each visit costs about four page reads.'],
  [seller,'Orange squares belong to this seller. Extra orders go to slower disk storage when memory fills.'],
  [cars,'Work units measure effort. Finding one owner costs about 20 units. Making and using the owner list costs about 7,000 to 7,700.'],
  [routeMap,'Each match checks the orders left. All carriers and boxes qualify.']
];
export function drawFixture(index, value) {
  const svg = shape('svg',{viewBox:'0 0 350 160','aria-hidden':'true',focusable:'false'});
  figures[index][0](svg,value);
  const figure = document.createElement('figure');
  figure.className = 'fixture';
  const caption = document.createElement('figcaption');
  caption.textContent = figures[index][1];
  figure.append(svg,caption);
  return figure;
}
