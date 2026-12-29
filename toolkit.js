/* GRPS Attendance Toolkit: home, master file, sessions and tracker. No build step. */
(()=>{
'use strict';
const D=window.HUB_DATA,M=window.MASTER,{MAP,TOPICS,AUDIENCES,PLANS,plain}=window.RECIPES,Y=window.YEAR,MO=window.MONTHS,KIT=window.KIT,DATES=()=>Y.cops(Y.now()),SD=window.SlideDesign,O=window.OfficeKit,NU=window.NUMBERS;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],main=$('#main'),dlg=$('#dlg');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const safeUrl=u=>/^https?:\/\//i.test(u||'')?u:'#library';

/* ---------- data ---------- */
D.sources=D.sources.filter(s=>s.id!==62); // GRPS does not use attendance nudge letters at this time
const srcById=Object.fromEntries(D.sources.map(s=>[s.id,s]));
const urlKey=u=>(u.match(/[-\w]{25,}/)||[u.replace(/[?#].*/,'')])[0];
const srcByUrl=Object.fromEntries(D.sources.map(s=>[urlKey(s.url),s]));
for(const s of D.slides)if(s.links)s.refs=[...new Set(s.links.map(([,u])=>srcByUrl[urlKey(u)]?.id).filter(Boolean))];
const slideById=Object.fromEntries(D.slides.map(s=>[s.id,s]));
const secById=Object.fromEntries(M.sections.map(s=>[s.id,s]));
const homeOf={};for(const [sec,blocks] of Object.entries(MAP))for(const [b,ids] of Object.entries(blocks))for(const id of ids)homeOf[id]={sec,b};
const blockLinks=(sec,b)=>(secById[sec]?.blocks.find(x=>x.id===b)?.items||[]).filter(i=>i.k==='links').flatMap(i=>i.links);
const kindOf=s=>s.research?'Research':s.studioKind==='quiz'?'Knowledge check':s.studioKind==='case'?'Practice case':s.table?'From the master file':'Slide';

/* ---------- saved state ---------- */
const KEY='grps-attendance-toolkit-2027';
let st={pick:{topics:['supports'],auds:['teams'],min:60},sessions:[],open:null,tracker:null};
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&Array.isArray(x.sessions))st={...st,...x}}catch{}
// Drafts saved before more than one choice was possible hold a single topic and audience.
const many=x=>{if(!Array.isArray(x.topics))x.topics=x.topic?[x.topic]:[];if(!Array.isArray(x.auds))x.auds=x.aud?[x.aud]:['all'];delete x.topic;delete x.aud;return x};
many(st.pick);if(!st.pick.topics.length)st.pick.topics=['supports'];
st.sessions.forEach(x=>{many(x);x.slides=x.slides.filter(s=>slideById[s.id]||s.own)});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{say('This browser is not saving your work. Download the session before you close it.')}};
const session=()=>st.sessions.find(s=>s.key===st.open)||st.sessions[0]||null;
let at=0,undo=[],secView='',query='',stageTab='',mode='',step=null;

/* ---------- sessions ---------- */
const level=m=>m>=90?4:m>=60?3:m>=30?2:1;
const weight=s=>s.studioKind==='case'||s.id==='scenario'?3:s.studioKind==='quiz'||['closing','pop','data','root','burton-video','agenda'].includes(s.id)?1.6:1;
function share(slides,total){
 if(!slides.length)return;
 const w=slides.map(x=>weight(slideById[x.id]||{})),sum=w.reduce((a,b)=>a+b,0),spare=Math.max(0,total-slides.length);
 const raw=w.map(x=>x/sum*spare),base=raw.map(Math.floor);let left=spare-base.reduce((a,b)=>a+b,0);
 raw.map((x,i)=>[x-base[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left>0){base[i]++;left--}});
 slides.forEach((s,i)=>s.min=1+base[i]);
}
const chosen=(list,ids)=>list.filter(x=>ids.includes(x.id)); // always in the order of the list, which is a teaching order
const listed=(a,last=' and ')=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+last+a.at(-1);
function sessionTitle(ts){if(ts.length===1)return ts[0].title;const t=listed(ts.map(x=>x.short),ts.some(x=>/ and /.test(x.short))?', plus ':' and ');return t.length>88?'Attendance professional learning':t[0].toUpperCase()+t.slice(1)}
function compose({topics,auds,min}){
 // Topics share the time: each one goes as deep as its share allows. Shared slides appear once and the commitment comes last.
 const ts=chosen(TOPICS,topics),as=chosen(AUDIENCES,auds),lv=level(min/ts.length),seen=new Set(['closing']);
 const parts=ts.map(t=>t.r.filter(([id,n])=>n<=lv&&!seen.has(id)&&seen.add(id)).map(([id])=>id));
 const roles=level(min)<2?[]:(as.length>3?['responsibility','mt-roles']:as.map(a=>a.slide)).filter(id=>!seen.has(id)&&seen.add(id));
 // Never plan more slides than the time can hold (about two minutes each).
 const room=Math.max(3,Math.floor(min/2))-1;while(roles.length&&roles.length>room/3)roles.pop();
 while(parts.flat().length+roles.length>room){const big=parts.reduce((a,b)=>b.length>=a.length?b:a);big.pop()}
 const slides=[...parts.flat(),...roles,'closing'].map(id=>({id}));share(slides,min);
 return {title:sessionTitle(ts),topics:ts.map(t=>t.id),auds:as.map(a=>a.id),min,cover:true,presenter:'Attendance Lead Team',slides};
}
function openPlan(pick){const s={...compose(pick),key:'s'+Date.now()};st.sessions.unshift(s);st.sessions=st.sessions.slice(0,20);st.open=s.key;at=0;undo=[];save();go('session')}
function full(x){ // a session entry plus its library slide
 const b=x.own?{id:x.id,title:x.title,bullets:x.bullets,refs:[],group:'team',activity:''}:clone(slideById[x.id]);
 if(x.title)b.title=x.title;
 if(x.dataValues){b.dataValues=x.dataValues;b.visualKind=x.id}
 if(!x.bullets){if(x.wording)b.wording=x.wording;if(x.extraRows)b.extraRows=x.extraRows}
 if(x.bullets&&!x.own){b.bullets=x.bullets;b.textOnly=true;delete b.visualKind;delete b.table;delete b.studioKind;delete b.facilitator}
 b.note=x.note||'';if(x.min)b.min=x.min;return b;
}
const total=s=>s.slides.reduce((a,x)=>a+(+x.min||0),0);
const change=fn=>{const s=session();undo.push(clone(s));undo=undo.slice(-30);fn(s);at=Math.max(0,Math.min(at,s.slides.length-1));save();draw()};
const clock=(s,i)=>{let a=0;for(let k=0;k<i;k++)a+=+s.slides[k].min||0;return [a,a+(+s.slides[i].min||0)]};

/* ---------- small views ---------- */
const thumb=(s,big)=>SD.preview(s,srcById,!!big);
const btn=(label,act,data='',cls='')=>`<button type="button" class="${cls}" data-a="${act}" ${data}>${label}</button>`;
const md=t=>esc(t).replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,(_,a,u)=>`<a href="${u}" target="_blank" rel="noopener">${a}</a>`).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
let toastT;function say(m,action){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${action||''}`;t.className='on';clearTimeout(toastT);toastT=setTimeout(()=>t.className='',action?8000:4500)}
const photo=(k,cls='')=>`<img class="${cls}" src="assets/photos/${k}.jpg" alt="" loading="lazy">`;
const ALT={};
const TICK='<svg class="tick" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 14l6 6L21 7"/></svg>';
function choose(k,v){
 if(k==='min')st.pick.min=+v;
 else{let a=st.pick[k];a=a.includes(v)?a.filter(x=>x!==v):[...a,v];
  if(!a.length)return say('Keep at least one selected.');
  if(k==='auds'&&a.length>1&&a.includes('all'))a=v==='all'?['all']:a.filter(x=>x!=='all'); // everyone already includes each role
  st.pick[k]=a}
 save();$$('[data-a=choose]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==='min'?st.pick.min===+b.dataset.v:st.pick[b.dataset.k].includes(b.dataset.v)));tray();
}
const day=d=>{const t=String(d||'').trim(),m=t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/),i=t.match(/^(\d{4})-(\d\d)-(\d\d)$/);if(m)return new Date(+m[3],m[1]-1,+m[2]);if(i)return new Date(+i[1],i[2]-1,+i[3]);const x=/[a-z]{3}.*\d{4}$/i.test(t)?new Date(t):null;return x&&!isNaN(x)?x:null};
const nice=d=>d.toLocaleDateString('en-US',{month:'long',day:'numeric'});
const daysTo=d=>{const n=new Date();return Math.round((d-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)};
const planFor=t=>{const p=PLANS.find(([re])=>re.test(t));return p?{topics:[p[1]],auds:[p[2]],min:p[3]}:null};
const tracker=()=>st.tracker?.rows?.[0]?.strategy!==undefined?st.tracker.rows:M.tracker;
const trackerDate=()=>new Date((st.tracker?.date||M.asOf)+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});

/* The public edition shows a slide on each tile, because scholar photos need clearance before they go on a public page. */
const FACE={basics:'tiers',team:'mt-meeting-1',data:'baseline',prevention:'conditions',supports:'attendance-iceberg',family:'integrated-family-updates',monitoring:'measure',library:'action',high:'hs-one-class',cop:'practice-pathway'};
const tilePic=(key,photo)=>M.public?`<span class="mini" aria-hidden="true" inert>${SD.preview(slideById[FACE[key]]||slideById.tiers,srcById,false)}</span>`:`<img src="assets/photos/${photo}.jpg" alt="${ALT[photo]}" class="p-${photo}">`;

/* ---------- home ---------- */
function home(){
 const p=st.pick,on=(k,v)=>`data-a="choose" data-k="${k}" data-v="${v}" aria-pressed="${k==='min'?p.min===+v:p[k].includes(v)}"`,cop=TOPICS.filter(t=>/^cop/.test(t.id));
 const soon=DATES().map(([title,d,k])=>({title,k,d:day(d)})).filter(t=>daysTo(t.d)>=0);
 main.innerHTML=`<div class="wrap"><h1>Build an attendance session</h1><p class="now"><strong>${esc(MO.find(m=>m.id===nowMonth().id).name)}: ${esc(MO.find(m=>m.id===nowMonth().id).theme)}</strong> <a href="#year-${nowMonth().id}">Open this month’s kit</a></p><div class="top"><h2>Topics</h2><p>Choose one or more.</p><a class="button" href="#numbers">Our numbers</a><a class="button" href="#slides">See all slides</a></div>
 <div class="tiles">${TOPICS.filter(t=>!/^cop/.test(t.id)).map(t=>`<button type="button" class="tile" ${on('topics',t.id)}>${tilePic(t.id,t.photo)}${TICK}<span>${esc(t.label)}</span></button>`).join('')}
 <div class="tile duo"><strong>Community of Practice sessions</strong><div>${cop.map(t=>`<button type="button" ${on('topics',t.id)}>${esc(t.label)}</button>`).join('')}</div></div></div>
 <div class="asks"><section><h2>Audience</h2><div class="chips">${AUDIENCES.map(a=>`<button type="button" ${on('auds',a.id)}>${esc(a.name[0].toUpperCase()+a.name.slice(1))}</button>`).join('')}</div></section>
 <section><h2>Minutes</h2><div class="mins">${[15,30,60,90].map(m=>`<button type="button" ${on('min',m)}>${m}</button>`).join('')}</div></section></div></div>
 <div class="tray" id="tray"></div>
 <div class="wrap under">${soon.length?`<section><h2>Coming up</h2>${soon.map(t=>`<div class="line"><p><strong>${esc(t.title)}</strong><br>${nice(t.d)}, in ${daysTo(t.d)} days. </p>${btn('Build it','plan',`data-t="${esc(t.title)}"`)}</div>`).join('')}</section>`:''}
 ${st.sessions.length?`<section><h2>Pick up where you left off</h2>${st.sessions.slice(0,2).map(s=>`<div class="line"><p><strong>${esc(s.title)}</strong><br>${s.slides.length} slides, ${total(s)} minutes</p>${btn('Open','open',`data-k="${s.key}"`)}</div>`).join('')}</section>`:''}</div>`;
 tray();
}
function tray(){const p=st.pick,s=compose(p),n=p.topics.length,el=$('#tray');if(el)el.innerHTML=`<p>${n===1?esc(TOPICS.find(t=>t.id===p.topics[0]).label):n+' topics'}, ${p.min} minutes: ${s.slides.length} slides, a facilitator guide and a handout</p><div>${btn('Download it all','quick','','ghost')}${btn('Show my slides','start','','dark')}</div>`}

/* ---------- start here ---------- */
const JOBS=[['Lead a session or staff meeting','Pick a topic, who it is for and how long you have. You get slides, a guide and a handout.','home','Build a session'],
 ['Run our attendance team meeting','Use the 55-minute agenda and four questions about your data.','tools-talk','Lead a data conversation'],
 ['Reach a family','Copy a message in English or Spanish, or print a one-page handout.','tools-messages','Write a message'],
 ['Help a scholar who keeps missing school','Ask why first, then match a support and set the review dates.','tools-interview','Find the root cause'],
 ['Work on high school attendance','A data dive, a scholar focus group guide, a credit plan and a poster.','tools-high','Open high school tools'],
 ['Find the right Synergy report','Search by question or report code.','tools-reports','Find a report'],
 ['Enter our latest numbers','Type your rates once and every matching chart uses them.','numbers','Open Our numbers'],
 ['Get ready for this month','Flyer, social posts, sign, announcement and newsletter wording.','year','Open the year']];
function start(sub){
 main.innerHTML=`<div class="wrap begin"><h1>Start here</h1>${searchBox()}<div id="read"></div>
 <h2>What do you need to do?</h2><ul class="jobs">${JOBS.map(([t,d,h,l])=>`<li><div><h3>${t}</h3><p>${d}</p></div><a class="button" href="#${h}">${l}</a></li>`).join('')}</ul>
 <h2>Your first session in three steps</h2><ol class="three"><li><h3>Choose</h3><p>On the home page, choose a topic, an audience and the minutes.</p></li><li><h3>Make it yours</h3><p>Choose <strong>Show my slides</strong>. Reorder them, add more, and choose <strong>Edit this slide</strong> to change the words or figures.</p></li><li><h3>Take it with you</h3><p>Choose <strong>Download it all</strong> for the PowerPoint, facilitator guide and handout.</p></li></ol>
 <h2>Good to know</h2><ul class="know"><li>Your work saves in this browser on this device. Download anything you want to keep or share.</li><li>Numbers marked as examples are not district results. Enter your own.</li><li>Never enter a scholar’s name or information here. Keep it in approved district systems.</li></ul>
 <h2 id="b-help" tabindex="-1">Get help or report a problem</h2><p>Is something wrong, missing or hard to find? Call <a class="tel" href="tel:+16168192000">616-819-2000</a> and ask for Community &amp; Student Affairs. Tell us the page you were on and what you needed.</p></div>`;
 drawRead();if(sub==='help'){const h=$('#b-help');setTimeout(()=>{h.scrollIntoView();h.focus({preventScroll:true})})}
}

/* ---------- our numbers ---------- */
const FIG={k5:'K–5 (%)',middle:'Grades 6–8 (%)',high:'Grades 9–12 (%)'};
const numPics=g=>g.on.map(id=>`<li>${thumb(slideById[id])}</li>`).join('');
const numTop=()=>`${NU.own()?btn('Copy a link for the team','numlink','','dark')+btn('Go back to the built-in numbers','numreset'):''}`;
function numbersPage(){
 main.innerHTML=`<div class="wrap nums"><h1>Our numbers</h1><p class="lead">Type your latest rates once. Every matching slide uses them, in new sessions and in the ones you have open.</p><p class="acts" id="n-top">${numTop()}</p>
 ${NU.GROUPS.map(g=>{const v=NU.get(g),inp=(k,l,o='')=>`<div><label for="n-${g.id}-${k}">${esc(l)}</label><input id="n-${g.id}-${k}" data-n="${k}" ${o} value="${esc(v[k]??'')}"></div>`;
  return `<section data-g="${g.id}"><form autocomplete="off" onsubmit="return false"><h2>${esc(g.t)}</h2>${g.tip?`<p class="small">${esc(g.tip)}</p>`:''}<div class="figs">${g.f.map(k=>{const f=NU.field(g,k);return inp(k,g.names?.[k]||FIG[k]||f.label,`type="number" inputmode="decimal" min="${f.min}" max="${f.max}" step="${f.step}"`)}).join('')}${(g.labels||[]).map((l,i)=>inp('l'+i,l,'maxlength="30"')).join('')}</div>${g.period?inp('context','School and time period','maxlength="44"'):''}${g.nosrc?'':inp('src','Source and date','maxlength="80" placeholder="For example, District DATT, January 22"')}<p class="err" role="alert"></p><p class="own">${numOwn(g)}</p></form><ul class="pics">${numPics(g)}</ul></section>`}).join('')}
 <h2>Good to know</h2><ul class="know"><li>Use rates and counts only. Never enter a scholar’s name.</li><li>Your numbers save in this browser. Send teammates the link and they get the same ones.</li><li>If you changed the data on one slide by hand, that slide keeps its own numbers. Open it and choose <strong>Restore the original slide</strong> to use these.</li><li>Slides marked Research keep the study’s figures.</li></ul></div>`;
}
const numOwn=g=>NU.own(g.id)?`Using your numbers. ${NU.stale(g.id).length?`<strong>Update ${listed(NU.stale(g.id))} too.</strong> `:''}${btn('Use the built-in ones','numundo',`data-g="${g.id}" aria-label="Use the built-in numbers for ${esc(g.t)}"`,'link')}`:'Using the built-in numbers.';
function numInput(sec){
 const g=NU.byId[sec.dataset.g],err=$('.err',sec);
 try{const ok=NU.set(g.id,Object.fromEntries($$('[data-n]',sec).map(i=>[i.dataset.n,i.value])));err.textContent=ok?'':'This browser is not saving your numbers. Copy the link to keep them.'}catch(e){err.textContent=e.message+' The slide still shows the last numbers that worked.';return}
 for(const x of NU.GROUPS)if(x.on.some(id=>g.on.includes(id)))$(`[data-g="${x.id}"] .pics`).innerHTML=numPics(x);
 $('.own',sec).innerHTML=numOwn(g);$('#n-top').innerHTML=numTop();
}
function loadNumbers(t){try{const {n,was}=NU.unpack(t);window.__put=()=>{NU.put(was);draw();say('Your earlier numbers are back.')};say('The team’s numbers are now on your slides.',Object.keys(was).length?btn('Undo','putback','','link'):'')}catch{say('That link did not have numbers the toolkit could read.')}}

/* ---------- all slides ---------- */
let showSec='all',slideQuery='';
const picked=()=>(st.picked=(st.picked||[]).filter(id=>slideById[id]));
const secOf=s=>homeOf[s.id]?.sec||'more';
const slideGroups=()=>[...[...M.sections.filter(s=>MAP[s.id]),...(MAP.high?[{id:'high',title:'High school'}]:[])].map(s=>[s.id,s.title,Object.values(MAP[s.id]).flat().map(id=>slideById[id]).filter(Boolean)]),['more','More slides',D.slides.filter(s=>!homeOf[s.id])]].map(([id,l,a])=>[id,l,[...new Set(a)].filter(s=>secOf(s)===id)]).filter(g=>g[2].length);
const pickMin=id=>weight(slideById[id])>2?5:3;
function slidesPage(){
 const g=slideGroups(),n=g.reduce((a,x)=>a+x[2].length,0);
 main.innerHTML=`<div class="wrap"><h1>All slides</h1><p>Tap the slides you want, in the order you want to show them.</p>
 <div class="find"><label for="sq">Search the slides</label><input id="sq" type="search" value="${esc(slideQuery)}" autocomplete="off" placeholder="Try “tardy” or “family”"></div>
 <div class="chips secs" role="group" aria-label="Show">${[['all','All',n],...g.map(([id,l,a])=>[id,l,a.length]),['picked','My picks',picked().length]].map(([id,l,c])=>`<button type="button" data-a="showsec" data-v="${id}" aria-pressed="${showSec===id}">${esc(l)} <span${id==='picked'?' id="pn"':''}>${c}</span></button>`).join('')}</div>
 <div id="grid"></div></div><div class="tray" id="ptray"></div>`;
 drawGrid();
}
function drawGrid(){
 const F=window.FIND.make(slideQuery),r=F.pick(D.slides,s=>[nameOf(s),s.title,...(s.bullets||[]),kindOf(s)].join(' '),s=>nameOf(s)),ok=new Set(r.exact.length?r.exact:r.near),hit=s=>F.empty||ok.has(s);
 const g=(showSec==='picked'?[['picked','My picks',picked().map(id=>slideById[id])]]:slideGroups().filter(x=>showSec==='all'||x[0]===showSec)).map(([id,l,a])=>[id,l,a.filter(hit)]).filter(x=>x[2].length);
 $('#grid').innerHTML=g.length?g.map(([,l,a])=>`<section><h2>${esc(l)}</h2><ul class="pickers">${a.map(s=>`<li><button type="button" class="pk" data-a="pick" data-id="${s.id}" aria-label="${esc(nameOf(s))}">${thumb(s)}<b aria-hidden="true"></b><span>${esc(nameOf(s))}</span></button>${btn('View larger','peek',`data-id="${s.id}" aria-label="View ${esc(nameOf(s))} larger"`,'link')}</li>`).join('')}</ul></section>`).join(''):`<p class="none">${showSec==='picked'&&!picked().length?'You have not picked any slides yet.':'No slides match. Try one word, or choose All.'}</p>`;
 paintPicks();
}
function paintPicks(){
 const p=picked(),s=session();
 $$('#grid .pk').forEach(b=>{const i=p.indexOf(b.dataset.id);b.setAttribute('aria-pressed',i>=0);b.querySelector('b').textContent=i<0?'':i+1});
 const n=$('#pn');if(n)n.textContent=p.length;const min=p.reduce((a,id)=>a+pickMin(id),0);
 $('#ptray').innerHTML=`<p>${p.length?`${p.length} slide${p.length>1?'s':''} picked, about ${min} minutes`:'No slides picked yet'}</p><div>${p.length?btn('Clear','unpick')+(s?.slides.length?btn('Add to session','picksadd'):'')+btn('Build my slides','picksnew','','dark'):''}</div>`;
}
function togglePick(id){const p=picked(),i=p.indexOf(id);if(i<0)p.push(id);else p.splice(i,1);save();showSec==='picked'?drawGrid():paintPicks()}
function buildPicks(){
 const slides=picked().map(id=>({id,min:pickMin(id)})),secs=[...new Set(slides.map(x=>secOf(slideById[x.id])))];
 const s={key:'s'+Date.now(),title:secs.length===1&&secById[secs[0]]?secById[secs[0]].title:'Attendance session',topics:[],auds:['all'],min:total({slides}),cover:true,presenter:'Attendance Lead Team',slides};
 st.sessions.unshift(s);st.sessions=st.sessions.slice(0,20);st.open=s.key;st.picked=[];at=0;undo=[];save();go('session');
}
function addPicks(){
 const s=session(),have=new Set(s.slides.map(x=>x.id)),add=picked().filter(id=>!have.has(id)),skip=picked().length-add.length;
 undo.push(clone(s));s.slides.splice(s.slides.at(-1)?.id==='closing'?-1:s.slides.length,0,...add.map(id=>({id,min:pickMin(id)})));
 st.picked=[];save();go('session');say(`Added ${add.length} slide${add.length===1?'':'s'}.${skip?` ${skip} already in this session.`:''}`);
}

/* ---------- master file ---------- */
function items(b){return b.items.map(i=>i.k==='p'?`<p>${md(i.t)}</p>`:i.k==='ul'?`<ul>${i.rows.map(r=>`<li>${md(r)}</li>`).join('')}</ul>`:
 i.k==='links'?`<ul class="files" aria-label="Linked files">${i.links.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`:
 /^_+$/.test(i.rows[0]?.[1]||'')?`<ul class="record">${i.rows.map(r=>`<li><strong>${md(r[0])}</strong>${/^_+$/.test(r[1])?'':'<br>'+md(r[1])}</li>`).join('')}</ul>${btn('Download this as a Word form','record','','quiet')}`:
 `<table class="stack"><thead><tr>${i.head.map(h=>`<th scope="col">${md(h)}</th>`).join('')}</tr></thead><tbody>${i.rows.map(r=>`<tr>${r.map((c,j)=>`<td data-l="${esc(plain(i.head[j]||''))}">${j?md(c):'<strong>'+md(c)+'</strong>'}</td>`).join('')}</tr>`).join('')}</tbody></table>`).join('')}
const inSession=id=>!!session()?.slides.some(x=>x.id===id);
function card(s){const on=inSession(s.id);return `<li class="card">${btn(thumb(s),'peek',`data-id="${s.id}" aria-label="Preview ${esc(s.title)}"`,'th')}<p>${esc(nameOf(s))}</p>${btn(on?'Added':'Add','add',`data-id="${s.id}" aria-pressed="${on}" aria-label="${on?'Remove':'Add'} ${esc(s.title)}"`,'quiet')}</li>`}
const SECP={team:'two',data:'computer',prevention:'move',supports:'clipboard',family:'talk',monitoring:'glasses',library:'tiger'};
const searchBox=()=>`<div class="find"><label for="q">Search the master file, slides and tools</label><input id="q" type="search" value="${esc(query)}" autocomplete="off" placeholder="Try “tardy” or “transportation”"></div>`;
function master(){
 const s=secById[secView];
 main.innerHTML=s?`<div class="sechead${M.public?' plain':''}">${M.public?'':`<div>${photo(SECP[s.id],'p-'+SECP[s.id])}</div>`}<div><a href="#master">All parts of the master file</a><h1>${esc(s.title)}</h1></div></div><div class="wrap">${searchBox()}<div id="read"></div></div>`
 :`<div class="wrap"><h1>The attendance master file</h1><p class="lead">Every part shows the slides that go with it. Read ${new Date(M.asOf+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}. <a href="${M.doc}" target="_blank" rel="noopener">Open the Google Doc</a></p>${searchBox()}<div id="read"></div></div>`;
 drawRead();
}
const secTiles=()=>`<div class="tiles">${M.sections.map(s=>`<a class="tile" href="#master-${s.id}">${tilePic(s.id,SECP[s.id])}<span>${esc(s.title)}</span></a>`).join('')}</div>`;
function drawRead(){
 const box=$('#read'),q=query.trim().toLowerCase();
 if(q.length>1){
  const F=window.FIND.make(q),R={bl:F.pick(M.sections.filter(s=>s.id!=='library').flatMap(s=>s.blocks.map(b=>({s,b,t:plain(JSON.stringify(b.items)+' '+b.title+' '+s.title)}))),x=>x.t,x=>x.b.title||x.s.title),
   sl:F.pick(D.slides.filter(s=>homeOf[s.id]),s=>nameOf(s)+' '+s.title+' '+s.bullets.join(' '),s=>nameOf(s)),fi:F.pick(D.sources,s=>s.title+' '+s.description,s=>s.title),tl:TL.find(q)};
  const exact=Object.values(R).some(r=>r.exact.length),[bl,sl,fi,tl]=['bl','sl','fi','tl'].map(k=>exact?R[k].exact:R[k].near);
  box.innerHTML=`<h2 class="res">Results for “${esc(query.trim())}”</h2>${!bl.length&&!sl.length&&!fi.length&&!tl.length?'<p>Nothing matches yet. Try another word, or <a href="#start">start with what you need to do</a>.</p>':exact?'':'<p>Nothing has every word, so these are the closest.</p>'}
  ${tl.length?`<h3>Tools</h3><ul class="toc">${tl.map(x=>`<li><a href="#tools-${x.id}">${esc(x.name)}</a> <span>${esc(x.sub)}</span></li>`).join('')}</ul>`:''}
  ${bl.length?`<h3>In the master file</h3><ul class="toc">${bl.map(x=>`<li><a href="#master-${x.s.id}" data-a="jump" data-b="${x.b.id}">${esc(x.b.title||x.s.title)}</a> <span>${esc(x.s.title)}</span></li>`).join('')}</ul>`:''}
  ${sl.length?`<h3>Slides (${sl.length})</h3><ul class="cards">${sl.slice(0,12).map(card).join('')}</ul>${sl.length>12?'<p>Showing the first 12. Add a word to narrow it.</p>':''}`:''}
  ${fi.length?`<h3>Files and links (${fi.length})</h3>${fileList(fi.slice(0,30))}`:''}`;return;
 }
 if($('.begin')){box.innerHTML='';return}
 const s=secById[secView];if(!s){box.innerHTML=secTiles();return}
 box.innerHTML=s.blocks.map(b=>{const ids=MAP[s.id]?.[b.id]||[];
  return `<section id="b-${b.id}">${b.title?`<h2>${esc(b.title)}</h2>`:''}${items(b)}${ids.length?`<h3>Slides for this part</h3><ul class="cards">${ids.map(id=>card(slideById[id])).join('')}</ul>`:''}</section>`}).join('')
  +(s.id==='library'?`<section><h2>All ${D.sources.length} files and links</h2>${[...new Set(D.sources.map(x=>x.category))].map(c=>`<details><summary>${esc(c)} (${D.sources.filter(x=>x.category===c).length})</summary>${fileList(D.sources.filter(x=>x.category===c))}</details>`).join('')}</section>`:'');
}
const fileList=l=>`<ul class="filelist">${l.map(f=>`<li><a href="${esc(safeUrl(f.url))}" target="_blank" rel="noopener">${esc(f.title)}</a><br>${esc(f.description)}</li>`).join('')}</ul>`;

/* ---------- session ---------- */
const nameOf=x=>x.studioKind==='quiz'&&x.bullets?.[0]?SD.content(x).o.q:SD.design(x).title; // what people read on screen
const coverFor=s=>({cover:true,title:s.title,sub:s.min+' minutes for '+audName(s),photo:TOPICS.find(t=>t.id===(s.topics||[])[0])?.cover||'orange'});
function sessionPage(){
 const s=session();
 if(!s){main.innerHTML=`<div class="wrap"><h1>No sessions yet</h1><p class="lead">Pick your topics and the slides appear here, ready to edit and download.</p><p><a class="button dark" href="#home">Build a session</a></p></div>`;return}
 const t=total(s);
 main.innerHTML=`<div class="sbar"><div class="sname"><label class="sr" for="s-title">Session name</label><textarea id="s-title" rows="1" maxlength="90">${esc(s.title)}</textarea><p>${s.slides.length} slides, ${t} of ${s.min} minutes planned${t!==s.min&&s.slides.length?' '+btn('Fit to '+s.min+' minutes','fit','','link'):''}${undo.length?' '+btn('Undo','undo','','link'):''}</p></div>
 <div class="acts">${btn('Present','present','','ghost')}<details class="menu"><summary>One file</summary><div>${btn('PowerPoint slides','dl','data-w="ppt"')}${btn('Facilitator guide','dl','data-w="guide"')}${btn('Participant handout','dl','data-w="hand"')}</div></details><details class="menu"><summary>All sessions</summary><div>${st.sessions.map(o=>`<span class="row">${btn(esc(o.title),'open',`data-k="${o.key}"`+(o===s?' aria-current="true"':''))}${btn('Delete','drop',`data-k="${o.key}" aria-label="Delete ${esc(o.title)}"`,'link')}</span>`).join('')}<a href="#home">Build a new one</a></div></details>${btn('Download it all','dl','data-w="zip"','dark')}</div></div>
 <div class="wrap"><label class="check"><input type="checkbox" id="reveal"${s.reveal===false?'':' checked'}> Reveal answers and points one click at a time in PowerPoint</label>
 <ol class="board"><li class="cov"><div class="th">${thumb(coverFor(s))}</div><p>Opening slide</p></li>${s.slides.map((y,i)=>{const g=full(y);return `<li draggable="true" data-i="${i}">${btn(thumb(g),'edit',`data-i="${i}" aria-label="Open slide ${i+1}, ${esc(nameOf(g))}"`,'th')}<div><p>${i+1}. ${esc(nameOf(g))}<span class="does">${g.research?'<em>Research</em>':''}${hasData(g,y)?btn('Change the data','edit',`data-i="${i}" data-t="data" aria-label="Change the data on slide ${i+1}"`,'link'):''}${btn('Edit this slide','edit',`data-i="${i}" data-t="edit" aria-label="Edit slide ${i+1}"`,'link')}</span></p><label><span class="sr">Minutes for ${esc(g.title)}</span><input type="number" id="m-${i}" class="min" data-i="${i}" min="1" max="60" value="${+y.min||1}"> min</label></div></li>`}).join('')}<li class="plus">${btn('<span aria-hidden="true">+</span>Add slides','more')}</li></ol></div>`;
}
/* One slide, large, with everything you can change about it. */
function editor(){
 const s=session(),x=s?.slides[at];if(!x){dlg.close();return}const f=full(x),n=SD.design(f).builds;touched=false;if(stageTab==='data'&&!hasData(f,x)||!stageTab)stageTab=hasData(f,x)?'data':'edit';
 dlg.innerHTML=`<div class="dhead"><h2 id="dlg-title">Slide ${at+1} of ${s.slides.length}</h2><div>${btn('Previous','go','data-d="-1"'+(at?'':' disabled'))}${btn('Next','go','data-d="1"'+(at<s.slides.length-1?'':' disabled'))}${btn('Done','close','','dark')}</div></div>
 <div class="ed"><div><div class="show" id="show">${SD.preview(f,srcById,true)}</div><div class="tools">${n?btn('Play the clicks','play'):''}${btn('Move earlier','mv','data-d="-1"'+(at?'':' disabled'))}${btn('Move later','mv','data-d="1"'+(at<s.slides.length-1?'':' disabled'))}${btn('Remove','rm')}</div>${secById[homeOf[x.id]?.sec]?`<p><a href="#master-${homeOf[x.id].sec}" data-a="jump" data-b="${homeOf[x.id].b}">See where this comes from in the master file</a></p>`:''}</div>
 <div><div class="tabs" role="tablist">${[...(hasData(f,x)?[['data','Data']]:[]),['edit','Words'],['notes','Notes'],['files','Files']].map(([k,l])=>`<button type="button" role="tab" data-a="tab" data-k="${k}" aria-selected="${stageTab===k}">${l}</button>`).join('')}</div><div role="tabpanel">${panel(f,x)}</div></div></div>`;
 mode='edit';if(!dlg.open)dlg.showModal();
}
/* Full-screen run-through with the same clicks as the PowerPoint. */
const stage=$('#stage');let pi=0,pb=0;
function showSlide(){const s=session(),list=[coverFor(s),...s.slides.map(full)],f=list[pi],n=s.reveal===false?0:SD.design(f).builds;stage.innerHTML=`${SD.preview(f,srcById,false,s.reveal===false?null:Math.min(pb,n))}<p>${pi+1} / ${list.length}</p>${btn('Exit','unpresent')}`;stage._n=n;stage._len=list.length}
function advance(d){if(d>0){if(pb<stage._n)pb++;else if(pi<stage._len-1){pi++;pb=0}}else if(pb>0)pb--;else if(pi>0){pi--;pb=99}showSlide();if(pb===99)pb=stage._n}
let touched=false;
const hasData=(f,x)=>!x.bullets&&SD.dataFields(f).length>0;
/* Chart slides get one line per bar; other slides with figures get one box per figure. */
function dataPanel(f){
 const v=SD.dataValues(f),fields=SD.dataFields(f),{a,o}=SD.content(f,true),now=SD.content(f).o,by=Object.fromEntries(fields.map(k=>[k.key,k])),bars=a==='bars'&&o.rows.every(r=>by[r[2]]),used=new Set(bars?o.rows.map(r=>r[2]):[]),extra=f.extraRows||[];
 const box=k=>`<input id="d-${k.key}" data-f="${k.key}" type="${k.type==='number'?'number':'text'}" ${k.type==='number'?`inputmode="decimal" min="${k.min}" max="${k.max}" step="${k.step}"`:`maxlength="${k.max}"`} value="${esc(v[k.key]??'')}"`;
 return `${bars?`<div class="bars"><span>Label</span><span>Percent</span>${o.rows.map((r,i)=>`<input data-w="rows.${i}.0" data-o="${esc(r[0])}" aria-label="Label ${i+1}" maxlength="40" value="${esc(now.rows[i][0])}">${box(by[r[2]])} aria-label="Percent for ${esc(now.rows[i][0])}">`).join('')}${extra.map((r,i)=>`<input data-xl="${i}" aria-label="Label ${o.rows.length+i+1}" maxlength="40" value="${esc(r[0])}"><div class="x"><input data-xv="${i}" type="number" inputmode="decimal" min="0" max="100" step=".1" aria-label="Percent for the added bar" value="${esc(r[1]??'')}">${btn('×','unrow',`data-i="${i}" aria-label="Remove this bar"`,'link')}</div>`).join('')}</div>${o.rows.length+extra.length<8?btn('Add a bar','row'):''}${by[o.rows[0][2]].optional?'<p class="small">Clear a percent to leave that bar off.</p>':''}`:''}
 <div class="${bars?'':'figs'}">${fields.filter(k=>!used.has(k.key)).map(k=>`<div><label for="d-${k.key}">${esc(k.label)}</label>${box(k)}></div>`).join('')}</div>
 ${bars?`<label for="w-src">Source</label><input id="w-src" data-w="src" data-o="${esc(o.src||'')}" maxlength="90" placeholder="For example, Synergy report U-CHRON-028, January 8" value="${esc(now.src||'')}">`:''}
 <p class="err" id="fig-err" role="alert"></p>${['bars','stack'].includes(a)?'<p class="small">You can also change the chart in PowerPoint: right-click it and choose Edit Data. There, retype the headline and large number yourself.</p>':''}`;
}
const restore=x=>x.title||x.dataValues||x.wording||x.extraRows||x.bullets&&!x.own?btn('Restore the original slide','reset','','link'):'';
/* Typing in the Data or Words tab redraws the slide straight away. */
function applyEdits(){
 const s=session(),x=s.slides[at],before=clone(s),err=$('#fig-err');
 try{
  const lines=$$('#dlg [data-xl]').map(i=>[i.value.trim(),$(`#dlg [data-xv="${i.dataset.xl}"]`).value]);for(const r of lines){const n=r[1]===''?null:+r[1];if(n!=null&&!(n>=0&&n<=100))throw Error('Percents must be from 0 to 100.');r[1]=n==null?null:Math.round(n*10)/10;if(!r[0])r[0]='New bar'}
  const extra=$('#dlg [data-xl]')?lines:x.extraRows,ins=$$('#dlg [data-f]');let data=x.dataValues;
  if(ins.length){data=SD.validateData({...full(x),extraRows:extra},Object.fromEntries(ins.map(i=>[i.dataset.f,i.value])));const d=SD.dataDefaults(full(x));if(Object.keys(data).every(k=>data[k]===d[k]))data=undefined}
  const w={...x.wording};for(const i of $$('#dlg [data-w]')){const t=i.value.trim();if(t===i.dataset.o||!t&&!/^(src|note|table\.foot)$/.test(i.dataset.w))delete w[i.dataset.w];else w[i.dataset.w]=t}
  if(!touched){undo.push(before);undo=undo.slice(-30);touched=true}
  for(const [k,val] of [['dataValues',data],['extraRows',extra?.length?extra:undefined],['wording',Object.keys(w).length?w:undefined]])val?x[k]=val:delete x[k];
  save();if(err)err.textContent='';const f=full(x);$('#show').innerHTML=SD.preview(f,srcById,true);const t=$('#e-title');if(t&&!x.title&&document.activeElement!==t)t.value=SD.design(f).title;
 }catch(e){if(err)err.textContent=e.message}
}
function panel(f,x){
 if(stageTab==='data')return dataPanel(f)+(NU.slides(x.id).length?'<p class="small">This changes one slide. To change every slide that uses these figures, go to <a href="#numbers">Our numbers</a>.</p>':'')+restore(x);
 if(stageTab==='files'){const fs=f.refs.map(i=>srcById[i]).filter(Boolean),h=homeOf[x.id],seen=new Set(fs.map(s=>urlKey(s.url)));const more=h?blockLinks(h.sec,h.b).filter(([,u])=>!seen.has(urlKey(u))):[];
  return `${fs.length?fileList(fs):''}${more.length?`<h3>Also in this part of the master file</h3><ul class="files">${more.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`:''}${fs.length||more.length?'':'<p>No files are linked to this slide.</p>'}`}
 if(stageTab==='edit'&&f.research&&!x.bullets)return `<label for="e-title">Slide title</label><input id="e-title" maxlength="110" value="${esc(SD.design(f).title)}"><p class="notice">These figures come from a published study, so they stay as written. The study is under <strong>Files</strong>. You can add your own points under <strong>Notes</strong>, or remove the slide.</p>${restore(x)}`;
 if(stageTab==='edit'){const bars=SD.content(f,true).a==='bars',ws=x.bullets?[]:SD.wordFields(f).filter(w=>!(bars&&hasData(f,x)&&/^(rows|src)\b/.test(w.path))),orig=(p)=>p.split('.').reduce((q,k)=>q?.[k],SD.content(f,true).o)??'';
  return `<label for="e-title">Slide title</label><input id="e-title" maxlength="110" value="${esc(SD.design(f).title)}">
  ${ws.length?`<div class="words">${ws.map((w,i)=>`<label for="w-${i}">${esc(w.label)}</label>${w.long?`<textarea id="w-${i}" rows="2"`:`<input id="w-${i}"`} data-w="${w.path}" data-o="${esc(orig(w.path))}" maxlength="260"${w.long?`>${esc(w.value)}</textarea>`:` value="${esc(w.value)}">`}`).join('')}</div>`:''}<p class="err" id="fig-err" role="alert"></p>
  <details${x.bullets?' open':''}><summary>Replace with a plain text slide</summary><p class="small">One point per line.</p><label class="sr" for="e-text">Slide points</label><textarea id="e-text" rows="6" maxlength="900">${esc(f.bullets.join('\n'))}</textarea>${btn('Use this text','text')}</details>
  ${restore(x)}`}
 return `<ul class="say">${SD.facilitatorFor(f).map(n=>`<li>${esc(n)}</li>`).join('')}</ul><label for="e-note">My notes</label><textarea id="e-note" rows="4" maxlength="2000" placeholder="These print first in the PowerPoint notes and the facilitator guide.">${esc(x.note||'')}</textarea>`;
}

/* ---------- tracker ---------- */
const finished=r=>/^(done|complete)$/i.test(r.status||''),ORDER=['Off track','Watch','','Not started','On track'],GROUP={'':'No status yet'};
const people=r=>String(r.owner||'').split(',').map(x=>x.trim()).filter(Boolean);
/* What a project still needs, worked out the same way as the Still needed column in the Sheet. */
function needs(r){const a=day(r.asOf),old=r.status&&a&&-daysTo(a)>31;return [!r.owner&&'a lead',!r.status&&'a status',old&&'a status update',!r.next&&'a next step',!r.due&&'a due date'].filter(Boolean)}
const byStatus=rows=>[...rows].sort((a,b)=>(ORDER.indexOf(a.status)+9)%9-(ORDER.indexOf(b.status)+9)%9);
let who='';
const nextDates=()=>[...DATES().map(([t,d,k])=>[day(d),t,k]),...Y.moments(Y.now()).map(m=>[day(m.d),m.t])].filter(x=>x[0]&&daysTo(x[0])>=0).sort((a,b)=>a[0]-b[0]).slice(0,6);
const strategies=()=>`<ul class="fw">${window.AttendanceFramework.strategies.map(f=>`<li><h3>${esc(f.title)}</h3><p>${esc(f.activities.join('; '))}.</p></li>`).join('')}</ul>`;
function trackerPage(){
 if(M.public)return yearPage('');
 const rows=tracker(),open=rows.filter(r=>!finished(r)),done=rows.filter(finished),off=open.filter(r=>r.status==='Off track').length;
 const names=[...new Set(open.flatMap(people))].map(n=>[n,open.filter(r=>people(r).includes(n)).length]).sort((a,b)=>b[1]-a[1]);if(who&&!names.some(n=>n[0]===who))who='';
 const shown=open.filter(r=>!who||people(r).includes(who)),labels=[...new Set(byStatus(shown).map(r=>r.status))];
 const dates=[...DATES().map(([t,d,k])=>[day(d),t,k]),...Y.moments(Y.now()).map(m=>[day(m.d),m.t])].filter(x=>x[0]&&daysTo(x[0])>=0).sort((a,b)=>a[0]-b[0]).slice(0,6);
 const li=r=>{const n=needs(r);return `<li><div><h3>${esc(r.title)}</h3><p>${r.next?esc(r.next):'<span class="off">No next step yet</span>'}</p><details><summary>More</summary><p>How we will know it worked: ${esc(r.evidence||'not written yet')}</p>${r.asOf?`<p>Status is from ${nice(day(r.asOf))}.</p>`:''}${r.link?`<p><a href="${esc(r.link[1])}" target="_blank" rel="noopener">${esc(r.link[0])}</a></p>`:''}${planFor(r.title)?btn('Build a session on this','plan',`data-t="${esc(r.title)}"`):''}</details></div><p class="lead-name">${r.owner?esc(r.owner):'<span class="off">No lead yet</span>'}${r.due?`<br><strong>Due ${esc(r.due)}</strong>`:''}</p><p class="need">${n.length?'Needs '+esc(listed(n)):''}</p></li>`};
 main.innerHTML=`<div class="wrap track"><h1>${off?`${off} of ${open.length} projects are off track`:`${open.length} projects under way`}</h1>
 <p>From the project tracker as of ${trackerDate()}. Make changes in the Google Sheet.</p>
 <p class="acts"><a class="button dark" href="${M.sheet}" target="_blank" rel="noopener">Open the tracker</a>${btn('Download the meeting agenda','agenda')}</p>
 <h2 class="sr">Next dates</h2><ol class="dates">${dates.map(([d,t,k])=>`<li${k?' class="cop"':''}><strong>${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</strong>${esc(k||t)}${k?btn('Build it','plan',`data-t="${k}" aria-label="Build ${k}"`,'link'):''}</li>`).join('')}</ol>
 <div class="chips" role="group" aria-label="Show projects by lead">${[['Everyone',open.length,''],...names.map(n=>[...n,n[0]])].map(([l,n,v])=>`<button type="button" data-a="who" data-n="${esc(v)}" aria-pressed="${who===v}">${esc(l)} <span>${n}</span></button>`).join('')}</div>
 ${labels.map(k=>`<section class="grp"><h2 class="st-${(k||'none').toLowerCase().replace(' ','-')}">${esc(GROUP[k]??k)}</h2><ul class="projects">${shown.filter(r=>r.status===k).map(li).join('')}</ul></section>`).join('')}
 ${done.length?`<section class="grp"><h2>Done</h2><ul class="projects">${done.map(li).join('')}</ul></section>`:''}
 <div class="two"><section><h2>Team folders</h2><ul class="filelist">${[[159,'Meeting notes'],[151,'Community of Practice'],[150,'Professional learning'],[158,'Monthly briefings'],[163,'Attendance data'],[161,'Communications']].map(([id,l])=>srcById[id]?`<li><a href="${esc(srcById[id].url)}" target="_blank" rel="noopener">${l}</a></li>`:'').join('')}</ul></section>
 <section><h2>Attendance Action Framework</h2><p class="acts"></p></section></div>
 <details><summary>See the framework's five strategies</summary><ul class="fw">${window.AttendanceFramework.strategies.map(f=>`<li><h3>${esc(f.title)}</h3><p>${esc(f.activities.join('; '))}.</p>${f.refs.some(id=>srcById[id])?`<p class="small">Files: ${f.refs.filter(id=>srcById[id]).map(id=>`<a href="${esc(safeUrl(srcById[id].url))}" target="_blank" rel="noopener">${esc(srcById[id].title)}</a>`).join(', ')}</p>`:''}</li>`).join('')}</ul></details>
 <details class="paste"><summary>Bring in the latest from the Sheet</summary><p>In the Projects tab, select the table including the heading row, copy it, and paste it here. It updates this browser only.</p><label class="sr" for="paste">Copied rows</label><textarea id="paste" rows="5"></textarea>${btn('Update the projects','paste')} ${st.tracker?btn('Go back to the built-in copy','unpaste','','link'):''}<p class="err" id="paste-err" role="alert"></p></details></div>`;
}
function readRows(text){ // tab-separated cells copied from Google Sheets, with quoted line breaks
 const out=[[]];let c='',q=false;for(let i=0;i<text.length;i++){const h=text[i];if(q){if(h==='"'&&text[i+1]==='"'){c+='"';i++}else if(h==='"')q=false;else c+=h}else if(h==='"'&&!c)q=true;else if(h==='\t'){out.at(-1).push(c);c=''}else if(h==='\n'){out.at(-1).push(c);c='';out.push([])}else if(h!=='\r')c+=h}
 out.at(-1).push(c);const hi=out.findIndex(r=>r[0].trim()==='Project');if(hi<0)throw Error('The heading row that starts with “Project” is missing. Copy it along with the rows.');
 const cols={title:'Project',strategy:'Framework strategy',owner:'Lead',status:'Status',asOf:'Status as of',next:'Next step',due:'Due date',evidence:'How we will know it worked'},at=Object.entries(cols).map(([k,w])=>[k,out[hi].findIndex(h=>h.trim()===w)]);
 if(at.some(([k,i])=>i<0&&['owner','status','next','due'].includes(k)))throw Error('The Lead, Status, Next step or Due date column is missing. Copy the whole table.');
 const rows=out.slice(hi+1).filter(r=>r[0]?.trim()).map(r=>{const t=Object.fromEntries(at.map(([k,i])=>[k,(r[i]||'').trim()])),link=M.tracker.find(x=>x.title===t.title)?.link;return link?{...t,link}:t});if(!rows.length)throw Error('No projects were found under the heading row.');return rows;
}

/* ---------- tools ---------- */
const TL=window.TOOLS;let toolAt='messages';
const toolState=id=>({...TL.byId[id].init,...(st.tools?.[id]||{})});
const setTool=(id,k,v)=>{st.tools=st.tools||{};(st.tools[id]=st.tools[id]||{})[k]=v;save()};
const toolActs=t=>{const s=session();return `<p class="acts">${t.noDoc?'':btn('Download as Word','tkword','','dark')}${t.slide&&s?btn('Add a slide to my session','tkslide'):''}</p>`};
const toolOut=()=>{const t=TL.byId[toolAt],s=toolState(toolAt);return t.out(s)+toolActs(t)};
function toolsPage(sub){
 toolAt=TL.byId[sub]?sub:'messages';const t=TL.byId[toolAt],s=toolState(toolAt);
 main.innerHTML=`<div class="wrap"><h1 class="${TL.byId[sub]?'thead':''}">What do you need to make?</h1><div class="tk${TL.byId[sub]?' on':''}"><nav aria-label="Tools"><ul>${TL.LIST.map(x=>`<li><a href="#tools-${x.id}"${x.id===toolAt?' aria-current="page"':''}><strong>${esc(x.name)}</strong><span>${esc(x.sub)}</span></a></li>`).join('')}</ul></nav>
 <section class="tp" aria-labelledby="tp-h"><a class="back" href="#tools">All tools</a><h2 id="tp-h">${esc(t.name)}</h2><div class="tform">${t.form(s)}</div><div id="tout">${toolOut()}</div></section></div></div>`;
}
const drawTool=()=>{const open=$$('.tform details').map(d=>d.open);draw();$$('.tform details').forEach((d,i)=>{if(open[i])d.open=true})};
const plainName=s=>O.safeName(s)+'.docx';
async function toolWord(){const d=TL.byId[toolAt].doc(toolState(toolAt));return give(await word(d.title,'GRPS Community & Student Affairs, Attendance Lead Team',d.body,d.refs),plainName(d.title))}
async function copyText(t,done){try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return say('This browser blocked copying. Select the text and copy it.')}say(done)}
function toolClick(d){
 const s=toolState(toolAt);
 switch(d.a){
 case 'tk':setTool(toolAt,d.k,s[d.k]===d.v&&/^[rt]-/.test(d.k)?'':d.v);drawTool();$(`.tform [data-k="${d.k}"][data-v="${d.v}"]`)?.focus({preventScroll:true});break;
 case 'tkcopy':copyText(TL.byId.messages.copy(s,d.l),(d.l==='es'?'Spanish':'English')+' message copied.');break;
 case 'tkcode':copyText(d.v,d.v+' copied. Paste it into Synergy.');break;
 case 'tkneed':setTool('intervention','need',d.v);setTool('intervention','support','0');go('tools-intervention');break;
 case 'tkmsg':setTool('messages','msg',d.v);go('tools-messages');break;
 case 'tksave':{const k=(s.cschool||'').trim();if(!k){say('Enter the school name first.');$('#k-cschool')?.focus();break}const {schools,...one}=s;setTool('coaching','schools',{...(schools||{}),[k]:one});drawTool();say(k+' saved in this browser.');break}
 case 'tkopen':{const c=s.schools[d.v];st.tools.coaching={...c,schools:s.schools};save();drawTool();scrollTo(0,0);say('Opened '+d.v+'.');break}
 case 'tkdrop':{const was=s.schools,{[d.v]:gone,...rest}=was;setTool('coaching','schools',rest);drawTool();window.__put=()=>{setTool('coaching','schools',was);draw();say('Restored.')};say('Deleted '+d.v+'.',btn('Undo','putback','','link'));break}
 case 'tkcsv':give(TL.csv(s),'Attendance_coaching_visits.csv').catch(e=>say(e.message));break;
 case 'tkics':give(TL.ics(s),'Attendance_calendar.ics').catch(e=>say(e.message));break;
 case 'tkslide':{const o=session();if(!o)break;const x=TL.byId[toolAt].slide(s),n=o.slides.length,i=o.slides.at(-1)?.id==='closing'?n-1:n;undo.push(clone(o));o.slides.splice(i,0,{own:true,id:'own-'+Date.now(),min:3,...x});save();say('Added to “'+o.title+'”.','<a href="#session">Open it</a>');break}
 }
}

/* ---------- the year and the monthly kits ---------- */
/* From the 20th on, "this month" is the next one, because the team works ahead. */
function nowMonth(){const d=new Date();if(d.getDate()>=20)d.setDate(d.getDate()+12);const s=Y.iso(d);return {y:Y.startOf(s),id:MO.find(m=>m.m===d.getMonth()+1).id}}
let kitYear=nowMonth().y,kitTab='plan',kitId='',kitTimer=null;
const monthOf=id=>MO.find(m=>m.id===id),calYear=m=>m.m>=7?kitYear:kitYear+1;
const TABS=[['plan','Plan'],['news','Newsletter'],['flyer','Flyer'],['posts','Social posts'],['sign','School sign'],['words','Announcement and letter'],['cert','Certificates']];
const saved=(id,y=kitYear)=>st.kits?.[y]?.[id]||{};
const place=()=>st.place||{};
/* the built-in wording, as one flat list of fields */
function base(id){const m=monthOf(id),n=m.news,k=KIT.K[id],o={};
 if(n)Object.assign(o,{title:n.title,open:n.open,dlabel:n.data,d1:'',d2:'',d3:'',dnote:'',nt:n.need[0],nb:n.need[1],st:n.strat[0],sb:n.strat[1],know:n.know,practice:'',rt:n.rep[0],rb:n.rep[1],links:n.links.map(l=>l.join(' | ')).join('\n'),issue:''});
 if(k)Object.assign(o,{h:k.h,hs:k.hs,b:k.b,bs:k.bs,say:k.say,letter:k.letter.join('\n\n'),p0:k.posts[0][0],c0:k.posts[0][1],p1:k.posts[1][0],c1:k.posts[1][1],p2:k.posts[2][0],c2:k.posts[2][1],s0:k.sign[0],s1:k.sign[1],photo:k.photo,f0:k.more[0],f1:k.more[1],f2:k.more[2]});
 return o}
const kit=id=>{const b=base(id),v={...b,...saved(id)};if(!KIT.mine.url)for(const k of ['photo','f0','f1','f2'])if(v[k]==='own')v[k]=b[k];return v};
const art=id=>{const v=kit(id);return {photo:v.photo,pics:[v.f0,v.f1,v.f2],icons:KIT.K[id].icons,h:v.h,hs:v.hs,b:v.b,bs:v.bs,posts:[[v.p0],[v.p1],[v.p2]],sign:[v.s0,v.s1],school:place().school||'',phone:place().phone||''}};
function setKit(f,val){st.kits=st.kits||{};const y=st.kits[kitYear]=st.kits[kitYear]||{},o=y[kitId]=y[kitId]||{};if(val===base(kitId)[f])delete o[f];else o[f]=val;if(!Object.keys(o).length)delete y[kitId];save()}
const hi=t=>esc(t).replace(/\[[^\]]+\]/g,m=>`<mark>${m.slice(1,-1)}</mark>`);
const rich=t=>{let out='',ul=false;for(const l of String(t).split('\n')){const b=/^[-•] /.test(l);if(b!==ul){out+=b?'<ul>':'</ul>';ul=b}if(l.trim())out+=b?`<li>${hi(l.slice(2))}</li>`:`<p>${hi(l)}</p>`}return out+(ul?'</ul>':'')};
const linkList=t=>String(t).split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(l=>l[0]&&/^https?:\/\//.test(l[1]||''));
const inp=(k,l,v,rows,d='k')=>`<div class="f"><label for="v-${k}">${esc(l)}</label>${rows?`<textarea id="v-${k}" data-${d}k="${k}" rows="${rows}" maxlength="3000">${esc(v||'')}</textarea>`:`<input id="v-${k}" data-${d}k="${k}" maxlength="160" value="${esc(v||'')}">`}</div>`;

function yearPage(sub){
 if(sub==='dates')return datesPage();
 const [id,tab]=sub.split('-');if(monthOf(id)){kitId=id;kitTab=TABS.some(t=>t[0]===tab)&&(monthOf(id).news||tab==='plan')?tab:'plan';return monthPage()}
 const nm=nowMonth(),has=Y.has(kitYear),now=Y.now();
 main.innerHTML=`<div class="wrap"><h1>The year</h1><p>Every month has one message and everything that goes with it. The wording is ready to reuse each year.</p>
 <div class="chips" role="group" aria-label="School year">${[now,now+1].map(y=>`<button type="button" data-a="kyear" data-v="${y}" aria-pressed="${y===kitYear}">${Y.label(y)}</button>`).join('')}<a class="button" href="#year-dates">School year dates</a></div>
 ${has?'':`<p class="notice">The ${Y.label(kitYear)} dates have not been added yet. The kits still work. <a href="#year-dates">Add the dates</a> to fill in breaks, reminders and CoP sessions.</p>`}
 <ul class="year">${MO.map(m=>`<li><a href="#year-${m.id}"${m.id===nm.id&&kitYear===nm.y?' class="cur"':''}><h2>${m.name}</h2><strong>${esc(m.theme)}</strong>${KIT.K[m.id]?`<span>“${esc(kit(m.id).h)}”</span>`:'<span>Set up the new school year</span>'}${m.id===nm.id&&kitYear===nm.y?'<em>Work on this now</em>':Object.keys(saved(m.id)).length?'<em>Started</em>':''}</a></li>`).join('')}</ul>
 ${M.public?`<h2>Team files</h2><p>The project tracker, team files and meeting notes stay in Google Drive. Sign in with your GRPS account to open them.</p><p class="acts"><a class="button" href="${M.drive}" target="_blank" rel="noopener">Open the team Drive</a><a class="button" href="${M.doc}" target="_blank" rel="noopener">Open the attendance master file</a></p>`:`<h2>Team projects</h2><p class="acts"><a class="button" href="#tracker">See the team’s projects</a></p>`}
 <details><summary>What the work includes</summary>${strategies()}</details></div>`;
}
const picker=(k,v)=>`<details class="pk2"><summary>${v?'Change the photo':'Add a photo'}</summary><div class="phs">${[...KIT.PHOTOS,...(KIT.mine.url?[['own','Your photo']]:[])].map(([n,l])=>`<button type="button" data-a="kphoto" data-k="${k}" data-v="${n}" aria-pressed="${n===v}" aria-label="${esc(l)}"><img src="${n==='own'?KIT.mine.url:'assets/kit/'+n+'.jpg'}" alt="" loading="lazy"></button>`).join('')}</div><p class="acts">${btn('No photo','kphoto',`data-k="${k}" data-v=""`)}<label class="button up">Use my own photo<input type="file" accept="image/*" data-up="${k}"></label></p><p class="small">Your own photo stays on this computer and is not saved. Use only photos with a signed release.</p></details>`;
const kitHead=(m,h)=>`<p class="acts kb">${TABS.filter(t=>m.news||t[0]==='plan').map(([k,l])=>`<a href="#year-${m.id}${k==='plan'?'':'-'+k}"${k===kitTab?' aria-current="page"':''}>${l}</a>`).join('')}</p>${h?`<h2>${h}</h2>`:''}`;
function monthPage(){
 const m=monthOf(kitId),i=MO.indexOf(m),v=kit(kitId),pv=MO[i-1],nx=MO[i+1];
 const P={
 plan(){const pre=calYear(m)+'-'+String(m.m).padStart(2,'0'),ds=[...Y.cops(kitYear).map(c=>({d:c[1],t:c[0],k:c[2]})),...Y.moments(kitYear)].filter(x=>x.d.startsWith(pre)).sort((a,b)=>a.d<b.d?-1:1),s=m.session,t=TOPICS.find(t=>t.id===s[0]);
  return `<p class="big">${esc(m.focus)}</p>${m.news?`<div class="prev">${[['flyer','Flyer'],['posts','Social posts'],['sign','School sign']].map(([k,l])=>`<a href="#year-${m.id}-${k}"><span class="cv" data-cv="${k}"></span>${l}</a>`).join('')}</div><p class="acts">${btn('Download the whole kit','kzip','','dark')}<a class="button" href="#year-${m.id}-news">Write the newsletter</a></p>`:''}
  <div class="two"><section><h2>Use this month</h2><div class="line"><p><strong>Session: ${esc(t.name)}</strong><br>${s[2]} minutes for ${esc(AUDIENCES.find(a=>a.id===s[1]).name)}</p>${btn('Build it','ksession')}</div>
  <div class="line"><p><strong>Message families</strong><br>${esc(window.PLAYBOOK_DATA.MSGS.find(x=>x.id===m.msg).t)}</p>${btn('Write it','tkmsg',`data-v="${m.msg}"`)}</div><div class="line"><p><strong>Give families a handout</strong><br>One page for each grade level</p><a class="button" href="#tools-handouts">Choose one</a></div>${m.report?`<div class="line"><p><strong>Check the data</strong><br>${esc(m.report)}</p><a class="button" href="#tools-reports">Find it</a></div>`:''}</section>
  <section><h2>Dates</h2>${ds.length?`<ul class="cal">${ds.map(x=>`<li><strong>${day(x.d).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</strong><div><h3>${esc(x.t)}</h3>${x.txt?`<p>${esc(x.txt)}</p>`:''}${x.k?btn('Build it','plan',`data-t="${x.k}"`,'link'):''}</div></li>`).join('')}</ul>`:Y.has(kitYear)?'<p>No dates this month.</p>':`<p>The ${Y.label(kitYear)} dates have not been added yet. <a href="#year-dates">Add them</a></p>`}</section></div>`},
 news(){const prev=saved(m.id,kitYear-1),c=place().contacts||'';
  return `<p>Write the issue here. Communications designs and sends it.</p>${Object.keys(prev).length&&!Object.keys(saved(m.id)).length?`<p class="notice">You wrote this issue last year. ${btn('Start from last year’s version','klast')}</p>`:''}
  <div class="nw"><div class="nf">${inp('issue','Volume and issue',v.issue)}${inp('title','Headline',v.title)}${inp('open','Opening',v.open,7)}
  <fieldset><legend>Attendance data</legend>${inp('dlabel','What the numbers cover',v.dlabel)}<div class="three">${inp('d1','K–5 %',v.d1)}${inp('d2','6–8 %',v.d2)}${inp('d3','9–12 %',v.d3)}</div>${inp('dnote','What the numbers mean',v.dnote,2)}</fieldset>
  ${inp('nt','Need to know: heading',v.nt)}${inp('nb','Need to know',v.nb,6)}${inp('st','Strategy: heading',v.st)}${inp('sb','Strategy',v.sb,7)}${inp('know','Did you know?',v.know,3)}${inp('practice','Promising practice from a school',v.practice,4)}${inp('rt','Report',v.rt)}${inp('rb','What the report shows',v.rb,3)}${inp('links','Links, one per line: name | address',v.links,4)}${inp('contacts','Who to contact (kept for every issue)',c,4,'p')}</div>
  <div class="np"><div class="acts">${btn('Download for Communications','kword','','dark')}${btn('Build matching slides','kslides')}</div><div id="need"></div><div class="nl" id="nl"></div></div></div>`},
 flyer(){return `<div class="nw"><div class="nf">${picker('photo',v.photo)}${inp('h','Headline in English',v.h)}${inp('hs','Headline in Spanish',v.hs)}${inp('b','Message in English',v.b,4)}${inp('bs','Message in Spanish',v.bs,4)}${inp('school','School name',place().school,0,'p')}${inp('phone','School phone',place().phone,0,'p')}<p class="small">Have a fluent reader check the Spanish before it goes home.</p></div><div class="np"><p class="acts">${btn('Download the flyer','kpic','data-w="flyer"','dark')}</p><span class="cv tall" data-cv="flyer"></span></div></div>`},
 posts(){return `<ol class="posts">${[0,1,2].map(i=>`<li><span class="cv" data-cv="posts" data-i="${i}"></span>${picker('f'+i,v['f'+i])}${inp('p'+i,'Words on the picture',v['p'+i])}${inp('c'+i,'Caption',v['c'+i],5)}<p class="acts">${btn('Copy the caption','kcap',`data-i="${i}"`)}${btn('Download the picture','kpic',`data-w="posts" data-i="${i}"`)}</p></li>`).join('')}</ol>`},
 sign(){return `<ol class="posts s2">${[0,1].map(i=>`<li><span class="cv" data-cv="sign" data-i="${i}"></span>${inp('s'+i,i?'Second message':'First message',v['s'+i])}<p class="acts">${btn('Download the picture','kpic',`data-w="sign" data-i="${i}"`)}</p></li>`).join('')}</ol><p class="small">Use the pictures on hallway screens. For an outdoor sign, type in the words.</p>`},
 words(){return `<div class="nf one">${inp('say','Morning announcement',v.say,4)}<p class="acts">${btn('Copy the announcement','kcopy','data-k="say"')}</p>${inp('letter','Letter to families from the principal',v.letter,14)}<p class="acts">${btn('Download the letter in Word','kletter','','dark')}${btn('Copy the letter','kcopy','data-k="letter"')}</p><p class="small">Ask for a district translation before you send the letter in other languages.</p></div>`},
 cert(){return `<p>Print these and write in the name by hand. They celebrate good and improved attendance, not perfect attendance.</p><ol class="posts s2">${[['good','Great attendance'],['improved','Most improved']].map(([k,l])=>`<li><span class="cv" data-cv="cert" data-i="${k}"></span><h3>${l}</h3><p class="acts">${btn('Download','kpic',`data-w="cert" data-i="${k}"`)}</p></li>`).join('')}</ol>`}};
 main.innerHTML=`<div class="wrap"><h1>${m.name}: ${esc(m.theme)}</h1><p class="mn">${pv?`<a href="#year-${pv.id}${kitTab==='plan'||!pv.news?'':'-'+kitTab}">${pv.name}</a>`:'<span></span>'}<a href="#year">All months, ${Y.label(kitYear)}</a>${nx?`<a href="#year-${nx.id}${kitTab==='plan'?'':'-'+kitTab}">${nx.name}</a>`:'<span></span>'}</p>${kitHead(m)}<div id="kp">${P[kitTab]()}</div>${Object.keys(saved(m.id)).length&&kitTab!=='plan'?`<p>${btn('Put back the original wording for '+m.name,'kreset','','link')}</p>`:''}</div>`;
 if(kitTab==='news')paintNews();paintArt();
}
const make=(w,i)=>w==='flyer'?KIT.flyer(art(kitId)):w==='posts'?KIT.post(art(kitId),+i||0):w==='sign'?KIT.sign(art(kitId),+i||0):KIT.certificate(i||'good');
let paintNo=0;async function paintArt(){const no=++paintNo;for(const el of $$('.cv')){try{const c=await make(el.dataset.cv,el.dataset.i);if(no!==paintNo)return;const w=el.dataset.cv,words=w==='flyer'?kit(kitId).h:w==='posts'?kit(kitId)['p'+(el.dataset.i||0)]:w==='sign'?kit(kitId)['s'+(el.dataset.i||0)]:'Certificate';c.setAttribute('role','img');c.setAttribute('aria-label',{flyer:'Flyer: ',posts:'Social post: ',sign:'School sign: ',cert:''}[w]+words);el.replaceChildren(c)}catch(e){el.textContent=e.message}}}
const rate=x=>{const n=parseFloat(String(x).replace('%',''));return n>=0&&n<=100?n:null};
const RATES=v=>[['K–5',rate(v.d1),'#005696'],['6–8',rate(v.d2),'#f57b20'],['9–12',rate(v.d3),'#fbb91c']].filter(r=>r[1]!=null);
function gaps(v){const g=[];if(!v.issue)g.push('Volume and issue');if(!RATES(v).length)g.push('Attendance data');if(!v.practice)g.push('A promising practice from a school');if(!place().contacts)g.push('Who to contact');
 for(const x of new Set([v.title,v.open,v.nb,v.sb,v.know,v.rb].join('\n').match(/\[[^\]]+\]/g)||[]))g.push(x.slice(1,-1).replace(/\.$/,''));return g}
function paintNews(){
 const v=kit(kitId),m=monthOf(kitId),r=RATES(v),g=gaps(v),L=linkList(v.links),sec=(k,h,b)=>b?`<div class="nr"></div><h3><span>${k}</span>${h?hi(h):''}</h3>${rich(b)}`:'';
 $('#need').innerHTML=g.length?`<details class="notice" open><summary>${g.length} thing${g.length>1?'s':''} to add this year</summary><ul>${g.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:'<p class="notice ok">Everything is filled in. Check each link, then send it to Communications.</p>';
 $('#nl').innerHTML=`<img src="assets/grps-logo.png" alt="Grand Rapids Public Schools" width="110" height="63"><img class="sb" src="assets/strive-banner.png" alt="Strive for Less Than 5 Days Absent"><p class="ni">${m.name} ${calYear(m)}${v.issue?'<br>'+esc(v.issue):''}</p><h2>${hi(v.title)}</h2>${rich(v.open)}
 ${r.length?`<div class="nr"></div><h3><span>Attendance data: ${esc(v.dlabel)}</span></h3><p>Share of scholars chronically absent</p><div class="nb">${r.map(([l,n,c])=>`<div><b>${n}%</b><i style="height:${n*1.7}px;background:${c}"></i><span>${l}</span></div>`).join('')}</div>${rich(v.dnote)}`:''}
 ${sec('Need to know: ',v.nt,v.nb)}${sec('Strategy: ',v.st,v.sb)}${sec('Did you know?','',v.know)}${sec('Promising practice','',v.practice)}${sec('Report: ',v.rt,v.rb)}
 ${L.length?`<div class="nr"></div><h3><span>Resources</span></h3><ul>${L.map(([a,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a></li>`).join('')}</ul>`:''}${sec('Who to contact','',place().contacts||'')}`;
}
const slot=t=>String(t).replace(/\|/g,'/');
async function newsDoc(){
 const v=kit(kitId),m=monthOf(kitId),r=RATES(v),g=gaps(v),b=[];
 b.push(`${m.name} ${calYear(m)}${v.issue?', '+v.issue:''}`,'Draft text for GRPS Communications to design and send.','## '+v.title,v.open);
 b.push('## Attendance data: '+v.dlabel,r.length?'Share of scholars chronically absent:\n|Grade band|Chronically absent|\n'+r.map(x=>`|${x[0]}|${x[1]}%|`).join('\n')+'\n'+(v.dnote||''):'[Add the numbers]');
 for(const [h,t] of [['Need to know: '+v.nt,v.nb],['Strategy: '+v.st,v.sb],['Did you know?',v.know],['Promising practice',v.practice],['Report: '+v.rt,v.rb]])if(t)b.push('## '+h,t);
 const L=linkList(v.links);if(L.length)b.push('## Links to include',...L.map(([a,u])=>'- '+a+': '+u));
 if(place().contacts)b.push('## Who to contact',place().contacts);
 if(g.length)b.push('## Still to add before this is sent',...g.map(x=>'- '+x));
 return word('The Attendance Blueprint','GRPS Community & Student Affairs',b.join('\n'));
}
const letterDoc=()=>{const v=kit(kitId),p=place();return word('A message for families',monthOf(kitId).name+' '+calYear(monthOf(kitId)),'Dear families,\n'+v.letter+'\n\nSincerely,\n[Principal’s name]\n'+(p.school||'[School name]')+'\n'+(p.phone||'[School phone]'))};
const wordsDoc=()=>{const v=kit(kitId),m=monthOf(kitId);return word(m.name+' kit: '+v.h,'Words to copy',['## Social posts',...[0,1,2].map(i=>`Post ${i+1}: ${v['p'+i]}\n${v['c'+i]} ${KIT.TAG}`),'## School sign','- '+v.s0,'- '+v.s1,'## Morning announcement',v.say,'## Flyer in English',v.h,v.b,'## Flyer in Spanish',v.hs,v.bs,'Have a fluent reader check the Spanish before it goes out.'].join('\n'))};
const kitName=x=>monthOf(kitId).name+'_'+x;
async function kitPic(w,i){const n={flyer:'Flyer',posts:'Social_Post_'+(+i+1),sign:'School_Sign_'+(+i+1),cert:'Certificate_'+(i==='improved'?'Most_Improved':'Great_Attendance')}[w];return give(await KIT.blob(await make(w,i)),(w==='cert'?n:kitName(n))+'.png')}
async function kitZip(){const z=new O.Zip(),pic=async(n,w,i)=>z.set(n+'.png',await KIT.blob(await make(w,i)));
 z.set('1_Newsletter_for_Communications.docx',await newsDoc());await pic('2_Flyer','flyer');for(const i of [0,1,2])await pic('3_Social_Post_'+(i+1),'posts',i);for(const i of [0,1])await pic('4_School_Sign_'+(i+1),'sign',i);
 z.set('5_Words_to_Copy.docx',await wordsDoc());z.set('6_Letter_to_Families.docx',await letterDoc());await pic('7_Certificate_Great_Attendance','cert','good');await pic('7_Certificate_Most_Improved','cert','improved');
 return give(z.write(),kitName('Attendance_Kit.zip'))}
function newSession(title,ids){const slides=ids.filter(id=>slideById[id]).map(id=>({id,min:pickMin(id)})),s={key:'s'+Date.now(),title,topics:[],auds:['all'],min:total({slides}),cover:true,presenter:'Attendance Lead Team',slides};st.sessions.unshift(s);st.sessions=st.sessions.slice(0,20);st.open=s.key;at=0;undo=[];save();go('session')}
/* dates for a school year */
function datesPage(){
 const v=Y.get(kitYear),off=v.closed||[],txt=v.guess?off:off;
 main.innerHTML=`<div class="wrap"><h1>School year dates</h1><p>Enter these once a year, when the district calendar is approved. The reminders, school-day counts and CoP sessions fill in from them.</p>
 <div class="chips" role="group" aria-label="School year">${[Y.now(),Y.now()+1].map(y=>`<button type="button" data-a="kyear" data-v="${y}" aria-pressed="${y===kitYear}">${Y.label(y)}</button>`).join('')}</div>
 ${v.guess?'<p class="notice">These dates have not been entered yet. National holidays are filled in for you. Add the breaks and other days off.</p>':''}
 <div class="tform">${[['first','First day of school',v.first],['last','Last day of school',v.last],...Y.COPS.map((c,i)=>['cop'+i,c,v.cops[i]])].map(([k,l,x])=>`<div class="f"><label for="y-${k}">${esc(l)}</label><input type="date" id="y-${k}" value="${esc(x||'')}"></div>`).join('')}
 <fieldset class="f wide"><legend>Days with no school</legend><div class="acts"><div><label for="y-a">From</label><input type="date" id="y-a"></div><div><label for="y-b">To (leave blank for one day)</label><input type="date" id="y-b"></div>${btn('Add','dayadd')}</div><ul class="off" id="off">${offList(txt)}</ul></fieldset></div>
 <p class="err" id="y-err" role="alert"></p><p class="acts">${btn('Save the dates','dayssave','','dark')}${Y.has(kitYear)?btn('Copy a link for the team','dayslink'):''}${v.own?btn('Undo my changes','daysreset'):''}</p><p class="small">Dates are saved in this browser. Send the link so teammates get the same dates.</p></div>`;
}
const runs=a=>{const o=[];for(const d of [...a].sort()){const l=o.at(-1);let gap=false;if(l){const n=new Date(l[1]+'T12:00:00');do n.setDate(n.getDate()+1);while(n.getDay()%6===0&&Y.iso(n)<d);gap=Y.iso(n)===d}if(gap)l[1]=d;else o.push([d,d])}return o};
const offList=a=>runs(a).map(([x,y])=>`<li data-from="${x}" data-to="${y}">${nice(day(x))}${x===y?'':' to '+nice(day(y))} ${btn('Remove','dayrm',`data-v="${x}" aria-label="Remove ${nice(day(x))}"`,'link')}</li>`).join('');
const offDays=()=>$$('#off li').flatMap(l=>span(l.dataset.from,l.dataset.to));
function span(a,b){const o=[],d=new Date(a+'T12:00:00');for(let i=0;i<120&&Y.iso(d)<=b;i++){if(d.getDay()%6)o.push(Y.iso(d));d.setDate(d.getDate()+1)}return o}
function takeLink(t){try{const {y,v}=Y.unpack(t);if(Y.set(y,v)){kitYear=y;say('The '+Y.label(y)+' dates are now in this browser.');return true}}catch{}say('That link did not have dates the toolkit could read.');return false}
async function kitClick(d,b){
 switch(d.a){
 case 'kyear':kitYear=+d.v;draw();break;
 case 'kzip':busy(b,kitZip);break;
 case 'kphoto':{setKit(d.k,d.v);$$(`[data-a=kphoto][data-k=${d.k}]`).forEach(x=>x.hasAttribute('aria-pressed')&&x.setAttribute('aria-pressed',x.dataset.v===d.v));paintArt();break}
 case 'kword':busy(b,async()=>give(await newsDoc(),kitName('Attendance_Blueprint_Draft.docx')));break;
 case 'kletter':busy(b,async()=>give(await letterDoc(),kitName('Letter_to_Families.docx')));break;
 case 'kpic':busy(b,()=>kitPic(d.w,d.i));break;
 case 'kcap':copyText(kit(kitId)['c'+d.i]+' '+KIT.TAG,'Caption copied.');break;
 case 'kcopy':copyText(kit(kitId)[d.k],'Copied.');break;
 case 'kslides':newSession(kit(kitId).title,[...monthOf(kitId).slides]);break;
 case 'ksession':{const s=monthOf(kitId).session;openPlan({topics:[s[0]],auds:[s[1]],min:s[2]});break}
 case 'klast':{const {d1,d2,d3,dnote,practice,issue,...keep}=saved(kitId,kitYear-1);st.kits[kitYear]={...(st.kits[kitYear]||{}),[kitId]:keep};save();draw();say('Last year’s wording is in. Add this year’s data and school story.');break}
 case 'kreset':{const was=saved(kitId),y=kitYear,id=kitId;delete st.kits[y][id];save();draw();window.__put=()=>{st.kits[y][id]=was;save();draw();say('Restored.')};say('The original wording is back.',btn('Undo','putback','','link'));break}
 case 'dayadd':{const a=$('#y-a').value,z=$('#y-b').value||a;if(!a||z<a){$('#y-err').textContent='Choose the first day off, then the last day.';break}$('#y-err').textContent='';$('#off').innerHTML=offList([...new Set([...offDays(),...span(a,z)])]);$('#y-a').value=$('#y-b').value='';$('#y-a').focus();break}
 case 'dayrm':b.closest('li').remove();break;
 case 'dayssave':{const g=k=>$('#y-'+k).value,ok=Y.set(kitYear,{first:g('first'),last:g('last'),closed:offDays(),cops:[0,1,2,3].map(i=>g('cop'+i))});if(!ok){$('#y-err').textContent='Enter a first and last day that fall in '+Y.label(kitYear)+'.';break}draw();say('Saved the '+Y.label(kitYear)+' dates.');break}
 case 'dayslink':copyText(location.href.split('#')[0]+'#dates-'+Y.pack(kitYear),'Link copied. Send it to your team.');break;
 case 'daysreset':Y.reset(kitYear);draw();say('Your changes were removed.');break;
 }
}

/* a photo from the visitor's computer: used in the picture, never uploaded or stored */
async function ownPhoto(input){const f=input.files[0],k=input.dataset.up;input.value='';if(!f)return;
 try{const i=await createImageBitmap(f),s=Math.min(1,1700/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);KIT.mine.url=c.toDataURL('image/jpeg',.88);setKit(k,'own');draw();say('Your photo is in.')}catch{say('That file could not be opened. Try a JPG or PNG photo.')}}

/* ---------- files ---------- */
let dl=null;try{window.toolkitSaver?.then(x=>dl=x).catch(()=>{})}catch{}
const MIME={png:'image/png',csv:'text/csv;charset=utf-8',ics:'text/calendar;charset=utf-8',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',zip:'application/zip'};
async function give(data,name){const ext=name.split('.').pop();if(dl){try{await dl.save({filename:name,data:new Blob([data],{type:MIME[ext]})})}catch(e){if(e.code==='declined')return say('Download canceled.');throw Error('This view could not save the file. Open the toolkit in a browser and try again.')}}else O.download(data,name,MIME[ext]);say(name+' is ready.')}
const cell=t=>String(t).replace(/\|/g,'/').replace(/\s*\n\s*/g,' ');
const audName=s=>listed(chosen(AUDIENCES,s.auds||[]).map(a=>a.name))||'staff';
function guideBody(s){
 const f=s.slides.map(full),has=k=>f.some(x=>x.studioKind===k);
 return [`${s.min}-minute session for ${audName(s)}. ${f.length} slides.`,
 '## Before the session','- Open the PowerPoint and read the notes under each slide.','- Print or share the participant handout, one per person.',
 ...(f.some(x=>['data','pop','baseline','mt-reports-1'].includes(x.id))?['- Ask teams to bring current school-level counts and rates. No scholar names on screens, handouts or chart paper.']:[]),
 ...(has('case')?['- Plan table groups of three to five for the practice cases. The cases are fictional.']:[]),
 '## Agenda','|w 1500 5320 3500','|Minutes|Slide|What people do|',
 ...f.map((x,i)=>{const [a,b]=clock(s,i);return `|${a}–${b}|${cell(nameOf(x))}|${x.studioKind==='quiz'?'Choose an answer, then discuss':x.studioKind==='case'||x.id==='scenario'?'Work the case in groups':x.id==='closing'?'Write a commitment':'Listen and discuss'}|`}),
 ...f.flatMap((x,i)=>{const [a,b]=clock(s,i);return [`## ${i+1}. ${nameOf(x)} (${b-a} min)`,...(x.note?x.note.split('\n').filter(Boolean).map(n=>'My note: '+n):[]),...SD.facilitatorFor(x).map(n=>'- '+n)]})].join('\n');
}
const LINE='______________________________________________________________________';
function handBody(s){
 const f=s.slides.map(full),out=[`Name: ____________________________     School: ____________________________`];
 for(const x of f){
  if(x.studioKind==='quiz'){out.push('## '+x.title.replace(/\s*[–-]\s*knowledge check$/i,''),SD.content(x).o.q);SD.content(x).o.choices.forEach((c,i)=>out.push('- '+String.fromCharCode(65+i)+'. '+c));out.push('My reasoning: '+LINE.slice(0,56))}
  else if(x.studioKind==='case'||x.id==='scenario'){out.push('## Practice case: '+x.id==='scenario'?nameOf(x):x.title.replace(/^Case discussion:\s*/,''),x.studioKind==='case'?SD.content(x).o.q:(v=>`A scholar missed ${v.absent} of ${v.enrolled} enrolled days (${+(v.absent/v.enrolled*100).toFixed(1)}%).`)(SD.dataValues(x)));(x.studioKind==='case'?SD.content(x).o.items:['What do we know? What still needs confirming?','Which support matches the barrier?','How will we measure delivery and impact?']).forEach(q=>out.push(q,LINE))}
  else if(x.id==='pop')out.push('## Our problem of practice','In (setting or time) '+LINE.slice(0,50),'this group '+LINE.slice(0,60),'shows this attendance pattern '+LINE.slice(0,42),'We think the cause may be '+LINE.slice(0,45),'We will confirm it by '+LINE.slice(0,49))
  else if(x.table&&/^(role-|mt-(roles|causes|levels|monitor|reports))/.test(x.id)){const t=SD.content(x).o.table;out.push('## '+x.title,t.head.length===2?'|w 3000 7320':'|w 2400 3960 3960','|'+t.head.map(cell).join('|')+'|',...t.rows.map(r=>'|'+r.map(cell).join('|')+'|'))}
 }
 out.push('## My next step','|w 4320 1700 1900 2400','|What I will do|By when|With whom|How we will know it worked|','| <br> | | | |','| <br> | | | |','| <br> | | | |');return out.join('\n');
}
function handRefs(s){const ids=[];for(const x of s.slides){const h=homeOf[x.id];if(h)for(const [,u] of blockLinks(h.sec,h.b)){const f=srcByUrl[urlKey(u)];if(f&&!ids.includes(f.id))ids.push(f.id)}}return ids.slice(0,8)}
const word=(title,subtitle,body,refs=[])=>O.word({title,subtitle,body,refs,sourceById:srcById});
async function download(s,what){
 if(!s?.slides.length)throw Error('Add at least one slide first.');
 const n=O.safeName(s.title),sub='GRPS Community & Student Affairs, Attendance Lead Team',f=s.slides.map(full);
 const make={ppt:async()=>[n+'_Slides.pptx',await O.powerPoint({slides:f,title:s.title,presenter:s.presenter||'Attendance Lead Team',cover:true,sub:coverFor(s).sub,photo:coverFor(s).photo,reveal:s.reveal!==false,sourceById:srcById})],
  guide:async()=>[n+'_Facilitator_Guide.docx',await word(s.title+': facilitator guide',sub,guideBody(s),[...new Set(f.flatMap(x=>x.refs))].slice(0,12))],
  hand:async()=>[n+'_Handout.docx',await word(s.title,sub,handBody(s),handRefs(s))]};
 if(what!=='zip'){const [name,data]=await make[what]();return give(data,name)}
 const z=new O.Zip();for(const k of ['ppt','guide','hand']){const [name,data]=await make[k]();z.set(name,data)}
 return give(z.write(),n+'.zip');
}
async function agendaDoc(){const open=byStatus(tracker().filter(r=>!finished(r)));
 return give(await word('Attendance Lead Team meeting agenda','Projects as of '+trackerDate(),['Goal: every project leaves with a current status, a next step and a due date.','## Projects, off track first','|w 2500 1250 3270 1700 1600','|Project|Status|Next step|Lead|Due date|',...open.map(r=>`|${cell(r.title)}|${cell(r.status)||' '}|${cell(r.next)||' '}|${cell(r.owner)||' '}|${cell(r.due)||' '}|`),'## To discuss','- High school absenteeism.','- Can any project move to another lead or wait until spring?','## After the meeting','- Enter statuses, next steps and due dates in the Projects tab of the Google Sheet.','- Set the “Status as of” date when you change a status.'].join('\n')),'Attendance_Lead_Team_Agenda.docx')}
const recordDoc=()=>word('Attendance support record','Complete this in an approved district system or secure team record',['|w 3600 6720','|Field|Entry|',...secById.monitoring.blocks.find(b=>b.id.startsWith('copy-this')).items.find(i=>i.k==='table').rows.map(r=>`|${cell(plain(r[0]))}|${/^_+$/.test(r[1])?' <br> ':cell(plain(r[1]))+'<br> '}|`)].join('\n')).then(d=>give(d,'Attendance_Support_Record.docx'));

/* ---------- dialog ---------- */
function peek(id){mode='';const s=slideById[id],h=homeOf[id],on=inSession(id);
 dlg.innerHTML=`<div class="dhead"><h2 id="dlg-title">${esc(nameOf(s))}</h2>${btn('Close','close')}</div><div class="show">${SD.preview(s,srcById,true)}</div><p class="small">${kindOf(s)}${h?`, from ${esc(secById[h.sec]?.title||'High school')}`:''}</p><ul class="say">${SD.facilitatorFor(s).map(n=>`<li>${esc(n)}</li>`).join('')}</ul><p>${location.hash==='#slides'?btn(picked().includes(id)?'Remove from my picks':'Pick this slide','pick',`data-id="${id}" data-close="1"`,'dark'):btn(on?'Remove from session':'Add to session','add',`data-id="${id}" data-close="1"`,'dark')}</p>`;if(!dlg.open)dlg.showModal()}
let addSec='team';
function adder(){mode='add';dlg.innerHTML=`<div class="dhead"><h2 id="dlg-title">Add slides</h2>${btn('Done','close','','dark')}</div><div class="addbar"><label for="a-sec">Part of the master file</label><select id="a-sec">${[...M.sections.filter(s=>MAP[s.id]),...(MAP.high?[{id:'high',title:'High school'}]:[])].map(s=>`<option value="${s.id}"${s.id===addSec?' selected':''}>${esc(s.title)}</option>`).join('')}</select>${btn('Write my own slide','own')}<a class="button" href="#slides">See all slides</a></div><ul class="cards">${Object.values(MAP[addSec]).flat().map(id=>card(slideById[id])).join('')}</ul>`;if(!dlg.open)dlg.showModal()}
function toggle(id){
 let s=session();if(!s){s={key:'s'+Date.now(),title:'Attendance session',topics:[],auds:['all'],min:30,cover:true,presenter:'Attendance Lead Team',slides:[]};st.sessions=[s];st.open=s.key}
 const i=s.slides.findIndex(x=>x.id===id);undo.push(clone(s));
 if(i>=0){s.slides.splice(i,1);say('Removed from “'+s.title+'”.')}else{let to=s.slides.length;if(location.hash==='#session')to=Math.min(at+1,to);else if(s.slides.at(-1)?.id==='closing')to--;s.slides.splice(to,0,{id,min:weight(slideById[id])>2?5:3});if(location.hash==='#session')at=to;say('Added to “'+s.title+'”.')}
 at=Math.max(0,Math.min(at,s.slides.length-1));save();
 const on=inSession(id);$$(`[data-a=add][data-id="${id}"]`).forEach(b=>{if(b.closest('.card')){b.textContent=on?'Added':'Add';b.setAttribute('aria-pressed',on)}});
}

/* ---------- routing and events ---------- */
const go=h=>{if(location.hash==='#'+h)draw();else location.hash=h};
function draw(){
 const [r,...x]=(location.hash.slice(1)||'home').split('-'),sub=x.join('-');
 if(r==='master')secView=secById[sub]?sub:'';
 const keep=document.activeElement?.id;
 ({home,start,numbers:numbersPage,load:()=>{loadNumbers(location.hash.slice(6));location.replace('#numbers')},master,session:sessionPage,tracker:trackerPage,tools:toolsPage,slides:slidesPage,year:yearPage,newsletter:()=>{const n=nowMonth();kitYear=n.y;location.replace('#year-'+(monthOf(n.id).news?n.id:'aug')+'-news')},dates:s=>{takeLink(location.hash.slice(7));location.replace('#year-dates')}}[r]||home)(sub);
 if(mode==='edit'&&dlg.open)editor();
 $$('header nav a').forEach(a=>a.hash==='#'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(keep&&document.getElementById(keep))document.getElementById(keep).focus({preventScroll:true});
}
let jumpTo=null;
addEventListener('hashchange',()=>{if(dlg.open)dlg.close();if(/^#(master|start)/.test(location.hash))query='';draw();const el=jumpTo&&document.getElementById('b-'+jumpTo);jumpTo=null;if(el)el.scrollIntoView();else scrollTo(0,0);main.focus({preventScroll:true})});
async function busy(b,fn){const t=b.textContent;b.disabled=true;b.textContent='Preparing…';try{await fn()}catch(e){say(e.message||'That file could not be made. Try again.')}b.disabled=false;b.textContent=t}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b){if(!e.target.closest('.menu'))$$('.menu[open]').forEach(m=>m.open=false);if(e.target===dlg)dlg.close();return}
 const d=b.dataset,s=session();
 if(/^tk/.test(d.a)&&d.a!=='tkword')return toolClick(d);
 if(/^(k[a-z]+|day)/.test(d.a))return kitClick(d,b);
 switch(d.a){
 case 'choose':choose(d.k,d.v);break;
 case 'edit':at=+d.i;stageTab=d.t||'';editor();break;
 case 'go':at=Math.max(0,Math.min(s.slides.length-1,at+ +d.d));editor();break;
 case 'play':{const f=full(s.slides[at]),n=SD.design(f).builds;let k=0;clearInterval(step);const paint=()=>{if(!$('#show'))return clearInterval(step);$('#show').innerHTML=SD.preview(f,srcById,true,k);if(k++>=n)clearInterval(step)};paint();step=setInterval(paint,900);break}
 case 'present':if(!s.slides.length)return say('Add at least one slide first.');pi=0;pb=0;showSlide();stage.showModal();stage.focus();stage.requestFullscreen?.().catch(()=>{});break;
 case 'unpresent':stage.close();break;
 case 'start':openPlan(st.pick);break;
 case 'quick':busy(b,()=>download(compose(st.pick),'zip'));break;
 case 'plan':{const q=planFor(d.t);if(q)openPlan(q)}say('Built from the tracker. Change anything you like.');break;
 case 'peek':peek(d.id);break;
 case 'numlink':copyText(location.href.split('#')[0]+'#load-'+NU.pack(),'Link copied. Send it to your team.');break;
 case 'numundo':{const y=scrollY;NU.reset(d.g);draw();scrollTo(0,y);say('Back to the built-in numbers.');break}
 case 'numreset':{const was=JSON.parse(localStorage.getItem('grps-attendance-numbers')||'{}');NU.reset();draw();window.__put=()=>{NU.put(was);draw();say('Restored.')};say('Every slide is back to the built-in numbers.',btn('Undo','putback','','link'));break}
 case 'pick':togglePick(d.id);if(d.close)dlg.close();break;
 case 'showsec':showSec=d.v;$$('.secs button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawGrid();break;
 case 'unpick':{const was=picked();st.picked=[];save();drawGrid();window.__put=()=>{st.picked=was;save();draw();say('Restored.')};say('Cleared your picks.',btn('Undo','putback','','link'));break}
 case 'picksnew':buildPicks();break;
 case 'picksadd':addPicks();break;
 case 'add':toggle(d.id);if(d.close)dlg.close();break;
 case 'close':dlg.close();break;
 case 'more':at=s.slides.length-1;if(at>0&&s.slides[at].id==='closing')at--;if(s.slides[at]&&homeOf[s.slides[at].id])addSec=homeOf[s.slides[at].id].sec;adder();break;
 case 'own':mode='edit';stageTab='edit';change(o=>{o.slides.splice(at+1,0,{own:true,id:'own-'+Date.now(),title:'New slide',bullets:['First point','Second point'],min:3});at=Math.min(at+1,o.slides.length-1)});$('#e-title')?.focus();break;
 case 'open':st.open=d.k;at=0;undo=[];save();go('session');break;
 case 'drop':{const i=st.sessions.findIndex(x=>x.key===d.k),[gone]=st.sessions.splice(i,1);if(st.open===d.k){st.open=st.sessions[0]?.key||null;at=0;undo=[]}save();draw();const put=()=>{st.sessions.splice(i,0,gone);st.open=gone.key;save();draw();say('Restored.')};say('Deleted “'+gone.title+'”.',btn('Undo','putback','','link'));window.__put=put;break}
 case 'putback':window.__put?.();break;
 case 'mv':change(o=>{const j=at+ +d.d;[o.slides[at],o.slides[j]]=[o.slides[j],o.slides[at]];at=j});break;
 case 'rm':change(o=>{o.slides.splice(at,1)});say('Slide removed.',btn('Undo','undo','','link'));break;
 case 'undo':{const p=undo.pop();if(p){st.sessions[st.sessions.findIndex(x=>x.key===p.key)]=p;at=Math.max(0,Math.min(at,p.slides.length-1));save();draw();say('Undone.')}break}
 case 'fit':change(o=>share(o.slides,o.min));break;
 case 'tab':stageTab=d.k;editor();$(`[data-a=tab][data-k=${d.k}]`)?.focus();break;
 case 'row':change(o=>{const x=o.slides[at];x.extraRows=[...(x.extraRows||[]),['New bar',null]]});$('#dlg [data-xl]:last-of-type')&&$$('#dlg [data-xl]').at(-1).select();break;
 case 'unrow':change(o=>{const x=o.slides[at];x.extraRows.splice(+d.i,1);if(!x.extraRows.length)delete x.extraRows});break;
 case 'text':{const l=$('#e-text').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!l.length)return say('Write at least one point.');change(o=>{o.slides[at].bullets=l;for(const k of ['dataValues','wording','extraRows'])delete o.slides[at][k]});break}
 case 'reset':change(o=>{const x=o.slides[at];for(const k of ['title','bullets','dataValues','wording','extraRows'])delete x[k]});break;
 case 'jump':jumpTo=d.b;if(b.hash===location.hash){e.preventDefault();query='';draw();document.getElementById('b-'+d.b)?.scrollIntoView();jumpTo=null}break;
 case 'dl':b.closest('.menu')?.removeAttribute('open');busy(b,()=>download(s,d.w));break;
 case 'tkword':busy(b,toolWord);break;
 case 'agenda':busy(b,agendaDoc);break;
 case 'record':busy(b,recordDoc);break;
 case 'paste':try{const rows=readRows($('#paste').value),n=new Date();st.tracker={rows,date:[n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-')};save();draw();scrollTo(0,0);say(rows.length+' projects updated.')}catch(x){$('#paste-err').textContent=x.message}break;
 case 'who':who=d.n;draw();break;
 case 'unpaste':st.tracker=null;save();draw();break;
 }
});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.up)ownPhoto(t);
 else if(t.dataset.tkc){const l=toolState(toolAt)[t.dataset.tkc]||[];setTool(toolAt,t.dataset.tkc,t.checked?[...l,t.value]:l.filter(x=>x!==t.value));$('#tout').innerHTML=toolOut()}
 else if(t.dataset.tk&&(t.dataset.full!==undefined||t.type==='date')){setTool(toolAt,t.dataset.tk,t.value);if(t.dataset.tk==='need')setTool(toolAt,'support','0');drawTool()}
 else if(t.id==='reveal'){session().reveal=t.checked;save();say(t.checked?'Points will appear one click at a time.':'Each slide will show everything at once.')}
 else if(t.id==='a-sec'){addSec=t.value;adder();$('#a-sec').focus()}
 else if(t.classList.contains('min')){const v=Math.max(1,Math.min(60,Math.round(+t.value)||1));change(o=>{o.slides[+t.dataset.i].min=v})}
 else if(t.id==='s-title')change(o=>{o.title=t.value.replace(/\s+/g,' ').trim()||'Attendance session'});
 else if(t.id==='e-title')change(o=>{const x=o.slides[at],v=t.value.trim();if(!v||(!x.own&&[slideById[x.id].title,SD.design(clone(slideById[x.id])).title].includes(v))){if(!x.own)delete x.title}else x.title=v});
});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.n!==undefined&&t.closest('[data-g]'))numInput(t.closest('[data-g]'));else if(t.id==='q'){query=t.value;drawRead()}else if(t.id==='sq'){slideQuery=t.value;drawGrid()}else if(t.dataset.kk||t.dataset.pk){if(t.dataset.kk)setKit(t.dataset.kk,t.value);else{st.place={...place(),[t.dataset.pk]:t.value};save()}if(kitTab==='news')paintNews();else{clearTimeout(kitTimer);kitTimer=setTimeout(paintArt,250)}}else if(t.dataset.tk&&t.dataset.full===undefined&&t.type!=='date'){setTool(toolAt,t.dataset.tk,t.value);$('#tout').innerHTML=toolOut()}else if(t.matches('#dlg [data-f],#dlg [data-w],#dlg [data-xl],#dlg [data-xv]'))applyEdits();else if(t.id==='e-note'){session().slides[at].note=t.value;save()}});
document.addEventListener('keydown',e=>{if(!stage.open)return;if([' ','Enter','ArrowRight','ArrowDown','PageDown'].includes(e.key)&&!(e.target.dataset?.a==='unpresent'&&[' ','Enter'].includes(e.key))){e.preventDefault();advance(1)}else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();advance(-1)}});
stage.addEventListener('click',e=>{if(!e.target.closest('button'))advance(1)});stage.addEventListener('close',()=>{if(document.fullscreenElement)document.exitFullscreen()});
dlg.addEventListener('close',()=>{mode='';clearInterval(step);if(location.hash==='#session')draw()});
let from=null;
document.addEventListener('dragstart',e=>{const li=e.target.closest?.('.board li[data-i]');if(li){from=+li.dataset.i;e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{const li=e.target.closest?.('.board li[data-i]');if(li&&from!=null){e.preventDefault();$$('.board .over').forEach(x=>x.classList.remove('over'));li.classList.add('over')}});
document.addEventListener('drop',e=>{const li=e.target.closest?.('.board li[data-i]');if(li&&from!=null){e.preventDefault();const to=+li.dataset.i,f=from;from=null;if(to!==f)change(o=>{o.slides.splice(to,0,o.slides.splice(f,1)[0]);at=to})}});
document.addEventListener('dragend',()=>{from=null;$$('.board .over').forEach(x=>x.classList.remove('over'))});
$('#skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView()});
window.TOOLKIT={SD,coverFor,compose,download,full,homeOf,slideById,TOPICS,AUDIENCES,guideBody,handBody,agendaDoc,recordDoc};
draw();
})();
