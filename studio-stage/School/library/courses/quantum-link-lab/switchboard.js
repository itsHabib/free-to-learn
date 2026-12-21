const switches = [...document.querySelectorAll('button.switch')];
const cells = [...document.querySelectorAll('.cases li')];
const answers = [0, 0, 0, 0];
function update() {
 const losses = [];
 for (const [pair, cell] of cells.entries()) {
   const x = Math.floor(pair/2), y = pair%2;
   const win = (answers[x] ^ answers[2+y]) === (x & y);
   if (!win) losses.push(String(x)+y);
   cell.classList.toggle('fail', !win);
   cell.querySelector('.status').textContent = win ? 'Win' : 'Loss';
 }
 document.querySelector('#result').textContent = (4-losses.length)+' of 4 cases won. Loss on '+losses.join(', ')+'.';
}
function flip(button) {
 const k = Number(button.dataset.key);
 answers[k] ^= 1;
 button.setAttribute('aria-pressed', String(Boolean(answers[k])));
 button.querySelector('b').textContent = answers[k];
 update();
}
for (const button of switches) button.addEventListener('click', () => flip(button));

const question = 'Start with four zero answers. If Bob flips his answer for input 1, which pair of inputs will lose?';
const storageKey = 'quantum-link-lab.first-switch.v1';
const prediction = document.querySelector('#prediction');
const run = document.querySelector('#run-guess');
const feedback = document.querySelector('#guess-feedback');
const explanation = document.querySelector('#explain');
const options = [...prediction.querySelectorAll('input')];
let attempt = {question, guesses: [], revealed: false};

function enableBoard() {
 prediction.hidden = true;
 explanation.hidden = false;
 for (const button of switches) button.disabled = false;
 document.querySelector('#switch-instruction').textContent = 'Change either box’s answers and see which input pairs win.';
}

function showObservation() {
 enableBoard();
 flip(switches[3]);
 feedback.textContent = 'Your guesses in order: ' + attempt.guesses.join(' → ') +
   '. Bob’s change moved the loss from 11 to 01. Input 11 now gets different answers; 01 needs matching answers.';
}

function storageIssue() {
 run.disabled = true;
 for (const input of options) input.disabled = true;
 feedback.textContent = 'Your prediction could not be saved in this tab. Use Explore freely to continue.';
}

function save(next) {
 try { sessionStorage.setItem(storageKey, JSON.stringify(next)); }
 catch { storageIssue(); return false; }
 attempt = next;
 return true;
}

prediction.hidden = false;
explanation.hidden = true;
for (const button of switches) button.disabled = true;
try {
 const saved = JSON.parse(sessionStorage.getItem(storageKey));
 if (saved !== null) {
   if (saved.question !== question || !Array.isArray(saved.guesses) || !saved.guesses.length ||
       !saved.guesses.every(x => options.some(input => input.value === x)) || typeof saved.revealed !== 'boolean') {
     throw new Error('Unreadable prediction');
   }
   attempt = saved;
   options.find(input => input.value === saved.guesses.at(-1)).checked = true;
   run.disabled = false;
   if (saved.revealed) showObservation();
 }
} catch { storageIssue(); }

for (const input of options) input.addEventListener('change', () => {
 if (save({...attempt, guesses: [...attempt.guesses, input.value]})) {
   run.disabled = false;
   feedback.textContent = 'Guess saved: ' + input.value + '.';
 }
});
run.addEventListener('click', () => {
 if (attempt.guesses.length && save({...attempt, revealed: true})) showObservation();
});
document.querySelector('#explore').addEventListener('click', () => {
 enableBoard();
 feedback.textContent = attempt.guesses.length ? 'Free exploration. Your saved guesses remain in this tab.' : 'Free exploration.';
});
