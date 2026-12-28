/* GRPS Attendance Toolkit: home, master file, sessions and tracker. No build step. */
(()=>{
'use strict';
const D=window.HUB_DATA,M=window.MASTER,{MAP,TOPICS,AUDIENCES,PLANS,DATES,plain}=window.RECIPES,SD=window.SlideDesign,O=window.OfficeKit;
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
const blockLinks=(sec,b)=>secById[sec].blocks.find(x=>x.id===b).items.filter(i=>i.k==='links').flatMap(i=>i.links);
const kindOf=s=>s.studioKind==='quiz'?'Knowledge check':s.studioKind==='case'?'Practice case':s.table?'From the master file':'Slide';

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
const FACE={basics:'tiers',team:'mt-meeting-1',data:'baseline',prevention:'conditions',supports:'attendance-iceberg',family:'integrated-family-updates',monitoring:'measure',library:'action',cop:'practice-pathway'};
const tilePic=(key,photo)=>M.public?`<span class="mini" aria-hidden="true" inert>${SD.preview(slideById[FACE[key]]||slideById.tiers,srcById,false)}</span>`:`<img src="assets/photos/${photo}.jpg" alt="${ALT[photo]}" class="p-${photo}">`;

/* ---------- home ---------- */
function home(){
 const p=st.pick,on=(k,v)=>`data-a="choose" data-k="${k}" data-v="${v}" aria-pressed="${k==='min'?p.min===+v:p[k].includes(v)}"`,cop=TOPICS.filter(t=>/^cop/.test(t.id));
 const soon=DATES.map(([title,d,k])=>({title,k,d:day(d)})).filter(t=>daysTo(t.d)>=0);
 main.innerHTML=`<div class="wrap"><h1>Build an attendance session</h1><div class="top"><h2>Topics</h2><p>Choose one or more.</p><a class="button" href="#slides">See all slides</a></div>
 <div class="tiles">${TOPICS.filter(t=>!/^cop/.test(t.id)).map(t=>`<button type="button" class="tile" ${on('topics',t.id)}>${tilePic(t.id,t.photo)}${TICK}<span>${esc(t.label)}</span></button>`).join('')}
 <div class="tile duo">${tilePic('cop','lockers')}<div>${cop.map(t=>`<button type="button" ${on('topics',t.id)}>${esc(t.label)}</button>`).join('')}</div></div></div>
 <div class="asks"><section><h2>Audience</h2><div class="chips">${AUDIENCES.map(a=>`<button type="button" ${on('auds',a.id)}>${esc(a.name[0].toUpperCase()+a.name.slice(1))}</button>`).join('')}</div></section>
 <section><h2>Minutes</h2><div class="mins">${[15,30,60,90].map(m=>`<button type="button" ${on('min',m)}>${m}</button>`).join('')}</div></section></div></div>
 <div class="tray" id="tray"></div>
 <div class="wrap under">${soon.length?`<section><h2>Coming up</h2>${soon.map(t=>`<div class="line"><p><strong>${esc(t.title)}</strong><br>${nice(t.d)}, in ${daysTo(t.d)} days. </p>${btn('Build it','plan',`data-t="${esc(t.title)}"`)}</div>`).join('')}</section>`:''}
 ${st.sessions.length?`<section><h2>Pick up where you left off</h2>${st.sessions.slice(0,2).map(s=>`<div class="line"><p><strong>${esc(s.title)}</strong><br>${s.slides.length} slides, ${total(s)} minutes</p>${btn('Open','open',`data-k="${s.key}"`)}</div>`).join('')}</section>`:''}</div>`;
 tray();
}
function tray(){const p=st.pick,s=compose(p),n=p.topics.length,el=$('#tray');if(el)el.innerHTML=`<p>${n===1?esc(TOPICS.find(t=>t.id===p.topics[0]).label):n+' topics'}, ${p.min} minutes: ${s.slides.length} slides, a facilitator guide and a handout</p><div>${btn('Download it all','quick','','ghost')}${btn('Show my slides','start','','dark')}</div>`}

/* ---------- all slides ---------- */
let showSec='all',slideQuery='';
const picked=()=>(st.picked=(st.picked||[]).filter(id=>slideById[id]));
const secOf=s=>homeOf[s.id]?.sec||'more';
const slideGroups=()=>[...M.sections.filter(s=>MAP[s.id]).map(s=>[s.id,s.title,Object.values(MAP[s.id]).flat().map(id=>slideById[id]).filter(Boolean)]),['more','More slides',D.slides.filter(s=>!homeOf[s.id])]].map(([id,l,a])=>[id,l,[...new Set(a)].filter(s=>secOf(s)===id)]).filter(g=>g[2].length);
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
 const w=slideQuery.toLowerCase().split(/\s+/).filter(Boolean),hit=s=>{const x=[nameOf(s),s.title,...(s.bullets||[]),kindOf(s)].join(' ').toLowerCase();return w.every(q=>x.includes(q))};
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
  const words=q.split(/\s+/),hit=t=>{t=t.toLowerCase();return words.every(w=>t.includes(w))};
  const bl=M.sections.filter(s=>s.id!=='library').flatMap(s=>s.blocks.map(b=>({s,b,t:plain(JSON.stringify(b.items)+' '+b.title)}))).filter(x=>hit(x.t));
  const sl=D.slides.filter(s=>homeOf[s.id]&&hit(s.title+' '+s.bullets.join(' '))),fi=D.sources.filter(s=>hit(s.title+' '+s.description)),tl=TL.find(words);
  box.innerHTML=`<h2 class="res">Results for “${esc(query.trim())}”</h2>${!bl.length&&!sl.length&&!fi.length&&!tl.length?'<p>Nothing matches. Try one word, such as “tardy” or “transportation”.</p>':''}
  ${bl.length?`<h3>In the master file</h3><ul class="toc">${bl.map(x=>`<li><a href="#master-${x.s.id}" data-a="jump" data-b="${x.b.id}">${esc(x.b.title||x.s.title)}</a> <span>${esc(x.s.title)}</span></li>`).join('')}</ul>`:''}
  ${tl.length?`<h3>Tools</h3><ul class="toc">${tl.map(x=>`<li><a href="#tools-${x.id}">${esc(x.name)}</a> <span>${esc(x.sub)}</span></li>`).join('')}</ul>`:''}
  ${sl.length?`<h3>Slides (${sl.length})</h3><ul class="cards">${sl.slice(0,12).map(card).join('')}</ul>${sl.length>12?'<p>Showing the first 12. Add a word to narrow it.</p>':''}`:''}
  ${fi.length?`<h3>Files and links (${fi.length})</h3>${fileList(fi.slice(0,30))}`:''}`;return;
 }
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
 <ol class="board"><li class="cov"><div class="th">${thumb(coverFor(s))}</div><p>Opening slide</p></li>${s.slides.map((y,i)=>{const g=full(y);return `<li draggable="true" data-i="${i}">${btn(thumb(g),'edit',`data-i="${i}" aria-label="Edit slide ${i+1}, ${esc(nameOf(g))}"`,'th')}<div><p>${i+1}. ${esc(nameOf(g))}${hasData(g,y)?btn('Change the data','edit',`data-i="${i}" data-t="data" aria-label="Change the data on slide ${i+1}"`,'link'):''}</p><label><span class="sr">Minutes for ${esc(g.title)}</span><input type="number" id="m-${i}" class="min" data-i="${i}" min="1" max="60" value="${+y.min||1}"> min</label></div></li>`}).join('')}<li class="plus">${btn('<span aria-hidden="true">+</span>Add slides','more')}</li></ol></div>`;
}
/* One slide, large, with everything you can change about it. */
function editor(){
 const s=session(),x=s?.slides[at];if(!x){dlg.close();return}const f=full(x),n=SD.design(f).builds;touched=false;if(stageTab==='data'&&!hasData(f,x)||!stageTab)stageTab=hasData(f,x)?'data':'edit';
 dlg.innerHTML=`<div class="dhead"><h2 id="dlg-title">Slide ${at+1} of ${s.slides.length}</h2><div>${btn('Previous','go','data-d="-1"'+(at?'':' disabled'))}${btn('Next','go','data-d="1"'+(at<s.slides.length-1?'':' disabled'))}${btn('Done','close','','dark')}</div></div>
 <div class="ed"><div><div class="show" id="show">${SD.preview(f,srcById,true)}</div><div class="tools">${n?btn('Play the clicks','play'):''}${btn('Move earlier','mv','data-d="-1"'+(at?'':' disabled'))}${btn('Move later','mv','data-d="1"'+(at<s.slides.length-1?'':' disabled'))}${btn('Remove','rm')}</div>${homeOf[x.id]?`<p><a href="#master-${homeOf[x.id].sec}" data-a="jump" data-b="${homeOf[x.id].b}">See where this comes from in the master file</a></p>`:''}</div>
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
 if(stageTab==='data')return dataPanel(f)+restore(x);
 if(stageTab==='files'){const fs=f.refs.map(i=>srcById[i]).filter(Boolean),h=homeOf[x.id],seen=new Set(fs.map(s=>urlKey(s.url)));const more=h?blockLinks(h.sec,h.b).filter(([,u])=>!seen.has(urlKey(u))):[];
  return `${fs.length?fileList(fs):''}${more.length?`<h3>Also in this part of the master file</h3><ul class="files">${more.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`:''}${fs.length||more.length?'':'<p>No files are linked to this slide.</p>'}`}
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
const nextDates=()=>[...DATES.map(([t,d,k])=>[day(d),t,k]),...(window.PLAYBOOK_DATA?.MOMENTS||[]).map(m=>[day(m.d),m.t])].filter(x=>x[0]&&daysTo(x[0])>=0).sort((a,b)=>a[0]-b[0]).slice(0,6);
const strategies=()=>`<ul class="fw">${window.AttendanceFramework.strategies.map(f=>`<li><h3>${esc(f.title)}</h3><p>${esc(f.activities.join('; '))}.</p></li>`).join('')}</ul>`;
function publicWork(){
 main.innerHTML=`<div class="wrap track"><h1>Our work</h1><p>The project tracker, team files and meeting notes stay in Google Drive. Sign in with your GRPS account to open them.</p>
 <p class="acts"><a class="button dark" href="${M.drive}" target="_blank" rel="noopener">Open the team Drive</a><a class="button" href="${M.doc}" target="_blank" rel="noopener">Open the attendance master file</a></p>
 <ol class="dates">${nextDates().map(([d,t,k])=>`<li${k?' class="cop"':''}><strong>${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</strong>${esc(k||t)}${k?btn('Build it','plan',`data-t="${k}" aria-label="Build ${k}"`,'link'):''}</li>`).join('')}</ol>
 <h2>What the work includes</h2>${strategies()}</div>`;
}
function trackerPage(){
 if(M.public)return publicWork();
 const rows=tracker(),open=rows.filter(r=>!finished(r)),done=rows.filter(finished),off=open.filter(r=>r.status==='Off track').length;
 const names=[...new Set(open.flatMap(people))].map(n=>[n,open.filter(r=>people(r).includes(n)).length]).sort((a,b)=>b[1]-a[1]);if(who&&!names.some(n=>n[0]===who))who='';
 const shown=open.filter(r=>!who||people(r).includes(who)),labels=[...new Set(byStatus(shown).map(r=>r.status))];
 const dates=[...DATES.map(([t,d,k])=>[day(d),t,k]),...(window.PLAYBOOK_DATA?.MOMENTS||[]).map(m=>[day(m.d),m.t])].filter(x=>x[0]&&daysTo(x[0])>=0).sort((a,b)=>a[0]-b[0]).slice(0,6);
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

/* ---------- files ---------- */
let dl=null;try{window.toolkitSaver?.then(x=>dl=x).catch(()=>{})}catch{}
const MIME={csv:'text/csv;charset=utf-8',ics:'text/calendar;charset=utf-8',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',zip:'application/zip'};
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
 dlg.innerHTML=`<div class="dhead"><h2 id="dlg-title">${esc(nameOf(s))}</h2>${btn('Close','close')}</div><div class="show">${SD.preview(s,srcById,true)}</div><p class="small">${kindOf(s)}${h?`, from ${esc(secById[h.sec].title)}`:''}</p><ul class="say">${SD.facilitatorFor(s).map(n=>`<li>${esc(n)}</li>`).join('')}</ul><p>${location.hash==='#slides'?btn(picked().includes(id)?'Remove from my picks':'Pick this slide','pick',`data-id="${id}" data-close="1"`,'dark'):btn(on?'Remove from session':'Add to session','add',`data-id="${id}" data-close="1"`,'dark')}</p>`;if(!dlg.open)dlg.showModal()}
let addSec='team';
function adder(){mode='add';dlg.innerHTML=`<div class="dhead"><h2 id="dlg-title">Add slides</h2>${btn('Done','close','','dark')}</div><div class="addbar"><label for="a-sec">Part of the master file</label><select id="a-sec">${M.sections.filter(s=>MAP[s.id]).map(s=>`<option value="${s.id}"${s.id===addSec?' selected':''}>${esc(s.title)}</option>`).join('')}</select>${btn('Write my own slide','own')}<a class="button" href="#slides">See all slides</a></div><ul class="cards">${Object.values(MAP[addSec]).flat().map(id=>card(slideById[id])).join('')}</ul>`;if(!dlg.open)dlg.showModal()}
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
 ({home,master,session:sessionPage,tracker:trackerPage,tools:toolsPage,slides:slidesPage}[r]||home)(sub);
 if(mode==='edit'&&dlg.open)editor();
 $$('header nav a').forEach(a=>a.hash==='#'+r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(keep&&document.getElementById(keep))document.getElementById(keep).focus({preventScroll:true});
}
let jumpTo=null;
addEventListener('hashchange',()=>{if(dlg.open)dlg.close();if(location.hash.startsWith('#master'))query='';draw();const el=jumpTo&&document.getElementById('b-'+jumpTo);jumpTo=null;if(el)el.scrollIntoView();else scrollTo(0,0);main.focus({preventScroll:true})});
async function busy(b,fn){const t=b.textContent;b.disabled=true;b.textContent='Preparing…';try{await fn()}catch(e){say(e.message||'That file could not be made. Try again.')}b.disabled=false;b.textContent=t}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b){if(!e.target.closest('.menu'))$$('.menu[open]').forEach(m=>m.open=false);if(e.target===dlg)dlg.close();return}
 const d=b.dataset,s=session();
 if(/^tk/.test(d.a)&&d.a!=='tkword')return toolClick(d);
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
 if(t.dataset.tkc){const l=toolState(toolAt)[t.dataset.tkc]||[];setTool(toolAt,t.dataset.tkc,t.checked?[...l,t.value]:l.filter(x=>x!==t.value));$('#tout').innerHTML=toolOut()}
 else if(t.dataset.tk&&(t.dataset.full!==undefined||t.type==='date')){setTool(toolAt,t.dataset.tk,t.value);if(t.dataset.tk==='need')setTool(toolAt,'support','0');drawTool()}
 else if(t.id==='reveal'){session().reveal=t.checked;save();say(t.checked?'Points will appear one click at a time.':'Each slide will show everything at once.')}
 else if(t.id==='a-sec'){addSec=t.value;adder();$('#a-sec').focus()}
 else if(t.classList.contains('min')){const v=Math.max(1,Math.min(60,Math.round(+t.value)||1));change(o=>{o.slides[+t.dataset.i].min=v})}
 else if(t.id==='s-title')change(o=>{o.title=t.value.replace(/\s+/g,' ').trim()||'Attendance session'});
 else if(t.id==='e-title')change(o=>{const x=o.slides[at],v=t.value.trim();if(!v||(!x.own&&[slideById[x.id].title,SD.design(clone(slideById[x.id])).title].includes(v))){if(!x.own)delete x.title}else x.title=v});
});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){query=t.value;drawRead()}else if(t.id==='sq'){slideQuery=t.value;drawGrid()}else if(t.dataset.tk&&t.dataset.full===undefined&&t.type!=='date'){setTool(toolAt,t.dataset.tk,t.value);$('#tout').innerHTML=toolOut()}else if(t.matches('#dlg [data-f],#dlg [data-w],#dlg [data-xl],#dlg [data-xv]'))applyEdits();else if(t.id==='e-note'){session().slides[at].note=t.value;save()}});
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
