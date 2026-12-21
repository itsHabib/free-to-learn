import {point, FINISH} from "./core.mjs";

const W = 1200, H = 720;
const ink = "#102f40", paper = "#fffae3";
const paint = {
  A:{suit:"#ff592d", shade:"#bd382a", deck:"#ffc977", tag:"#ffbc8a", skin:"#b86c49"},
  B:{suit:"#c6ef58", shade:"#60983d", deck:"#9ae3c5", tag:"#d3f89b", skin:"#864c39"}
};
const sin = Math.sin;
const paths = new Map();
function fill(c,color,path) {
  if (!paths.has(path)) paths.set(path,new Path2D(path));
  c.fillStyle=color;
  c.fill(paths.get(path));
}
function line(c,color,size,...points) {
  c.strokeStyle=color;
  c.lineWidth=size;
  c.beginPath();
  c.moveTo(points[0],points[1]);
  for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  c.stroke();
}
function ellipse(c,color,x,y,w,h=w) {
  c.fillStyle=color;
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,Math.PI*2);
  c.fill();
}
function label(c,text,x,y,size,color) {
  c.fillStyle=color;
  c.font="bold "+size+"px sans-serif";
  c.textAlign="center";
  c.fillText(text,x,y);
}

function water(c,t) {
  for (let i=0;i<166;i++) {
    const n = ((i*811)%173)/173;
    const y = 215+n*n*504;
    const w = (1+n)*(6+(i*731%32));
    const x = ((i*953) % 1243)-30+sin(t*0.071+i*10)*w*.26;
    const light = Math.abs(x-775)<90+n*112;
    const glint = light?"#fff2bd96":"#99f5da81";
    const depth = i%3===0?"#15475c4f":glint;
    const h = .8+Math.abs(sin(i+t*.048))*n*3;
    ellipse(c,depth,x,y+sin(i+t*.045)*n*3,w,h);
  }
  for(let i=0;i<14;i++) {
    c.save();
    c.translate(14+(i*347%1190)+sin(t*.08+i)*6,241+(i*157%460));
    c.scale(.72+sin(i)*.15,.72);
    fill(c,"#075b713f","M-74 11Q-29 4 -11 -2T26 -4L17 0Q27 7 87 9L53 13 58 17Z");
    fill(c,"#9af5d37a","M-80 11Q-29 -1 -7 -10L3 -9Q25 -16 32 -2L20 -2 6 1Z");
    fill(c,"#ecffef99","M-47 3Q8 -24 34 -5L21 -7 7 -5 0 -8Z");
    c.restore();
  }
}

function finish(c,t) {
  const x = 1032;
  c.save();
  c.translate(x,0);
  for (let i=0;i<34;i++) {
    const y = 266+i*11;
    c.fillStyle=i%2?"#eefee0b8":"#15374dae"; c.fillRect(-11,y,11,11);
    c.fillStyle=i%2?"#15374dae":"#eefee0b8"; c.fillRect(0,y,11,11);
  }
  for (const y of [265,643]) {
    c.save(); c.translate(0,y+sin(t*.1+y)*2);
    ellipse(c,"#155b699f",1,7,45,7);
    ellipse(c,paper,0,5,28,5);
    fill(c,"#ef612f","M-22 2L-13 -24Q0 -31 13 -24L22 2Q1 7 -22 2");
    fill(c,paper,"M-17 -16L-20 -8H20L18 -16Z");
    line(c,ink,4,0,-20,0,-78);
    fill(c,"#f2532c","M2 -78L54 -64 2 -48Z");
    c.restore();
  }
  c.restore();
  for (const y of [265,640]) {
    ellipse(c,"#06435f66",156,y+8,22,6);
    ellipse(c,paper,156,y,11,8);
    ellipse(c,"#ffd281",156,y-4,9,5);
  }
}

function spray(c,t) {
  fill(c,"#7ae8cf66","M6 -7L-215 -36Q-161 -18 -279 -8L-180 2 -293 34 -69 28 7 4Z");
  fill(c,"#efffeeaa","M-28 -6Q-94 -34 -158 -25L-117 -18 -198 -19 -131 -12 -73 3 -187 22Q-97 15 -39 20L-54 15 23 8Z");
  fill(c,"#fffff1","M-25 -3Q-82 -24 -88 -34Q-95 -24 -73 -16L-114 -29Q-101 -13 -88 -9L-120 -6 -75 0 -90 10 -42 5Z");
  for (let i=0;i<34;i++) {
    const v = (i*211+t*6)%131/131;
    const x = -52-v*(35+i*7%142);
    const y = (i%2?1:-1)*(2+sin(v*Math.PI)*(6+(i*23)%31));
    ellipse(c,i%3?paper:"#9df7ec",x,y,1.7+i%4,1.1+i%3);
  }
}

