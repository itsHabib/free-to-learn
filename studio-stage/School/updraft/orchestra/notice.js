const days = document.querySelector('.days');
const room = document.querySelector('#room');
const day = document.querySelector('#day');
const time = document.querySelector('#time');
const previous = document.querySelector('#previous');
const prepare = document.querySelector('#prepare');
const reminder = document.querySelector('#reminder');
const note = document.querySelector('#note');
const save = document.querySelector('#save');

const rehearsals = [
  { room: room.textContent, time: time.textContent, previous: previous.textContent },
  { room: 'East Wing Recital Room', time: '10:15', previous: 'Garden Hall' }
];
let offset = 0;

function showReminder(open) {
  if (open) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const stamp = date.toLocaleDateString('en-GB', {dateStyle: 'full'});
    note.textContent = 'Community Orchestra rehearsal\n' + room.textContent + '\n' + stamp + ' at ' + time.textContent;
    save.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(note.textContent + '\n');
    save.download = 'Rehearsal ' + stamp + '.txt';
  }
  reminder.hidden = !open;
  prepare.setAttribute('aria-expanded', String(open));
  prepare.querySelector('span').textContent = open ? 'Hide reminder' : 'Prepare reminder';
  reminder.querySelector('.status').textContent = open ? 'Ready on this device. Nothing sent.' : '';
  if (open) {
    const action = prepare.parentElement;
    action.scrollIntoView({ block: action.offsetHeight > innerHeight ? 'start' : 'nearest' });
  }
}

for (const button of days.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const next = Number(button.dataset.day);
    if (offset === next) return;
    offset = next;
    showReminder(false);
    days.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    const rehearsal = rehearsals[offset];
    room.textContent = rehearsal.room;
    day.textContent = button.textContent;
    time.dateTime = time.textContent = rehearsal.time;
    previous.textContent = rehearsal.previous;
  });
}
prepare.addEventListener('click', () => showReminder(reminder.hidden));
days.hidden = prepare.hidden = false;
