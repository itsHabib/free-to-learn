import { mountStudio } from './watch-poke.mjs';

const cases = [
  {
    id: 'movement', version: 3, title: 'One second of play', parameter: 'Server rule',
    story: 'In one second, a player’s phone sends the server two requests for three steps each.',
    options: ['Check each update by itself', 'Share one budget per second'], question: 'How far does the player move?',
    answers: ['Capped at 4 steps', 'Player moves 6 steps — exceeds the 4-step speed limit'],
    observe(i) {
      const limit = 4, updates = [3, 3];
      const requested = updates.reduce((sum, steps) => sum + steps, 0);
      const moved = i === 0 ? updates.reduce((sum, steps) => sum + Math.min(steps, limit), 0) : Math.min(requested, limit);
      return {
        rows: [['Steps per update', updates], ['Speed limit', [limit + ' steps per second']]],
        answer: moved > limit ? 1 : 0,
        reason: i === 0 ? 'Each three-step request passes separately.' : 'The first move spends three steps. Only one remains.'
      };
    }
  },
  {
    id: 'rewind', title: 'Find the recorded instant', parameter: 'Oldest usable record',
    story: 'A shot arrives late. The server has a picture from the shot time, 150 milliseconds ago. Older pictures can be unfair to players who moved.',
    options: ['100 milliseconds back', '200 milliseconds back'], question: 'Is this picture recent enough?', answers: ['Use picture', 'Outside window'],
    observe(i) {
      const window = [100,200][i];
      return { rows: [['Picture age', ['150 ms']], ['Allowed age', ['0 … ' + window + ' ms']]],
        answer: 150 <= window ? 0 : 1, reason: 'The shot-time picture is usable only inside the chosen window.' };
    }
  },
  {
    id: 'sight', title: 'Send only what is visible', parameter: 'Door position',
    story: 'Two rivals stand on opposite sides of a doorway. The server sends each player only positions they can see.',
    options: ['Shut', 'Open'], question: 'May the rival’s position leave the server?', answers: ['Send position', 'Keep private'],
    observe(i) {
      const open = i === 1;
      return { rows: [['Room', ['You', open ? 'Gap' : 'Door', 'Rival']], ['Sight line', [open ? 'Clear' : 'Blocked']]],
        answer: open ? 0 : 1, reason: open ? 'The open doorway leaves the rival in view.' : 'The shut door hides the rival. Leave its position out of the message.' };
    }
  },
  {
    id: 'review', title: 'Separate luck from evidence', parameter: 'Recorded sample',
    story: 'A turn marked two is twice as likely with assisted aim as with human aim in this example. Multiply the marks. Twelve earns a review.',
    options: ['One turn', 'A series of turns'], question: 'Does the desk request review?', answers: ['Request review', 'Keep observing'],
    observe(i) {
      const factors = i === 0 ? [2] : [2, 2, 4];
      const combined = factors.reduce((total, factor) => total * factor, 1);
      return { rows: [['Recorded multipliers', factors], ['Review line', [12]]],
        answer: combined >= 12 ? 0 : 1, reason: 'Multiplying the evidence gives ' + combined + '. A reviewer checks the play before any decision.' };
    }
  },
  {
    id: 'replay', title: 'Check the replay link', parameter: 'Next recorded event',
    story: 'Oak is the match. M identifies its last trusted event. Check whether the next event names Oak and points back to M.',
    options: ['Same match, same stamp', 'Same match, different stamp', 'Different match, same stamp'],
    question: 'Does the replay continue?', answers: ['Accept link', 'Reject link'],
    observe(i) {
      const match = i === 2 ? 'Pine' : 'Oak', previous = i === 1 ? 'K' : 'M';
      return { rows: [['Expected match / previous', ['Oak','M']], ['Recorded match / previous', [match,previous]]],
        answer: match === 'Oak' && previous === 'M' ? 0 : 1, reason: 'Both the match and the previous stamp must agree with the trusted record.' };
    }
  }
];

for (const root of document.querySelectorAll('[data-studio="anti-cheat"]')) mountStudio(root, cases);
