/* Our numbers: the team's latest rates, entered once and used on every matching slide. Saved in this browser; a link carries them to teammates. */
(()=>{
'use strict';
const SD=window.SlideDesign,slides=Object.fromEntries(window.HUB_DATA.slides.map(s=>[s.id,s])),KEY='grps-attendance-numbers';
/* f: the slide's own field names. on: the slides that use them. text: extra lines the team can write. */
const GROUPS=[
 {id:'grades',t:'High school, by grade',f:['g9','g10','g11','g12'],on:['hs-grades'],period:1},
 {id:'bands',t:'Chronic absence by grade band',f:['k5','middle','high','district'],names:{district:'District, or your whole school (%)'},on:['baseline','data'],period:1},
 {id:'point',t:'This year and last year at the same point',f:['last','current'],on:['data'],nosrc:1,tip:'Fill in both, or leave both blank.'},
 {id:'goal',t:'Our goal',f:['actual','target'],on:['district-goal'],labels:['Label for the starting point','Label for the goal']},
 {id:'groups',t:'Scholar groups',f:['lunch','otherLunch','african','multi'],on:['equity'],period:1,tip:'Use groups of 10 scholars or more, so no one can be identified.'},
 {id:'ontrack',t:'Ninth graders on track for credits',f:['end','y1','y2','y3','y4','y5'],on:['hs-ontrack'],tip:'When you change the latest year, move each earlier rate down one box.'},
 {id:'year',t:'School days in the year',f:['enrolled'],on:['definition','tiers'],nosrc:1}
].filter(g=>g.on.every(id=>slides[id]&&SD.schemas[id]));
const byId=Object.fromEntries(GROUPS.map(g=>[g.id,g]));
const field=(g,k)=>{for(const id of g.on){const f=SD.schemas[id].find(x=>x.key===k);if(f)return f}};
const first=g=>SD.LOOK[g.on[0]](Object.fromEntries(SD.schemas[g.on[0]].map(f=>[f.key,f.value])))[1];
const tidy=(t,n=80)=>String(t??'').replace(/[<>]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
/* what the slides say before anyone changes them */
const builtIn=g=>{const o=first(g),v=Object.fromEntries(g.f.map(k=>[k,field(g,k).value]));if(g.period)v.context=field(g,'context').value;if(g.labels)g.labels.forEach((_,i)=>v['l'+i]=o.rows[i][0]);if(!g.nosrc)v.src=(o.src||'').replace(/^Source: |\.$/g,'');return v};
let mine={};
const get=g=>({...builtIn(g),...(mine[g.id]||{})});
/* New figures cannot keep the old source or time period. */
const changed=(g,x)=>{const b=builtIn(g);return g.f.some(k=>x[k]!==b[k])};
const stale=id=>{const g=byId[id],x=mine[id],b=builtIn(g);if(!x||!changed(g,x))return [];return [g.period&&x.context===b.context&&'the time period',!g.nosrc&&(!x.src||x.src===b.src)&&'the source'].filter(Boolean)};
/* one slide can draw on two groups */
function valuesFor(id,from){const v=Object.fromEntries(SD.schemas[id].map(f=>[f.key,f.value]));for(const g of GROUPS)if(g.on.includes(id)&&from[g.id]){const x={...builtIn(g),...from[g.id]};if(g.period&&changed(g,x)&&x.context===builtIn(g).context)x.context='Team-entered figures';for(const k of [...g.f,...(g.period?['context']:[])]){const f=SD.schemas[id].find(z=>z.key===k);if(f)v[k]=f.type==='text'?tidy(x[k],f.max):x[k]}}return v}
function apply(){const team={};for(const id of new Set(GROUPS.flatMap(g=>g.on))){const own=GROUPS.filter(g=>g.on.includes(id)&&mine[g.id]);if(!own.length)continue;const src=own.find(g=>!g.nosrc),x=src&&get(src);team[id]={values:valuesFor(id,mine),src:x&&!(changed(src,x)&&x.src===builtIn(src).src)?tidy(x.src):'',labels:src?.labels?src.labels.map((_,i)=>x['l'+i]):null}}SD.setTeam(team)}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mine));return true}catch{return false}};
/* raw holds what was typed. Throws a plain message when a number cannot be used. */
function set(id,raw,store=true){const g=byId[id];if(!g)return false;const b=builtIn(g),v={};
 for(const k of g.f){const f=field(g,k),a=raw[k];if(a===''||a==null){if(!f.optional)throw Error('Enter '+f.label.toLowerCase()+'.');v[k]=null}else v[k]=Number(a)}
 for(const k of ['context','src','l0','l1'])if(k in b)v[k]=tidy(raw[k],k==='context'?44:k==='src'?80:30)||(k==='src'?'':b[k]);
 const next={...mine};if(Object.keys(b).every(k=>v[k]===b[k]))delete next[id];else next[id]=v;
 for(const s of g.on){const clean=SD.validateData({...slides[s],visualKind:s},valuesFor(s,{...next,[id]:v}));if(next[id])for(const k of g.f)if(k in clean)next[id][k]=clean[k]}
 mine=next;apply();return store?keep():true}
const reset=id=>{if(id)delete mine[id];else mine={};apply();keep()};
const pack=()=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(mine)))).replace(/\+/g,'-').replace(/\//g,'~').replace(/=+$/,'');
function unpack(t){const x=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/~/g,'/')),c=>c.charCodeAt(0))));const was=mine;let n=0;mine={};try{for(const g of GROUPS)if(x&&typeof x[g.id]==='object'&&x[g.id]){set(g.id,x[g.id],false);n++}if(!n)throw Error('empty')}catch(e){mine=was;apply();throw e}keep();return {n,was}}
const put=x=>{mine=x;apply();keep()};
try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');for(const g of GROUPS)if(x?.[g.id])try{set(g.id,x[g.id],false)}catch{}}catch{}
window.NUMBERS={GROUPS,stale,byId,field,get,set,reset,own:id=>id?!!mine[id]:Object.keys(mine).length>0,pack,unpack,put,slides:id=>GROUPS.filter(g=>g.on.includes(id))};
})();
