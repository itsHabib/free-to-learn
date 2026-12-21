// Run one check with node starter/check.mjs 1. Add --keep to take a checkpoint.
import { copyFile, mkdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import { chapters } from '../lab/chapters.mjs';
import { crossing, distanceAt, initial, pitchAt, rides, round, waveSample } from '../lab/model.mjs';
import { surface } from '../scene/waves.mjs';

const args=process.argv.slice(2);
const unit=args.find(x=>/^[1-8]$/.test(x));
const valid=args.every(v=>v===unit||['--keep','--all'].includes(v));
if(!valid||!unit&&!args.includes('--all')) {
  console.error('Choose a lesson from 1 to 8, or --all. Add --keep to save a checked copy.');
  process.exit(2);
}
const file=new URL('rules.mjs',import.meta.url);
const rules=await import(file.href);
const build=chapters.slice(1).map(lesson=>lesson.build);
function check(i){
  const task=build[i-1];
  const apply=rules[task.target];
  if(typeof apply!=='function')throw Error('Restore export function '+task.target+' in starter/rules.mjs.');
  for(const [input,result] of task.cases){
    const got=apply(...Object.values(input));
    if(!Number.isFinite(got)||Math.abs(got-result)>1e-7){
      console.error('Lesson '+i+' · '+task.target+'('+Object.values(input).join(', ')+') returned '+String(got)+'. Expected '+result+'.');
      console.error(task.intro);
      return false;
    }
  }
  console.log('Lesson '+i+' · '+task.target+' passed '+task.cases.length+' examples.');
  return true;
}
function report(){
  const p=initial(2);
  const y=waveSample(.5,p);
  const {nose,tail}=pitchAt(y);
  const jump=crossing({launch:3.2});
  const edge=rules.edgeCm(32,68,1)/100;
  const h=surface(0,0,y);
  console.log('Rides A and B, one step · '+Object.values(rides).map(pair=>
    rules.changeCm(distanceAt(pair,0),distanceAt(pair,-1))).join(' / ')+' cm');
  console.log('Time between crests · '+round(rules.period(p.wavelength,p.speed))+' s');
  console.log('Together at the probe · '+rules.height(16,-16)+' cm');
  const gradient=rules.slope(surface(-.001,0,y),surface(.001,0,y),.002);
  console.log('Tilt at half a second · '+round(Math.atan(gradient)*180/Math.PI)+' degrees, height '+round(h*100)+' cm');
  console.log('Rise from tail to nose · '+round(rules.riseMetres(nose*100,tail*100))+' m');
  console.log('Far edge · '+Math.round(edge*100)+' cm, clearance '+round(rules.clearance(jump.atLine,jump.atLine+1.35,edge),1)+' cm');
  console.log('Half scale · '+rules.pixels(1200,800,.5)+' pixels');
}
const units=args.includes('--all')?build.map((_,i)=>i+1):[Number(unit)];
const results=units.map(check);
if(results.includes(false)){
  process.exitCode=1;
}else{
  if(units.length===8)report();
  if(args.includes('--keep')){
    const copies=new URL('saves/',file);
    await mkdir(copies,{recursive:true});
    const tag=new Date().toISOString().replace(/[:.]/g,'-');
    const name='after-'+(unit??'all')+'-'+tag+'.mjs';
    await copyFile(file,new URL(name,copies),constants.COPYFILE_EXCL);
    console.log('Saved your copy in starter/saves/'+name);
  }
}
