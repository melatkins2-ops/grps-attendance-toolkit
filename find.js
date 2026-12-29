/* Search used on every page. It ignores small words, matches word families and knows everyday words for the same thing.
   To teach it another word, add it to a line in SAME. */
(()=>{
'use strict';
const SAME=['bus buses ride rides transportation transport car carpool walk walking commute','sick sickness ill illness health medical doctor nurse flu asthma','parent parents family families caregiver guardian mom dad home','late lateness tardy tardies tardiness','skip skipping skips truant truancy cutting ditch unexcused','homeless homelessness housing shelter eviction mckinney','mentor mentoring mentors check-in check-ins adult connection relationship','letter letters message messages text texts email call calls phone script outreach communication','flyer flyers poster posters handout handouts pdf print tips','agenda agendas meeting meetings','training pd workshop session cop practice','teacher teachers classroom instructor staff','secretary secretaries clerk office','principal principals administrator leader leadership','fss specialist specialists','kssn community partner partners agency','student students scholar scholars kid kids child children','teen teens teenager ninth 9th freshman freshmen senior seniors secondary high-school credit credits graduation graduate','kindergarten preschool pre-k prek','reward rewards incentive incentives recognition award awards certificate certificates celebrate','anxiety anxious avoidance refusal aversion bullying safety safe','bored boring disengaged disengagement engagement engaging pointless','report reports synergy data dashboard chart numbers','plan plans planning goal goals','spanish español espanol translation translate language languages','newcomer newcomers el ell multilingual immigrant','suspension suspensions suspended discipline behavior','video videos watch','holiday holidays vacation break breaks winter spring thanksgiving'].map(l=>l.split(' '));
const SKIP=new Set('a an the of for to in on at is are be do does i we my our your how what when where who why with and or from about can need want new get find make show me it this that some any help'.split(' '));
const stem=w=>w.length<5?w:w.replace(/(ies)$/,'y').replace(/(ing|ed|es|s)$/,'');
const words=q=>{const a=String(q||'').toLowerCase().replace(/[“”"?!.,;:()]/g,' ').split(/\s+/).filter(Boolean),b=a.filter(w=>!SKIP.has(w));return b.length?b:a};
/* each word becomes the list of things that count as a match for it */
const family=w=>{const s=stem(w),g=SAME.filter(l=>l.some(x=>x===w||stem(x)===s)).flat();return [...new Set([s,...g.map(stem)])]};
const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const test=t=>new RegExp('(^|[^a-z0-9])'+esc(t)+(t.length<4?'s?([^a-z0-9]|$)':''),'i');
function make(q){const w=words(q).map(x=>[test(stem(x)),family(x).map(test)]);
 /* 2 points for the word itself, 1 for a related word */
 const score=t=>{t=String(t).toLowerCase();let n=0,all=w.length>0;for(const [own,rel] of w){if(own.test(t))n+=2;else if(rel.some(r=>r.test(t)))n+=1;else all=false}return {n,all}};
 /* everything that has every word; if nothing does, the closest */
 const pick=(list,text,title=()=>'')=>{const r=list.map((x,i)=>({x,i,...score(text(x)),h:score(title(x)).n})).filter(r=>r.n);const by=(a,b)=>b.h-a.h||b.n-a.n||a.i-b.i;const every=r.filter(z=>z.all).sort(by),top=Math.max(0,...r.map(z=>z.n));return {exact:every.map(z=>z.x),near:r.filter(z=>z.n>=Math.max(1,top-1)).sort(by).map(z=>z.x)}};
 return {pick,empty:!w.length}}
window.FIND={make,words};
})();
