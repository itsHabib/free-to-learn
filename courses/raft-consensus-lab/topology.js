// Fixed positions keep a machine in place when its role, log or links change.
const places = { A: [259, 98], B: [91, 66], C: [427, 63], D: [110, 205], E: [413, 204] };
const colors = {
  leader: ['#e0ecd2', '#407954', '#28583c'],
  follower: ['#fbfcf2', '#c4d0bc', '#90a58c'],
  candidate: ['#fff0bd', '#dbb359', '#a4813c'],
  stopped: ['#e3e1d8', '#b4b2a8', '#8d9087']
};
export const escapeText = value => String(value).replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

function machine(n, lessonId) {
  const [x,y] = places[n.id];
  const role = n.alive ? n.role : 'stopped';
  const [top,front,side] = colors[role];
  const width = 30, rise = 13;
  const body = [6,0].map(k => `<g transform="translate(0 ${k})" stroke="#415746" stroke-width="1.4" stroke-linejoin="round">
    <path fill="${front}" d="m-${width} 0 30 13v10l-30-13z"/>
    <path fill="${side}" d="m0 13 30-13v10L0 23z"/>
    <path fill="${top}" d="m-30 0 30-${rise} 30 13-30 13z"/>
    <path d="m-22 6 9 4" stroke="#36553a" stroke-width="2.3"/><circle cx="-6" cy="14" r="1.3" fill="#f5f9d8" stroke="none"/>
    </g>`).join('');
  const pending=n.log.filter(e=>e.index>n.commitIndex).at(-1)?.command;
  const state=typeof n.state.X==='undefined'?'':'X='+JSON.stringify(n.state.X);
  const pendingText=pending?.type==='set'?' · '+pending.key+'='+JSON.stringify(pending.value)+' pending':'';
  const joint=n.log.findLast(e=>e.command.type==='config'&&e.command.config.new);
  let caption=pendingText?state+pendingText:state;
  if(lessonId===3) caption='term '+n.term+(state?' · '+state:'');
  if(lessonId===5){
    const entry=n.log.find(e=>e.index===2);
    caption=entry?'slot 2 · term '+entry.term:'slot 2 empty';
  }
  if(lessonId===8) caption=n.config.new
    ? n.config.old.join('')+'+'+n.config.new.join('')+(joint?.index>n.commitIndex?' pending':' confirmed')
    :'voters '+n.config.old.join('');
  caption=caption.slice(0,32);
  return `<g transform="translate(${x} ${y})"><title>Machine ${n.id}, ${role}, term ${n.term}</title>
    <ellipse cy="27" rx="34" ry="9" fill="#63785d" opacity=".14"/>${body}
    <rect x="-56" y="35" width="112" height="23" rx="4" fill="${role==='leader'?'#265c3e':'#fafbf3'}" stroke="#a9b8a4"/>
    <text text-anchor="middle" y="51" class="machine-name" fill="${role==='leader'?'#fff':'#25392c'}" font-size="14" font-family="monospace">${n.id} · ${role}</text>
    <text text-anchor="middle" y="73" class="machine-value" font-size="13" font-family="monospace" fill="#264834" paint-order="stroke" stroke="#eff2e8" stroke-width="3">${escapeText(caption)}</text></g>`;
}
export function topology(engine, activity=[], reduced=false, lessonId=0) {
  const links=[];
  for(const [i,a] of engine.ids.entries()) {
    for(const b of engine.ids.slice(i+1)) {
      const [x,y]=places[a], [u,v]=places[b];
      const live=engine.connected(a,b) && engine.nodes[a].alive && engine.nodes[b].alive;
      links.push(`<path d="M${x} ${y+12}L${u} ${v+12}" fill="none" stroke="${live?'#8c9e86':'#b3a49a'}" stroke-width="${live?1.8:1.2}" ${live?'':'stroke-dasharray="4 6"'} />`);
    }
  }
  const traffic=activity.filter(p=>places[p.from]&&places[p.to]).slice(-12).map((p,i)=>{
    const [x,y]=places[p.from], [u,v]=places[p.to];
    const vote=/Vote/.test(p.type), color=vote?'#80581d':'#236d83';
    const pos=.29+(i%4)*.12, mx=x+(u-x)*pos, my=y+12+(v-y)*pos;
    const moving = !reduced ? `<animateMotion dur=".85s" path="M${x-mx} ${y+12-my}L${u-mx} ${v+12-my}" fill="freeze"/><animate attributeName="opacity" values="1;1;0" dur=".85s" fill="freeze"/>` : '';
    return `<circle cx="${mx}" cy="${my}" r="4.3" fill="${color}" stroke="#fff" stroke-width="1.4"><title>${escapeText(p.type)} ${p.from} to ${p.to}</title>${moving}</circle>`;
  });
  const summary=Object.values(engine.nodes).map(n=>n.id+' '+(n.alive?n.role:'stopped')).join(', ');
  return `<title>Cluster topology</title><desc>${summary}. ${engine.groups?'Separate groups: '+engine.groups.map(g=>g.join(', ')).join(' and '):'All network links connected.'}</desc>${links.join('')}${traffic.join('')}${Object.values(engine.nodes).map(n=>machine(n,lessonId)).join('')}`;
}
