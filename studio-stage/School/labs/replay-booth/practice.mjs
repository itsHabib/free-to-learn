// Public practice. The starter has independent executable checks for each build.
export const lessons=[
  {
    name:"Rewind a stroke", title:"Where was the board?",
    intro:"Two friends race across 18 metres of water. To check a close finish, you need to put each board back where it was on any step.",
    before:[0,"ref"],after:[2,"ref"],
    prompt:{
      ask:"A tick is one step. The current adds 4 cm per tick. B takes one stroke. It adds 12 cm on tick 1 and 11 on tick 2. How far has B moved after both ticks?",
      options:["16 cm","31 cm","32 cm"], right:1,
      feedback:[
        "16 cm covers the first tick. The second step starts there.",
        "The first tick adds 16 cm. The second adds another 15.",
        "Two steps of 16 cm would require a second full burst. The burst fades by 1 cm each tick."
      ],
      answer:"B reaches 31 cm at tick 2.",
      why:"Keep the distance already covered. Add the current and the burst for the next step."
    },
    build:"Repair position(previous, burst). Both inputs are centimetres. Advance one tick and stop the ring at 1800 cm.",
    hints:[
      "Look at B on tick 1. The water moves both boards, even when only B presses.",
      "Carry forward the last position. Without it, a slower step could move the board backwards.",
      "With a shorter 50 cm course, a board at 48 advances by 4 to 52. The stored result is 50 because the board stops at the line."
    ],
    success:"The rule keeps the last position, adds the current and the burst, then caps the result.",
    apply:[
      {ask:"A short course ends at 80 cm. A board starts at 67 with a burst of 6. On the next tick its burst is 5. Where should the second frame put the ring?",
       options:["77 cm","80 cm","86 cm"],right:1,
       feedback:["77 cm is the first step. The next step still adds 9.","After 77, the next 9 cm would pass the end.","86 cm is where the board would go in open water."],
       answer:"The ring stops at 80 cm.",why:"Limit each new position to the end of this course."},
      {ask:"A stopped replay shows 168 cm and no burst. You advance three ticks without pressing. The line is far away. What distance should you see?",
       options:["168 cm","172 cm","180 cm"],right:2,
       feedback:["The current still moves the board.","172 cm is the result after one tick.","Three ticks add 12 cm in total."],
       answer:"The ring moves to 180 cm.",why:"The current adds 4 cm on each tick, even without a stroke."}
    ]
  },
  {
    name:"Trace a freeze",title:"Why did both pictures freeze?",
    intro:"The game moves on, but two screens repeat an old picture. Find out whether a screen needs a position update or a chance to draw it.",
    before:[42,"A"],after:[42,"A"],
    prompt:{
      ask:"It is tick 42. Both players still see the picture from tick 39. What can you tell from these two pictures alone?",
      options:["We need the receipt times", "Both screens drew late", "Both updates arrived late"],right:0,
       feedback:["The same old image can come from either wait.", "A screen cannot draw a new position it has yet to receive.", "A screen could already have the new position and still be showing an old picture."],
      answer:"Check when each update arrived.",
      why:"A gets update 42 on tick 44. B already has it at 42 but waits until 44 for a frame."
    },
    build:"Repair waiting(row, now). Before the race step this row describes, return “early”. Use “update” from that step until receipt and “frame” from receipt until the first possible draw. Use “shown” from that draw onward.",
    hints:[
      "Identify which thing the screen still needs. It must have the update before it can use it.",
      "The delivery wait ends on the tick the update arrives. The frame wait ends on the first tick the screen can draw it.",
      "An update belongs to tick 6, arrives at 7 and can draw at 9. At 7 the wait for delivery has ended. The frame wait lasts through tick 8."
    ],
    success:"The rule distinguishes two waits, including the instant an update arrives or a frame becomes ready.",
    apply:[
      {ask:"A split time is sent at 60, arrives at 62 and can draw at 67. The clock reads 64. Which change alone can put the time on screen by 64?",
       options:["Deliver at 60 and keep the draw at 67","Draw as soon as it arrives","Send the same result twice"],right:1,
       feedback:["The fixed draw still happens three ticks too late.","Drawing at 62 beats the deadline.","Another delivery leaves the same wait for a frame."],
       answer:"Draw on receipt at 62.",why:"At 64 the time has already arrived. The pending draw is the remaining delay."},
      {ask:"A score is due at 91. It arrives at 96 and draws at 96. At tick 95, what is the screen waiting for?",
       options:["A new frame only", "The update", "Nothing"],right:1,
       feedback:["The screen has no score to draw yet.", "Receipt is still one tick away.", "The old picture can remain while the score travels."],
       answer:"The screen needs the update.",why:"The first usable draw already happens on the arrival tick."}
    ]
  },
  {
    name:"Settle a finish",title:"Who gets the win?",
    intro:"Rider A appears to cross first. The game can still correct the picture. Make the call from the crossings the referee has accepted.",
    before:[236,"A"],after:[238,"ref"],
    prompt:{
      ask:"A’s screen shows A at the line on 236. The referee records B on 238 and A on 241. Which result should the race keep?",
      options:["A wins on 236","B wins on 238","A tie"],right:1,
      feedback:[
        "The picture at 236 includes a stroke the referee never accepted.",
        "B has the earlier crossing in the referee’s record.",
        "A tie would require both accepted crossings on the same tick."
      ],
      answer:"B wins on tick 238.",
      why:"The first picture of A at the line is a prediction. The accepted finish times differ by three ticks."
    },
    build:"Repair winner(a, b). It receives the referee’s two crossing ticks in rider order. Equal ticks count as a tie.",
    hints:[
      "The values are times. A smaller crossing tick means the rider got there sooner.",
      "Test equality before choosing a rider. A later picture cannot break a tie in this clock.",
      "On a different run A crosses at 53 and B at 51. The first accepted tick is 51, so the return value is B."
    ],
    success:"The result follows the referee’s earlier tick and preserves a tie.",
    apply:[
      {ask:"A camera shows B at 119 and A at 124. Both accepted crossings happened on 118. What should the shared result say?",
       options:["A first","B first","Tie"],right:2,
       feedback:["A’s image is later, but the accepted times match.","The camera showed B sooner. The race clock recorded both together.","Neither accepted crossing happened earlier."],
       answer:"Keep the tie.",why:"Different drawing times can separate riders who finished on the same tick."},
      {ask:"You have A’s accepted finish at 98 and a picture showing B at 99. B’s accepted time is missing. Can the replay settle the result?",
       options:["A won", "The evidence is incomplete", "B won"],right:1,
       feedback:["The picture could be late.", "A confirmed time is missing for B.", "The picture could include a prediction."],
       answer:"The result is still unknown.",why:"Both times need to come from the same race clock."}
    ]
  },
  {
    name:"Undo a prediction",title:"Which save can you trust?",
    intro:"A’s screen adds a stroke the referee rejects. Roll back to a saved state, then replay the accepted strokes without changing the old screen recording.",
    before:[225,"A"],after:[226,"A"],
    prompt:{
      ask:"At tick 225 both records put A at 1680 cm. The next tick adds 4 cm. A’s screen also adds a burst of 12 cm. How far apart will the records be?",
      options:["4 cm","12 cm","16 cm"],right:1,
      feedback:[
        "Both paths get those 4 cm from the current.",
        "Only the predicted path gets the extra burst.",
        "16 cm is the whole move in A’s picture. The referee also advances by 4."
      ],
      answer:"The first gap is 12 cm.",
      why:"A sees 1696 cm. The referee has 1684 cm. A save made after this step can contain the wrong burst too."
    },
    build:"Repair checkpoint(ticks, bad). The saves are in order, after each listed tick. Return the latest tick before the first bad step, or null if none exists.",
    hints:[
      "Look at the first step you cannot trust. A save taken after that step can repeat the error.",
      "Choose among only the earlier saves. Taking the latest one shortens the work you must redo.",
      "With saves after ticks 0, 4 and 8, a fault on tick 8 rules out the last save. Restoring tick 4 lets you replay from 5."
    ],
    success:"This save predates the error. Reapply accepted strokes starting on the next tick.",
    apply:[
      {ask:"After a repair, both paths show 500 cm. One board can paddle now. The other must rest for six ticks. Is the repair complete?",
       options:["Yes, both positions match","No, restore the rest time too","Delete the earlier recording"],right:1,
       feedback:["The same new press can still move just one board.","The next press depends on when each board is ready.","Removing the picture does not fix the next step."],
       answer:"Restore the rest time too.",why:"A saved state must contain everything that changes the result of the next input."},
      {ask:"You save immediately after tick 30. Rider A took a valid stroke on 30 and B took one on 31. The first error happened on 40. When replaying from this save, which of those two strokes should you apply?",
       options:["Only 31", "Only 30", "Both"],right:0,
       feedback:["The first new step after the save is tick 31.", "The save already includes tick 30 and still needs tick 31.", "Applying 30 again repeats an action the save already includes."],
       answer:"Apply only the stroke on 31.",why:"The saved state already contains the effect of tick 30."}
    ]
  },
  {
    name:"Ring the bell once",title:"Why did the bell ring twice?",
    intro:"A race can send the same finish more than once. A listener hears every sound, even if the picture later changes. Decide which messages may ring the bell.",
    before:[235,"A"],after:[244,"ref"],
    prompt:{
      ask:"One finish has a prediction at 236, a confirmation at 238 and another copy at 244. You can play one sound once the result is official. When should it play?",
      options:["236","238","244"],right:1,
      feedback:[
        "At 236 the result can still change. The sound cannot be taken back.",
        "This is the first confirmed copy of the event.",
        "The later copy reports the same result the listener could already hear at 238."
      ],
      answer:"Play the bell on tick 238.",
      why:"The event ID stays the same across copies. Record it only when its first confirmed copy plays."
    },
    build:"Repair bells(events). Return each confirmed ID once, in the order of its first confirmation. A prediction leaves the ID available.",
    hints:[
      "Look at the confirmed field before changing what the listener remembers. A withdrawn prediction must leave no mark.",
      "Compare IDs across messages. A repeated delivery can have a different time and describe the same event.",
      "Suppose a predicted red event arrives, followed by confirmed blue and confirmed red. The sounds should be blue, then red. A second confirmed blue adds nothing."
    ],
    success:"The rule ignores predictions, preserves confirmation order and lets each distinct ID ring once.",
    apply:[
      {ask:"The same rider wins two races. The confirmed event IDs arrive as bay, bay, cove, bay. What should the listener hear?",
       options:["One sound for the rider", "Four sounds", "Two sounds, bay then cove"],right:2,
       feedback:["A rider can win again. The wins have different IDs.", "Three messages report the bay finish. Two are repeats.", "One sound belongs to each unique finish."],
       answer:"Ring for bay, then cove.",why:"The ID names a particular win. The rider’s name alone would lose the second result."},
      {ask:"A prediction for green arrives, then a confirmation for gold, then a confirmation for green. What order do the sounds have?",
       options:["Green, then gold", "Gold, then green", "Only gold"],right:1,
       feedback:["Green appears first as a prediction.", "Gold receives its first confirmation before green.", "Reserving green’s ID too soon would hide the later confirmation."],
       answer:"Gold, then green.",why:"The order comes from the first confirmed copy of each event."}
    ]
  },
  {
    name:"Reopen both screens",title:"Can the file settle the dispute?",
    intro:"A friend reopens your race. Preserve the official result and the earlier pictures, even when those pictures were wrong.",
    before:[239,"ref"],after:[236,"A"],
    prompt:{
      ask:"A file has every accepted stroke. Running it again matches both official finish times. Does that prove what A saw on tick 236?",
      options:["No, A’s view needs its own record", "Yes, the winner matches", "Yes, if we run it twice"],right:0,
       feedback:["A’s screen can add an early stroke that never enters the accepted log.", "Matching the official result tells you about the referee’s path.", "A second run of the same inputs still leaves out the old prediction."],
      answer:"Keep A’s view separately.",
      why:"A screen record needs the visible updates and any prediction it showed. The referee’s path alone cannot tell you what A saw on tick 236."
    },
    build:"Repair shownAt(rows, now). Use the latest source tick that had a frame by now. Rows can arrive out of order. The initial screen is tick 0.",
    hints:[
      "Look for the draw time. A received update can be waiting for a frame.",
      "Among the rows that can be seen, choose the largest source tick. Arrival order can differ from race order.",
      "Tick 7 draws at 9 and tick 6 draws at 10. At clock 10 both have arrived. The screen keeps tick 7 because it describes a later step."
    ],
    success:"The rule keeps the latest visible source tick when old updates arrive out of order.",
    apply:[
      {ask:"The clock reads 52. Update 51 drew at 51, update 49 drew at 52 and update 52 will draw at 54. Which source tick should a spectator see?",
       options:["49", "52", "51"],right:2,
       feedback:["The late arrival describes an older moment.", "52 has yet to draw.", "51 is the latest source with a usable frame."],
       answer:"Keep tick 51.",why:"Draw time tells you which updates are eligible. Source time tells you which eligible one is newest."},
      {ask:"A shared file has the position of both boards on every official tick. It has no receipt or frame times. Can you tell whether a frozen screen had already received update 73?",
       options:["Yes, if the boards moved","Yes, if the referee stayed still","No, the file needs screen timing"],right:2,
       feedback:["Movement can happen before either screen hears about it.","An unchanged position says nothing about the time it arrived.","The path has no record of when this screen received anything."],
       answer:"The receipt time is missing.",why:"A position trace can drive a second scene. Diagnosing a freeze also needs each screen’s timings."}
    ]
  }
];
