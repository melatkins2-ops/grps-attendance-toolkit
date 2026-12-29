/* High school: its slides, session, sources and Word tools. Everything about grades 9–12 that is new lives in this file. */
(()=>{
'use strict';
const D=window.HUB_DATA,P=window.PLAYBOOK_DATA,SD=window.SlideDesign,R=window.RECIPES;
D.sources.push(
 {id:301,title:'What Matters for Staying On-Track and Graduating in Chicago Public High Schools',url:'https://consortium.uchicago.edu/sites/default/files/2018-10/07%20What%20Matters%20Final.pdf',category:'High school',description:'UChicago Consortium, 2007. Ninth-grade attendance, course failure and graduation.'},
 {id:302,title:'Preventable Failure: Improvements in High School Graduation Rates',url:'https://consortium.uchicago.edu/sites/default/files/2021-09/The%20Preventable%20Failure-Sep2021-Consortium.pdf',category:'High school',description:'UChicago Consortium. What happened when high schools focused on ninth graders staying on track.'},
 {id:303,title:'Bright Spots: Improving High School Student Attendance in Connecticut',url:'https://portal.ct.gov/-/media/sde/chronic-absence/brightspotsctreport2023final.pdf',category:'High school',description:'Attendance Works, October 2023. What seven high schools did.'});
const add=(id,title,bullets,facilitator,refs=[],more={})=>D.slides.push({id,title,group:'High school',bullets,refs,activity:'',facilitator,...more});
const look=(id,fn)=>{SD.LOOK[id]=fn};
SD.schemas['hs-grades']=[9,10,11,12].map((g,i)=>({key:'g'+g,label:'Grade '+g+' (%)',value:[35.1,40,40,53.2][i],type:'number',min:0,max:100,step:.1,optional:true})).concat({key:'context',label:'School and time period',value:'First marking period 2026–27, not a full year',type:'text',max:60});

/* ---------- slides ---------- */
add('hs-grades','Seniors miss the most school',['First marking period, 2026–27: grade 9, 35.1%; grade 10, 40.0%; grade 11, 40.0%; grade 12, 53.2%.','Compare with the same point last year, not with a full-year rate.'],
 ['Ask people to guess the order before you show the chart. Then ask what is different about senior year.','These are first marking period rates, August 24 to October 23, 2026. Many more scholars are at risk, at 5% to under 10%. A small push now can keep them out of these bars.'],[],{dated:true});
look('hs-grades',v=>{const r=[9,10,11,12].map(g=>['Grade '+g,v['g'+g],'g'+g]),t=r.filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1])[0]||r[3],n={9:'Ninth graders',10:'Tenth graders',11:'Juniors',12:'Seniors'}[t[0].slice(6)];return ['bars',{t:n+' miss the most school',big:t[1]==null?'':Number(t[1].toFixed(1))+'%',text:'of '+n.toLowerCase()+' were chronically absent.',rows:r,note:v.context+'.',src:'Source: GRPS District DATT, August 24–October 23, 2026.'}]});

add('hs-different','What changes in high school',['Periods: a scholar can be at school and still miss a class.','Credits: missed class time puts credit and graduation at risk.','Life: jobs, siblings and rides compete with first hour.','Voice: scholars make more of the decision themselves.'],
 ['Ask each table which of the four they see most in their building, and how they know.','Elementary strategies aim at the family’s morning. In high school the scholar is a partner in the plan from the first conversation.'],[303]);
look('hs-different',()=>['cols',{t:'What changes in high school',items:[['Periods','At school, but missing a class'],['Credits','Missed class time puts credit at risk'],['Life','Jobs, siblings and rides compete with first hour'],['Voice','Scholars make more of the decision']],note:'The scholar is a partner in the plan.'}]);

add('hs-one-class','One missed hour a week adds up',['Missing one class once a week is 18 of about 90 class meetings in a semester: 20%.','A daily total can hide it. Check attendance by period.'],
 ['Ask: would our team notice this scholar today? Which report would show it?','The figure assumes a class that meets every day for an 18-week semester. On a block schedule each missed class counts for more.'],[303]);
