// Two short, independently labelled moves. First the horizontal motion, then
// the vertical. The markers and cursor were recorded separately from the bot.
export function calibration(task){
  const {points,clocks,dot,first,second,part}=task;
  const frames=[[[-.8,.2],[.8,-.2],5,7],[[.2,.2],[-.2,-.2],7,8],[[.2,.8],[-.2,-.8],8,11]];
  const samples=frames.map(([p,q,t,r])=>({
    [points[0]]:{x:p[0],y:p[1]},[points[1]]:{x:q[0],y:q[1]},[clocks[0]]:t,[clocks[1]]:r
  }));
  const frame={key:'',samples,rect:{left:0,top:0,width:300,height:200},label:{width:65,height:24},avoid:[]};
  return [
    {frame:{...frame,index:1},dot},
    {frame:{...frame,index:1},cursor:part},
    {frame:{...frame,index:1},direction:first},
    {frame:{...frame,index:2},direction:second},
  ];
}
export const moves={
  parcel:{points:['scanner','sticker'],clocks:['unpack','expose'],dot:[120,120],part:.25,first:'left',second:'still'},
  canopy:{points:['corner','performer'],clocks:['taken','shown'],dot:[180,80],part:2/3,first:'still',second:'up'},
  sail:{points:['pennant','bow'],clocks:['shutter','packet'],dot:[120,120],part:2/3,first:'right',second:'still'},
  drum:{points:['mark','belt'],clocks:['store','sample'],dot:[180,80],part:.25,first:'still',second:'down'},
};
export const cards=(name,n)=>{
  const t=moves[name];
  return [{targets:t.points,clocks:t.clocks},calibration(t).slice(0,n)];
};
