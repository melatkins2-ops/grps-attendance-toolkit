/* What connects the master file to slides and sessions. Edit this file to change what a session includes. */
(()=>{
'use strict';
const M=window.MASTER,D=window.HUB_DATA,P=window.PLAYBOOK_DATA;
const plain=t=>t.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*/g,'');
const block=(sec,b)=>M.sections.find(s=>s.id===sec).blocks.find(x=>x.id===b);
const table=(sec,b)=>block(sec,b).items.find(i=>i.k==='table');

/* Slides made directly from tables in the master file: they change when the master file changes. */
D.slides.splice(D.slides.findIndex(s=>s.id==='equity')+1,0,{id:'equity-questions',title:'Whose attendance needs a closer look?',group:'data',bullets:['Which groups miss more school than others?','What do scholars and families say gets in the way?','Who can reach rides, health care and learning support?','Keep small groups private and look for system barriers.'],refs:[81,36],activity:''});
const T=[
 ['mt-roles','team','set-up-your-team','Who does what on the attendance team',0,9,null,'Ask each person to find their row and name one thing they already do well. Then ask which contribution is missing from your current meetings.','Listen for schools where the Family Support Specialist carries the whole list. The FSS is an essential member of the team, not the whole team.'],
 ['mt-meeting-1','team','a-working-attendance-team-meeting','A 55-minute team meeting: the first 25 minutes',0,3,'Validate the data before you discuss causes.','Have teams mark where their last meeting spent the most time, then compare it with this agenda.','Reading names is not the meeting. These 25 minutes should end with shared barriers on the table.'],
 ['mt-meeting-2','team','a-working-attendance-team-meeting','A 55-minute team meeting: the last 30 minutes',3,9,'Every decision leaves with an owner, a due date and an expected result.','Ask which of these three blocks your team usually runs out of time for.','The longest block belongs to matching supports. Schoolwide work gets its own 10 minutes.'],
 ['mt-levels','data','intro','Attendance categories and team response',0,9,'Act earlier when an urgent barrier is apparent.','Give teams three absence rates, such as 4%, 9% and 14%, and ask for the category and the first response.','Only satisfactory is on track. The categories describe risk; they do not explain why a scholar is absent.'],
 ['mt-reports-1','data','synergy-report-finder','Which Synergy report do I need? Part 1',0,5,'U-CHRON-027 names scholars. Keep it in Synergy; do not project or share it.','Start with the question, not the code. Ask each table for one question they need answered this month and have them find the row.','Daily reports fit most elementary and K–8 schools; period reports fit secondary schools. Confirm your setup and role access.'],
 ['mt-reports-2','data','synergy-report-finder','Which Synergy report do I need? Part 2',5,9,'Verify missing attendance before you draw conclusions.','Ask who in the building runs the missing-attendance report, and how often.','Data quality comes first: a pattern can come from missing entries. Raw exports are for secure use only.'],
 ['mt-conditions','prevention','four-positive-conditions-for-learning','Positive conditions: what to look for',0,9,null,'Assign one condition to each table. Ask for one piece of evidence a scholar would point to.','Push past programs. Look for routines scholars experience every day.'],
 ['mt-year-1','prevention','plan-across-the-year','Attendance across the year: summer to November',0,4,null,'Ask teams to star what they already do and circle one gap.','The weekly row is the one that slips. Ask who owns it.'],
 ['mt-year-2','prevention','plan-across-the-year','Attendance across the year: December to June',4,9,null,'Have teams put one item from this table on the calendar before they leave.','Spring attendance dips are predictable, so plan the support before the break, not after it.'],
 ['mt-causes-1','supports','uncover-the-barrier-before-selecting-the','Match the support: barriers and aversion',0,2,'Confirm the cause with those closest to it before you finalize a plan.','Cover the right column. Ask teams to propose a support for each cause, then compare.','Causes overlap. Treat the category as a starting point and confirm it with the scholar and family.'],
 ['mt-causes-2','supports','uncover-the-barrier-before-selecting-the','Match the support: disengagement and myths',2,9,'Confirm the cause with those closest to it before you finalize a plan.','Ask teams which of these two they see more often, and what evidence they have.','A belief about excused absences needs a conversation with verified numbers, not a warning.'],
 ['mt-action','supports','action-intervention','From action to intervention',0,9,'A referral counts when the service is connected and delivered.','Ask each team for one action from their own log and have them turn it into a designed intervention.','A call, letter, meeting or referral is a completed task. The intervention removes the barrier.'],
 ['mt-monitor','monitoring','what-to-monitor','Four things to monitor',0,9,null,'Pick one current support and ask which of the four rows the team can answer today.','Most teams can report reach. Quality and short-term outcome usually need a plan.'],
 ['mt-example','monitoring','example-monitor-a-targeted-support','Worked example: is the check-in working?',0,9,'Illustrative data only.','Read the first three rows, pause, and ask what decision the group would make.','Recent attendance improved to 5% absent while the year-to-date rate is still 11.7%. Look at both.'],
];
for(const [id,sec,b,title,from,to,foot,ask,listen] of T){
 const t=table(sec,b),rows=t.rows.slice(from,to).map(r=>r.map(plain));
 const refs=block(sec,b).items.filter(i=>i.k==='links').flatMap(i=>i.links);
 D.slides.push({id,title,group:sec,table:{head:t.head.map(plain),rows,foot},bullets:rows.map(r=>r.join(' | ')),links:refs,refs:[],activity:'',facilitator:[ask,listen]});
}
/* One slide per role, from the Playbook's role responsibilities. */
for(const r of P.ROLES)D.slides.push({id:'role-'+r.k,title:'Your part: '+r.name,group:'team',
 table:{head:['Tier','What you do'],rows:[['Tier 1: everyone',r.t1],['Tier 2: targeted',r.t2],['Tier 3: individualized',r.t3]].map(([a,b])=>[a,b.slice(0,3).join('. ')+'.']),foot:r.lead},
 bullets:[...r.t1,...r.t2,...r.t3],refs:[],activity:'',facilitator:['Give people two minutes to choose one responsibility they will strengthen this month.','Ask for the first step and who they need to talk to. '+r.lead]});

/* Every slide has one home in the master file. */
const MAP={
 team:{'set-up-your-team':['responsibility','mt-roles','team','leadership','pb-learn-team','pb-quiz-team',...P.ROLES.map(r=>'role-'+r.k)],
  'a-working-attendance-team-meeting':['agenda','mt-meeting-1','mt-meeting-2','burton-video'],'before-everyone-leaves':['closing','system-readiness'],
  'community-of-practice-2026-27':['cop','practice-pathway']},
 data:{intro:['district-goal','definition','tiers','mt-levels','attendance-measures','pb-learn-every-day','pb-quiz-every-day'],
  'synergy-report-finder':['reports','mt-reports-1','mt-reports-2'],
  'from-reports-to-a-problem-of-practice':['baseline','equity','equity-questions','data','pop','pb-learn-data','pb-quiz-data','category-movement','discipline-attendance','academics-attendance','pb-case-systems']},
 prevention:{'four-positive-conditions-for-learning':['conditions','mt-conditions','condition-safety','condition-belonging','condition-learning','condition-wellbeing','sel-competencies','sel-in-practice','restorative-circles'],
  'integrate-attendance-into-tier-1-pbis':['schoolwide','recognition','pb-learn-tier1-first','pb-quiz-tier1-first','pb-case-tardy','policy-alignment'],
  'plan-across-the-year':['calendar','mt-year-1','mt-year-2','attendance-milestones']},
 supports:{'uncover-the-barrier-before-selecting-the':['root','mt-causes-1','mt-causes-2','attendance-iceberg','match','pb-learn-root-cause','pb-quiz-root-cause','pb-case-transport','pb-case-academic','pb-case-housing','pb-case-safety'],
  'action-intervention':['action','mt-action','pb-learn-action-intervention','pb-quiz-action-intervention','scenario'],
  'move-from-targeted-to-individualized-sup':['tier2','tier3','pb-learn-wraparound','pb-quiz-wraparound','partner-access-map','collective-impact','pb-case-kssn','pb-case-district']},
 family:{'choose-the-right-grps-communication-tool':['outreach','pb-learn-same-day','pb-quiz-same-day','integrated-family-updates'],
  'a-caring-conversation':['voice','plan'],
  'when-more-than-communication-is-needed':['family-partnership-framework','family-learning','family-partnership-measures']},
 monitoring:{'what-to-monitor':['measure','mt-monitor','pb-learn-did-it-work','pb-quiz-did-it-work'],
  'example-monitor-a-targeted-support':['example','mt-example','pb-case-day10','pb-case-day20','pb-case-day30'],
  'schoolwide-continuous-improvement':['decision','pb-case-nonresponse']}};

/* Sessions. The number is how long the session must be before the slide is included: 1 = 15 minutes, 2 = 30, 3 = 60, 4 = 90. */
const R=s=>s.trim().split(/\s+/).map(x=>{const [id,n]=x.split(':');return [id,+n]});
const TOPICS=[
 {id:'basics',photo:'playground',cover:'playground',label:'Why attendance matters',short:'why attendance matters',name:'why attendance matters',title:'Why every day counts',r:R('definition:1 tiers:1 pb-quiz-every-day:2 district-goal:1 baseline:3 equity:4 attendance-measures:4 attendance-iceberg:3 conditions:2 schoolwide:3 pb-learn-tier1-first:4 pb-case-systems:3 responsibility:2 closing:1')},
 {id:'team',photo:'two',cover:'two',label:'Strong attendance teams',short:'attendance teams',name:'running a strong attendance team',title:'Running a strong attendance team',r:R('responsibility:1 mt-roles:2 pb-learn-team:3 pb-quiz-team:3 burton-video:3 agenda:1 mt-meeting-1:2 mt-meeting-2:2 data:3 pb-case-nonresponse:3 measure:4 decision:4 system-readiness:4 leadership:4 closing:1')},
 {id:'data',photo:'computer',cover:'computer',label:'Reading your data',short:'reading attendance data',name:'reading data and naming a problem of practice',title:'From reports to a problem of practice',r:R('district-goal:2 baseline:3 tiers:2 data:1 pb-quiz-data:3 mt-reports-1:2 mt-reports-2:4 equity:4 category-movement:4 pop:1 pb-case-systems:3 discipline-attendance:4 decision:4 closing:1')},
 {id:'prevention',photo:'move',cover:'hug',label:'Schoolwide prevention',short:'schoolwide prevention',name:'schoolwide prevention',title:'Schoolwide prevention: Tier 1 first',r:R('schoolwide:1 pb-learn-tier1-first:1 pb-quiz-tier1-first:2 conditions:2 condition-belonging:3 condition-safety:4 condition-learning:4 condition-wellbeing:4 restorative-circles:3 recognition:2 pb-case-tardy:3 mt-year-1:3 mt-year-2:3 closing:1')},
 {id:'supports',photo:'clipboard',cover:'orange',label:'Root causes and supports',short:'root causes and matched supports',name:'root causes and matched supports',title:'Root causes and matched supports',r:R('attendance-iceberg:3 root:1 pb-quiz-root-cause:2 action:1 pb-quiz-action-intervention:3 mt-causes-1:2 mt-causes-2:2 pb-case-transport:2 tier2:3 tier3:3 pb-case-academic:3 pb-case-housing:4 partner-access-map:4 plan:4 measure:4 closing:1')},
 {id:'family',photo:'talk',cover:'talk',label:'Family partnerships',short:'family partnerships',name:'family partnerships',title:'Partnering with families',r:R('voice:1 pb-learn-same-day:1 pb-quiz-same-day:2 outreach:2 root:3 pb-case-housing:3 plan:2 integrated-family-updates:3 scenario:3 family-partnership-framework:4 pb-case-nonresponse:4 family-learning:4 family-partnership-measures:4 closing:1')},
 {id:'monitoring',photo:'glasses',cover:'glasses',label:'Did it work?',short:'checking whether supports work',name:'checking whether supports work',title:'Did it work? Monitoring attendance supports',r:R('pb-learn-action-intervention:4 measure:1 mt-monitor:4 pb-learn-did-it-work:2 pb-quiz-did-it-work:3 example:2 pb-case-day10:3 pb-case-day20:3 pb-case-day30:4 decision:1 pb-case-nonresponse:3 pop:4 category-movement:4 closing:1')},
 {id:'cop1',photo:'lockers',cover:'lockers',label:'CoP 1',short:'CoP 1',name:'CoP 1: foundations and Tier 1',title:'CoP 1: Foundations and Tier 1',r:R('cop:2 definition:1 responsibility:1 data:1 mt-reports-1:3 pop:1 conditions:2 schoolwide:1 pb-learn-tier1-first:3 pb-quiz-tier1-first:3 burton-video:4 agenda:2 recognition:4 pb-case-systems:4 mt-year-1:4 closing:1')},
 {id:'cop2',photo:'lockers',cover:'lockers',label:'CoP 2',short:'CoP 2',name:'CoP 2: root causes and supports',title:'CoP 2: Root causes and supports',r:R('cop:3 attendance-iceberg:1 root:1 pb-quiz-root-cause:2 mt-causes-1:2 mt-causes-2:2 action:1 mt-action:3 tier2:2 tier3:3 match:3 pb-case-transport:3 pb-case-academic:4 partner-access-map:4 plan:4 closing:1')},
 {id:'cop3',photo:'lockers',cover:'lockers',label:'CoP 3',short:'CoP 3',name:'CoP 3: monitor, reflect and adjust',title:'CoP 3: Monitor, reflect and adjust',r:R('cop:2 data:1 pop:1 measure:2 mt-action:4 example:3 pb-case-day10:3 pb-case-day20:3 pb-case-day30:4 decision:1 pb-case-nonresponse:4 closing:1')},
 {id:'cop4',photo:'lockers',cover:'lockers',label:'CoP 4',short:'CoP 4',name:'CoP 4: results and next year',title:'CoP 4: Results and next year',r:R('cop:3 district-goal:1 data:2 measure:1 decision:2 system-readiness:3 policy-alignment:4 leadership:3 practice-pathway:4 mt-year-1:2 mt-year-2:2 calendar:4 closing:1')}];
const AUDIENCES=[['all','all school staff','responsibility'],['teams','school attendance teams','mt-roles'],['principal','principals','role-principal'],['teacher','teachers','role-teacher'],['fss','Family Support Specialists','role-fss'],['secretary','school secretaries','role-secretary'],['kssn','KSSN coordinators','role-kssn'],['district','district staff','role-district']].map(([id,name,slide])=>({id,name,slide}));

/* Which session each tracker initiative leads to. The first match wins. */
const PLANS=[[/^Community of Practice/,'cop3','teams',90],[/Synergy Analytics/,'data','teams',60],[/PBIS\+/,'prevention','teams',30],[/Positive Conditions/,'prevention','all',60],[/^Secretary/,'data','secretary',30],[/how to run an attendance team/,'team','teams',30],[/^Communications toolkit/,'family','all',30],[/leadership routines/,'data','principal',30],[/^CoP 1/,'cop1','teams',90],[/^CoP 2/,'cop2','teams',90],[/^CoP 3/,'cop3','teams',90],[/^CoP 4/,'cop4','teams',90],[/December CoP/,'supports','teams',60],[/data review|data reporting/i,'data','district',60],[/messaging|family engagement/i,'family','all',30],[/barriers$/i,'supports','district',30],[/multi-tiered team/i,'team','teams',60],[/ownership/i,'team','principal',30],[/wraparound|community outreach/i,'supports','kssn',60],[/resource allocation/i,'team','district',30]];
window.RECIPES={MAP,TOPICS,AUDIENCES,PLANS,plain};
})();
