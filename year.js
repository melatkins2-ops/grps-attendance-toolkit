/* The school year. The toolkit moves to the next year by itself on July 1.
   When the board approves a calendar, add it to KNOWN below (or enter it on the site under The year, School year dates). */
(()=>{
'use strict';
const P=window.PLAYBOOK_DATA,KEY='grps-attendance-years';
const pad=n=>String(n).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),at=s=>new Date(s+'T12:00:00');
const add=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)};
const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!isNaN(at(s))&&iso(at(s))===s;
const label=y=>y+'–'+String(y+1).slice(2);
const startOf=s=>{const [y,m]=s.split('-').map(Number);return m>=7?y:y-1};
const COPS=['CoP 1: Foundations and Tier 1','CoP 2: Root causes and supports','CoP 3: Monitor, reflect and adjust','CoP 4: Results and next year'];
const KNOWN={2026:{first:'2026-08-24',last:'2027-06-04',closed:P.CLOSED,cops:['2026-10-06','2026-12-08','2027-02-16','2027-04-13'],moments:P.MOMENTS}};
/* holidays that follow a rule every year */
const nth=(y,m,wd,n)=>{const d=new Date(y,m-1,1,12);d.setDate(1+(wd-d.getDay()+7)%7+(n-1)*7);return iso(d)};
const lastMon=(y,m)=>{const d=new Date(y,m,0,12);d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
const holidays=y=>{const t=nth(y,11,4,4);return [nth(y,9,1,1),t,add(t,1),y+'-12-24',y+'-12-25',y+'-12-31',(y+1)+'-01-01',nth(y+1,1,1,3),lastMon(y+1,5)]};
let mine={};try{mine=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
const clean=v=>v&&valid(v.first)&&valid(v.last)&&v.first<v.last&&startOf(v.first)===startOf(v.last)?{first:v.first,last:v.last,closed:[...new Set((v.closed||[]).filter(valid))].filter(d=>d>v.first&&d<v.last).sort(),cops:[0,1,2,3].map(i=>valid(v.cops?.[i])?v.cops[i]:'')}:null;
const has=y=>!!(clean(mine[y])||KNOWN[y]);
function get(y){const m=clean(mine[y]);if(m)return {...m,own:true};if(KNOWN[y])return KNOWN[y];return {first:'',last:'',closed:holidays(y),cops:['','','',''],guess:true}}
const set=(y,v)=>{const c=clean({...v});if(!c||startOf(c.first)!==y)return false;mine[y]=c;try{localStorage.setItem(KEY,JSON.stringify(mine))}catch{}return true};
const reset=y=>{delete mine[y];try{localStorage.setItem(KEY,JSON.stringify(mine))}catch{}};
const now=()=>startOf(iso(new Date()));
const weekend=s=>at(s).getDay()%6===0;
const open=(s,y)=>!weekend(s)&&!y.closed.includes(s)&&(y.guess||(s>=y.first&&s<=y.last));
const nextOpen=(from=iso(new Date()))=>{const y=get(startOf(from));let s=from;if(!y.guess){if(s<y.first)return y.first;if(s>y.last){const n=get(startOf(from)+1);return n.first||s}}for(let i=0;i<60&&!open(s,y);i++)s=add(s,1);return s};
/* counts school days after a start date; '' means the school year ends first */
function schoolDay(start,n){if(!valid(start))return '';const y=get(startOf(start));if(!y.guess&&(start<y.first||start>y.last))return '';let s=start;for(let i=0,k=0;i<n;k++){if(k>300)return '';s=add(s,1);if(!y.guess&&s>y.last)return '';if(y.guess&&s>(startOf(start)+1)+'-06-15')return '';if(open(s,y))i++}return s}
const nice=s=>at(s).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
/* reminders for any year, worked out from its dates */
function moments(y){
 if(!has(y))return [];const v=get(y);if(v.moments&&!v.own)return v.moments;
 const all=['principal','teacher','fss','secretary','kssn','district'],m=[],put=(d,kind,t,txt,roles=all)=>d>=v.first&&d<=v.last&&m.push({d,kind,t,txt,roles});
 const back=s=>{do s=add(s,-1);while(s>v.first&&!open(s,v));return s},fwd=s=>{while(s<v.last&&!open(s,v))s=add(s,1);return s};
 put(v.first,'family','Start the "every day counts" message','Welcome every family and share the Strive for Less Than 5 goal in the first week.');
 put(fwd(y+'-09-01'),'cheer','Attendance Awareness Month','September is national Attendance Awareness Month. Launch a grade-level challenge.');
 put(fwd(nth(y,9,1,3)),'team','First Attendance Team meeting with data','Look schoolwide after the first weeks. Who has already missed 2 or more days?');
 put(fwd(y+'-10-01'),'team','September early warning','Start outreach with scholars who missed several days in September.');
 put(fwd(nth(y,11,1,3)),'team','November team meeting','Check October’s schoolwide move. Look by grade and group.');
 put(fwd((y+1)+'-01-20'),'team','Semester 1 review','Compare semester 1 by grade and group. Did the schoolwide moves and plans change attendance?');
 put(fwd((y+1)+'-02-01'),'team','Plan for the spring slump','Attendance dips around spring break. Plan a day scholars won’t want to miss and a family message.');
 put(fwd(nth(y+1,2,1,4)),'team','February team meeting','Recheck who is close to 10% and 20%.');
 put(fwd(nth(y+1,4,1,3)),'team','April team meeting','Which grades can still reach the goal? Plan May recognition.');
 put(fwd(lastMon(y+1,4)),'family','Kindergarten roundup: talk attendance','Share why every day counts in kindergarten with incoming families.');
 put(fwd(nth(y+1,5,1,1)),'cheer','Mental Health Awareness Month','Connect attendance to belonging and wellness.');
 put(fwd(nth(y+1,5,1,2)),'team','Plan next year’s attendance calendar','Map next year’s activities, leads and measures.');
 put(back(add(v.last,-3)),'cheer','Celebrate improved attendance','Recognize scholars who improved, not only perfect attendance.');
 put(v.last,'team','Year-end review and next year’s plan','What worked schoolwide? What will you strengthen next year?');
 const seen=new Set();for(const c of v.closed){if(seen.has(c))continue;let e=c,n=0;while(e<v.last&&!open(e,v)){seen.add(e);if(!weekend(e))n++;e=add(e,1)}const before=back(c),b=n>2;
  put(back(before),'family',(b?'Before the break that starts ':'Before no school on ')+at(c).toLocaleDateString('en-US',{month:'short',day:'numeric'}),'Remind families that school is open through '+nice(before)+' and starts again '+nice(e)+'.');
  if(b)put(e,'welcome','Welcome back','Same-day contact with anyone absent on the first day back.')}
 return m.sort((a,b)=>a.d<b.d?-1:1);
}
const cops=y=>get(y).cops.map((d,i)=>[COPS[i],d,'CoP '+(i+1)]).filter(c=>c[1]);
/* a link that carries the dates, so the whole team can use them */
const pack=y=>{const v=get(y);return [y,v.first,v.last,v.closed.join(','),v.cops.join(',')].join('_')};
const unpack=t=>{const [y,first,last,closed,c]=decodeURIComponent(t).split('_');return {y:+y,v:{first,last,closed:(closed||'').split(','),cops:(c||'').split(',')}}};
window.YEAR={label,now,startOf,get,set,has,reset,schoolDay,nextOpen,moments,cops,COPS,holidays,pack,unpack,valid,iso};
})();
