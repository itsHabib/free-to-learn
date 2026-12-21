
const life=new AbortController();const $=id=>document.getElementById(id);let layout='clustered',prediction=null,checked=false,sequence=0,pending=false;
const positions=()=>layout==='clustered'?[0,.001,.002,1]:[0,1/3,2/3,1];
const radius=()=>layout==='clustered'?.499:1/6;
window.ivyLessonState=()=>({visual:'boost-coverage-gap',layout,prediction,checked,radius:radius(),bound:radius(),completed:checked&&prediction===(radius()<=.2?'supported':'unsupported')});
window.ivySubmissionSequence=()=>sequence;
window.ivyQuestion=()=>({version:'coverage-v1',prompt:document.querySelector('fieldset legend').textContent,options:[...document.querySelectorAll('[name=prediction]')].map(node=>({value:node.value,label:node.parentElement.textContent.trim()})),premises:['Each dot is a measured error of zero.','Error changes at most one unit per unit of input distance.'],domain:[0,1],samplePositions:[...positions()],claimedErrorLimit:0.2,layout});
function labelScale(){draw();}
const resize=new ResizeObserver(labelScale);resize.observe(document.querySelector('svg'));
function draw(){
 const plot=document.querySelector('svg');const width=plot.getBoundingClientRect().width;plot.setAttribute('viewBox',`0 0 ${width} 270`);const span=width-56;$('axis-x').setAttribute('x2',width-16);$('limit').setAttribute('x2',width-16);$('one').setAttribute('x',width-16);$('input-label').setAttribute('x',width/2);
 const samples=positions();const points=[...samples,...samples.slice(1).map((x,i)=>(x+samples[i])/2)].sort((a,b)=>a-b);
 $('envelope').setAttribute('d',points.map((x,i)=>`${i?'L':'M'}${40+x*span},${230-Math.min(...samples.map(s=>Math.abs(x-s)))*320}`).join(' '));
 $('envelope-area').setAttribute('d',$('envelope').getAttribute('d')+` L${40+span},230 L40,230 Z`);$('envelope-area').classList.toggle('shown',checked);
 document.querySelectorAll('.samples circle').forEach((dot,i)=>dot.setAttribute('cx',40+samples[i]*span));
 $('positions').textContent=`Sample positions: ${layout==='clustered'?'0, 0.001, 0.002, 1':'0, ⅓, ⅔, 1'}`;
 // Label the limit line where it is drawn, and say that three samples overlap near 0 (visuals-01, visuals-02).
 $('limit-label').setAttribute('x',width-16);$('cluster-label').setAttribute('visibility',layout==='clustered'?'visible':'hidden');
 // The peak is an outcome, so its label appears only after the reveal (accessibility-05).
 const peak=points.reduce((best,x)=>{const e=Math.min(...samples.map(s=>Math.abs(x-s)));return e>best.e?{x,e}:best;},{x:0,e:-1});
 const peakX=40+peak.x*span;const peakY=230-peak.e*320;const labelX=Math.min(Math.max(peakX,78),width-70);const labelY=Math.min(peakY-12,146);
 $('peak-label').setAttribute('x',labelX);$('peak-label').setAttribute('y',labelY);$('peak-label').textContent=checked?`peak ${radius().toFixed(3)}`:'';$('peak-label').setAttribute('visibility',checked?'visible':'hidden');
 $('peak-leader').setAttribute('d',`M${labelX},${labelY+5} L${peakX},${peakY-3}`);$('peak-leader').setAttribute('visibility',checked?'visible':'hidden');
 for(const name of ['clustered','uniform'])$(name).setAttribute('aria-pressed',String(layout===name));
 $('envelope').classList.toggle('shown',checked);$('bound').textContent=checked?radius().toFixed(3):'?';$('radius').textContent=checked?radius().toFixed(3):'?';$('reveal').disabled=!prediction;
 $('chart-desc').textContent=checked?`A compatible error curve peaks at ${radius().toFixed(3)}. The claimed limit is 0.2.`:'The curve is withheld until you predict and reveal the unobserved bound.';
 $('verdict').className='';$('verdict').textContent='Awaiting a prediction';$('feedback').textContent='Choose a prediction before revealing the bound.';
 if(!checked)return;
 const correct=window.ivyLessonState().completed;$('verdict').className=correct?'good':'bad';$('verdict').textContent=correct?'✓ Prediction matches the evidence':'✗ Revisit your prediction';
 const missed=correct?'':layout==='clustered'?' You predicted supported. Three of the four samples sit within 0.002 of each other, leaving the gap from 0.002 to 1.':' You predicted unsupported. With these evenly spaced samples, every input is within 1/6 of a checked point.';
 $('feedback').textContent=(correct?'✓ Prediction matches the evidence. ':'✗ Revisit your prediction. ')+(layout==='clustered'?'The gap from 0.002 to 1 allows a peak of 0.499 at its midpoint. Zero errors at the samples don’t support the claimed limit.':'Every input is within 1/6 of a checked point. With the stated rate limit and zero measured error, the claim is supported.')+missed;
}
function listen(node,event,fn){node.addEventListener(event,fn,{signal:life.signal});}
for(const name of ['clustered','uniform'])listen($(name),'click',()=>{document.body.classList.add('changed');layout=name;checked=false;prediction=null;document.querySelectorAll('[name=prediction]').forEach(n=>n.checked=false);draw();});
document.querySelectorAll('[name=prediction]').forEach(node=>listen(node,'change',()=>{prediction=node.value;checked=false;draw();}));
listen($('reveal'),'click',async()=>{
 if(!prediction||pending)return;
 pending=true;document.querySelectorAll('button,input').forEach(node=>node.disabled=true);
 const state={...window.ivyLessonState(),checked:true,completed:prediction===(radius()<=.2?'supported':'unsupported')};
 try{
  const saved=parent===window||await window.ivySavePrediction?.(state);
  if(!saved){$('feedback').textContent='Prediction could not be saved. The bound remains withheld. Export your notebook before reloading.';return;}
  checked=true;sequence++;draw();
 }finally{pending=false;document.querySelectorAll('button,input').forEach(node=>node.disabled=false);$('reveal').disabled=!prediction;}
});
listen($('reset'),'click',()=>{layout='clustered';prediction=null;checked=false;document.querySelectorAll('[name=prediction]').forEach(n=>n.checked=false);draw();});
window.addEventListener('pagehide',()=>{life.abort();resize.disconnect();},{once:true});draw();
