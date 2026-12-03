// Draw the diagram used by both the HTML lesson and its readable source.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { lessons } from '../lessons.js';

const folder = fileURLToPath(new URL('../figures/', import.meta.url));
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ink = '#283b40', blue = '#2b6378', orange = '#ab4825';
const line = (x1,y1,x2,y2,color=ink,dash='') => '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="1.4" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
const path = (d,fill='none',stroke=ink) => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5" stroke-linejoin="round"/>';
const txt = (x,y,s,color=ink,size=15,weight=500) => '<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="ui-monospace, Menlo, monospace" font-weight="'+weight+'" font-size="'+size+'">'+esc(s)+'</text>';
function tile(x,y,w,h,label,fill='#e1eceb',color=ink) {
  return path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',fill,color)+txt(x+10,y+h/2+5,label,color,15);
}
function bytes() {
  let parts='';
  for(let j=0;j<4;j++) {
    const x=35+j*70, y=95-j*6;
    const s=j===3?orange:ink, f=j===3?'url(#hatch)':'#e4eeed';
    parts+=path('M'+x+' '+y+'l70 -6 20 -25 -70 6Z',f,s)
      +path('M'+x+' '+y+'l70 -6v29l-70 6Z',j===3?'#f5decf':'#b9d4d6',s)
      +txt(x+11,y+17,String(65533+j),s,13,600);
  }
  return parts+line(244,59,244,34,orange)+txt(223,26,'page ends',orange,14)+path('M39 147v8l275 -24v-8','none',orange)+txt(90,183,'one 4-byte write',orange,16,600);
}
function typePile(){
 return txt(28,41,'first add',blue)+tile(28,53,135,35,'1.5 f32')+tile(170,53,155,35,'2.25 f32')+txt(28,127,'last add',blue)+tile(28,139,135,35,'7 i32')+tile(170,139,155,35,'?', '#f4ddcc',orange);
}
function control(){
 return path('M26 12h306v174H26Z','#edf1e9')+txt(37,37,'2  block · exit')+path('M48 50h261v115H48Z','#d7e6e5',blue)+txt(59,75,'1  loop · start',blue)+tile(69,91,216,42,'0  if / else','#f4ddcc',orange)+txt(78,151,'br 2 → block',ink,14);
}
function floor(){
 return tile(67,137,112,34,'outer')+tile(67,91,112,34,'inside','#f4ddcc',orange)+line(32,132,306,132,orange,'5 4')+txt(195,127,'entry height',orange,14)+path('M84 78v-33m-5 6 5 -6 5 6','none',blue)+txt(107,52,'jump',blue);
}
function calls(){
 return txt(38,36,'slot',blue)+txt(113,36,'host function',blue)+tile(36,51,55,43,'0')+tile(99,51,223,43,'echo64   i64 → i64')+tile(36,100,55,43,'1','#f4ddcc',orange)+tile(99,100,223,43,'echo32   i32 → i32','#f4ddcc',orange)+txt(38,179,'Check before dispatch.',ink);
}
function graph(){
 return tile(111,19,135,32,'condition')+path('M175 51v10L87 89m88 -28 88 28','none',blue)+tile(48,89,88,34,'then')+tile(224,89,88,34,'else')+path('M92 123l79 27m95 -27 -85 27','none',blue)+tile(110,151,138,30,'join types','#f4ddcc',orange);
}
function exam(){
 return tile(36,25,286,40,'1   choose a table slot')+path('M179 65v16m-5 -5 5 5 5 -5','none',blue)+tile(36,84,286,40,'2   call the host')+path('M179 124v16m-5 -5 5 5 5 -5','none',blue)+tile(36,143,286,40,'3   write four bytes','#f4ddcc',orange);
}
function wide(){
 return txt(31,38,'32-bit address',blue)+tile(31,51,292,38,'4,294,967,295')+txt(40,120,'+ 1 byte offset',orange)+line(32,135,321,135)+txt(42,166,'4,294,967,296',ink,22,600);
}
const drawings=[bytes,typePile,control,floor,wide,calls,graph,exam];
const desc=[
 'Four adjacent byte addresses. The first three, 65533 through 65535, are inside the page. Address 65536 is hatched outside the page.',
 'Two f32 values feed the first add. The last add has one i32 and an empty input.',
 'The if sits inside the loop inside the block. Counting outward from zero makes br 2 target the block.',
 'A dashed line marks the stack height at entry. An outer value sits below it and a temporary value sits above.',
 'Adding one to the last 32-bit address gives 4,294,967,296.',
 'Table slot zero contains echo64. Slot one contains echo32. Each row shows the input and result type.',
 'A condition splits into two paths. Both paths lead to a join where their stack types must agree.',
 'The path has three steps in order. Choose a table slot, call its function, then write its result.'
];
mkdirSync(folder,{recursive:true});
for(const [i,draw] of drawings.entries()){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 202" role="img" aria-labelledby="t d"><title id="t">'+esc(lessons[i].figure.title)+'</title><desc id="d">'+desc[i]+'</desc><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fae9dc"/><path d="M-2 2l4 -4M0 6l6 -6M4 8l4 -4" stroke="#bf7657" stroke-width="1"/></pattern></defs>'+draw()+'</svg>\n';
 const filename=folder+'lesson-'+(i+1)+'.svg';
 if(process.argv.includes('--check')){if(readFileSync(filename,'utf8')!==svg) throw Error('Figure differs: '+filename);}
 else writeFileSync(filename,svg);
}
