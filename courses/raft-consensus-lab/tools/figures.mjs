// Keep the printable lesson and its starting diagram in sync with the live lab.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { lessons } from '../lessons.js';
import { rules } from '../rules.js';
import { createScenario } from '../scenarios.js';
import { topology } from '../topology.js';
const dir=new URL('../lessons/',import.meta.url);
const check=process.argv.includes('--check');
if(!check) mkdirSync(new URL('figures/',dir),{recursive:true});
function keep(path,content){
  const url=new URL(path,dir);
  if(!check) writeFileSync(url,content);
  else if(readFileSync(url,'utf8')!==content)throw Error('Regenerate '+path);
}
for(const l of lessons){
  const id=String(l.id).padStart(2,'0'),scenario=createScenario(l.id),r=rules[l.id-1];
  const picture=()=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 280" width="520" height="280" style="background:#eff2e8">'+topology(scenario.engine,[],true,l.id)+'</svg>\n';
  keep('figures/'+id+'.svg',picture());
  for(const step of scenario.steps) step.run(scenario.engine);
  keep('figures/'+id+'-after.svg',picture());
  const list=items=>items.map((s,i)=>(i+1)+'. '+s).join('\n');
  const markdown=['# '+l.title,l.opening,'![Starting machines and their links](figures/'+id+'.svg)','## Make a prediction','{{practice:predict-'+l.id+'}}','## Step through the trace · '+l.topic,l.inspect,list(scenario.steps.map(s=>s.label)),'![Machines after the final guided step](figures/'+id+'-after.svg)','## Read the evidence',l.explain,
    'Compare your prediction with the machine records.',list(l.feedback),'## Repair the cluster',l.task,'{{practice:repair-'+l.id+'}}','## Check your repair',list(l.build.feedback),'## Implement the Raft rule',r.prompt,'```js\nfunction '+r.name+'('+r.signature+') {\n'+r.starter+'\n}\n```','Test your rule. Inspect the first case that fails, edit the function and run it again.'].join('\n\n')+'\n';
  const glossary = /\b(majority|votes?|voters?|joint roster|handover|quorum|timeout)\b/gi;
  const seen=new Set();
  const marked=markdown.split('\n\n').map(paragraph=>{
    if (/^(?:#|```|!|\{\{)/.test(paragraph)) return paragraph;
    return paragraph.replace(glossary, term=>{
      const key=term.toLowerCase();
      if(seen.has(key)) return term;
      seen.add(key);
      return '**'+term+'**';
    });
  }).join('\n\n');
  keep(id+'.md',marked);
}