SD.schemas['hs-one-class']=[['missed','Classes missed each week',1,1,10],['meets','Times the class meets each week',5,1,10],['weeks','Weeks in the semester',18,1,40]].map(([key,label,value,min,max])=>({key,label,value,type:'number',min,max,step:1}));
look('hs-one-class',v=>{const n=v.meets*v.weeks,k=v.missed*v.weeks;return ['days',{t:(v.missed===1?'One missed hour':v.missed+' missed hours')+' a week adds up',big:Math.round(k/n*100)+'%',text:'of a class, gone. That is '+k+' of about '+n+' class meetings in a semester.',n,k,note:'A daily total can hide it. Check attendance by period.'}]});

add('hs-ninth','Ninth grade sets the path',['Chicago: 81% of ninth graders who were on track graduated in four years. For those off track, it was 22%.','Course attendance was eight times more predictive of failing a ninth-grade class than eighth-grade test scores.'],
 ['Ask who in your building sees ninth-grade attendance and grades side by side, and how often.','These are Chicago scholars who started ninth grade in 2005. The study shows a strong link, not proof of a cause. A related study found that attendance predicted failing a ninth-grade class far better than eighth-grade test scores did.'],[302,301],{research:true});
look('hs-ninth',()=>['bars',{t:'Ninth grade sets the path',big:'81%',text:'of ninth graders who were on track for credits graduated in four years. For those off track, it was 22%.',series:'Graduated in four years (%)',hot:1,rows:[['On track in grade 9',81],['Off track in grade 9',22]],note:'Chicago scholars who started grade 9 in 2005.',src:'Source: UChicago Consortium.'}]);

add('hs-ontrack','Our ninth graders are more on track',['GRPS ninth graders on track by the end of the year: 80.3% in 2022, 83.1%, 80.3%, 84.9%, and 88.9% in 2026.','On track means at least 4.5 credits by the end of ninth grade.'],
 ['Ask what GRPS high schools did together to move this number. Which of those habits could work for attendance?','On track means at least 4.5 credits by the end of ninth grade. Quick checks on grades, retakes, missing work and early support are part of this work. Attendance can use the same rhythm.'],[],{dated:true});
SD.schemas['hs-ontrack']=[{key:'end',label:'Latest year',value:2026,type:'number',min:2020,max:2060,step:1},...[80.3,83.1,80.3,84.9,88.9].map((value,i)=>({key:'y'+(i+1),label:['Four years before (%)','Three years before (%)','Two years before (%)','The year before (%)','Latest year (%)'][i],value,type:'number',min:0,max:100,step:.1,optional:true}))];
look('hs-ontrack',v=>{const rows=[1,2,3,4,5].map(i=>[String(v.end-5+i),v['y'+i],'y'+i]),has=rows.filter(r=>r[1]!=null),a=has[0],z=has.at(-1)||rows[4],up=has.length>1&&z[1]>a[1];return ['bars',{t:up?'Our ninth graders are more on track':'Ninth graders on track for credits',big:z[1]==null?'':Number(z[1].toFixed(1))+'%',text:'of our ninth graders finished '+z[0]+' with at least 4.5 credits'+(has.length>1?(z[1]>a[1]?', up from ':z[1]<a[1]?', down from ':', the same as ')+Number(a[1].toFixed(1))+'% in '+a[0]:'')+'.',series:'On track for credits (%)',hot:rows.indexOf(z),rows,note:'',src:'Source: GRPS Board of Education ENDS Data Dive, November 6, 2026.'}]});

add('hs-ninth-steps','Five steps for ninth graders',['Check marking period grades in real time.','Run the On Track Report in Synergy and use it to decide who needs help.','Help scholars retake quizzes and unit tests.','Make sure every assignment is turned in.','Offer support early: study table, time with teachers, after-school help.'],
 ['Ask teams which of the five already happens on a schedule, and which happens only when someone remembers.','Choose one step to start in the next two weeks. Name who does it and when. The Ninth-grade team check in High school tools has a page for tracking all five.']);
