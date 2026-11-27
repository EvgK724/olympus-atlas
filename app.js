'use strict';
const $ = id => document.getElementById(id);
const {characters, sources, notes} = MYTH;
const people = new Map(characters.map(p => [p.id,p]));
const kindNames = {olympian:'Олимпийцы', titan:'Старшие титаны', other:'Другие персонажи'};
const modeNames = {names:'Имена', listen:'На слух', kin:'Родство'};
const keyPrefix = 'olympus.atlas.v1.';
function get(key, fallback) {
  try {
    const item = localStorage.getItem(keyPrefix + key);
    return item === null ? fallback : JSON.parse(item);
  } catch { return fallback; }
}
let storageWorks = true;
function put(key, value) {
  try { localStorage.setItem(keyPrefix + key, JSON.stringify(value)); }
  catch { storageWorks = false; }
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function button(label, handler, cls = '') {
  const b = el('button',cls,label); b.type='button'; b.addEventListener('click',handler); return b;
}
function link(label, href, cls = '') {
  const a = el('a',cls,label); a.href = href; return a;
}
function english(text, cls='en') { const e=el('span',cls,text);e.lang='en';return e; }
function runMotion(element) {
  element.classList.remove('enter');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    void element.offsetWidth; element.classList.add('enter');
  }
}
const paths = {
 voice:'M4 9h4l5-4v14l-5-4H4z M16 9a5 5 0 0 1 0 6 M18.5 6.5a8 8 0 0 1 0 11',
 bolt:'M14.5 2.5 5 13h6l-1.5 8.5L20 10h-7z',
 trident:'M12 21V4 M9.8 6.3 12 3l2.2 3.3 M5 5v4c0 3.3 2.5 4.6 7 4.6s7-1.3 7-4.6V5 M3.4 7 5 4.4 6.6 7 M17.4 7 19 4.4 20.6 7',
 crown:'m3 7 4.2 3.4L12 4l4.8 6.4L21 7l-2.7 10.1H5.7z M6.5 20h11',
 lyre:'M6 3c4 3 1 6-.4 8.9C3.1 17.2 7.2 21 12 21s8.9-3.8 6.4-9.1C17 9 14 6 18 3 M6.5 5.6h11 M9.5 6v10 M12 6v11.5 M14.5 6v10',
 bow:'M5 3c6 1 12 7 15 16L5 3l1 16z M5 19 18 6 M14 6h4v4',
 spear:'M5 21 17 6 M15 7l4-5 1 3-3 4z M4 13l4 3',
 rose:'M12 8c-5-6-9.2 1.4-4.9 4.1 2.7 1.7 4.9-1.5 4.9-4.1Zm0 0c5-6 9.2 1.4 4.9 4.1-2.7 1.7-4.9-1.5-4.9-4.1ZM12 12v9 M12 18c1-4 4-4 6-4-1 3-3 4-6 4',
 fire:'M13.5 2.5c1.2 6-3.8 6-2.5 10.3 1.8-.4 3-2.1 3.5-4 4.5 3.7 6 7.6 2.8 11-2.8 3-8.7 2.1-11-1.2-2.8-4.1.1-7.5 2.3-9.4-.2 2 0 3.5 1 4.4C8 8.1 12 6.4 13.5 2.5Z',
 wave:'M2 8c3-4 6 4 10 0s6 4 10 0 M2 12c3-4 6 4 10 0s6 4 10 0 M2 16c3-4 6 4 10 0s6 4 10 0',
 leaf:'M5 19C3 9 10 5 21 3c0 12-7 17-16 16Zm0 0L16 8 M8 15l-.2-4m3 1.8 4-.2',
 wheat:'M12 21V4 M12 8c-3-.4-4-2.5-4-4.5 2.9.7 4 2.4 4 4.5Zm0 4c3-.4 5-2.7 5-5-3 .5-5 2.6-5 5Zm0 3c-3.5 0-6-3-6-5.3 3.5.3 5.8 2.5 6 5.3Zm0 3c4-.7 6-3.1 6.3-5.6-3.6.4-5.7 2.9-6.3 5.6',
 moon:'M17.7 3.9a8.5 8.5 0 1 0 2.6 12.9A8.8 8.8 0 0 1 17.7 3.9Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2.3 2.3m9.4 9.4L19 19M19 5l-2.3 2.3m-9.4 9.4L5 19',
 mountain:'m2 18 6.5-10 4.5 6L16.5 7 22 18z M6.5 11l2 1 1.4-2',
 stars:'m12 4 1.8 5.5 5.7.1-4.6 3.4 1.6 5.5-4.5-3.2-4.5 3.2 1.6-5.5-4.6-3.4 5.7-.1z',
 scales:'M12 20V4 M5 7l14-2 M6 7l-3.5 6h7L6 7Zm12-1 3.5 6h-7L18 6ZM8 20h8',
 loom:'M4 5h16M6 5v13m4-13v11m4-11v11m4-11v13 M6 18c4 3 8 3 12 0',
 grape:'M10 7c1-3 4-4 7-3M12 7c1 1 3 1 5 0 M10 10.5a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0Zm5.2 0a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0ZM12.6 15a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0Zm-2.5 6 1.6-2.3',
 hammer:'M6 21 16 8 M10 4l2.5-2 8 6.5-3.5 3.2z',
 wing:'M3 17c5.2 0 8.6-3.2 10.2-8.4L21 5c-1.1 3.4-3.1 5.8-6 7.3l3.4-.5c-2.1 2.3-4.4 3.8-7.3 4.6l3 .2C11 19 6.8 20 3 19z',
 helm:'M4 14v-3a8 8 0 0 1 16 0v3l-6 1v5l-4-3v-4z M7 19v-4 M10 10l6-.4',
 torch:'m8 20 3-10 4 1-4 10z M12 8c-3-1-2-4 .8-6 .3 3.3 3.7 3.2 2.9 6.1'
};
const emblems = {
 zeus:'bolt',hera:'crown',poseidon:'trident',demeter:'wheat',athena:'helm',apollo:'lyre',artemis:'bow',ares:'spear',aphrodite:'rose',hephaestus:'hammer',hermes:'wing',hestia:'fire',dionysus:'grape',
 oceanus:'wave',coeus:'stars',crius:'stars',hyperion:'sun',iapetus:'mountain',cronus:'crown',theia:'sun',rhea:'mountain',themis:'scales',mnemosyne:'loom',phoebe:'stars',tethys:'wave',
 gaia:'mountain',uranus:'stars',hades:'helm',semele:'grape',leto:'bow',maia:'mountain',metis:'loom',persephone:'wheat',asteria:'stars',eurybia:'wave',pallas:'spear',astraeus:'stars',perses:'stars',helios:'sun',selene:'moon',eos:'sun',clymene:'wave',atlas:'mountain',prometheus:'fire',cadmus:'crown',harmonia:'lyre',hecate:'torch',pontus:'wave',pleione:'stars'
};
function glyph(key) {
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.45','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',class:'glyph'}))svg.setAttribute(k,v);
  const p=document.createElementNS(ns,'path');p.setAttribute('d',paths[key]||paths.leaf);svg.append(p);return svg;
}
function seal(p) {const s=el('span','seal '+p.kind);s.setAttribute('aria-hidden','true');s.append(glyph(emblems[p.id]));return s;}
let audio=null, currentSound=null, toastTimer;
function message(text) {
  $('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4200);
}
function stop() {
  if(audio){audio.pause();audio=null;}
  if(currentSound){currentSound.setAttribute('aria-pressed','false');currentSound=null;}
}
function sound(p,label='',blind=false) {
  const b=button('',()=>{
    const wasPlaying=currentSound===b;stop();if(wasPlaying)return;
    const clip=new Audio(VOICES[p.id]);audio=clip;currentSound=b;b.setAttribute('aria-pressed','true');
    clip.addEventListener('ended',()=>{if(audio===clip)stop();},{once:true});
    clip.play().catch(()=>{if(audio===clip){stop();message('Не удалось запустить запись. Коснитесь кнопки ещё раз.');}});
  },'sound'+(label?' with-label':''));
  b.dataset.sound=p.id;b.setAttribute('aria-pressed','false');
  b.setAttribute('aria-label',blind?'Прослушать загаданное имя голосом Ryan':'Слушать '+p.en+' · Ryan');
  b.title=blind?'Прослушать имя':'Слушать '+p.en+' · Microsoft Ryan';b.append(glyph('voice'));
  if(label)b.append(document.createTextNode(label));return b;
}
const personURL=id=>'#family/'+id;
const personLink=(id,cls='kin-node')=>link(people.get(id).ru,personURL(id),cls);
const normalize=text=>text.toLocaleLowerCase().replace(/ё/g,'е').trim();
const aliases={cronus:'крон kronos kronus',gaia:'гея гэя gaea',uranus:'ouranos',iapetus:'япет japetus',coeus:'кой koios',tethys:'тетис тефида',crius:'криос krios',phoebe:'фойба phoibe',athena:'athene',hephaestus:'hephaistos',demeter:'demetra',hades:'аид aid',dionysus:'dionysos',apollo:'apollon',theia:'тейа thea'};
let group='all';
function pills(container,options,selected,change) {
  container.replaceChildren();
  for(const [value,label] of Object.entries(options)){
    const b=button(label,()=>change(value));b.dataset.value=value;
    b.setAttribute('aria-pressed',String(selected===value));container.append(b);
  }
}
function selectPill(container,value) {
  for(const b of container.children)b.setAttribute('aria-pressed',String(b.dataset.value===value));
}
function entry(p) {
  const item=el('article','entry');
  const a=link('',personURL(p.id),'entry-link');
  const words=el('span','entry-copy');words.append(el('span','entry-name',p.ru),english(p.en));
  a.append(seal(p),words);item.append(a,sound(p));return item;
}
function list() {
  const term=normalize($('search').value);
  const items=characters.filter(p=>(group==='all'||p.kind===group)&&normalize([p.ru,p.en,aliases[p.id]||''].join(' ')).includes(term));
  $('list').replaceChildren(...items.map(entry));$('count').textContent='Найдено: '+items.length;
  if(!items.length){const empty=el('div','empty');empty.append(el('p','','Совпадений в этой группе нет.'),button('Показать всех',()=>{group='all';$('search').value='';selectPill($('groups'),group);list();$('search').focus();}));$('list').append(empty);}
}
pills($('groups'),{all:'Все',olympian:'Олимпийцы',titan:'Старшие титаны',other:'Другие'},group,value=>{group=value;selectPill($('groups'),group);list();});
$('search').addEventListener('input',list);list();

const children = id=>characters.filter(p=>p.parents.includes(id));
function nodeRow(label,members) {
  const block=el('div','relation');
  block.append(el('h3','family-label',label));
  const row=el('div','kin-row');for(const p of members)row.append(personLink(p.id));block.append(row);return block;
}
function profile(p) {
  const box=el('article','profile enter');
  const header=el('div','name-line'), text=el('div','text');
  const title=el('h2','',p.ru);title.id='person-title';title.tabIndex=-1;
  text.append(el('p','minor',kindNames[p.kind]),title,english(p.en));header.append(seal(p),text,sound(p,'Ryan'));
  box.append(header,el('p','role',p.role),el('p','description',p.description));
  const map=el('div','kin-map'), parents=p.parents.map(id=>people.get(id)), offspring=children(p.id);
  if(parents.length)map.append(nodeRow(p.id==='aphrodite'?'Происхождение у Гесиода':'Родители в атласе',parents),el('div','branch'));
  map.append(el('div','focus-node',p.ru));
  if(offspring.length)map.append(el('div','branch'),nodeRow('Дети в атласе',offspring));
  box.append(map);
  const full=[],half=[];
  for(const kin of characters){
    if(kin.id===p.id)continue;
    const count=kin.parents.filter(id=>p.parents.includes(id)).length;
    if(count>=2)full.push(kin);else if(count===1)half.push(kin);
  }
  const siblings=el('div','more-kin');
  if(full.length)siblings.append(nodeRow('Родные братья и сёстры',full));
  if(half.length){const extra=el('details','rel-details');extra.append(el('summary','','По одному общему родителю · '+half.length),nodeRow('Братья и сёстры по этой линии',half));siblings.append(extra);}
  if(p.partners.length)siblings.append(nodeRow('Союзы в мифах',p.partners.map(id=>people.get(id))));
  box.append(siblings);
  const hint=el('div','memory');hint.append(el('strong','','Как запомнить'),document.createTextNode(p.memory));box.append(hint);
  if(p.note)box.append(el('p','variant',p.note));
  const ref=el('p','source');ref.append(document.createTextNode(p.source+' '));for(const id of p.sourceIds){const s=sources.find(x=>x.id===id);if(s){const a=link(s.label,s.url);a.target='_blank';a.rel='noopener noreferrer';ref.append(a,document.createTextNode(' '));}}
  box.append(ref);$('profile').replaceChildren(box);
  $('person-select').value=p.id;$('nav-family').href=personURL(p.id);put('person',p.id);
}
for(const [kind,title] of Object.entries(kindNames)){
  const group=el('optgroup');group.label=title;
  for(const p of characters.filter(p=>p.kind===kind))group.append(new Option(p.ru+' · '+p.en,p.id));
  $('person-select').append(group);
}
$('person-select').addEventListener('change',e=>{location.hash=personURL(e.target.value);});
const routes=[
  ['Смена поколений',['gaia','cronus','zeus']],
  ['От титанов к близнецам',['phoebe','leto','artemis']],
  ['Предки вестника богов',['iapetus','atlas','maia','hermes']]
];
function showPaths(){
  const s=el('div','side-box');s.append(el('h2','','Линии родства'),el('p','muted','Каждая стрелка ведёт от родителя к ребёнку. Выберите имя, чтобы открыть его семью.'));
  for(const [title,ids] of routes){const row=el('div','trail'),chain=el('div','trail-list');row.append(el('p','',title),chain);
    ids.forEach((id,i)=>{if(i){const arrow=el('span','','→');arrow.setAttribute('aria-hidden','true');chain.append(arrow);}chain.append(personLink(id,'trail-node'));});s.append(row);
  }
  $('paths').append(s);
}
showPaths();
const noteList=el('ul');for(const note of notes)noteList.append(el('li','',note));$('source-text').append(noteList);
const bibliography=el('ul');for(const s of sources){const li=el('li'),a=link(s.label,s.url);a.target='_blank';a.rel='noopener noreferrer';li.append(a);bibliography.append(li);}
$('source-text').append(bibliography);

const kinDeck=[
  ['zeus','Кто были родителями Зевса, Посейдона и Аида?',['cronus','rhea']],
  ['artemis','Кто родился у Зевса и Лето? Назовите обоих близнецов.',['apollo','artemis']],
  ['demeter','Как звали дочь Деметры, которую она искала с факелами?',['persephone']],
  ['hermes','Кто были родителями Гермеса?',['zeus','maia']],
  ['cronus','Кто были родителями первого поколения титанов?',['gaia','uranus']],
  ['athena','Кто вынашивал Афину до того, как она появилась из головы Зевса?',['metis']],
  ['dionysus','Какая смертная женщина была матерью Диониса?',['semele']],
  ['atlas','Как звали отца Майи, который держал небесный свод?',['atlas']],
  ['helios','Какие трое детей Гипериона и Тейи связаны с солнцем, луной и зарёй?',['helios','selene','eos']],
  ['hephaestus','Кто, по Гесиоду, самостоятельно родил Гефеста?',['hera']],
  ['leto','Какая дочь Кея и Фебы стала матерью Аполлона и Артемиды?',['leto']],
  ['prometheus','Какой брат Атланта принёс людям огонь?',['prometheus']],
  ['ares','Как звали дочь Ареса и Афродиты, которая стала матерью Семелы?',['harmonia']],
  ['hecate','Кем приходились Астерия и Перс Гекате? Назовите их роль.',['asteria','perses'],'Её родители — Астерия и Перс.'],
  ['hades','Кто из троих братьев получил подземный мир по жребию?',['hades']]
].map(([id,prompt,answers,answerText])=>({id,prompt,answers,answerText}));
const decks={names:characters,listen:[...characters.slice(3),...characters.slice(0,3)],kin:kinDeck};
let mode=get('mode','names');if(!Object.hasOwn(decks,mode))mode='names';
let seq=Number(get('sequence',0))||0, card=null;
const volatileRecords=new Map();
const cardKey=(m,c)=>'review.'+m+'.'+c.id;
function record(c){const key=cardKey(mode,c);return storageWorks?get(key,null):volatileRecords.get(key);}
function pick(){
  const items=decks[mode],now=Date.now();
  const due=items.filter(c=>{const r=record(c);return r&&r.due<=now;}).sort((a,b)=>record(a).due-record(b).due);
  return due.find(c=>(record(c).after||0)<=seq)||items.find(c=>!record(c))||due[0]||null;
}
function mark(later){
  stop();seq=Math.max(seq,Number(get('sequence',0))||0)+1;put('sequence',seq);
  const step=later?Math.min(4,(record(card)?.step||0)+1):0;
  const r={step,due:later?Date.now()+[1,3,7,14][step-1]*86400000:Date.now(),after:later?0:seq+2};
  const key=cardKey(mode,card);volatileRecords.set(key,r);put(key,r);card=null;drawCard(true);
}
function drawCard(focus=false){
  stop();card=card||pick();put('last.'+mode,card?.id||null);
  const wrap=$('card');wrap.replaceChildren();runMotion(wrap);
  $('recall-note').textContent=storageWorks?'«Ещё раз» вернёт карточку в занятие. После «Вспомнил» интервалы растут от одного дня до двух недель. Прогресс хранится на этом устройстве.':'В этом браузере прогресс доступен до закрытия страницы.';
  if(!card){
    const next=[...decks[mode]].sort((a,b)=>record(a).due-record(b).due)[0];
    const when=new Date(record(next).due).toLocaleDateString('ru',{day:'numeric',month:'long'});
    wrap.append(el('h2','','На сегодня всё'),el('p','muted','Следующее повторение — '+when+'.'),button('Повторить раньше',()=>{card=next;drawCard(true);},'action'));return;
  }
  const prompt=mode==='names'?'Как звучит английское имя?':mode==='listen'?'Кого называет Ryan?':'Вспомните родственную связь';
  wrap.append(el('p','minor',prompt));
  const h=el('h2','',mode==='names'?card.ru:mode==='listen'?'Послушайте имя':card.prompt);
  h.tabIndex=-1;wrap.append(h);
  if(mode==='listen')wrap.append(sound(card,'Послушать',true));
  const answer=el('div','answer');answer.id='recall-answer';answer.hidden=true;
  const reveal=button('Показать ответ',()=>{
    answer.hidden=!answer.hidden;reveal.textContent=answer.hidden?'Показать ответ':'Скрыть ответ';
    reveal.setAttribute('aria-expanded',String(!answer.hidden));if(answer.hidden)stop();else runMotion(answer);
  },'action');reveal.setAttribute('aria-expanded','false');reveal.setAttribute('aria-controls',answer.id);
  const toggle=el('div','actions');toggle.append(reveal);wrap.append(toggle,answer);
  if(mode==='kin'&&card.answerText)answer.append(el('p','',card.answerText));
  const ids=mode==='kin'?card.answers:[card.id];
  for(const id of ids){const p=people.get(id),row=el('div','answer-title');
    row.append(el('strong','',p.ru),english(p.en),sound(p));answer.append(row);}
  const owner=people.get(card.id);const help=el('p','support');help.append(document.createTextNode(owner.memory+' '),link('Открыть семью',personURL(owner.id)));answer.append(help);
  const actions=el('div','actions');actions.append(button('Ещё раз',()=>mark(false)),button('Вспомнил',()=>mark(true),'action'));answer.append(actions);
  if(focus)h.focus({preventScroll:true});
}
function resumeCard(){const id=get('last.'+mode,null);card=decks[mode].find(c=>c.id===id&&(!record(c)||record(c).due<=Date.now()))||null;}
pills($('modes'),modeNames,mode,v=>{mode=v;put('mode',mode);selectPill($('modes'),mode);resumeCard();drawCard();});
const saved=get('person','zeus');$('nav-family').href=personURL(people.has(saved)?saved:'zeus');
let currentView='',lastRoute='';
const returnLink=$('return-link');
returnLink.addEventListener('click',()=>history.back());
document.addEventListener('click',event=>{
  const a=event.target.closest?.('a[href^="#"]');
  if(a&&a.hash&&a.hash!==location.hash) history.replaceState({...history.state,atlasScroll:scrollY},'');
});

function route(){
  const [raw,id]=location.hash.slice(1).split('/');
  const section=['family','practice','atlas'].includes(raw)?raw:'atlas';
  const changed=section!==currentView,previous=currentView;
  if(section==='family'&&!people.has(id)){location.replace(personURL(people.has(saved)?saved:'zeus'));return;}
  stop();
  for(const s of ['atlas','family','practice']){$(s).hidden=s!==section;
    if(s===section)$('nav-'+s).setAttribute('aria-current','page');else $('nav-'+s).removeAttribute('aria-current');}
  const urlHash=location.hash||'#atlas';
  const oldEntry=history.state;
  if(!oldEntry&&lastRoute&&lastRoute!==urlHash)history.replaceState({atlasFrom:lastRoute},'');
  const from=history.state?.atlasFrom;
  if(section==='family'){
    profile(people.get(id));returnLink.hidden=!from;
    if(from){
      const [view,prevId]=from.slice(1).split('/');
      const label=view==='family'?people.get(prevId)?.ru:view==='practice'?'Повторение':'Атлас';
      returnLink.textContent='← '+(label||'Назад');returnLink.setAttribute('aria-label','Назад · '+(label||'Атлас'));
    }
  }
  if(section==='practice'){resumeCard();drawCard();}
  const focusTarget=section==='family'?$('person-title'):$(section+'-title');
  if(previous){focusTarget.focus({preventScroll:true});window.scrollTo(0,oldEntry?.atlasScroll||0);}
  if(changed)runMotion($(section));currentView=section;lastRoute=urlHash;
}
window.addEventListener('hashchange',route);
function setSize(large){document.documentElement.classList.toggle('large',large);$('size').setAttribute('aria-pressed',String(large));}
setSize(get('large',false)===true);$('size').addEventListener('click',()=>{const next=!document.documentElement.classList.contains('large');setSize(next);put('large',next);});
route();
if('serviceWorker' in navigator){
  const failed=()=>$('offline').textContent='Офлайн-копия ещё не готова. Откройте атлас при подключении к интернету.';
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    const listen=()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='redundant'&&!reg.active)failed();});};
    listen();reg.addEventListener('updatefound',listen);return navigator.serviceWorker.ready;
  }).then(()=>{$('offline').textContent='Готово офлайн · атлас и озвучка сохранены';$('offline').classList.add('ready');}).catch(failed);
}else{$('offline').textContent='Офлайн-режим недоступен в этом браузере.';}
