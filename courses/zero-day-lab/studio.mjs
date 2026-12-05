import { mountStudio } from './watch-poke.mjs';

const cases = [
  {
    id: 'tray', version: 2, title: 'Unload a parcel', parameter: 'Receiver rule',
    story: 'The tray holds four pieces. If the count fits, the receiver unloads the whole box.',
    options: ['Check only the parcel tag', 'Check actual box count'], question: 'What happens?',
    observe(i) {
      const tag = 4, inside = 6, spaces = 4;
      const checked = i === 0 ? tag : inside;
      return {
        rows: [['Parcel tag', [tag + ' pieces']], ['Inside the box', [inside + ' pieces']]],
        answers: [i === 0 ? 'Unloads safely' : 'Holds box closed', 'Spills into next tray'],
        answer: checked <= spaces && inside > spaces ? 1 : 0,
        reason: i === 0 ? 'Four on the tag passes. Two extra pieces spill over.' : 'Six pieces exceed four spaces, so the box stays closed.'
      };
    }
  },
  {
    id: 'counts', title: 'Count from zero', parameter: 'Count on the slip',
    story: 'A parcel count must name a whole number of pieces. This tray holds eight. Check both ends of the allowed range before unloading.',
    options: ['Minus one', 'Zero', 'Eight'], question: 'Does the count fit the rule?', answers: ['Accept slip', 'Hold slip'],
    observe(i) {
      const count = [-1, 0, 8][i];
      return { rows: [['Pieces on slip', [count]], ['Allowed counts', ['0 … 8']]],
        answer: count >= 0 && count <= 8 ? 0 : 1, reason: ['A piece count starts at zero.', 'An empty parcel uses no spaces.', 'Eight pieces fill all eight spaces.'][i] };
    }
  },
  {
    id: 'seal', title: 'Check the seal', parameter: 'Seal on arrival',
    story: 'A tray arrives at your desk. Compare its seal with the marks recorded when it left the sender.',
    options: ['Circle, triangle', 'Triangle, circle'], question: 'May you release this tray?', answers: ['Release tray', 'Inspect tray'],
    observe(i) {
      const departure = ['○', '△'], arrival = i === 0 ? ['○', '△'] : ['△', '○'];
      return { rows: [['Departure seal', departure], ['Arrival seal', arrival]],
        answer: departure.every((v,j) => v === arrival[j]) ? 0 : 1, reason: 'Both marks must match in the same order.' };
    }
  },
  {
    id: 'edition', title: 'Keep the checked copy', parameter: 'Copy chosen for use',
    story: 'You approve the blue packing list. A later delivery replaces the list on the desk. Only the edition you checked may be used.',
    options: ['Desk copy', 'Saved copy'], question: 'Can this list go to packing?', answers: ['Use list', 'Review again'],
    observe(i) {
      const chosen = i === 0 ? 'Green' : 'Blue';
      return { rows: [['Edition checked', ['Blue']], ['Edition selected', [chosen]]],
        answer: chosen === 'Blue' ? 0 : 1, reason: 'A saved copy keeps its checked contents when the desk list changes.' };
    }
  },
  {
    id: 'coverage', title: 'Keep a new route', parameter: 'Route already on file',
    story: 'A test parcel went from weighing to inspection. Keep its record if it shows a journey your tests have never covered.',
    options: ['Weigh to ship', 'Weigh to inspect'], question: 'Keep this test parcel?', answers: ['Keep example', 'Already covered'],
    observe(i) {
      const prior = i === 0 ? 'Ship' : 'Inspect';
      return { rows: [['Test journey', ['Weigh', '→', 'Inspect']], ['Saved journey', ['Weigh', '→', prior]]],
        answer: prior === 'Inspect' ? 1 : 0, reason: 'A journey includes the step it came from and the step it reached.' };
    }
  }
];

for (const root of document.querySelectorAll('[data-studio="zero-day"]')) mountStudio(root, cases);