look('hs-ninth-steps',()=>['steps',{t:'Five steps for ninth graders',items:[['Grades','Check marking period grades in real time'],['On track','Run the On Track Report and use it to decide who needs help'],['Retakes','Work with scholars on quiz and unit test retakes'],['Missing work','Make sure every assignment is turned in'],['Early help','Study table, teacher time or after-school help']],note:'Do these while there is still time to change the grade.'}]);

add('hs-look','Four questions a daily total cannot answer',[],
 ['Give each table one question. Have them name who runs the report and when.','ATP reports use period attendance and show scholar names. Keep them in Synergy. Bring counts, not names, to a full staff meeting.'],[],
 {table:{head:['The question','Where to look','What to do with it'],rows:[['Which hour is missed most?','ATP408','Count absences by hour, then ask why'],['Which classes have the most scholars at risk?','U-CHRON-032','Offer those teachers support first'],['Which hour does this scholar miss?','ATP201','Bring it to the scholar conversation'],['Who is close to losing credit?','On Track Report','Review it next to attendance']],foot:'Reports with scholar names stay in Synergy.'}});

add('hs-causes','What scholars might tell us',['“I work late” or “I take care of my family”: review the schedule and plan for first hour.','“I’m too far behind”: a plan to pass this class, and credit recovery if needed.','“Nobody notices”: one adult who checks in.','“I don’t see the point”: connect school to a next step they choose.'],
 ['Read one quote at a time and ask what you would offer before you show the right side.','These quotes are examples, not data. Replace them with what your own scholars say after a focus group.'],[303]);
look('hs-causes',()=>['pairs',{t:'What scholars might tell us',heads:['What we might hear','What could help'],rows:[['“I work late.” “I have my siblings.”','A counselor reviews the schedule and plans for first hour'],['“I’m too far behind.”','A plan to pass this class, and credit recovery if needed'],['“Nobody notices.”','One adult who checks in and follows up'],['“I don’t see the point.”','A pathway, class or job goal the scholar chooses']]}]);

add('hs-tiers','Three tiers in a high school',[],
 ['Have teams mark one move they already do well and one they will add this semester.','Counselors and social workers are often missing from attendance teams. Ask who can bring credit and schedule information to the meeting.'],[303],
 {table:{head:['Tier','What it can look like','Who can lead'],rows:[['Tier 1: everyone','An adult greets scholars at the door, advisory checks in after every absence, and scholars see their own attendance and credits','Principal, teachers, advisory'],['Tier 2: a shared barrier','A first-hour group, a ninth-grade team review, or a senior graduation check-in','Attendance team, counselor'],['Tier 3: one scholar','One plan for attendance, credits, work and family needs','FSS, counselor, KSSN where assigned']],foot:'Start with the strategy that reaches the most scholars.'}});

add('hs-by-grade','Each grade needs something different',[],
 ['Assign one grade to each table. Ask what they would add for their own building.','Look at your own data first. The hardest grade in your school may not match the district.'],[303],
 {table:{head:['Grade','Watch for','A move to try'],rows:[['9','New building, first failed class','Review grades and attendance together every two weeks'],['10','Less attention after ninth grade','Keep the same advisory adult and check credits early'],['11','Work hours, heavier classes','Link attendance to a career pathway or college plan'],['12','Jobs, or feeling finished','Meet one on one about credits left and the plan after graduation']],foot:'Check which grade needs the most support in your building.'}});

add('hs-bright','High schools that turned it around',[],
 ['Ask what these schools have in common. Listen for a regular meeting, advisory and an adult who follows up.','These are Connecticut high schools. The earlier years include the pandemic, and several things changed at once, so do not credit one strategy.'],[303],
 {research:true,table:{head:['High school','Chronic absence','What they did'],rows:[['Bassick','44.9% to 32.2%, 2019–20 to 2021–22','Advisory teachers are the first to contact families after an absence'],['Naugatuck','42% to 24.9%, 2020–21 to 2021–22','The attendance team meets weekly, and advisory meets every Monday'],['Bristol Central','17.1% in 2021–22','An on-track coordinator focuses on ninth and tenth graders']],foot:'Source: Attendance Works, Bright Spots in Connecticut, 2023.'}});

