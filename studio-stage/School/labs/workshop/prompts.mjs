import { histories, letters, jobs, oldCapacity, observeNotes, replay, quote } from "./model.mjs";

const optimum = observeNotes("counts").solved;
const offers = quote(letters, 5);
const choices = [offers[1],offers[2],offers[0]];
const cheapest = choices.findIndex(o => o.cost === Math.min(...choices.map(q => q.cost)));

export const lessons = {
  facts: {
    title: "Who gets the reply?",
    intro: "Two people, A and B, edited three notes. Each reply must reach the last person to edit that note. You see the order. The sender sees only edit totals, so equal totals go to the same person.",
    question: "At best, how many of the three replies can the sender get right?",
    options: ["1 reply", "2 replies", "3 replies"],
    correct: optimum - 1,
    data: { histories, input:"counts", actions:["A","B"] },
    hints: [
      "Look at the right end of each row. That letter marks the person who needs the reply.",
      "Try sending all three to A, then all three to B. Equal totals must get the same choice.",
      "Take two different notes, AB and BA. Both have one A and one B. Sending both to A reaches the right person only for BA. Sending both to B reaches the right person only for AB. Either way, only one reply gets through."
    ],
    principle: "Group cases by what the sender can see. Within each group, ask whether one action works for every case. If it cannot, find two cases that disagree or list the actions each case allows.",
    detail: "A fixed rule has to pick one action for each distinct input. Count how many records accept each action. Keep the largest count in each group, then add those counts. Here, a random guess from the same inputs cannot beat this total on average.",
    limit: "The result covers these records, these actions and equal costs. Adding a field can split a group. The sender can also ask the app to notify the last editor of each note. The same request works for every note if the app still knows the edit order. Neither change guarantees the same result on a new batch.",
    feedback: [
      "One reply would reach the right person if B got all three. Compare the last letters of notes 1 and 2.",
      "Sending everything to B would get only the third reply right.",
      "The sender gets the same totals three times. It must choose one recipient for all three."
    ],
    answer: "The best rule gets 2 of 3.",
    why: "Sending everything to A works for notes 1 and 2. It misses note 3. Even a larger AI model following that rule cannot tell these notes apart.",
    action: "Change the summary"
  },
  cost: {
    title: "Is a check worth it?",
    intro: "A mailroom routes letters to desk A or B. Pick one rule for all eight letters. Reading the seal costs 1 credit per letter. Reading the district costs 2. You can skip the check for free and pick one desk for all eight.",
    question: "A wrong desk costs 5 credits. Which rule costs least across all eight letters?",
    options: ["Read the seal", "Read the district", "No check"],
    correct: cheapest,
    data: { letters, mistake:5, costs:{seal:1,district:2,none:0} },
    hints: [
      "Sort the letters by seal. Each group must go to one desk because the rule sees only that seal.",
      "Count the mistakes after picking the most common desk for each seal. Include the cost of reading all eight seals, even the ones that confirm your guess.",
      "Consider four letters that all look alike. Three need A, one needs B. Sending them all to A costs one mistake, or 5 credits. Four perfect checks at 2 credits each cost 8 credits, so here it pays to skip the check."
    ],
    principle: "Count the mistakes a question prevents. Multiply by the cost of a mistake and compare that saving with the price of asking everyone.",
    detail: "Sending all the moons to B fixes letters 2, 6 and 7 but sends letter 4 to the wrong desk. That’s two fewer mistakes overall. Reading eight seals costs 8 credits, so you save money when each mistake costs more than 4. Districts cost another 8 to catch the last miss.",
    limit: "These numbers use the past letters as a fixed batch. For a new batch, choose the rule on earlier letters and measure its cost on later ones. If desks have different costs, compare the total harm from each choice.",
    feedback: [
      "Only letter 4 needs A despite its moon seal.",
      "Reading every district prevents all mistakes, but the eight readings alone cost 16 credits.",
      "Skipping the check sends all eight to A. Three misses cost 15 credits."
    ],
    answer: "Reading the seal costs 13 credits.",
    why: "Send suns to A and moons to B. Reading eight seals costs 8. One miss adds 5. Both other rules cost more.",
    action: "Change the price"
  },
  replay: {
    title: "Who takes the first job?",
    intro: "Three jobs arrive in order. Desk A can take two jobs. Desk B can take one. Each job needs a slot until the day ends. Only A can take jobs 2 and 3.",
    question: "Yesterday B took job 1. If A takes it instead, how many jobs can start today?",
    options: ["1 job","2 jobs","3 jobs"],
    correct: replay("A").solved - 1,
    data: { jobs, initial:oldCapacity, first:"A" },
    hints: [
      "Cross off one A slot for the first job. It stays filled because no job finishes today.",
      "Both later jobs need A. Compare the number of remaining A slots with the number of jobs that need them.",
      "Consider two jobs and one slot at each desk. Job 1 can use either desk. Job 2 needs B. Assigning job 1 to A leaves B free, so both can start. Giving job 1 to B leaves job 2 waiting."
    ],
    principle: "After changing a decision, recalculate what is still available before you decide again. Yesterday’s choices tell you what happened on one path.",
    detail: "Write down the open slots before each job. Subtract a slot only if a desk accepts the job, then use that new count for the next one. Run each day independently. Copying yesterday’s available slots into today would allow A to accept three jobs with only two slots.",
    limit: "This replay holds arrivals and job requirements fixed. If choices change which jobs arrive or how long they take, the log alone cannot settle what a different choice would have caused.",
    feedback: [
      "A begins with two slots. It can still take one more job after the first.",
      "A uses one slot on job 1 and its last slot on job 2.",
      "The slot at B cannot help the third job. That job needs A."
    ],
    answer: "Two jobs can start.",
    why: "Job 3 waits. Yesterday A still had both slots after job 1. Today’s first choice changes the starting point for job 2.",
    action: "Replay the shift"
  }
};

