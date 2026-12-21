const topicStopWords = new Set('i want to learn about build a an the and of for how do does work with course courses teach me introduction intro basics'.split(' '));
function topicSearchTerms(text) {
  return text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(/\s+/)
    .filter(word=>word && !topicStopWords.has(word))
    .map(word=>word.length>3 && /s$/.test(word) && !/(ss|is)$/.test(word) ? word.slice(0,-1) : word);
}
function topicTermMatches(term, word) {
  return word===term || (term.length>=3 && term!=='java' && word.startsWith(term));
}
function prepareTopicRecord(record, groups) {
  const buckets=record.concepts.map(concept=>({label:concept.label,kind:'concept',aliases:concept.aliases.map(topicSearchTerms)}));
  for (const id of record.groups) {
    const group=groups.find(value=>value.id===id);
    if (group) buckets.push({label:group.label,kind:'group',aliases:group.aliases.map(topicSearchTerms)});
  }
  const languageAliases={JavaScript:['JavaScript','JS','ECMAScript'],Python:['Python','Python3'],Go:['Go','Golang']};
  for (const language of record.languages) buckets.push({label:`Uses ${language}`,kind:'language',aliases:(languageAliases[language]??[language]).map(topicSearchTerms)});
  if (record.format) buckets.push({label:record.format.label,kind:'format',aliases:record.format.aliases.map(topicSearchTerms)});
  if (record.format?.optionalProject) buckets.push({label:'Optional project path',kind:'format',aliases:['optional project','project option'].map(topicSearchTerms)});
  buckets.push({label:'Course title',kind:'title',aliases:[topicSearchTerms(record.title)]});
  return {...record,buckets};
}
function rankTopicRecord(record, terms, selected='all', format='all') {
  if (selected!=='all' && !record.groups.includes(selected)) return null;
  if (format!=='all' && record.format?.id!==format) return null;
  if (!terms.length) return {score:0,labels:[]};
  const weights={concept:40,language:20,title:15,format:12,group:10};
  const matches=record.buckets.map(bucket=>({...bucket,hits:terms.filter(term=>bucket.aliases.some(alias=>alias.some(word=>topicTermMatches(term,word))))}));
  if (!terms.every(term=>matches.some(bucket=>bucket.hits.includes(term)))) return null;
  let score=terms.reduce((sum,term)=>sum+Math.max(...matches.filter(bucket=>bucket.hits.includes(term)).map(bucket=>weights[bucket.kind])),0);
  if (matches.some(bucket=>['concept','format'].includes(bucket.kind) && bucket.aliases.some(alias=>terms.every(term=>alias.some(word=>topicTermMatches(term,word)))))) score+=30;
  const relevant=matches.filter(bucket=>bucket.hits.length && bucket.kind!=='title').sort((a,b)=>weights[b.kind]-weights[a.kind]);
  return {score,labels:[...new Set(relevant.map(bucket=>bucket.label))].slice(0,3)};
}
function initCourseSearch() {
  const form=document.querySelector('.course-search');
  if (!form) return;
  const input=form.querySelector('input'),resetButton=form.querySelector('[data-clear-search]');
  const format=form.querySelector('[data-format-filter]');
  const status=form.querySelector('[role="status"]'),empty=form.querySelector('.course-no-results');
  const buttons=[...form.querySelectorAll('[data-topic-group]')];
  const groups=buttons.filter(b=>b.dataset.topicGroup!=='all').map(button=>({id:button.dataset.topicGroup,label:button.dataset.topicLabel,aliases:JSON.parse(button.dataset.topicAliases)}));
  const records=[...document.querySelectorAll('[data-course-card]')].map((card,order)=>{
    const match=document.createElement('p');match.className='course-match';match.hidden=true;
    card.querySelector('.course-copy').append(match);
    return {card,order,match,index:prepareTopicRecord({...JSON.parse(card.dataset.topicIndex),title:card.querySelector('.book-text').textContent},groups)};
  });
  let selected='all';
  function filter() {
    const terms=topicSearchTerms(input.value),chosenFormat=format.value;
    const ranked=records.map(record=>({...record,result:rankTopicRecord(record.index,terms,selected,chosenFormat)}));
    ranked.sort((a,b)=>(b.result?.score??-1)-(a.result?.score??-1)||a.order-b.order);
    let count=0;
    for (const {card,match,result} of ranked) {
      card.hidden=!result;match.hidden=!result?.labels.length;
      match.textContent=result?.labels.length?`Matches: ${result.labels.join(' · ')}`:'';
      card.parentElement.append(card);if (result)count++;
    }
    const group=groups.find(group=>group.id===selected);
    const formatLabel=chosenFormat==='all'?null:format.selectedOptions[0].dataset.label;
    status.textContent=`${count} ${count===1?'course':'courses'}${formatLabel?' · '+formatLabel:''}${group?' · '+group.label:''}${terms.length?" matching “" + input.value.trim() + "”":''}`;
    empty.hidden=count!==0;
    resetButton.disabled=!input.value && selected==='all' && chosenFormat==='all';
    buttons.forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.topicGroup===selected));
      const available=records.filter(r=>rankTopicRecord(r.index,terms,button.dataset.topicGroup,chosenFormat)).length;
      button.querySelector('[data-topic-count]').textContent=String(available);
    });
    for (const option of format.options) {
      const available=records.filter(r=>rankTopicRecord(r.index,terms,selected,option.value)).length;
      option.textContent=`${option.dataset.label} (${available})`;
    }
  }
  function reset() {input.value='';selected='all';format.value='all';filter();input.focus();}
  buttons.forEach(button=>button.addEventListener('click',()=>{selected=button.dataset.topicGroup;filter();}));
  format.addEventListener('change',filter);
  form.hidden=false;
  form.addEventListener('submit',event=>{event.preventDefault();filter();});
  input.addEventListener('input',filter);input.addEventListener('search',filter);
  input.addEventListener('keydown',event=>{
    if(event.key!=='Escape'||(!input.value&&selected==='all'&&format.value==='all'))return;
    event.preventDefault();event.stopPropagation();reset();
  });
  resetButton.addEventListener('click',reset);
  window.addEventListener('pageshow',filter);filter();
}
initCourseSearch();
const narrow = matchMedia("(max-width: 600px)");
function showSubjects() { document.querySelector(".subject-list").open = !narrow.matches; }
narrow.addEventListener("change",showSubjects);
showSubjects();