add('hs-voice','Ask the scholars who miss the most',['“What would make you want to be here first hour?”','Invite 8 to 10 scholars, including some who miss a lot.','Listen and take notes. Do not defend or correct.','Tell them one thing you changed within two weeks.'],
 ['Try the question with a partner. One person answers as a scholar and the other may only ask “tell me more.”','The focus group guide in High school tools has the invitation, questions and notes page. Follow building safety procedures if a scholar shares a safety concern.'],[303]);
look('hs-voice',()=>['quote',{lab:'Ask the scholars who miss the most',t:'“What would make you want to be here first hour?”',photo:'teen',alt:'A smiling high school scholar in the library',items:['Invite 8 to 10 scholars, including some who miss a lot','Listen and take notes. Do not defend or correct','Share one change you made within two weeks']}]);

add('hs-way-back','A warning or a way back?',['A warning: “You have too many absences.” The barrier is still there.','A way back: “Here is how you can still pass.” A plan, an adult and a date.'],
 ['Have teams bring one letter or script they use now and rewrite its first two sentences.','The current GRPS rule allows no more than 12 absences per class each semester. A scholar who misses one hour a week reaches 18. Agree on what your school tells a scholar at 4, 8 and 12 absences, and who has that conversation.'],[303]);
look('hs-way-back',()=>['vs',{left:['A warning','mail','“You have too many absences.”','The barrier is still there.'],right:['A way back','route','“Here is how you can still pass.”','A plan, an adult and a date.'],note:'Tell scholars how to recover before they reach the limit.'}]);

const quiz=(id,title,q,choices,ans,why)=>{P.LESSONS.push({id,q:[q,choices,ans,why]});add(id,title+' – knowledge check',[q,...choices],undefined,[],{studioKind:'quiz',studioLabel:'8-minute micro-lesson',activity:`Have participants vote before revealing the answer. Correct: ${choices[ans]}. ${why}`});delete D.slides.at(-1).facilitator};
quiz('hs-quiz-hour','Present, but missing class','A tenth grader has 93% daily attendance but misses first hour twice a week. What comes first?',['Nothing yet. Daily attendance is above 90%','Look at attendance by period and ask about mornings','Send the attendance letter'],1,'The daily rate hides two missed classes a week. The scholar can tell you why.');
quiz('hs-quiz-senior','A senior near the finish','A senior needs two credits, works until midnight and misses mornings. Which is the intervention?',['A reminder about graduation requirements','A meeting with the family about absences','A schedule and credit plan with the counselor, checked every week'],2,'It changes the barrier, has an owner and gets checked. The other two are actions.');

const cases=(id,title,label,q,items,debrief)=>add(id,title,[q,...items],['Fictional practice: give groups 3–5 minutes. '+items.join(' '),'Debrief: '+debrief,'Have each group state its owner, planned review date, delivery measure and outcome measure.'],[],{studioKind:'case',studioLabel:'FICTIONAL CASE · '+label,activity:'Debrief: '+debrief});
cases('hs-case-senior','The senior who works nights','Counselor / FSS','A senior closes at a restaurant four nights a week and helps with rent. She has missed 14 of 40 first hours and needs that class to graduate.',['What does she need from us that a letter cannot give?','Which schedule or credit options could we offer?','Who checks in each week, and on what?'],'Confirm her work hours and what the family depends on. Have the counselor review schedule and credit options. Name one adult for a weekly check on first hour and the class grade.');
cases('hs-case-ninth','A strong start that slips','Ninth-grade team','A ninth grader missed one day in September and five in October. He is failing two classes and has stopped going to practice.',['What changed, and who could ask him?','What can we do in the next five school days?','How will we see grades and attendance together?'],'Six absences early in the year is already a pattern. Have an adult he trusts ask what changed. Pair a plan to pass both classes with a daily check-in, and review it in two weeks.');
cases('hs-case-credits','Too far behind to catch up?','Attendance team','A sophomore is three credits behind. She comes most days but leaves after lunch. She says there is no point in staying.',['What is confirmed, and what is still a guess?','What would show her a way to graduate?','What will tell us that afternoons are improving?'],'Check attendance by period and ask about lunch and afternoon classes. Map a realistic path to graduation, including credit recovery. Track afternoon attendance and credits earned.');

