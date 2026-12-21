// Public cases used by both the browser and the local project.
const update=(tick,received,drawn)=>({tick,received,drawn});
const event=(id,confirmed)=>({id,confirmed});
const u=update(40,42,44);

export const tasks=[
  {
    name:"position",args:"previous, burst",
    tests:[
      [[0,12],16,"A stroke adds 12 cm on top of the usual 4 cm."],
      [[16,11],31,"Keep the 16 cm already covered. The next step adds 4 and 11."],
      [[100,0],104,"The current moves a board by 4 cm even with no burst."],
      [[1799,3],1800,"The ring stops at the line. Cap the position after adding this step."]
    ]
  },
  {
    name:"waiting",args:"row, now",
    tests:[
      [[u,39],"early","The update belongs to tick 40. At 39 that step has yet to happen."],
      [[u,40],"update","The position exists at 40. It arrives two ticks later."],
      [[u,42],"frame","A receipt at 42 is already available during tick 42."],
      [[u,43],"frame","A new draw is due at 44. Check what the screen can use at 43."],
      [[u,44],"shown","Tick 44 is the first frame that can use this update."],
      [[update(8,8,8),8],"shown","Delivery and drawing can both happen on the same tick."]
    ]
  },
  {
    name:"winner",args:"a, b",
    tests:[
      [[241,238],"B","Compare the referee’s ticks. The smaller tick happened sooner."],
      [[101,125],"A","The left argument is A’s crossing. It happened 24 ticks before B’s."],
      [[118,118],"tie","One tick has no internal order here. Equal crossing ticks share the result."]
    ]
  },
  {
    name:"checkpoint",args:"ticks, bad",
    tests:[
      [[[0,30,60,90],76],60,"Start as late as possible while every saved step is still trusted."],
      [[[0,30,60,90],60],30,"The save at 60 already includes the bad press. Go back one more save."],
      [[[0,30,60,90],1],0,"The opening state is a valid save at tick zero."],
      [[[10,20],4],null,"No save predates the bad press. Signal that the history is incomplete."]
    ]
  },
  {
    name:"bells",args:"events",
    tests:[
      [[[event("race1",false)]],[],"A prediction can be withdrawn. Leave its ID available for confirmation."],
      [[[event("race1",false),event("race1",true)]],["race1"],"The first confirmation must still ring."],
      [[[event("race1",true),event("race1",true)]],["race1"],"Two deliveries of one confirmed ID call for one sound."],
      [[[event("b",true),event("a",true),event("b",true)]],["b","a"],"Different confirmed IDs both play. Preserve their first confirmed order."]
    ]
  },
  {
    name:"shownAt",args:"rows, now",
    tests:[
      [[[update(12,12,14)],13],0,"The receipt has arrived, but the frame has yet to use it. Keep the starting tick."],
      [[[update(12,12,14)],14],12,"A frame drawn exactly at the cursor is visible."],
      [[[update(17,17,17),update(16,18,19)],19],17,"An old update can arrive late. Keep the newest visible source tick."],
      [[[update(8,8,8),update(9,9,11),update(10,11,11)],10],8,"The frame at 11 is still in the future at 10."],
      [[[],24],0,"Without a frame, the screen stays at its starting point."]
    ]
  }
];

export function check(task,apply) {
  if(typeof apply!=="function") throw Error("Restore the exported function "+task.name+".");
  let passed=0;
  for(const [args,expected,why] of task.tests) {
    const call=task.name+"("+args.map(v=>JSON.stringify(v)).join(", ")+")";
    let actual;
    try {actual=apply(...structuredClone(args));}
    catch(e) {return {ok:false,passed,call,expected,actual:"Error · "+e.message,why};}
    const ok=Array.isArray(expected)
      ? Array.isArray(actual) && actual.length===expected.length && expected.every((v,i)=>actual[i]===v)
      : actual===expected;
    if(!ok) return {ok:false,passed,call,expected,actual,why};
    passed++;
  }
  return {ok:true,passed};
}
