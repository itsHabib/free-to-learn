import { readFileSync, writeFileSync } from 'node:fs';
import { lessons } from '../lessons.js';
import { generator } from '../rs-engine.js';

const ink = '#173f36', muted = '#47635a', accent = '#a6462c';
const text = (x,y,value,size=21,fill=ink,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="Menlo,Consolas,monospace" font-size="${size}">${value}</text>`;
const line = (x1,y1,x2,y2,color=muted) => `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="2"/>`;
const rect = (x,y,w,h,fill,stroke=ink,rx=5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
function drive(x,id,state,status) {
  const color = ['#a34b34','#98671c','#277054'][state];
  const top = ['#f0d5c8','#eedeba','#d1e3d8'][state];
  const body = ['#ab745f','#ab8d58','#718f7e'][state];
  const sx = [9,105], sy = [9,70];
  const screws = sx.flatMap(a=>sy.map(b=>`<circle cx="${a}" cy="${b}" r="2.7" fill="#f7f5eb" stroke="#50665b"/>`)).join('');
  return `<g transform="translate(${x} 25)">
    <g transform="matrix(.91 -.28 .39 .79 4 47)">
      <path d="M0 9Q0 1 9 1H105Q115 1 115 9V76L115 88Q115 95 108 95H8Q0 95 0 88Z" fill="${body}" stroke="${ink}" stroke-width="2"/>
      <rect x="0" y="0" width="115" height="80" rx="8" fill="${top}" stroke="${ink}" stroke-width="2"/>
      <rect x="6" y="4" width="102" height="71" rx="8" fill="none" stroke="${body}"/>
      <circle cx="59" cy="39" r="30" fill="url(#disc)" stroke="${ink}" stroke-width="1.7"/>
      <circle cx="59" cy="39" r="24" fill="none" stroke="#aab8ab"/>
      <circle cx="59" cy="39" r="18" fill="none" stroke="#e8eae0" stroke-width="3"/>
      <circle cx="59" cy="39" r="8" fill="${body}" stroke="${ink}" stroke-width="1.5"/>
      <circle cx="59" cy="39" r="3" fill="#f7f7e9"/>
      <path d="M89 61L67 32L66 33L79 65Z" fill="#638072" stroke="${ink}" stroke-width="1.3"/>
      <circle cx="86" cy="63" r="6" fill="#bed0bc" stroke="${ink}"/>
      ${screws}<path d="M8 85H57M8 88H51" stroke="${ink}" stroke-width="2"/>
      <rect x="87" y="82" width="14" height="5" rx="1" fill="${color}"/>
    </g>
    ${text(70,142,id,21)}${text(70,169,status,16,color)}</g>`;
}
function cells(y,values,{start=105,step=81,width=63}={}) {
  return values.map((v,i)=>rect(start+i*step,y,width,40,i===0?'#d7e8d9':'#f7f7ec')+text(start+i*step+width/2,y+28,v)).join('');
}
function grid(rows,labels,options={}) {
  return rows.map((row,i)=>text(74,76+53*i,labels[i],17,muted,'end')+cells(49+53*i,row,options)).join('');
}
const pictures = [
  [drive(28,'Drive A',0,'Offline'),drive(183,'Drive B',1,'Read error'),drive(338,'Drive C',2,'Readable'),drive(493,'Drive P',2,'Readable')].join(''),
  text(140,44,'First byte',18)+text(298,44,'Second byte',18)+text(452,44,'P',18)+text(575,44,'P′',18)+
    [0,1].map((i)=>[i?'00':'01',i?'03':'02','03','03'].map((v,j)=>rect([92,249,404,526][j],66+i*61,98,45,j<2?'#f9f7ef':'#cce2cf')+text([141,298,453,575][j],97+i*61,v)).join('')).join(''),
  text(335,44,'0x80',24)+cells(70,['1','0','0','0','0','0','0','0'],{start:53,step:72,width:58})+line(79,139,580,139)+line(79,139,93,131)+line(79,139,93,147)+text(335,179,'Shift one place left',20),
  (()=>{const rows=generator(4,2,'vandermonde');return [0,1,2,3,4,5].map((i)=>text(120,40+i*29,i<4?'Drive '+ 'ABCD'[i]:'Check '+(i-3),18,muted,'end') + rows[i].map((v,c)=>rect(152+c*100,17+i*29,83,25,i<4?'#f8f7ec':'#d4e6d5')+text(194+c*100,36+i*29,v,18)).join('')).join('')})(),
  ['A','B','C'].map((v,i)=>rect(44+i*132,51,112,108,'#e2ecde')+text(100+i*132,91,'Drive '+v,18)+text(100+i*132,132,'× '+[1,2,4][i],28)).join('')+line(421,52,421,159)+text(534,87,'P gap  03',21)+text(534,137,'Q gap  06',21),
  text(193,40,'Saved recipes',18)+text(485,40,'Start here',18)+grid([['1','1','1','0'],['1','2','0','1']],['P','Q'],{start:127,step:119,width:90})+line(346,55,346,163),
  text(189,37,'A',21)+text(354,37,'B',21)+text(521,37,'P',21)+grid([['01','02','03'],['00','03','03']],['Saved','Read'],{start:130,step:165,width:115}),
  ['Read','Check','Decide'].map((v,i)=>rect(35+i*216,70,160,70,i===1?'#cde2cf':'#f6f6ec')+text(115+i*216,113,v,25)+(i<2?text(224+i*216,113,'→',30):'')).join('')
];
const check = process.argv.includes('--check');
for (const [i,lesson] of lessons.entries()) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 210" role="img">
<title>${lesson.plate}</title><desc>${lesson.caption}</desc>
<defs><linearGradient id="disc" x1="0%" y1="0%" x2="90%" y2="95%"><stop offset="0" stop-color="#8fa79c"/><stop offset=".28" stop-color="#f2f3df"/><stop offset=".51" stop-color="#a0b5a7"/><stop offset=".73" stop-color="#dde6d6"/><stop offset="1" stop-color="#7b9686"/></linearGradient><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" stroke="#c7d6c7" fill="none" stroke-width=".7"/></pattern></defs>
<rect width="660" height="210" fill="#eaf0e5"/><rect width="660" height="210" fill="url(#grid)"/>${pictures[i]}</svg>\n`;
  const file = new URL('../figures/'+(i+1)+'.svg',import.meta.url);
  if (check && readFileSync(file,'utf8') !== svg) throw Error('Outdated figure '+(i+1));
  if (!check) writeFileSync(file,svg);
}