add('hs-30-days','Your first 30 days',['Week 1, look: attendance by grade and by period.','Week 2, listen: a focus group with scholars.','Week 3, start: one support for one shared barrier.','Week 4, check: was it delivered, and what changed?'],
 ['Have teams put all four dates on the calendar before they leave.','The four-week plan in High school tools gives each week an owner and a date. Keep the first support small enough to deliver well.']);
look('hs-30-days',()=>['time',{t:'Your first 30 days',items:[['Week 1','Look at attendance by grade and by period'],['Week 2','Listen to 8 to 10 scholars'],['Week 3','Start one support for one shared barrier'],['Week 4','Check delivery, then attendance']],note:'One grade, one barrier, one support. Then grow.'}]);

/* ---------- where the slides live and the session they build ---------- */
R.MAP.high={all:D.slides.filter(s=>s.group==='High school').map(s=>s.id)};
R.TOPICS.splice(R.TOPICS.findIndex(t=>/^cop/.test(t.id)),0,{id:'high',photo:'teen',cover:'teens',label:'High school attendance',short:'high school attendance',name:'high school attendance',title:'High school attendance: a way back to class',
 r:'hs-grades:1 hs-different:2 hs-one-class:1 hs-quiz-hour:2 hs-ninth:3 hs-ninth-steps:3 hs-ontrack:4 hs-look:3 hs-causes:1 hs-voice:3 hs-by-grade:4 hs-tiers:4 hs-way-back:3 hs-quiz-senior:4 hs-case-senior:2 hs-case-ninth:4 hs-case-credits:4 hs-bright:4 hs-30-days:3 closing:1'.split(' ').map(x=>{const [id,n]=x.split(':');return [id,+n]})});

