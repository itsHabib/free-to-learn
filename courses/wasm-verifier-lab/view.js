// Shared by the browser's editable console and the direct-file lesson builder.
export const escapeHTML = value => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const e = escapeHTML;
export const pad = n => String(n).padStart(2, '0');
export function instruction(ins) {
  const fields = [ins.op];
  if ('value' in ins) fields.push(ins.value);
  if ('depth' in ins) fields.push(ins.depth);
  if (ins.params?.length) fields.push('('+ins.params.join(' ')+')');
  if (ins.results?.length) fields.push('→ '+ins.results.join(' '));
  if (ins.offset !== undefined) fields.push('offset='+ins.offset);
  if (ins.align !== undefined) fields.push('align='+ins.align);
  return fields.join(' ');
}
function listing(program, pc) {
  return '<ol class="listing" aria-label="Decoded instructions">'+program.code.map((ins,i)=>
    '<li'+(pc===i?' class="current" aria-current="step"':'')+'><span>'+pad(i)+'</span><code>'+e(instruction(ins))+'</code></li>').join('')+'</ol>';
}
function memory(f) {
  const a=f.access;
  const bytes=f.bytes ?? Array(8).fill(null);
  return '<div class="mem-head"><h4>Linear memory</h4><small>Tail of page 0</small></div><div class="memory" aria-label="Last eight addresses, followed by the guard region">'+
    bytes.map((v,i)=>{
      const address=65528+i;
      const hit=a && a.start<=address && address<a.end;
      return '<div class="byte'+(hit?' touched':'')+'"><b>'+(v==null?'–':v.toString(16).toUpperCase().padStart(2,'0'))+'</b><small>'+address+'</small></div>';
    }).join('')+'<div class="guard"><b>×</b><small>65536+</small></div></div><p class="memory-note">'+
    (a?'Base '+a.address+' + offset '+a.offset+' = '+a.start+'. Four bytes need ['+a.start+', '+a.end+'). '+
      (a.ok?'The whole range fits.':'The end exceeds '+a.byteLength+'. No bytes move.'):
      (f.bytes?'Each pair is one byte in base sixteen. The striped guard region marks addresses outside the page.':'Type checking does not read or write bytes.'))+'</p>';
}
function state(f, program) {
  const stack=f.stack.map(x=>'<span class="chip">'+e(x.type)+(x.value===undefined?'':' <b>'+e(x.value)+'</b>')+'</span>').join('');
  const labels=f.labels.map(x=>'<span class="chip label-chip">'+e(x.kind)+' <small>h='+x.height+'</small>'+(x.unreachable?' · unreachable':'')+'</span>').join('');
  return '<div class="machine"><section><h4>Bytecode <small>instruction address</small></h4>'+listing(program,f.pc)+'</section><section class="instrument">'+
    '<h4>Operand stack <small>'+ (f.beforeRejection?'before rejection · ':'') +'top at right</small></h4><div class="chips">'+(stack||'<span class="empty">[ ] Empty</span>')+'</div>'+
    '<h4>Control label stack <small>innermost at right</small></h4><div class="chips">'+(labels||'<span class="empty">[ ] Exited</span>')+'</div>'+
    '<p class="memory-note">Each label keeps its entry height (h = stack height when the block opened).</p>'+memory(f)+'</section></div>';
}
function stage(id,program,trace,running,ending) {
  const first={pc:-1,op:'Ready',stack:[],labels:[{kind:'function',height:0}],bytes:running?Array(8).fill(0):undefined,
    note:running?'Start with an empty stack and one page of zero bytes.':'Start with an empty stack. Read the instructions in order.'};
  const frames=[first,...trace];
  return '<fieldset class="stage"><legend>Instruction step</legend>'+frames.map((f,i)=>{
    const key=id+'-s'+i;
    const button=(idx,txt)=>'<label class="move" for="'+id+'-s'+idx+'">'+txt+'</label>';
    return '<input class="visually-hidden step-radio" type="radio" name="'+id+'-step" id="'+key+'"'+(i===0?' checked':'')+'><label class="step-chip" for="'+key+'"><span class="visually-hidden">Step </span>'+i+'</label>'+
      '<section class="snapshot"><div class="readout"><span class="point"></span><strong>'+e(f.op)+'</strong><small>'+i+' / '+(frames.length-1)+'</small></div>'+
      '<p class="step-note">'+e(f.note)+'</p>'+state(f,program)+'<div class="moves">'+
      (i>0?button(i-1,'← Back'):'<span></span>')+(i<frames.length-1?button(i+1,'Step forward →'):'<strong>'+e(ending)+'</strong>')+'</div></section>';
  }).join('')+'</fieldset>';
}
export function bench(id, program, result) {
  const {validation:v,runtime:r}=result;
  const tab=(key,caption,content,checked)=>'<input type="radio" class="visually-hidden mode" id="'+id+'-'+key+'" name="'+id+'-mode"'+(checked?' checked':'')+'><label class="mode-label" for="'+id+'-'+key+'">'+caption+'</label><div class="mode-body">'+content+'</div>';
  return '<div class="bench">'+tab('validate','Check types',stage(id+'-v',program,v.trace,false,v.ok?'Types accepted':'Types rejected'),true)+
    tab('run','Run values',r.status==='invalid'?'<p class="invalid">Execution is blocked. '+e(v.error)+'</p>':stage(id+'-r',program,r.trace,true,r.truncated?'End of displayed steps':({done:'Run finished',trap:'Run trapped',limit:'Lab step limit'})[r.status]),false)+'</div>';
}
