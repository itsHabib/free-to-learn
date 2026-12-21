// Adapter for a camera-backed inspector. All sizes are CSS pixels in the
// player's coordinate system. No layout, clock or keyboard loop is required.
export function place(rect, size, avoid, anchor) {
  const intersects = (l,t,b) =>
    l < b.left+b.width && l+size.width > b.left &&
    t < b.top+b.height && t+size.height > b.top;
  const limitX=rect.left+rect.width-size.width, limitY=rect.top+rect.height-size.height;
  const clamp=(x,l,r)=>Math.min(r,Math.max(x,l));
  // In each dimension a nearest valid placement can be slid until it
  // touches the preferred point, a frame edge or an obstacle.
  const x=anchor.x-size.width*.5, y=anchor.y-size.height*.5;
  const xs=[x,rect.left,limitX,...avoid.flatMap(b=>[b.left-size.width,b.left+b.width])];
  const ys=[y,rect.top,limitY,...avoid.flatMap(b=>[b.top-size.height,b.top+b.height])];
  if(limitX<rect.left||limitY<rect.top)return null;
  let best,score=Infinity;
  for (const a of xs) for(const b of ys) {
    const left=clamp(a,rect.left,limitX),top=clamp(b,rect.top,limitY);
    if(avoid.some(box=>intersects(left,top,box)))continue;
    const gap=(x-left)**2+(y-top)**2;
    if(gap<score){score=gap;best={left,top};}
  }
  return best??null;
}

export function inspect(view, settings) {
  const {samples,index,key,rect,label,avoid}=view;
  const {target,axis,positive,clock}=settings;
  if(!samples.length||!Number.isInteger(index)||index<0||index>=samples.length)
    throw RangeError('The viewer needs a recorded frame.');
  const offset=key==='ArrowLeft'?-1:key==='ArrowRight'?1:0;
  const i=Math.min(samples.length-1,Math.max(index+offset,0));
  const p=samples[i][target],prior=samples[i-1]?.[target];
  if(!p||!['x','y'].includes(axis)||!['right','left','up','down'].includes(positive))
    throw Error('Choose the tracked point, axis and positive direction.');
  const x=rect.left+(p.x+1)*rect.width/2;
  const y=rect.top+(1-p.y)*rect.height/2;
  const opposite={right:'left',left:'right',up:'down',down:'up'};
  const delta=prior?p[axis]-prior[axis]:null;
  const direction=!prior?'unknown':delta===0?'still':delta>0?positive:opposite[positive];
  const start=samples[0][clock],duration=samples.at(-1)[clock]-start;
  if(samples.length>1&&!(duration>0)) throw Error('Check the recording clock.');
  const cursor=duration?(samples[i][clock]-start)/duration:0;
  const position=place(rect,label,avoid,{x,y});
  return {index:i,x,y,cursor,direction,...position,separate:!position};
}

