import { add, mul, inv, log, exp, encode, recover, generator, crc32, verify, syndromes } from './rs-engine.js';

const hex = n => n.toString(16).toUpperCase().padStart(2,'0');
const bytes = values => values.map(n=>Uint8Array.of(n));
const data = bytes([0x31,0x52,0x63,0x74]);
const names = ['A','B','C','D','Check 1','Check 2'];

function node(tag, text, cls) {
  const el=document.createElement(tag);
  if(text !== undefined) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
function button(title, action) {
  const b=node('button',title,'minor'); b.type='button'; b.addEventListener('click',action); return b;
}
function selector(label, options, update) {
  const field=node('label',undefined,'field'); const control=node('select');
  control.append(...options.map((title,i)=>{const option=node('option',title); option.value=i; return option;}));
  field.append(node('span',label),control); control.addEventListener('change',update); return {field,control};
}
function choice(values) {return Number(values.control.value);}
function hexField(label, value, update) {
  const field=node('label',undefined,'field'); const control=node('input');
  control.value=value; control.maxLength=2; control.spellcheck=false; control.autocomplete='off';
  field.append(node('span',label),control); control.addEventListener('input',update); return {field,control};
}
function hexValue(field) {
  const s=field.control.value;
  return /^[\da-f]{1,2}$/i.test(s) ? parseInt(s,16) : null;
}
function shownPairs() {
  const pairs=[];
  for (let a=0;a<6;a++) for (let b=a+1;b<6;b++) pairs.push([a,b]);
  return pairs;
}

export function mountExperiment(host,lesson) {
  const controls=node('div',undefined,'controls');
  const screen=node('pre',undefined,'readout'); screen.setAttribute('aria-live','polite');
  host.append(controls,screen);
  if(lesson===1) {
    const model=selector('Check drives',['One check (P)','Two checks (P and Q)'],run);
    const b=selector('Drive B',['One block unreadable','All blocks readable'],run);
    controls.append(model.field,b.field);
    function run() {
      const k=3,m=choice(model)+1,kind=m===1?'xor':'raid6';
      const encoded=encode(data.slice(0,k),m,kind);
      const read=encoded.map((s,i)=> i===0 || (i===1 && choice(b)===0) ? null : s);
      const observed=read.map((s,i)=>'ABCPQ'[i]+' '+(s?hex(s[0]):'??')).join('   ');
      try {
        const result=recover(read,k,m,kind);
        screen.textContent=observed+'\n\nRestored photo bytes   '+result.shards.slice(0,k).map(s=>hex(s[0])).join('  ');
      } catch {
        const rem=add(encoded[3][0],encoded[2][0]);
        screen.textContent=observed+'\n\nA XOR B = '+hex(rem)+'. Both 00 / '+hex(rem)+' and 01 / '+hex(rem^1)+' fit.\nThe photo cannot be uniquely restored.';
      }
    }
    run(); return;
  }
  if(lesson===2 || lesson===3) {
    const a=hexField('Byte A',lesson===2?'01':'80',run),b=hexField('Byte B',lesson===2?'02':'02',run);
    controls.append(a.field,b.field);
    if (lesson===2) controls.append(button('Flip both low switches',()=>{
      const x=hexValue(a),y=hexValue(b);
      if(x===null||y===null) return run(); a.control.value=hex(x^1); b.control.value=hex(y^1); run();
    }));
    function run(){
      const x=hexValue(a),y=hexValue(b);
      if(x===null||y===null){screen.textContent='Enter one or two hexadecimal digits (0–9 or A–F) in each box.';return;}
      if(lesson===2){
        screen.textContent='A  '+x.toString(2).padStart(8,'0')+'    B  '+y.toString(2).padStart(8,'0')+'\n2 × B  '+mul(2,y).toString(2).padStart(8,'0')+'\n\nP      A XOR B       = '+hex(x^y)+'\nCopy   A XOR B       = '+hex(x^y)+'\nQ      A XOR (2 × B) = '+hex(x^mul(2,y));return;
      }
      if(!x||!y){screen.textContent='Product = 00. Zero has no entry in the log table.\nAddition (A XOR B) = '+hex(x^y);return;}
      const steps=log(x)+log(y);
      screen.textContent='Log steps (decimal)   '+log(x)+' + '+log(y)+' = '+steps+'\nWrapped step          '+steps+' mod 255 = '+steps%255+'\nExp at that step      '+hex(exp(steps))+'\n\nProduct (A × B)       '+hex(mul(x,y))+'\nAddition (A XOR B)    '+hex(add(x,y));
    }
    if(lesson===3){
      const table=node('details',undefined,'code-detail');
      const sample=[0,1,2,6,7,8,9,254].map(n=>String(n).padStart(3)+'     '+hex(exp(n))).join('\n');
      table.append(node('summary','Inspect the doubling list'),node('pre','Step   Byte\n'+sample+'\n255     01 (wraps to step 0)'));
      host.append(table);
    }
    run();return;
  }
  if(lesson===4){
    const pairs=shownPairs();
    const family=selector('Matrix family',['Vandermonde','Cauchy'],run);
    const lost=selector('Missing drives',pairs.map(([a,b])=>names[a]+' and '+names[b]),run);
    controls.append(family.field,lost.field);
    function run(){
      const kind=choice(family)?'cauchy':'vandermonde', pair=pairs[choice(lost)];
      const rows=generator(4,2,kind), encoded=encode(data,2,kind);
      const r=recover(encoded.map((s,i)=>pair.includes(i)?null:s),4,2,kind);
      screen.textContent='Survivors     '+r.selected.map(i=>names[i]).join('  ')+'\n\nTheir rows       Inverse (hex)\n'+r.inverse.map((row,i)=>rows[r.selected[i]].map(hex).join(' ')+'      '+row.map(hex).join(' ')).join('\n')+'\n\nRestored      '+r.shards.slice(0,4).map(s=>hex(s[0])).join('  ');
    }run();return;
  }
  if(lesson===5){
    const drive=selector('Change one byte on',['Drive A','Drive B','Drive C','Check P','Check Q'],run);
    const damage=selector('Change (XOR mask)',['03','17','80'],run);
    controls.append(drive.field,damage.field);
    function run(){
      const saved=encode(data.slice(0,3),2,'raid6'),idx=choice(drive),mask=[3,23,128][choice(damage)];
      const rows=saved.map(s=>s.slice());rows[idx][0]^=mask;
      const {p,q}=syndromes(rows,3),sp=p[0],sq=q[0];
      const weight=sp&&sq?mul(sq,inv(sp)):0;
      const found=sp&&sq?[1,2,4].indexOf(weight):sp?3:4;
      const delta=sp||sq;
      screen.textContent='P difference = '+hex(sp)+'     Q difference = '+hex(sq)+'\n'+(weight?'Q ÷ P = '+hex(weight)+' → drive ':'Only one check differs → ')+'ABCPQ'[found]+'\n\nRead '+hex(rows[found][0])+' XOR change '+hex(delta)+' = repaired '+hex(rows[found][0]^delta);
    }run();return;
  }
  if(lesson===6){
    const encoded=encode(data.slice(0,2),2,'raid6');
    const r=recover([null,null,...encoded.slice(2)],2,2,'raid6',true); let step=0;
    const prev=button('← Previous move',()=>{step--;run();}),next=button('Next move →',()=>{step++;run();});
    controls.append(prev,next);
    function run(){
      prev.disabled=step===0;next.disabled=step===r.steps.length-1;
      const s=r.steps[step];
      const lines=s.matrix.map(row=>row.slice(0,2).map(hex).join('  ')+'  │  '+row.slice(2).map(hex).join('  '));
      const last=next.disabled?'\n\nInverse × [P, Q] gives A = '+hex(r.shards[0][0])+' and B = '+hex(r.shards[1][0])+'.':'';
      screen.textContent='Move '+(step+1)+' of '+r.steps.length+'    P = '+hex(encoded[2][0])+'   Q = '+hex(encoded[3][0])+'\n\n'+lines.join('\n')+'\n\n'+s.label+last;
    }run();return;
  }
  if(lesson===7){
    const mode=selector('Inspect with',['XOR parity only','Trusted CRC-32 per piece','CRC-32 and RAID-6 repair'],run);
    controls.append(mode.field);
    function run(){
      const saved=encode(bytes([1,2]),2,'raid6'), fingerprints=saved.map(crc32);
      const read=saved.map(s=>s.slice());read[0][0]^=1;read[1][0]^=1;
      if(choice(mode)===0){screen.textContent='Read A 00   Read B 03   Stored P 03\n00 XOR 03 = 03. P agrees even with two changed bytes.';return;}
      const bad=verify(read,fingerprints);
      const rows=bad.map(i=>'AB'[i]+'   saved '+fingerprints[i].toString(16).padStart(8,'0')+'   read '+crc32(read[i]).toString(16).padStart(8,'0'));
      if(choice(mode)===2){
        const r=recover(read.map((s,i)=>bad.includes(i)?null:s),2,2,'raid6');
        rows.push('','Rebuilt A / B   '+r.shards.slice(0,2).map(s=>hex(s[0])).join(' / '),verify(r.shards,fingerprints).length?'Verification failed.':'All four fingerprints match.');
      }
      screen.textContent=rows.join('\n');
    }run();
  }
}