export const transfer = {
  facts: {
    title:"Can you predict a splash?",
    intro:"You’re writing a splash alert. Two runs show the board 10 cm above the water now. In each run the gap changes by the same amount every step. Predict whether the board will touch the water in the next two steps.",
    question:"The alert sees the exact height now. Which extra fact can it use in time to get both runs right?",
    data:{ heights:[[18,10],[2,10]], horizon:2, units:"cm", constantChange:true },
    options:["Height in millimetres","Previous height","Eventual landing time"],
    correct:1,
    answer:"Keep one earlier height.",
    feedback:[
      "Both heights become 100 mm. The two runs still look the same.",
      "The earlier heights separate the records and give the change per step.",
      "The landing happens later. A replay can tell you the result, but the alert must act before it happens."
    ],
    why:"Run 1 drops 8 cm a step and reaches water within two steps. Run 2 rises 8 cm a step.",
    action:"Try a small model",
  },
  cost: {
    title:"Two senders, one price",
    intro:"Twelve letters have no seal. Your records show that eight come from a sender who always uses A. The other four come from a sender who uses each desk twice. You can read the sender for free.",
    question:"A wrong delivery costs 5 credits. A district check costs 2 and always picks the right desk. Which plan costs least?",
    data:{ certainA:8, uncertainA:2, uncertainB:2, missCost:5, checkCost:2 },
    options:["Check all twelve", "Check none", "Check only the four"],
    correct:2,
    answer:"Check the four uncertain letters.",
    feedback:[
      "Twelve checks cost 24 credits. Eight checks pay for a desk you already know.",
      "Sending all four uncertain letters to one desk misses twice. That costs 10 credits.",
      "Those four checks are enough to avoid both expensive mistakes."
    ],
    why:"Check just four for 8 credits. Skip every check and two mistakes cost 10 credits. Checking all twelve costs 24 credits.",
    action:"Check a new price",
  },
  replay: {
    title:"Can you start all three?",
    intro:"A starts with two slots. B has one. Jobs 1 and 2 can use either desk. Job 3 needs A. Yesterday B took job 1 and A took job 2. Today A already took job 1. No slots reopen.",
    question:"What should the dispatcher do with job 2 to start all three?",
    data:{ first:"A", oldFirst:"B", jobs:["AB","AB","A"], initial:oldCapacity },
    options:["Use B, now free","Keep yesterday’s choice of A","Hold job 2 until tomorrow"],
    correct:0,
    answer:"Give job 2 to B.",
    feedback:[
      "Today B still has the slot it used yesterday.",
      "Sending job 2 to A uses A’s last slot and leaves job 3 waiting.",
      "Waiting leaves job 2 out of today’s count even though B can take it."
    ],
    why:"Sending job 2 to B saves A’s remaining slot for job 3. Rebuild the record after the first change.",
    action:"Replay this handoff",
  }
};

