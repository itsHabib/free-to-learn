// Held-out traces. Neither these values nor grading code goes to a model.
export const layouts=[
  {rect:{left:22,top:41,width:642,height:390},dpr:1},
  {rect:{left:9,top:24,width:290,height:255},dpr:2},
  {rect:{left:0,top:38,width:354,height:212},dpr:3}
];
const lift=[[-.38,-.65,2],[-.38,.15,2.25],[-.38,.15,3.6],[-.38,.79,4.1],[-.38,-.05,6.55],[-.38,-.72,7]];
const tram=[[-.83,.22,0],[-.32,.51,.8],[.4,.74,1.3],[.78,.36,1.8],[.78,.36,3],[.01,-.28,4]];
const overlap=(a,b)=>a.left<b.left+b.width&&a.left+a.width>b.left&&a.top<b.top+b.height&&a.top+a.height>b.top;

export function challenge(kind,layout,index,key){
  const {rect:r,dpr}=layouts[layout];
  const samples=(kind==='lift'?lift:tram).map(([x,y,time])=>({x,y,time}));
  const i=Math.max(0,Math.min(samples.length-1,index+({ArrowLeft:-1,ArrowRight:1}[key]??0)));
  const x=r.left+(samples[i].x+1)*r.width/2;
  const y=r.top+(1-samples[i].y)*r.height/2;
  const avoid=[
    {left:x-24,top:y-24,width:48,height:48},
    {left:r.left,top:r.top,width:115,height:38},
    {left:r.left+r.width-102,top:r.top+r.height-34,width:102,height:34}
  ];
  return {samples,index,key,rect:r,bufferWidth:r.width*dpr,bufferHeight:r.height*dpr,
    label:{width:layout===2?118:94,height:32},avoid};
}

export function expected(v,kind){
  const i=Math.max(0,Math.min(v.samples.length-1,v.index+(v.key==='ArrowRight'?1:v.key==='ArrowLeft'?-1:0)));
  const s=v.samples[i],r=v.rect,prior=v.samples[i-1];
  const x=r.left+r.width*(1+s.x)*.5, y=r.top+r.height*(1-s.y)*.5;
  const diff=i===0?0:kind==='lift'?s.y-prior.y:s.x-prior.x;
  const direction=!prior?'unknown':diff===0?'still':kind==='lift'?(diff>0?'up':'down'):(diff>0?'right':'left');
  const cursor=(s.time-v.samples[0].time)/(v.samples.at(-1).time-v.samples[0].time);
  for(let top=r.top;top<=r.top+r.height-v.label.height;top+=4){
    for(let left=r.left;left<=r.left+r.width-v.label.width;left+=4){
      if(!v.avoid.some(a=>overlap({...v.label,left,top},a)))return {index:i,x,y,direction,cursor,left,top};
    }
  }
  throw Error('Unusable challenge');
}
export function checks(v,out,kind){
  const ref=expected(v,kind), r=v.rect;
  const {x,y,left,top}=out||{};
  const ok=Number.isFinite;
  return {
    step:out?.index===ref.index,
    pin:ok(x)&&ok(y)&&Math.hypot(x-ref.x,y-ref.y)<.51,
    time:ok(out?.cursor)&&Math.abs(out.cursor-ref.cursor)<.0001,
    direction:out?.direction===ref.direction,
    label:ok(left)&&ok(top)&&left>=r.left&&top>=r.top&&left+v.label.width<=r.left+r.width&&top+v.label.height<=r.top+r.height&&!v.avoid.some(a=>overlap({...v.label,left,top},a))
  };
}
export function trials(kind){
  return layouts.flatMap((_,i)=>Array.from({length:6},(_,n)=>['','ArrowLeft','ArrowRight'].map(key=>challenge(kind,i,n,key))).flat());
}

// A simple comparison implements the replay, with a fixed label offset.
export function simple(v,kind){
  const result=expected(v,kind);
  return {...result,left:result.x+32,top:result.y-16};
}
