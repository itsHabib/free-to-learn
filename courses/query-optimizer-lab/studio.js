import { steps, format } from './studio-model.js';
import { drawFixture } from './studio-figures.js';

const entry = document.querySelector('#studio');
const panel = document.querySelector('#experiment');
const legacy = document.querySelector('#legacy');
const prefix = 'ftl.query-optimizer.studio.v1.';
const trials = new Map();
const states = steps.map(step => ({ setting: step.initial ?? 0, latest: null }));
const create = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
const hashFor = index => '#part-' + String(index + 1).padStart(2,'0');

function saveTrial(record) {
  const id = prefix + Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  localStorage.setItem(id, JSON.stringify(record));
  trials.set(id, record);
}
function loadHistory() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const value = JSON.parse(localStorage.getItem(key));
      if (value?.at && typeof value.question === 'string' && typeof value.prediction === 'string') trials.set(key, value);
    }
  } catch {
    // The form reports storage errors when a prediction is submitted.
  }
}
function historyView() {
  const host = document.querySelector('#trial-history');
  const records = [...trials.values()].sort((a,b) => a.at.localeCompare(b.at));
  host.replaceChildren();
  if (!records.length) return;
  const details = create('details');
  details.append(create('summary','Saved predictions (' + records.length + ')'));
  const list = create('ol');
  for (const record of records) {
    const item = create('li');
    item.append(create('strong',record.step + ' · ' + record.setting),
      create('p', record.question + ' Your prediction was “' + record.prediction + '”. The run showed “' + record.result + '”.'));
    list.append(item);
  }
  const download = create('button','Download predictions');
  download.type = 'button';
  download.addEventListener('click', () => {
    const link = create('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(records,null,2)], {type:'application/json'}));
    link.href = url;
    link.download = 'query-optimizer-predictions.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });
  details.append(list,download);
  host.append(details);
}

function thresholdEditor(percent, outcome) {
  const details = create('details',undefined,'rule-editor');
  details.append(create('summary','Edit the index rule'));
  details.append(create('p','Choose the largest share of matching orders for which you would follow bookmarks. Compare your rule’s choice with the costs above.'));
  const label = create('label','Your cutoff (%) ');
  const input = create('input');
  input.type = 'number'; input.min = '0'; input.max = '100'; input.step = '0.1'; input.value = '100';
  label.append(input);
  const rule = create('p');
  const reply = create('p');
  reply.setAttribute('aria-live','polite');
  const apply = () => {
    const cutoff = input.valueAsNumber;
    if (!input.validity.valid || !Number.isFinite(cutoff)) {
      rule.textContent = '';
      reply.textContent = 'Enter a cutoff from 0 to 100 percent.';
      return;
    }
    const pick = percent <= cutoff ? 0 : 1;
    rule.textContent = 'Use the index when ' + cutoff + '% or less of the orders match. Above that, scan every page.';
    reply.textContent = 'At ' + percent + '%, your rule chooses the ' + (pick === 0 ? 'index' : 'scan') + '. ' +
      (pick === outcome.answer ? 'This picks the cheaper route.' : pick === 0 ? 'A scan costs less. Try a lower cutoff.' : 'The index costs less. Try a higher cutoff.');
  };
  input.addEventListener('input',apply);
  apply();
  details.append(label,rule,reply);
  return details;
}

function reveal(index, record, result) {
  const step = steps[index];
  const area = panel.querySelector('.outcome');
  area.hidden = false;
  const summary = create('h3',record.prediction === record.result ? 'Your prediction matches the run.' : 'The run chose a different answer.');
  const predicted = create('p','You picked “' + record.prediction + '”. The result was “' + record.result + '”.');
  const metrics = create('div',undefined,'run-metrics');
  for (const [i,label] of step.labels.entries()) {
    const metric = create('div');
    metric.append(create('span',label), create('strong',format(result.values[i])));
    metrics.append(metric);
  }
  area.replaceChildren(summary,predicted,create('h4',step.measure),metrics,create('p',result.why));
  if (index === 1) area.append(thresholdEditor(step.values[states[index].setting],result));
}
function mount(index) {
  const step = steps[index], state = states[index];
  const part = String(index+1).padStart(2,'0');
  panel.replaceChildren();
  const copy = create('div',undefined,'case-copy');
  copy.append(create('p','Part ' + part + ' / 05','part-number'),create('h2',step.title),create('p',step.intro));
  const data = create('div',undefined,'case-data');
  const sliderLabel = create('label',step.label);
  sliderLabel.htmlFor = 'fixture-setting';
  const output = create('output',step.display(step.values[state.setting]));
  output.htmlFor = 'fixture-setting';
  const slider = create('input');
  slider.id = 'fixture-setting'; slider.type = 'range'; slider.min = '0'; slider.max = String(step.values.length-1); slider.step = '1';
  slider.value = String(state.setting); slider.setAttribute('aria-valuetext',output.textContent);
  const control = create('div',undefined,'case-setting');
  control.append(sliderLabel,output,slider);
  data.append(drawFixture(index,step.values[state.setting]),control);
  const predict = create('fieldset',undefined,'predict-studio');
  const legend = create('legend',step.question);
  predict.append(legend);
  const options = create('div',undefined,'choice-list');
  const error = create('p',undefined,'save-error');
  error.setAttribute('role','alert');
  const area = create('section',undefined,'outcome');
  area.setAttribute('aria-live','polite');
  area.hidden = true;
  const updateChoices = () => {
    const count = step.values[state.setting];
    step.choices.forEach((choice, i) => {
      options.children[i].textContent = typeof choice === 'function' ? choice(count) : choice;
    });
  };
  for (let i = 0; i < step.choices.length; i++) {
    const button = create('button');
    button.type = 'button';
    button.addEventListener('click',() => {
      const setting = step.values[state.setting];
      const result = step.run(setting);
      const label = step.label + ' · ' + step.display(setting);
      const attempted = [...trials.values()].some(trial => trial.step === step.name || (step.previousName && trial.step === step.previousName));
      const record = {version:1,at:new Date().toISOString(),step:step.name,setting:label,
        question:step.question,prediction:button.textContent,result:options.children[result.answer].textContent,
        values:result.values, assistance:attempted ? 'after prior feedback on this step' : 'unassisted'};
      try { saveTrial(record); }
      catch { error.textContent = 'Your browser could not save this prediction. Allow local storage or free some space, then try again.'; return; }
      state.latest = {record,result};
      error.textContent = '';
      reveal(index,record,result);
      historyView();
    });
    options.append(button);
  }
  updateChoices();
  slider.addEventListener('input',() => {
    state.setting = Number(slider.value);
    updateChoices();
    state.latest = null;
    area.hidden = true;
    area.replaceChildren();
    const value = step.values[state.setting];
    data.querySelector('.fixture').replaceWith(drawFixture(index,value));
    output.value = step.display(value);
    slider.setAttribute('aria-valuetext',output.value);
    error.textContent = '';
  });
  predict.append(options,error);
  panel.append(copy,data,predict,area);
  if (state.latest) reveal(index,state.latest.record,state.latest.result);
  document.querySelectorAll('.step-links a[data-step]').forEach(link => {
    if (link.hash === hashFor(index)) link.setAttribute('aria-current','step');
    else link.removeAttribute('aria-current');
  });
}
function show() {
  const index = steps.findIndex((step,i) => hashFor(i) === location.hash);
  const oldLesson = legacy && (location.hash === '#start-here' || legacyIds.has(location.hash.slice(1)));
  entry.hidden = Boolean(oldLesson);
  if (legacy) legacy.hidden = !oldLesson;
  if (!oldLesson) mount(index === -1 ? 0 : index);
}

const legacyIds = new Set(['correlation','scan-crossover','histograms','join-algorithms','join-order','selinger','pushdown','capstone']);
loadHistory();
historyView();
window.addEventListener('hashchange',show);
show();