function paddle(c,t,ready,colors) {
  const phase = Math.max(0,Math.min(1,(ready-t)/14));
  const reach = 6*sin(t*.095)+18*phase;
  const lean = 3*sin(t*.095)+8*phase;
  c.save();
  c.rotate(-.04);
  // Knees and ankles are anchored to the board. The paddle follows the wrists.
  line(c,ink,15,-13,-52,20,-38,20,-8,30,-8);
  line(c,colors.skin,10,-11,-52,20,-38,21,-7,30,-7);
  line(c,ink,16,-19,-47,-29,-26,-41,-8,-34,-7);
  line(c,colors.skin,10,-19,-47,-29,-26,-41,-8,-34,-7);
  fill(c,ink,"M-30 -61L-9 -68 10 -56 21 -45 8 -31 -5 -36 -15 -26 -34 -35Z");
  line(c,colors.suit,3,-30,-39,-17,-31);
  line(c,colors.skin,9,5,-78,25,-77,53-reach,-57);
  c.save();
  c.translate(-lean,0);
  fill(c,ink,"M-33 -53Q-26 -100 5 -99L16 -91Q8 -64 -5 -48L-33 -53");
  fill(c,colors.suit,"M-30 -57Q-27 -89 -2 -96L12 -90 6 -74 -6 -50Z");
  fill(c,colors.shade,"M-30 -57L-19 -79 -12 -62 0 -58 -6 -50Z");
  fill(c,paper,"M-24 -75L4 -68 0 -62 -27 -69Z");
  line(c,colors.skin,12,6,-89,13,-104);
  ellipse(c,colors.skin,16,-108,13,16);
  ellipse(c,ink,11,-117,16,11);
  ellipse(c,ink,1,-110,9,10);
  ellipse(c,ink,-5,-121,8,6);
  line(c,colors.suit,5,1,-114,28,-114);
  line(c,ink,3,15,-109,31,-109);
  ellipse(c,ink,25,-107,4.5,4);
  c.restore();
  const bottom = 70-reach*2;
  line(c,ink,5,50-reach,-98,bottom,17);
  line(c,paper,2,49-reach,-98,bottom-1,13);
  line(c,ink,13,bottom-1,3,bottom+2,23);
  line(c,ink,14,-2-lean,-87,23,-98,50-reach,-92);
  line(c,colors.skin,10,-2-lean,-87,23,-98,50-reach,-92);
  line(c,colors.suit,13,-4-lean,-86,8-lean,-92);
  ellipse(c,colors.skin,53-reach,-57,6);
  c.restore();
}

function drawRider(c,state,who,moving) {
  const row = state[who];
  const [x,y] = point(who,row,state.tick);
  const colors = paint[who];
  const t = state.tick;
  c.save();
  c.translate(x*W,y*H);
  ellipse(c,"#004e6880",2,13,96,13);
  if (moving && !row.crossed) spray(c,t);
  c.save();
  c.rotate(-.03+.03*sin(t*.17));
  fill(c,ink,"M-91 -6L33 -10Q68 -11 95 -25Q85 -2 66 4C39 10 -60 9 -87 3Z");
  fill(c,colors.suit,"M-88 -4L42 -9Q74 -11 90 -20Q82 -3 64 1C30 6 -57 6 -86 0Z");
  fill(c,colors.deck,"M-90 -5L41 -10Q74 -12 95 -25Q72 -10 58 -8L-61 -2Z");
  paddle(c,t,row.ready,colors);
  c.restore();
  ellipse(c,ink,0,8,11); ellipse(c,paper,0,8,7);
  ellipse(c,colors.suit,0,8,4);
  const nextToFinish = row.x>FINISH-280;
  const markerX = nextToFinish ? -78 : 97;
  const markerY = -111;
  ellipse(c,ink,markerX,markerY,25);
  ellipse(c,colors.tag,markerX,markerY,21);
  label(c,who,markerX,markerY+9,27,ink);
  c.restore();
}

export async function ocean(canvas) {
  const backdrop = new Image();
  backdrop.src = new URL("./harbor.svg",import.meta.url);
  await backdrop.decode();
  const c = canvas.getContext("2d",{alpha:false});
  canvas.width=W*1.5;
  canvas.height=H*1.5;
  c.scale(1.5,1.5);
  c.lineCap="round";
  c.lineJoin="round";
  return (row,moving=true) => {
    c.drawImage(backdrop,0,0,W,H);
    water(c,row.tick);
    finish(c,row.tick);
    drawRider(c,row,"A",moving);
    drawRider(c,row,"B",moving);
  };
}