/* ---------- Word tools ---------- */
const L='________________________________________',S='____________________';
const DOCS=[
['dive','High school data dive','Look at attendance by grade, by period and next to credits.',()=>`Use counts and rates only. Reports with scholar names stay in Synergy.
## 1. Which grade?
Use your school’s attendance checkpoint report (SATT). Compare the same marking period each year.
|w 2320 2000 2000 2000 2000
|Grade|Scholars|At risk (5% to under 10%)|Chronic (10% or more)|Change from last year|
|9| <br> | | | |
|10| <br> | | | |
|11| <br> | | | |
|12| <br> | | | |
## 2. Which hour?
Report: ATP408, over the same four weeks. Write the number of absences in each hour.
|w 1720 1230 1230 1230 1230 1230 1230 1220
|Grade|Hour 1|Hour 2|Hour 3|Hour 4|Hour 5|Hour 6|Hour 7|
|9| <br> | | | | | | |
|10| <br> | | | | | | |
|11| <br> | | | | | | |
|12| <br> | | | | | | |
## 3. Attendance and credits together
Report: On Track Report in Synergy.
- How many ninth graders are at risk or chronically absent and also failing a class? ${S}
- How many seniors are chronically absent and still need credits to graduate? ${S}
## 4. What we think is happening
The pattern: ${L}
What we have confirmed: ${L}
What we still need to ask scholars: ${L}
## 5. Our problem of practice
Among (who) ${S}, (what is happening) ${S} at (when or where) ${S}, likely because ${S}.
## Next step
Who, what and by when: ${L}`],
['focus','Scholar focus group guide','Invitation, questions and a notes page for 40 minutes with scholars.',()=>`Plan for 40 minutes, 8 to 10 scholars and two adults: one asks, one takes notes.
## Before
- Choose one group, such as seniors or scholars who often miss first hour.
- Invite some scholars who miss a lot, some who have improved and some who attend regularly.
- Follow building rules for family permission. Offer food, and choose a time scholars can really come.
- Choose adults who do not discipline or grade these scholars.
## The invitation
“We want school to work better for you, and we need your advice. You are not in trouble. Join us for 40 minutes and tell us what helps and what gets in the way.”
## Open (5 minutes)
- You can skip any question.
- We will share ideas with staff, not who said them.
- If you tell us that someone is in danger, we have to get help.
## Ask (30 minutes)
- What does a good day here feel like?
- What makes it hard to get here, or to stay all day?
- Is there an hour of the day people skip? What is going on then?
- After you miss a few days, what makes it easier or harder to come back?
- How do you know if you are on track to graduate?
- Who notices when you are not here?
- If you ran this school for a month, what would you change first?
## Close (5 minutes)
“Here is what I heard. Did I miss anything?” Tell scholars when they will hear back.
## Notes, without names
|w 3440 3440 3440
|What helps|What gets in the way|Ideas from scholars|
| <br><br><br><br><br> | | |
## Report back within two weeks
One change we will make: ${L}
Who will tell the scholars, and when: ${L}
If anyone raises a safety concern, follow building safety and reporting procedures right away.`],
['plan','My attendance and credit plan','One page the scholar fills in with an adult they choose.',()=>`This is your plan. Fill it in with an adult you trust. Keep the finished plan where your school keeps scholar records.
## Where I am now
|w 2720 1900 1900 3800
|My class|Classes missed|Passing?|What I need to pass|
| <br> | | | |
| <br> | | | |
| <br> | | | |
| <br> | | | |
Credits I have: ____________   Credits I need to graduate: ____________
## What gets in the way
Circle any that fit: getting here on time, work, family responsibilities, feeling behind, a class or person I avoid, health, stress.
Something else: ${L}
## My plan
The hour or day I will work on first: ${L}
What I will do: ${L}
What school will do, and who: ${L}
If my plan falls through that morning, I will call: ${L}
## My people
An adult who will check in with me: ${S}   How often: ${S}
Why finishing matters to me: ${L}
We will look at this again on: ${S}`],
['ninth','Ninth-grade team check','A 30-minute review of attendance and grades, every two weeks.',()=>`Bring the Synergy On Track Report and attendance by period. Use an approved district system for scholar names.
On track means at least 4.5 credits by the end of ninth grade.
## The 30 minutes
- 5 min: What did we promise last time, and did it happen?
- 10 min: Who is new to the list? Look for a new failing grade, a third absence this month or a missed hour that repeats.
- 10 min: Choose one support for each shared barrier, with an owner.
- 5 min: Read back who does what by when.
## Five steps for ninth graders
|w 6320 2200 1800
|Step|Who|How often|
|1. Check marking period grades in real time| | |
|2. Run the On Track Report in Synergy and use it to decide who needs help| | |
|3. Work with scholars on quiz and unit test retakes| | |
|4. Make sure every assignment is turned in| | |
|5. Offer support early: study table, time with teachers, after-school help| | |
## Our numbers, without names
|w 3120 1800 1800 1800 1800
|Date|On track|At risk or chronic|Failing one class|Failing two or more|
| <br> | | | | |
| <br> | | | | |
| <br> | | | | |
| <br> | | | | |
## Decisions
|w 3920 2600 1900 1900
|Support|Who|Starts|Check on|
| <br> | | | |
| <br> | | | |
| <br> | | | |`],
['month','High school 30-day plan','One grade, one barrier and one support, with dates.',()=>`Our grade or group: ${L}
|w 2020 4100 2400 1800
|Week|What we will do|Who|Date|
|1. Look|Review attendance by grade and by period. Choose one group.| | |
|2. Listen|Hold a focus group with 8 to 10 scholars. Name the shared barrier.| | |
|3. Start|Begin one support for that barrier. Tell scholars what changed because of them.| | |
|4. Check|Was it delivered? Did scholars find it helpful? What happened to attendance?| | |
## The barrier we confirmed
${L}
## The support
What it is: ${L}
Who it reaches, and how many scholars: ${L}
How often: ${L}
## Day 30 decision
Continue, adjust, grow or stop: ${L}
What we learned: ${L}
What we will tell scholars and families: ${L}`]];
window.HIGH_SCHOOL={DOCS};
})();