export const freshChecks = {
  facts: {
    title:"What if the motion changes?",
    intro:"Two boards move from 18 cm to 10 cm. One keeps falling. The other jumps and stays clear for two steps. You know only the two heights when you have to predict a splash.",
    question:"Which report fits both runs before you know which rider jumps?",
    data:{ heights:[[18,10],[18,10]], jump:"unknown" },
    options:["Always predict a splash","Always predict a jump","Report uncertainty"],
    correct:2,
    answer:"The next move is unknown.",
    feedback:[
      "The rider who jumps stays clear. The calculation assumed a steady drop.",
      "One rider keeps falling. Matching the two earlier heights cannot identify a future jump.",
      "Both boards fell from 18 to 10 cm. The forecast assumed the same drop each step. The jump breaks that assumption."
    ],
    why:"Even both heights together cannot guarantee the result if the motion can change.",
    action:"Open the checker",
  },
  cost: {
    title:"A cheaper mistake",
    intro:"Six claims look alike until you check their case numbers. Four need desk A and two need B. Looking up a number always gives the right desk and costs 2 credits. A mistake costs 3 credits.",
    question:"Choose one rule for all six. Which spends less?",
    data:{ a:4, b:2, missCost:3, checkCost:2 },
    options:["Send all to A","Check every claim","They cost the same"],
    correct:0,
    answer:"Send all six to A.",
    feedback:[
      "The two missed claims cost 6 credits in total.",
      "Checking every claim removes two errors but costs 12 credits.",
      "The exact check is cheaper than a single mistake, but you pay for it six times."
    ],
    why:"Two mistakes cost less than six checks. This choice assumes the stated credit cost covers the full harm.",
    action:"Test the old mail rule"
  },
  replay: {
    title:"A slot comes back",
    intro:"A has one slot. B has one. A takes the first job. Job 2 needs A at noon. The first job may finish before noon or later. The log says only that it started.",
    question:"Which fact do you need to decide whether job 2 can start at noon?",
    data:{ a:1,b:1,at:"noon",first:"A",second:"A",release:"unknown" },
    options:["Yesterday’s schedule","Whether A is free at noon","Whether B is free at noon"],
    correct:1,
    answer:"Check A’s free slots at noon.",
    feedback:[
      "Yesterday’s run cannot say when today’s first job finishes.",
      "That reading includes both the earlier assignment and any slot that has reopened.",
      "The second job needs A. A spare slot at B cannot take it."
    ],
    why:"The start log leaves two different outcomes possible. A new reading can separate them.",
    action:"Open the match counter"
  }
};

export const mailTrial = {
  title:"Would yesterday’s rule still work?",
  intro:"The mailroom programmed its sorter yesterday. Sun goes to A, Moon to B. Today eight letters arrived. All five meant for A had moons. All three meant for B had suns. The machine kept its old rule. Each seal cost 1 credit to read. Each mistake cost 5.",
  question:"A colleague groups today’s letters by seal, chooses a desk for each group and reports 8/8. How many did the machine actually deliver correctly?",
  options:["All eight","Seven","None"],
  correct:2,
  data:{yesterday:letters,today:{a:"Moon",b:"Sun"},read:1,miss:5},
  answer:"The sorter missed all eight.",
  feedback:[
    "You can get eight after you see the correct desks and reverse the rule. The machine did its work before that.",
    "Seven was yesterday’s score. Look at where the machine sent today’s five moons.",
    "All five moons went to B and all three suns went to A. Both groups needed the opposite desk."
  ],
  why:"Reading eight seals cost 8 credits. Eight mistakes added 40. The actual bill was 48 credits.",
  action:"Compare both rules"
};
