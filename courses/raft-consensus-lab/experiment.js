import engineSource from './raft-engine.js' with { type: 'text' };
import { Raft } from './raft-engine.js';

// Both the worker and the visible simulator interpret the same limited commands.
// Only replayed protocol actions can change the submitted cluster.
function execute(r, name, args) {
  const node = id => {
    if (!r.ids.includes(id)) throw Error('Choose a machine A through E.');
    return id;
  };
  switch(name) {
    case 'split': return r.setPartition(args[0].map(group=>[...group]));
    case 'heal': return r.setPartition(null);
    case 'power': return r.setAlive(node(args[0]),args[1]);
    case 'campaign': return r.campaign(node(args[0]));
    case 'write': return r.write(node(args[0]),String(args[1]),args[2]);
    case 'send': return r.broadcast(node(args[0]));
    case 'drop': return r.drop(args[0]);
    case 'delay': return r.delay(args[0],args[1]);
    case 'faults': return r.setFaults({dropRate:args[0],delay:args[1]});
    case 'compact': return r.compact(node(args[0]),args[1]);
    case 'joint': return r.beginJoint(node(args[0]),args[1]);
    case 'finalize': return r.finalizeJoint(node(args[0]));
    case 'ticks': {
      const count=args[0]??1;
      if (!Number.isInteger(count)||count<1||count>100) throw Error('Run 1 to 100 ticks at a time.');
      r.auto=true;
      for(let i=0;i<count;i++) r.step();
      return;
    }
    case 'settle': {
      // In a guided round, drain in-flight messages without starting new timers.
      const auto=r.auto; r.auto=false;
      for(let i=0;i<160&&r.queue.length;i++) r.step();
      r.auto=auto;
      if(r.queue.length) throw Error('Delivery exceeded 160 ticks.');
      return;
    }
    default: throw Error('Unknown command '+name);
  }
}

function workerMain(Engine, applyCommand) {
  self.onmessage = ({data}) => {
    try {
      const r=Object.assign(new Engine(),data.state);
      const ops=[];
      const names=['split','heal','power','campaign','write','send','drop','delay','faults','compact','joint','finalize','ticks','settle'];
      const lab=Object.fromEntries(names.map(name=>[name,(...args)=>{
        if(ops.length>=150) throw Error('Use at most 150 commands per run.');
        ops.push([name,structuredClone(args)]);
        return applyCommand(r,name,args);
      }]));
      lab.node=id=>structuredClone(r.nodes[id]);
      lab.packets=()=>structuredClone(r.queue);
      Function('lab','"use strict";\n'+data.source)(lab);
      self.postMessage({ops});
    } catch(error) { self.postMessage({error:error.message}); }
  };
}

export async function runExperiment(engine,source) {
  const script=engineSource.replace('export class Raft','class Raft')+'\n('+workerMain.toString()+')(Raft, '+execute.toString()+')';
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
  const worker=new Worker(url);
  try {
    const ops=await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Program stopped after three seconds. Check your loop.')),3000);
      worker.onmessage=({data})=>{clearTimeout(timeout);data.error?reject(Error(data.error)):resolve(data.ops);};
      worker.onerror=event=>{clearTimeout(timeout);reject(Error(event.message));};
      worker.postMessage({state:engine,source});
    });
    const result=Object.assign(new Raft(),structuredClone(engine));
    for(const [name,args] of ops) execute(result,name,args);
    return {result,count:ops.length};
  } finally {worker.terminate();URL.revokeObjectURL(url);}
}

export const commands=`lab.node("A")                    // read a copy of a machine
lab.packets()                    // inspect messages in flight
lab.split(["AB", "CDE"])          // separate two groups
lab.heal()                       // restore all links
lab.power("C", false)            // stop C; true restarts it
lab.campaign("C")                // ask other machines for votes
lab.write("C", "X", 9)           // propose a write on C
lab.send("C")                    // leader sends its log
lab.drop(id) / lab.delay(id, 3)   // discard or hold one packet
lab.faults(0.25, 2)              // loss probability, extra ticks
lab.ticks(8)                     // advance time with timers on
lab.settle()                     // deliver queued traffic
lab.compact("A", 2)              // save applied state at slot 2
lab.joint("A", ["C","D","E"])     // propose a new voting group
lab.finalize("A")                // propose the final group`;
