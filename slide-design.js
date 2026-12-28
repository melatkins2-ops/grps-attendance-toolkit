/* Visual slide compositions, shared by the editable PowerPoint exporter and Slide Studio. */
(()=>{
'use strict';
const C={blue:'005696',navy:'003D67',deep:'15293B',muted:'526671',orange:'F57B20',rust:'A54C12',sky:'86B7D5',pale:'E7F0F8',warm:'FFF1E4',gray:'EEF2F3',line:'D6E0E5',white:'FFFFFF'};
const W=13.3333333,H=7.5;
const original=()=>globalThis.HUB_DATA?.slides||globalThis.window?.HUB_DATA?.slides||[];
function kind(s){if(s.visualKind&&original().some(x=>x.id===s.visualKind))return s.visualKind;const m=original().find(x=>JSON.stringify(x.bullets)===JSON.stringify(s.bullets));if(m)return m.id;if(s.bullets?.[0]==='Satisfactory: 0–<5%; at-risk: 5–<10%.'&&s.bullets?.[1]==='Moderate chronic absence: 10–<20%; severe chronic absence: 20% or more.')return 'tiers';return 'custom'}
const percent=(key,label,value,optional=false)=>({key,label,value,type:'number',min:0,max:100,step:.1,optional});
const integer=(key,label,value,min=0,max=365)=>({key,label,value,type:'number',min,max,step:1});
const words=(key,label,value,max=50)=>({key,label,value,type:'text',max});
const schemas={
 'district-goal':[percent('actual','Baseline chronic absence (%)',40),percent('target','Target chronic absence (%)',36),words('actualLabel','Baseline label','Where we started',26),words('targetLabel','Target label','Our goal',26)],
 'baseline':[percent('k5','K–5 (%)',30),percent('middle','Grades 6–8 (%)',40),percent('high','Grades 9–12 (%)',50),percent('district','District (%)',40),words('context','Data period / school','Example',38)],
 'equity':[percent('lunch','Free/reduced lunch (%)',49.5),percent('otherLunch','Without free/reduced lunch (%)',25.5),percent('african','African American (%)',55.7),percent('multi','Two or more ethnic backgrounds (%)',47.8),words('context','Data period / school','2025–26',38)],
 'tiers':[integer('enrolled','Enrolled school days',180,1,365)],
 'data':[percent('last','Last year at same point (%)',null,true),percent('current','This year at same point (%)',null,true),percent('k5','K–5 (%)',30),percent('middle','Grades 6–8 (%)',40),percent('high','Grades 9–12 (%)',50),words('context','Grade-band data context (school / period)','example figures',44),integer('scholarMin','Scholars to investigate (minimum)',3,1,30),integer('scholarMax','Scholars to investigate (maximum)',5,1,30)],
 'recognition':[integer('consistent','Consistent window: days attended',10,0,10),integer('earlier','Earlier window: days attended',6,0,10),integer('recent','Recent window: days attended',9,0,10)],
 'scenario':[integer('enrolled','Enrolled days',40,1,365),integer('absent','Days absent',6,0,365)],
 'example':[integer('baseEnrolled','Baseline enrolled days',40,1,365),integer('baseAbsent','Baseline days absent',6,0,365),integer('nextEnrolled','Follow-up enrolled days',20,1,365),integer('nextAbsent','Follow-up days absent',1,0,365),integer('planned','Planned check-ins',20,1,365),integer('completed','Completed check-ins',18,0,365)]
};
const dataFields=s=>schemas[kind(s)]||[];
const dataDefaults=s=>Object.fromEntries(dataFields(s).map(f=>[f.key,f.value]));
function dataValues(s){return {...dataDefaults(s),...(s.dataValues||{})}}
function customData(s){return dataFields(s).some(f=>dataValues(s)[f.key]!==f.value)}
const dec=(n)=>Number(n.toFixed(1)).toString();
const pct=n=>dec(n)+'%';
const axisMax=(vals,base=60)=>Math.min(100,Math.max(base,Math.ceil(Math.max(...vals)/10)*10));
function validateData(s,raw){
 const v={};for(const f of dataFields(s)){
   const a=raw[f.key];if(f.type==='text'){const r=String(a??'').trim();if(!r||r.length>f.max)throw Error('Enter '+f.label.toLowerCase()+'.');v[f.key]=r;continue;}
   if(a===''||a==null){if(f.optional){v[f.key]=null;continue}throw Error('Enter '+f.label.toLowerCase()+'.');}
   const n=Number(a);if(!Number.isFinite(n)||n<f.min||n>f.max||(f.step===1&&!Number.isInteger(n)))throw Error(f.label+' must be '+(f.step===1?'a whole number ':'')+'from '+f.min+' to '+f.max+'.');v[f.key]=f.step===1?n:Math.round(n*10)/10;
 }
 const id=kind(s);
 if(id==='data'&&((v.last==null)!==(v.current==null)))throw Error('Enter both same-point comparison rates, or leave both blank.');
 if(id==='data'&&v.scholarMin>v.scholarMax)throw Error('The minimum number of scholars cannot exceed the maximum.');
 if(id==='scenario'&&v.absent>v.enrolled)throw Error('Absent days cannot exceed enrolled days.');
 if(id==='example'&&(v.baseAbsent>v.baseEnrolled||v.nextAbsent>v.nextEnrolled||v.completed>v.planned))throw Error('Absences and completed check-ins cannot exceed their respective totals.');
 return v;
}
function withData(s,raw){
 const id=kind(s),v=validateData(s,raw),o={...s,visualKind:id,dataValues:v};
 if(id==='scenario'&&/^Case discussion:/i.test(o.title))o.title='Case discussion: '+v.absent+' days absent';
 return o;
}
function notesFor(s){
 const v=dataValues(s),id=kind(s);if(!customData(s))return id==='tiers'?(original().find(x=>x.id==='tiers')?.bullets||s.bullets):s.bullets||[];
 const summary=dataFields(s).filter(f=>v[f.key]!=null).map(f=>f.label+': '+v[f.key]).join('; ');
 const context=id==='tiers'?'Use actual enrolled days and the established 5%, 10%, and 20% thresholds. This is a whole-day illustration.':id==='data'?'Compare rates at the same point in time, explore patterns by grade band, and use secure scholar-level data to investigate barriers.':id==='recognition'?'Recognize good and improving attendance without pressuring ill scholars to attend.':id==='example'?'Review delivery and both recent and cumulative absence rates.':id==='scenario'?'Illustrative case: consider transportation and connection barriers.':id==='equity'?'Investigate system barriers. Groups may overlap; protect subgroup privacy.':'Use the team-entered values for discussion. Confirm the source and reporting period.';
 return ['Team-entered figures (not verified district statistics): '+summary,context];
}


// Curated facilitation guidance, tied to the original source slides rather than user-edited content.
// The presentation builder, workshop packets and PowerPoint notes use the same guidance.
const coreFacilitation={
 'district-goal':['Ask: What changes at the district, school and community levels could reduce missed learning time?','Explain relative reduction versus percentage-point change. In this example, 40% × 0.90 = 36%. The figures are examples; use your own verified data.','Have each team name one district or schoolwide lever and the evidence it will review.'],
 'baseline':['Ask participants to compare the three grade bands with the district rate. Which pattern warrants closer investigation?','The figures on this slide are examples. Replace them with verified rates for your own school or district.','Identify a grade transition or setting to investigate using the same reporting period and each school’s baseline.'],
 'equity':['Ask what conditions or access barriers might contribute to the observed differences. What information is missing?','The free/reduced-lunch gap is 24 percentage points. Groups can overlap. The data identify disparities, not causes or individual characteristics.','Select a pattern to investigate with secure aggregate data, scholar and family voice. Protect small-group privacy.'],
 'definition':['Offer a quick calculation: 6 missed days out of 40 enrolled days. Have a partner explain the result in plain language.','Answer: 15%, which meets the chronic absence threshold. Count all missed days; Strive for Less Than 5 is the campaign goal, not the chronic absence calculation.','Ask how to share the distinction in a caring conversation without blaming a family or encouraging attendance when ill.'],
 'tiers':['Try 8, 9, 18 and 36 days absent in a 180-day year. Ask participants to identify the four categories.','The examples are 0–8, 9–17, 18–35 and 36+. Recalculate for the actual enrolled days rather than using an annual day count midyear.','Identify emerging risk now and determine what information or support is needed. Do not wait for a category change.'],
 'conditions':['Invite participants to name one concrete example of safety, belonging, engagement or well-being in their setting.','Probe for evidence: would a scholar or family describe the same experience? Which conditions can staff influence?','Choose one condition to strengthen and agree on a practical indicator of implementation.'],
 'responsibility':['Ask participants to locate their own role at each tier. Discuss whose work is shared and where handoffs occur.','Tier 1 is the responsibility of all adults; the building team coordinates targeted supports; FSS and the team coordinate individualized supports. Tiers describe intensity, not labels for scholars.','Name a responsible owner for a real workflow and clarify how the team will review delivery.'],
 'team':['Have teams compare the cycle with their last meeting. Which step did they spend the most time on?','A meeting that reads data without diagnosing barriers or reviewing an intervention leaves the cycle incomplete.','Choose one improvement to the next meeting agenda: evidence, a decision, a named owner and a review date.'],
 'burton-video':['Open the linked video and ask participants to watch for team roles, routines and decision-making.','Pause after the video. Ask for observed practices rather than assumptions, then discuss what is transferable to another building.','Have each participant name one practice to test and what evidence would show it was useful.'],
 'agenda':['Give teams a few minutes to compare this sequence with the agenda they currently use.','A useful meeting produces decisions, including schoolwide work, not only a list of scholars or calls.','Draft one agenda item with a data question, an action or intervention decision, an owner and a review date.'],
 'leadership':['Ask: Which decision belongs at the district level, which at the building level, and which needs collaboration?','The district aligns tools, reporting and support; building leaders ensure implementation; teams and partners deliver and evaluate supports.','Name one barrier to local implementation that needs district coordination and the appropriate follow-up.'],
 'data':['Use a secure school report or a fictional example. Compare the same point in time, locate one pattern, then ask what more you need to know.','The grade-band rates are historical district figures, not current school rates. Verify attendance coding before drawing conclusions.','Choose 3–5 scholars or an appropriate small group for private investigation. Seek family and scholar voice; do not put names in shared PD files.'],
 'reports':['Ask attendees what they need to know: how many, who needs support, or what happened for one scholar?','Choose a building summary, a scholar list or an individual record accordingly. The existing guide lists daily reports for K–5, K–6 and K–8 schools, and period reports for 6–12 schools. Verify local configuration and access permissions.','Practice identifying a report code without exposing student-level information. Use the linked full Synergy guide to confirm the exact report.'],
 'pop':['Try the format: In [setting/time], [group] experiences [verified attendance pattern]. We need to investigate [possible reason].','Separate an observed pattern from a hypothesis. A percentage alone does not establish why scholars are absent.','Draft one evidence-based problem-of-practice statement and identify one additional source or conversation to test it.'],
 'schoolwide':['Ask staff to picture arrival, the school day and the return after an absence. Where can a scholar experience a stronger connection?','Welcome and recognize progress, record attendance accurately and use a caring, non-punitive approach.','Choose one existing PBIS+ practice to strengthen. Define the owner, frequency and how implementation will be checked.'],
 'recognition':['Compare the fictional attendance windows. What could recognition look like for each scholar?','The 6-to-9-day example improves by 3 attended days. Improvement and consistent attendance both deserve recognition. Avoid incentives that pressure ill children to attend.','Redesign one recognition routine so more scholars can experience success. Check who participates and how families experience it.'],
 'calendar':['Have teams identify the next schoolwide attendance moment: launch, weekly review or return from a break.','Timing matters. A seasonal message alone is an action; connect it to ongoing relationship-building or removal of an actual barrier.','Set a specific owner, date and measure of reach or follow-through. Use the existing campaign calendar for coordination.'],
 'root':['Present a repeated absence pattern and ask teams to generate possible causes from the four categories.','Barriers, aversion, disengagement and misconceptions may coexist. The category is a starting point for inquiry, not a diagnosis.','Write one open question for the scholar and one for the family. Confirm the barrier before selecting support.'],
 'action':['Have participants classify a call, a letter, a referral and a reliable ride plan. Ask for the reason behind each choice.','An action is a task completed. An intervention is designed to remove a confirmed barrier or change the underlying behavior, and needs monitoring.','Convert one familiar action into a barrier-matched intervention specification with owner, frequency and outcome.'],
 'match':['Read each barrier and ask participants to propose a support before showing or discussing the matched example.','These are illustrations. Check that the family and scholar agree with the barrier and the support is feasible.','For each example, specify what delivery looks like and one barrier or attendance indicator to review.'],
 'tier2':['Ask teams to identify a shared, confirmed barrier among a fictional group of scholars.','A targeted response may be delivered to a small group. Choose a support that can be delivered reliably rather than stacking unrelated interventions.','Define eligibility, named owner, frequency and review date. Identify how to check delivery and attendance change.'],
 'tier3':['Ask who should be invited to a planning conversation given the actual barrier. Avoid assuming every partner is required.','Use one coordinated plan with FSS and the attendance team. Connect KSSN where assigned and other services as needed. Follow district and applicable IEP/504 processes.','Make a warm handoff, confirm responsibility, and document the plan and review date in approved systems.'],
 'scenario':['Give small groups time to distinguish what is known from what still needs confirmation. Ask for both a transportation and connection inquiry.','Calculate absent days divided by enrolled days. The family and scholar report two possible barriers; verify their interaction before designing a plan.','Each group presents one feasible intervention, a named owner, service frequency, and a review date with delivery and outcome measures.'],
 'voice':['Pair participants. One plays a staff member and the other a caregiver or scholar in a fictional conversation.','Start with a strength, share a verified attendance pattern, listen without judgment, and ask when attendance works better.','Agree on one manageable next step and a follow-up contact. Ask observers what helped create trust.'],
 'outreach':['Give three situations: celebrating progress, emerging absence risk, and an individualized planning meeting. Ask teams to select a tool.','The communication tool should match the purpose. A letter or call by itself records an action; a plan that addresses the confirmed barrier is the intervention.','Use an accessible language and mode, check understanding and agree on a next step. Open the linked GRPS templates when preparing the actual contact.'],
 'plan':['Have teams read the fictional missed-bus example and identify responsibilities on both sides.','A strong plan reflects strengths, the confirmed barrier, a feasible school support, family commitments, a backup and a review date. The example is not a required universal plan.','Complete a fictional success plan; verify the owner and follow-up. Keep actual student records in approved systems.'],
 'measure':['Ask participants for one measure of reach, one of delivery and one of outcome for a fictional support.','Reach means eligible scholars received it. Delivery includes frequency and quality. Outcome measures change in attendance and the barrier.','Select a measurable indicator for each category and a review window. Check implementation before interpreting impact.'],
 'example':['Ask what the recent rate, cumulative rate and check-in delivery each tell us.','In the example, recent absence falls from 15% to 5%, 18/20 check-ins occur, and 7/60 days remain absent year-to-date (11.7%). This is illustrative, not district or scholar data.','Discuss whether to continue, adjust or monitor further. Recent improvement does not erase previous absence and does not alone prove causation.'],
 'decision':['Give teams one fictional example in each decision branch: weak delivery, strong delivery without improvement, and improvement.','Fix implementation before judging impact. If delivered but not improving, revisit the barrier and adapt or intensify. If improving, continue and review before fading.','Have teams explain their decision using evidence of delivery and outcomes, then set a specific next review date.'],
 'cop':['Invite teams to reflect on the artifact or practice they brought from the prior session.','Connect foundational practices, root causes, targeted support and monitoring. Use peer feedback and evidence to plan subsequent learning rather than treating sessions as disconnected events.','Identify an artifact or question to bring to the next session. Confirm actual CoP dates in the district calendar.'],
 'closing':['Allow individual reflection, then have each team share one realistic commitment for the next four weeks.','Listen for a deliverable, a responsible person, support needed, and implementation evidence. If the commitment is vague, ask for a specific next action.','Record the commitment, owner and review date in the appropriate team work plan.']
};
const lessonFacilitation={
 'every-day':['Ask: How many days is 10% in a 180-day year? What if enrollment is fewer than 180 days?','18 days in a 180-day year. All absences count toward chronic absence; actual enrolled days are the denominator. Explain the learning-time goal without encouraging attendance while sick.','Have staff practice explaining the difference between the campaign goal and chronic absence in one sentence.'],
 'tier1-first':['Ask staff to identify the six practices and choose which is currently least consistent.','A widespread grade or school pattern warrants investigation of shared conditions and barriers first. Continue individualized support where needed.','Choose a practice, name its owner and identify one implementation indicator.'],
 'action-intervention':['Ask teams to classify an attendance letter and a ride plan. Invite them to explain their reasoning.','A ride plan addresses a transportation barrier. A letter is an action. Design the actual support with owner, goal, start and planned checkpoints.','Have teams specify what delivery and impact would look like at Day 10.'],
 'data':['Present the scenario: average daily attendance is 91%. What else must we know?','An average can conceal scholars at or above 10% absence. Examine levels and patterns using grade, subgroup and enrollment data. Use secure reports and scholar/family voice to test causes.','Identify one question for a schoolwide view, a group view and a private scholar-level review.'],
 'same-day':['Practice a short same-day call with a neutral, caring opening. One person plays the family; the other listens.','Verify the absence and ask what could help. Record the information according to district procedure. Avoid assuming a barrier from a code alone.','Agree on a meaningful next step and follow-up; distinguish the contact from an intervention.'],
 'root-cause':['Ask which of the four categories could explain a recurring Monday absence. What would confirm a hypothesis?','A pattern explains when absences occur, not why. Several causes may overlap. Listen to both scholar and family.','Write one open-ended inquiry and one potential measure once a barrier is confirmed.'],
 'did-it-work':['Give a fictional case with three checkpoints. Ask what evidence the team needs to continue, fix or change the plan.','Make three distinctions: was support delivered, did the barrier change, and what happened to attendance? Monitor recent and cumulative rates.','Choose a decision for the next checkpoint and set a date. Consider gradual fading only after sustained improvement.'],
 'team':['Invite staff to name what they contribute before, during and after the attendance team meeting.','The principal, FSS, teacher, secretary and KSSN where assigned bring complementary perspectives. Every adult contributes; other partners join as needed.','Assign an owner and review date to one decision. Confirm where the team meets and how evidence is reviewed.'],
 'wraparound':['Ask: if several families describe the same transportation barrier, what can partners coordinate together?','A referral is an action. The intervention is the coordinated plan that removes the barrier, with a clear owner and monitoring. Use appropriate McKinney-Vento or KSSN partnership supports where applicable.','Identify one partner, a warm handoff and evidence of access or improvement. Protect family privacy.']
};
const caseDiscussion={
 transport:['Where does the ride break down?','What primary and backup ride could the family use?','Who checks arrivals and attendance, and when?'],
 academic:['What explains first-hour math avoidance?','What school support could address that barrier?','How would we check class participation and delivery?'],
 nonresponse:['Did the mentoring occur as planned?','What evidence could clarify the remaining barrier?','What should the next review measure?'],
 housing:['What routines and access needs does the family identify?','Which appropriate supports could reduce the barrier?','How will the team check access and attendance privately?'],
 safety:['What immediate safety response is needed?','Who should coordinate support with the scholar and caregiver?','How will we check safety, experience and attendance?'],
 tardy:['What do the arrival patterns show and not show?','What question could confirm the reason with the family?','What arrival support and measure would we try?'],
 systems:['What common patterns or barriers should we investigate?','What shared schoolwide response fits the evidence?','Who owns delivery and the Monday attendance review?'],
 kssn:['Which barriers does the family want to address first?','How can FSS and KSSN deliver one coordinated plan?','What evidence shows access improved and supports occurred?'],
 day10:['What was promised, and what actually occurred?','What needs to change in the delivery plan?','What will we verify before judging effectiveness?'],
 day20:['What changed and what barrier remains?','What academic support better matches the need?','How will we review class participation and delivery?'],
 day30:['What evidence supports the improvement?','Should the team continue, adjust or gradually fade support?','What review date and return-to-support plan are needed?'],
 district:['What evidence shows the barrier is shared across schools?','Which district partners can coordinate a shared response?','How will we monitor access, reach and attendance?']
};
const canonical=s=>original().find(x=>x.id===s.id&&JSON.stringify(x.bullets)===JSON.stringify(s.bullets))||original().find(x=>JSON.stringify(x.bullets)===JSON.stringify(s.bullets));
const lessonSlug=s=>String(canonical(s)?.id||'').replace(/^pb-(learn|quiz)-/,'');
function quizOrder(s){
 const choices=(s.bullets||[]).slice(1),slug=lessonSlug(s),q=globalThis.PLAYBOOK_DATA?.LESSONS?.find(x=>x.id===slug)?.q;
 if(!q||choices.length!==3||!canonical(s))return {choices};
 const idx=globalThis.PLAYBOOK_DATA.LESSONS.findIndex(x=>x.id===slug),target=[2,0,1,2,1,0,1,0,2][idx]??idx%3;
 const wrong=[0,1,2].filter(i=>i!==q[2]);const order=[...wrong];order.splice(target,0,q[2]);
 return {choices:order.map(i=>choices[i]),answer:String.fromCharCode(65+target),explanation:q[3]};
}
function facilitatorFor(s){
 const c=canonical(s);if(!c)return ['Discuss the specific content on this slide.','Ask participants to explain the evidence and identify a practical next step.'];
 if(customData(s))return ['Discuss the team-entered figures. Confirm the source, reporting period and denominator; do not treat the values as verified district data.','Ask participants what the figures suggest, what they cannot establish, and what evidence or follow-up is required.'];
 if(c.studioKind==='quiz'){
   const q=quizOrder(s);return ['Ask everyone to choose an answer before discussion. Invite an explanation of the reasoning.',...(q.answer?['Correct response: '+q.answer+'. '+q.choices[q.answer.charCodeAt(0)-65]+'. '+q.explanation]:[]),'Ask how the reasoning applies to a real situation in the participant’s role.'];
 }
 if(c.studioKind==='case'){
   const key=c.id.replace('pb-case-',''),qs=caseDiscussion[key];
   if(qs)return ['Fictional practice: give groups 3–5 minutes. '+qs.join(' '),'Debrief: '+String(c.activity||'').replace(/^Debrief:\s*/,''),'Have each group state its owner, planned review date, delivery measure and outcome measure.'];
 }
 return (c.studioKind==='lesson'?lessonFacilitation[lessonSlug(c)]:coreFacilitation[c.id])||['Discuss the slide and ask participants to identify one next step.'];
}


// Fit content in the same virtual point-sized geometry for both the browser and PowerPoint.
// Actual Arial glyph advance widths; line breaks are intentionally determined once and shared.
const glyphs=[{" ":0.278,"!":0.278,"\"":0.355,"#":0.556,"$":0.556,"%":0.889,"&":0.667,"'":0.191,"(":0.333,")":0.333,"*":0.389,"+":0.584,",":0.278,"-":0.333,".":0.278,"/":0.278,"0":0.556,"1":0.556,"2":0.556,"3":0.556,"4":0.556,"5":0.556,"6":0.556,"7":0.556,"8":0.556,"9":0.556,":":0.278,";":0.278,"<":0.584,"=":0.584,">":0.584,"?":0.556,"@":1.015,"A":0.667,"B":0.667,"C":0.722,"D":0.722,"E":0.667,"F":0.611,"G":0.778,"H":0.722,"I":0.278,"J":0.5,"K":0.667,"L":0.556,"M":0.833,"N":0.722,"O":0.778,"P":0.667,"Q":0.778,"R":0.722,"S":0.667,"T":0.611,"U":0.722,"V":0.667,"W":0.944,"X":0.667,"Y":0.667,"Z":0.611,"[":0.278,"\\":0.278,"]":0.278,"^":0.469,"_":0.556,"`":0.333,"a":0.556,"b":0.556,"c":0.5,"d":0.556,"e":0.556,"f":0.278,"g":0.556,"h":0.556,"i":0.222,"j":0.222,"k":0.5,"l":0.222,"m":0.833,"n":0.556,"o":0.556,"p":0.556,"q":0.556,"r":0.333,"s":0.5,"t":0.278,"u":0.556,"v":0.5,"w":0.722,"x":0.5,"y":0.5,"z":0.5,"{":0.334,"|":0.26,"}":0.334,"~":0.584," ":0.278,"¡":0.333,"¢":0.556,"£":0.556,"¤":0.556,"¥":0.556,"¦":0.26,"§":0.556,"¨":0.333,"©":0.737,"ª":0.37,"«":0.556,"¬":0.584,"­":0.333,"®":0.737,"¯":0.552,"°":0.4,"±":0.549,"²":0.333,"³":0.333,"´":0.333,"µ":0.576,"¶":0.537,"·":0.333,"¸":0.333,"¹":0.333,"º":0.365,"»":0.556,"¼":0.834,"½":0.834,"¾":0.834,"¿":0.611,"À":0.667,"Á":0.667,"Â":0.667,"Ã":0.667,"Ä":0.667,"Å":0.667,"Æ":1.0,"Ç":0.722,"È":0.667,"É":0.667,"Ê":0.667,"Ë":0.667,"Ì":0.278,"Í":0.278,"Î":0.278,"Ï":0.278,"Ð":0.722,"Ñ":0.722,"Ò":0.778,"Ó":0.778,"Ô":0.778,"Õ":0.778,"Ö":0.778,"×":0.584,"Ø":0.778,"Ù":0.722,"Ú":0.722,"Û":0.722,"Ü":0.722,"Ý":0.667,"Þ":0.667,"ß":0.611,"à":0.556,"á":0.556,"â":0.556,"ã":0.556,"ä":0.556,"å":0.556,"æ":0.889,"ç":0.5,"è":0.556,"é":0.556,"ê":0.556,"ë":0.556,"ì":0.278,"í":0.278,"î":0.278,"ï":0.278,"ð":0.556,"ñ":0.556,"ò":0.556,"ó":0.556,"ô":0.556,"õ":0.556,"ö":0.556,"÷":0.549,"ø":0.611,"ù":0.556,"ú":0.556,"û":0.556,"ü":0.556,"ý":0.5,"þ":0.556,"ÿ":0.5,"–":0.556,"—":1.0,"‘":0.222,"’":0.222,"“":0.333,"”":0.333,"→":1.0,"←":1.0,"↑":0.5,"↓":0.5,"•":0.35,"≥":0.549,"≤":0.549,"…":1.0,"✓":0.75},{" ":0.278,"!":0.333,"\"":0.474,"#":0.556,"$":0.556,"%":0.889,"&":0.722,"'":0.238,"(":0.333,")":0.333,"*":0.389,"+":0.584,",":0.278,"-":0.333,".":0.278,"/":0.278,"0":0.556,"1":0.556,"2":0.556,"3":0.556,"4":0.556,"5":0.556,"6":0.556,"7":0.556,"8":0.556,"9":0.556,":":0.333,";":0.333,"<":0.584,"=":0.584,">":0.584,"?":0.611,"@":0.975,"A":0.722,"B":0.722,"C":0.722,"D":0.722,"E":0.667,"F":0.611,"G":0.778,"H":0.722,"I":0.278,"J":0.556,"K":0.722,"L":0.611,"M":0.833,"N":0.722,"O":0.778,"P":0.667,"Q":0.778,"R":0.722,"S":0.667,"T":0.611,"U":0.722,"V":0.667,"W":0.944,"X":0.667,"Y":0.667,"Z":0.611,"[":0.333,"\\":0.278,"]":0.333,"^":0.584,"_":0.556,"`":0.333,"a":0.556,"b":0.611,"c":0.556,"d":0.611,"e":0.556,"f":0.333,"g":0.611,"h":0.611,"i":0.278,"j":0.278,"k":0.556,"l":0.278,"m":0.889,"n":0.611,"o":0.611,"p":0.611,"q":0.611,"r":0.389,"s":0.556,"t":0.333,"u":0.611,"v":0.556,"w":0.778,"x":0.556,"y":0.556,"z":0.5,"{":0.389,"|":0.28,"}":0.389,"~":0.584," ":0.278,"¡":0.333,"¢":0.556,"£":0.556,"¤":0.556,"¥":0.556,"¦":0.28,"§":0.556,"¨":0.333,"©":0.737,"ª":0.37,"«":0.556,"¬":0.584,"­":0.333,"®":0.737,"¯":0.552,"°":0.4,"±":0.549,"²":0.333,"³":0.333,"´":0.333,"µ":0.576,"¶":0.556,"·":0.333,"¸":0.333,"¹":0.333,"º":0.365,"»":0.556,"¼":0.834,"½":0.834,"¾":0.834,"¿":0.611,"À":0.722,"Á":0.722,"Â":0.722,"Ã":0.722,"Ä":0.722,"Å":0.722,"Æ":1.0,"Ç":0.722,"È":0.667,"É":0.667,"Ê":0.667,"Ë":0.667,"Ì":0.278,"Í":0.278,"Î":0.278,"Ï":0.278,"Ð":0.722,"Ñ":0.722,"Ò":0.778,"Ó":0.778,"Ô":0.778,"Õ":0.778,"Ö":0.778,"×":0.584,"Ø":0.778,"Ù":0.722,"Ú":0.722,"Û":0.722,"Ü":0.722,"Ý":0.667,"Þ":0.667,"ß":0.611,"à":0.556,"á":0.556,"â":0.556,"ã":0.556,"ä":0.556,"å":0.556,"æ":0.889,"ç":0.556,"è":0.556,"é":0.556,"ê":0.556,"ë":0.556,"ì":0.278,"í":0.278,"î":0.278,"ï":0.278,"ð":0.611,"ñ":0.611,"ò":0.611,"ó":0.611,"ô":0.611,"õ":0.611,"ö":0.611,"÷":0.549,"ø":0.611,"ù":0.611,"ú":0.611,"û":0.611,"ü":0.611,"ý":0.556,"þ":0.611,"ÿ":0.556,"–":0.556,"—":1.0,"‘":0.278,"’":0.278,"“":0.5,"”":0.5,"→":1.0,"←":1.0,"↑":0.5,"↓":0.5,"•":0.35,"≥":0.549,"≤":0.549,"…":1.0,"✓":0.75}];
const measure=(s, bold, sz)=>Array.from(s).reduce((a,c)=>a+(glyphs[bold?1:0][c]??.94),0)*sz;
function wrapLines(text,sz,maxWidth,bold){
 const lines=[];
 for(const paragraph of String(text).split('\n')){
   let row='';
   for(const word of paragraph.split(/\s+/)){
     if(!word)continue;
     let trial=row?row+' '+word:word;
     if(measure(trial,bold,sz)<=maxWidth){row=trial;continue;}
     if(row)lines.push(row);
     row='';
     for(const chr of word){if(row&&measure(row+chr,bold,sz)>maxWidth){lines.push(row);row='';}row+=chr;}
   }
   lines.push(row);
 }
 return lines;
}
function fitText(value,size,w,h,bold){
 const width=w*72*.94,height=h*72*.94;
 let fs=size,lines;
 for(;fs>7;fs-=.5){
   lines=wrapLines(value,fs,width,bold);
   if(lines.length*fs*1.22<=height)break;
 }
 if(!lines)lines=wrapLines(value,fs,width,bold);
 return {text:lines.join('\n'),size:Math.round(fs*2)/2,originalText:String(value)};
}
const titleLayout=title=>fitText(title, title.length>56?34:40,12.12,.91,true);

function design(s){
 const id=kind(s),els=[],title=s.title?.trim()||'Attendance',bullets=s.bullets||[],v=dataValues(s),changed=customData(s);
 const t=(x,y,w,h,text,size=28,bold=false,color=C.deep,align='l',vAlign='t',name='Editable text')=>els.push({type:'text',x,y,w,h,...fitText(text,size,w,h,bold),bold,color,align,vAlign,name});
 const sh=(x,y,w,h,fill,geom='rect',stroke=null,name='Diagram shape')=>els.push({type:'rect',x,y,w,h,fill,geom,stroke,name});
 const poly=(x,y,w,h,points,fill,name='Editable diagram')=>els.push({type:'poly',x,y,w,h,points,fill,name});
 const asset=(x,y,w,h,file,ratio,name)=>{const iw=Math.min(w,h*ratio),ih=iw/ratio;els.push({type:'image',x:x+(w-iw)/2,y:y+(h-ih)/2,w:iw,h:ih,src:'assets/visuals/'+file+'.png',name})};
 const line=(x,y,w,h=.034,fill=C.line)=>sh(x,y,w,h,fill,'rect',null,'Connector');
 const label=(x,y,w,h,content,size=25,color=C.deep)=>t(x,y,w,h,content,size,true,color,'ctr','ctr');
 const arrow=(x,y,w,h,fill=C.sky,dir='right')=>sh(x,y,w,h,fill,dir==='down'?'downArrow':dir==='up'?'upArrow':dir==='left'?'leftArrow':'rightArrow',null,'Flow direction');
 const circle=(x,y,d,fill,stroke=null)=>sh(x,y,d,d,fill,'ellipse',stroke,'Diagram node');
 const band=(x,y,w,h,fill,text,size=27,color=C.white)=>{sh(x,y,w,h,fill);label(x+.10,y+.03,w-.20,h-.06,text,size,color)};
 const metric=(x,y,w,n,subtitle,accent=false,size=74)=>{t(x,y,w,1.22,n,size,true,accent?C.rust:C.blue,'l','ctr','Key value');t(x,y+1.33,w,.78,subtitle,26,true,C.deep,'l','t','Value label')};
 const foot=(value,color=C.blue)=>{line(.64,5.98,12.06,.035,C.orange);t(.64,6.02,12.06,.36,value,17,true,color,'l','ctr','Key takeaway')};
 const chart=(x,y,w,h,cats,vals,colors,axisMax=60,variant='bar',opts={})=>els.push({type:'chart',x,y,w,h,cats,vals,colors,axisMax,variant,name:opts.name||'Chronic absence (%)',...opts});
 const node=(x,y,w,h,title,fill=C.blue,sub=null)=>{sh(x,y,w,h,fill,'roundRect');label(x+.13,y+.10,w-.26,sub?h*.49:h-.20,title,27,fill===C.pale||fill===C.warm?C.deep:C.white);if(sub)t(x+.17,y+h*.55,w-.34,h*.38,sub,17,false,fill===C.pale||fill===C.warm?C.muted:C.white,'ctr','ctr')};
 const ink=(x,y,w,h)=>sh(x,y,w,h,C.navy);
 const overline=(x,y,w,text,color=C.blue)=>t(x,y,w,.39,text,17,true,color,'l','ctr');
 const big=(x,y,w,h,text,size=72,color=C.white,align='l')=>t(x,y,w,h,text,size,true,color,align,'ctr','Main message');
 const panelText=(x,y,w,h,text,size=24,color=C.white,bold=false)=>t(x,y,w,h,text,size,bold,color,'l','ctr');
 const flow=(steps,y=2.35,opts={})=>{
   const n=steps.length,gap=.30,w=(12.00-gap*(n-1))/n,base=.68;
   // Stage headings above an actual progression; the orange endpoint signals the decision/action.
   line(base+.28,y+.55,11.45,.06,C.sky);
   steps.forEach((r,i)=>{
     const x=base+i*(w+gap),end=i===n-1;
     circle(x+.04,y+.27,.64,end?C.orange:C.blue);
     label(x+.04,y+.27,.64,.64,String(i+1),20,end?C.deep:C.white);
     t(x+.03,y+1.10,w-.08,.86,r[0],29,true,end?C.rust:C.navy);
     t(x+.03,y+2.02,w-.08,.91,r[1]||'',22,false,C.deep);
   });
 };
 const questions=(rows,x,y,w,h)=>{
   let step=h/rows.length;
   rows.forEach((r,i)=>{
     let yy=y+i*step;
     t(x,yy,w,.37,r[0],17,true,C.rust);
     t(x,yy+.40,w,step-.47,r[1],28,true,C.navy);
     if(i<rows.length-1)line(x,yy+step-.08,w,.025,C.line);
   });
 };
 const bars=(x,y,w,h,values,max,colors,labels,suffix='')=>{
   let step=h/values.length;
   values.forEach((v,i)=>{
     let yy=y+i*step;
     t(x,yy,w-1.25,.39,labels[i],20,true,C.deep);
     t(x+w-1.18,yy,1.18,.45,String(v)+suffix,25,true,colors[i],'r','ctr');
     sh(x,yy+.49,w,.26,C.gray);sh(x,yy+.49,w*v/max,.26,colors[i]);
   });
 };
 const unit=(x,y,count,marked,w=.40,h=.40,gap=.06,markedFill=C.orange,normal=C.pale)=>{for(let i=0;i<count;i++)sh(x+i*(w+gap),y,w,h,i<marked?markedFill:normal,'rect',null,'Illustrative unit')};
 // Presentation-specific lesson compositions. Content draws from the existing source lesson,
 // and a manually edited slide falls back to its exact editable bullet content.
 const lessonLayout=slug=>{
   if(slug==='every-day'){
     overline(.72,1.76,5.65,'CHRONIC ABSENCE');
     t(.72,2.22,5.55,1.52,'10%+',88,true,C.blue);
     t(.72,3.76,5.58,1.12,'of enrolled days absent',34,true,C.navy);
     t(.72,4.88,5.57,.85,'Excused, unexcused and suspensions count.',25,false,C.deep);
     line(6.55,1.82,.026,4.06,C.line);
     overline(6.91,1.77,5.62,'180-DAY SCHOOL YEAR');
     t(6.91,2.24,5.57,1.17,'18 days',53,true,C.rust);
     t(6.91,3.54,5.55,.93,'About two days a month over nine months',25,false,C.deep);
     line(6.93,4.63,5.49,.035,C.orange);
     t(6.91,4.83,5.55,.91,'Strive for Less Than 5: fewer than five absent days',27,true,C.navy);
     foot('Use actual enrolled days. Every missed day represents lost learning time.');
   }else if(slug==='tier1-first'){
     overline(.72,1.72,11.9,'SIX UNIVERSAL PRACTICES');
     const rows=[['Positive conditions for learning','Safe, welcoming and engaging'],['Recognize good and improved attendance','Celebrate progress'],['Engage scholars and families','Caring relationships and messages'],['Monitor attendance data','Review grade and subgroup patterns'],['Early, personalized outreach','Contact after unverified absence'],['Schoolwide response to barriers','Address common needs together']];
     rows.forEach((r,i)=>{const col=i<3?0:1,j=i%3,x=.72+col*6.07,y=2.23+j*1.13;circle(x,y+.06,.45,col?C.rust:C.blue);label(x,y+.06,.45,.45,String(i+1),17,C.white);t(x+.66,y,5.04,.60,r[0],23,true,C.navy);t(x+.66,y+.63,5.03,.41,r[1],18,false,C.deep);if(j<2)line(x+.66,y+1.06,5.03,.022,C.line);});
     line(6.50,2.18,.026,3.47,C.line);
     foot('Investigate shared barriers and strengthen Tier 1 before relying on individual plans alone.');
   }else if(slug==='action-intervention'){
     overline(.72,1.77,5.55,'ACTION',C.rust);overline(7.01,1.77,5.57,'INTERVENTION');
     t(.72,2.21,5.50,.87,'Attendance letter',34,true,C.navy);
     t(.72,3.17,5.47,1.11,'A completed task documenting contact',27,false,C.deep);
     arrow(6.02,3.00,.82,.37,C.orange);
     t(7.01,2.21,5.44,.87,'Primary + backup ride',34,true,C.navy);
     t(7.01,3.17,5.44,1.11,'A support designed to resolve a transportation barrier',27,false,C.deep);
     line(.72,4.63,11.88,.043,C.orange);
     t(.73,4.91,11.86,.75,'Intervention plan: owner, start date, goal and Day 10 / 20 / 30 reviews',25,true,C.navy);
     foot('Record completed actions. Measure the delivery and impact of the intervention.');
   }else if(slug==='data'){
     t(.73,1.78,11.87,.77,'A schoolwide average can hide chronic absence.',33,true,C.navy);
     line(.74,2.76,11.87,.035,C.orange);
     const rows=[['Schoolwide','Share of scholars at 10%+ absence'],['Groups','Grade, building and subgroup patterns'],['Individual','Confirm reasons with scholar and family voice']];
     rows.forEach((r,i)=>{const y=3.02+i*.94;t(.75,y,3.05,.66,r[0],25,true,C.rust,'l','ctr');t(4.08,y,8.43,.66,r[1],25,true,C.deep,'l','ctr');if(i<2)line(.75,y+.79,11.75,.025,C.line)});
     foot('Compare the same reporting period and verify coding before drawing conclusions.');
   }else if(slug==='same-day'){
     t(.71,1.71,1.10,1.33,'“',94,true,C.orange);
     t(1.72,2.03,10.82,1.45,'We missed you today. Is everything OK?',42,true,C.navy);
     line(.74,3.65,11.82,.035,C.orange);
     const steps=[['Contact','Same-day unverified absence'],['Listen','Learn what happened'],['Follow up','Record reason and agree on help']];
     steps.forEach((r,i)=>{let x=.76+i*4.02;t(x,3.98,3.77,.47,r[0],25,true,C.rust);t(x,4.60,3.77,.96,r[1],24,false,C.deep)});
     foot('Teachers make a positive call after consecutive absences.');
   }else if(slug==='root-cause'){
     const rows=[['Barrier','Transportation, health or housing'],['Aversion','Anxiety, avoided class or peer concerns'],['Disengagement','Weak connection or relevance'],['Misconception','Belief that excused absences do not count']];
     rows.forEach((r,i)=>{const x=.77+(i%2)*6.04,y=1.92+Math.floor(i/2)*1.90;t(x,y,5.68,.58,r[0],32,true,i===3?C.rust:C.navy);t(x,y+.70,5.64,.82,r[1],24,false,C.deep);if(i<2)line(x,y+1.67,5.60,.028,C.line)});
     line(6.49,1.90,.026,3.65,C.line);
     foot('A pattern tells us when. Scholar and family conversations help establish why.');
   }else if(slug==='did-it-work'){
     overline(.72,1.73,11.84,'AT EVERY CHECKPOINT');
     ['Day 10','Day 20','Day 30'].forEach((d,i)=>{t(.72+i*4.02,2.12,3.75,.83,d,38,true,C.navy,'ctr')});
     line(.73,3.09,11.83,.04,C.orange);
     const rows=[['Delivery','Was support delivered as planned?'],['Barrier','Did the barrier change?'],['Outcome','What is the recent and cumulative absence rate?']];
     rows.forEach((r,i)=>{let y=3.35+i*.77;t(.75,y,3.01,.58,r[0],26,true,C.rust,'l','ctr');t(4.05,y,8.46,.58,r[1],26,true,C.deep,'l','ctr');if(i<2)line(.76,y+.66,11.73,.026,C.line)});
     foot('Fix delivery, adapt to the barrier, or continue when progress is sustained.');
   }else if(slug==='team'){
     overline(.72,1.75,11.90,'BUILDING ATTENDANCE TEAM');
     const names=['Principal','Family Support Specialist','Teacher','Secretary','KSSN coordinator (where assigned)'];
     names.forEach((r,i)=>{let y=2.20+i*.70;sh(.74,y+.08,.08,.46,i===4?C.orange:C.blue);t(.97,y,6.09,.62,r,26,true,C.navy,'l','ctr')});
     line(7.15,2.18,.035,3.56,C.line);
     t(7.50,2.22,5.06,1.13,'Every adult contributes',35,true,C.navy);
     t(7.50,3.65,5.06,1.05,'Meet at least monthly. Bring in additional partners as needed.',26,false,C.deep);
     t(7.50,4.91,5.06,.75,'Every decision gets an owner and date.',25,true,C.rust);
     foot('Review schoolwide conditions, targeted group supports and individualized plans together.');
   }else if(slug==='wraparound'){
     overline(.72,1.75,11.8,'CONFIRMED BARRIERS');
     const rows=[['Housing','McKinney-Vento support when appropriate'],['Transportation','Coordinate a dependable route or group solution'],['Health and food access','Connect families with appropriate partners']];
     rows.forEach((r,i)=>{let y=2.28+i*1.06;t(.74,y,3.65,.75,r[0],29,true,C.navy,'l','ctr');t(4.68,y,7.85,.75,r[1],25,false,C.deep,'l','ctr');if(i<2)line(.74,y+.91,11.80,.025,C.line)});
     foot('Coordinate FSS and KSSN where assigned. Confirm one plan, owner and review.');
   }else return false;
   return true;
 };
 if(s.studioKind){
 const main=bullets[0]||'',rest=bullets.slice(1),mark=s.studioLabel||'STRIVE FOR 5',c=canonical(s);
 if(s.studioKind==='quiz'){
   // Identical question and choices, with rotated answer positions and no visual answer clue.
   const choices=quizOrder(s).choices;
   t(.73,1.78,11.86,1.23,main,35,true,C.navy);
   line(.73,3.18,11.86,.040,C.orange);
   const step=choices.length>3?.69:.88;
   choices.forEach((b,i)=>{const y=3.45+i*step;circle(.80,y+.05,.50,C.blue);label(.80,y+.05,.50,.50,String.fromCharCode(65+i),19,C.white);t(1.53,y,11.01,step-.14,b,26,false,C.deep,'l','ctr');if(i<choices.length-1)line(1.53,y+step-.04,10.99,.021,C.line)});
 }else if(s.studioKind==='case'){
   const key=c?.id?.replace('pb-case-',''),questions=caseDiscussion[key]||rest;
   sh(.67,1.76,5.64,4.15,C.navy);sh(.67,1.76,5.64,.10,C.orange);
   overline(.98,2.02,5.00,'FICTIONAL PRACTICE CASE',C.white);
   t(.98,2.60,5.01,2.78,main,30,true,C.white,'l','ctr');
   const step=4.02/Math.max(1,questions.length);
   questions.forEach((b,i)=>{let y=1.82+i*step;circle(6.58,y+.11,.51,C.blue);label(6.58,y+.11,.51,.51,String(i+1),19,C.white);t(7.33,y,5.21,step-.17,b,26,true,C.navy,'l','ctr');if(i<questions.length-1)line(7.33,y+step-.04,5.20,.025,C.line)});
 }else if(s.studioKind==='lesson'&&c&&lessonLayout(lessonSlug(c))){
   // The nine curated micro-lessons use their own visual story.
 }else if(s.studioKind==='ratings'){
   overline(.70,1.68,11.92,mark);
   const h=4.08/bullets.length;bullets.forEach((b,i)=>{const y=2.05+i*h;sh(.72,y+.08,.10,h-.18,i%2?C.orange:C.blue);t(.99,y+.03,11.57,h-.07,b,26,true,C.navy);if(i<bullets.length-1)line(.99,y+h-.04,11.58,.018,C.line);});
 }else if(s.studioKind==='timeline'){
   overline(.70,1.68,11.9,mark);let n=bullets.length,w=(11.9-.35*(n-1))/n;
   line(1.02,2.77,11.13,.053,C.sky);
   bullets.forEach((b,i)=>{let x=.70+i*(w+.35);circle(x+.12,2.44,.72,i===n-1?C.orange:C.blue);label(x+.12,2.44,.72,.72,String(i+1),22,C.white);t(x+.02,3.35,w-.08,2.32,b,28,true,C.navy)});
 }else{
   // User edits retain the exact text, with the same GRPS typography and room to breathe.
   t(.72,1.82,11.88,1.26,main,34,true,C.navy);
   line(.72,3.22,11.88,.04,C.orange);
   const step=2.65/Math.max(1,rest.length);
   rest.forEach((b,i)=>{let y=3.35+i*step;sh(.73,y+.09,.09,Math.max(.12,step-.16),i===0?C.orange:C.blue);t(.99,y+.03,11.55,step-.09,b,23,false,C.deep)});
 }
 return {title,header:titleLayout(title),category:s.group||'',kind:id,els};
 }
 switch(id){
 case 'district-goal':{
   overline(.67,1.67,8.5,changed?'CHRONIC ABSENCE • TEAM-ENTERED FIGURES':'DISTRICTWIDE CHRONIC ABSENCE');
   chart(.60,2.10,7.86,3.92,[v.actualLabel,v.targetLabel],[v.actual,v.target],[C.blue,C.orange],axisMax([v.actual,v.target],50),'column',{majorUnit:10,labelSize:25,catSize:19});
   ink(8.78,1.71,3.86,4.36);sh(8.78,1.71,.10,4.36,C.orange);
   overline(9.05,2.00,3.32,'DISTRICT TARGET',C.white);
   big(9.03,2.43,3.40,1.32,v.actual?(changed?pct(Math.abs(v.actual-v.target)/v.actual*100):'10%'):'N/A',76,C.white);
   panelText(9.07,3.84,3.24,.70,v.target>v.actual?'relative increase':'relative reduction',27,C.white,true);
   line(9.07,4.71,3.22,.045,C.sky);
   panelText(9.07,4.84,3.24,.83,dec(Math.abs(v.actual-v.target))+' percentage points',24,C.white,true);
   break}
 case 'baseline':{
   overline(.67,1.69,8.5,v.context.toUpperCase()+(changed?' • TEAM-ENTERED':' CHRONIC ABSENCE'));
   chart(.58,2.11,8.00,3.77,['K–5','Grades 6–8','Grades 9–12'],[v.k5,v.middle,v.high],[C.sky,C.blue,C.orange],axisMax([v.k5,v.middle,v.high]),'column',{labelSize:24,catSize:20});
   ink(8.87,1.78,3.76,4.05);
   overline(9.12,2.05,3.24,'K–5 VS. GRADES 9–12',C.white);
   big(9.12,2.51,3.24,1.27,dec(Math.abs(v.high-v.k5)),76,C.white);
   panelText(9.12,3.80,3.20,.70,'percentage-point gap',25,C.white,true);
   line(9.12,4.70,3.15,.04,C.sky);
   panelText(9.12,4.85,3.20,.64,'District: '+pct(v.district),24,C.white,true);
   foot('Compare with the same point in time and each school’s baseline.');break}
 case 'equity':{
   overline(.67,1.65,9,v.context.toUpperCase()+(changed?' • TEAM-ENTERED':' CHRONIC ABSENCE'));
   chart(.47,2.02,8.98,3.96,['Free/reduced lunch','Without free/reduced lunch','African American','Two or more ethnic backgrounds'],[v.lunch,v.otherLunch,v.african,v.multi],[C.blue,C.sky,C.orange,C.blue],axisMax([v.lunch,v.otherLunch,v.african,v.multi]),'bar',{labelSize:21,catSize:17});
   sh(9.65,1.77,2.98,4.04,C.warm);sh(9.65,1.77,2.98,.08,C.orange);
   overline(9.87,2.07,2.53,'LUNCH-STATUS GAP',C.rust);
   big(9.85,2.55,2.55,1.32,dec(Math.abs(v.lunch-v.otherLunch)),78,C.rust);
   panelText(9.87,3.92,2.54,1.12,'percentage points',26,C.navy,true);
   foot('Investigate system barriers. Groups may overlap; protect subgroup privacy.');break}
 case 'definition':{
   asset(6.13,1.85,6.45,3.43,'campaign',16/9,'Official GRPS Strive for Less Than 5 attendance playbook cover');
   overline(.70,1.91,5.08,'CHRONIC ABSENCE');
   big(.70,2.27,5.23,1.42,'10%+',80,C.blue);
   t(.70,3.76,5.18,.70,'of enrolled days absent',30,true,C.navy);
   t(.70,4.56,5.15,.87,'Any reason for absence counts.',23,false,C.deep);
   t(6.12,5.32,6.45,.47,'Campaign goal: fewer than 5 days absent',21,true,C.rust,'ctr');
   foot('Use verified enrolled days. Chronic absence and truancy are different measures.');
   break}
 case 'tiers':{
   const a=Math.ceil(v.enrolled*.05),b=Math.ceil(v.enrolled*.10),c=Math.ceil(v.enrolled*.20);
   const range=(start,end)=>start>=end?'—':start===end-1?String(start):start+'–'+(end-1);
   const groups=[
     ['Satisfactory','0–<5%',range(0,a),C.blue],
     ['At risk','5–<10%',range(a,b),C.blue],
     ['Moderate chronic\nabsence','10–<20%',range(b,c),C.rust],
     ['Severe chronic\nabsence','20%+',c+'+',C.rust]
   ];
   // Two continuous attendance fields separated by the actual chronic absence threshold.
   // The four categories are discrete (not drawn to scale); numeric ranges are exact.
   t(.70,1.68,12.04,.40,'Whole-day example: '+v.enrolled+' enrolled school days',23,true,C.navy);
   sh(.69,2.18,5.97,3.47,C.pale);
   sh(6.66,2.18,5.98,3.47,C.warm);
   sh(.69,2.18,5.97,.55,C.navy);
   sh(6.66,2.18,5.98,.55,C.rust);
   label(.85,2.24,5.66,.43,'BELOW 10% ABSENT',19,C.white);
   label(6.82,2.24,5.66,.43,'CHRONIC ABSENCE',19,C.white);
   const xs=[.90,3.79,6.87,9.77];
   groups.forEach((r,i)=>{
     const x=xs[i],color=r[3];
     t(x,2.99,2.67,.44,r[1],23,true,color,'ctr','ctr');
     t(x,3.53,2.67,.94,r[2],50,true,color,'ctr','ctr','Whole-day absence range');
     t(x,4.44,2.67,.38,r[2]==='—'?'no whole-day range':'days absent',18,false,C.deep,'ctr','ctr');
     t(x,4.93,2.67,.58,r[0],21,true,C.deep,'ctr','ctr');
   });
   line(3.67,2.94,.018,2.42,C.sky);
   line(9.65,2.94,.018,2.42,'E4BD9D');
   // The actual transition point, with no redundant axes.
   line(6.64,2.18,.04,3.47,C.orange);
   t(.72,5.67,11.89,.28,'Chronic absence begins at '+b+(b===1?' whole day':' whole days')+' absent in this example.',16,true,C.rust,'ctr','ctr');
   foot('Calculate using actual enrolled days. Respond early when barriers are clear.');break}
 case 'agenda':{
   sh(.66,1.72,7.78,4.09,C.pale);overline(.96,1.91,7.15,'MEETING SEQUENCE');
   const steps=[['Review','Previous decisions + attendance data'],['Plan','Barrier-matched support'],['Assign','Owner + review date']];
   steps.forEach((r,i)=>{let y=2.35+i*1.10;circle(.98,y+.04,.52,i===2?C.orange:C.blue);label(.98,y+.04,.52,.52,String(i+1),18,i===2?C.deep:C.white);t(1.72,y,2.12,.48,r[0],24,true,C.navy);t(3.77,y+.01,4.33,.73,r[1],22,false,C.deep);if(i<2)line(1.72,y+.87,6.32,.024,C.line)});
   ink(8.62,1.72,4.03,4.09);overline(8.92,1.99,3.39,'LEAVE WITH',C.white);
   big(8.92,2.46,3.36,1.77,'A recorded\ndecision',40,C.white);
   line(8.92,4.45,3.28,.045,C.orange);panelText(8.92,4.63,3.34,.86,'and a follow-up date',25,C.white,true);break}
 case 'leadership':{
   // Leadership alignment as a chain of accountability; no visual suggestion of scholar tiers.
   const rows=[['District Lead Team','Align strategy, tools, reporting and PL'],['Building leaders','Own local implementation through PBIS+'],['School teams + partners','Develop, deliver and evaluate supports']];
   line(1.20,2.03,.06,3.43,C.sky);
   rows.forEach((r,i)=>{let y=1.91+i*1.30;circle(.88,y+.19,.63,i===2?C.orange:C.blue);label(.88,y+.19,.63,.63,String(i+1),23,i===2?C.deep:C.white);t(1.79,y+.01,4.86,.99,r[0],29,true,C.navy,'l','ctr');t(7.03,y+.04,5.54,.91,r[1],25,false,C.deep,'l','ctr');if(i<2)line(1.82,y+1.09,10.74,.026,C.line)});
   foot('Clear ownership connects district strategy to scholar-level support.');
   break}
 case 'data':{
   // Three deliberately different evidence views. No invented district percentages.
   const xs=[.68,4.78,8.88],cw=3.73;
   [['LOOK UP','Compare over time'],['LOOK ACROSS','Find group patterns'],['LOOK CLOSE','Understand barriers']].forEach((r,i)=>{let x=xs[i];overline(x,1.75,cw,r[0],C.rust);t(x,2.15,cw,.62,r[1],27,true,C.navy)});
   line(4.55,1.80,.025,3.92,C.line);line(8.65,1.80,.025,3.92,C.line);
   // Aligned year-to-date timelines; no fictitious year-to-date values.
   t(.70,2.96,3.65,.39,'Last year',19,true,C.deep);
   t(.70,3.86,3.65,.39,'This year',19,true,C.deep);
   for(let i=0;i<2;i++){let yy=3.50+i*.90,rate=i?v.current:v.last,col=i?C.orange:C.blue;if(rate!=null){sh(.84,yy,2.29,.20,C.pale);if(rate>0)sh(.84,yy,2.29*rate/100,.20,col);t(3.15,yy-.11,1.00,.42,pct(rate),20,true,C.navy,'r','ctr');}else{line(.84,yy,3.17,.075,col);circle(.77,yy-.065,.20,col);circle(3.91,yy-.065,.20,col);}}
   if(v.last==null)line(4.00,3.32,.023,1.27,C.rust);
   t(.70,4.66,3.65,.79,'Same point in the school year',21,true,C.navy);
   // Authentic district grade-band data; intentionally a local worked example.
   const rows=[['K–5',v.k5],['6–8',v.middle],['9–12',v.high]],max=axisMax([v.k5,v.middle,v.high]);
   rows.forEach((r,i)=>{let yy=2.98+i*.61;t(4.82,yy,.90,.35,r[0],17,true,C.deep);if(r[1]>0)sh(5.77,yy+.04,1.78*r[1]/max,.28,i===2?C.orange:C.blue);t(7.62,yy-.025,.89,.42,r[1].toFixed(1)+'%',18,true,C.navy,'r')});
   t(4.82,4.86,3.65,.77,(changed?v.context+' • team-entered figures':v.context+' chronic absence by grade band'),19,true,C.navy);
   // Scholar-level investigation lens; anonymous symbolic cohort, not records.
   circle(9.48,2.93,2.03,C.pale,C.blue);circle(9.64,3.09,1.71,'FFFFFF');
   [[10.13,3.30],[10.56,3.30],[9.91,3.77],[10.35,3.77],[10.79,3.77]].forEach((q,i)=>circle(q[0],q[1],.31,i===3?C.orange:C.blue));
   poly(11.00,4.37,.59,.58,[[0,.20],[.20,0],[1,.80],[.80,1]],C.blue,'Investigation lens handle');
   t(8.90,5.22,3.64,.55,'Investigate '+(v.scholarMin===v.scholarMax?v.scholarMin:v.scholarMin+'–'+v.scholarMax)+(v.scholarMax===1?' scholar':' scholars'),22,true,C.navy,'ctr');
   foot('Check attendance coding before interpreting a pattern.');
   break}
 case 'reports':{
   // The finder is a readable reference table rather than five cramped cards.
   const rows=[
    ['BUILDING','U-CHRON-028','Cumulative CA Status'],
    ['SCHOLAR LIST','U-CHRON-027','Chronic Absent Student Detail'],
    ['SCHOLAR LIST','ATD406 / ATP405','Student List by Attendance'],
    ['INDIVIDUAL','ATD201 / ATP201','Attendance Profile'],
    ['INDIVIDUAL','U-ATT001','Attendance with Notes']
   ];
   overline(.76,1.71,2.68,'REPORT SCOPE');overline(3.60,1.71,4.00,'REPORT CODE');overline(7.67,1.71,4.89,'REPORT NAME');
   line(.73,2.11,11.85,.045,C.orange);
   rows.forEach((r,i)=>{let y=2.23+i*.66;t(.76,y,2.67,.55,r[0],17,true,C.muted,'l','ctr');t(3.60,y,3.93,.55,r[1],25,true,C.blue,'l','ctr');t(7.67,y,4.88,.55,r[2],23,true,C.navy,'l','ctr');if(i<rows.length-1)line(.76,y+.59,11.78,.022,C.line)});
   t(.76,5.62,11.77,.34,'Verify daily or period reporting, role permissions and school configuration.',17,false,C.deep);
   foot('Choose the report that answers your question. Open the linked full Synergy guide.');break}
 case 'pop':{
   ink(.67,1.73,11.99,1.22);t(.94,1.88,11.41,.90,'Who is missing school? Where? When?',37,true,C.white,'l','ctr');
   flow([['Pattern','Actual attendance data'],['Possible cause','A hypothesis to test'],['Confirm','Scholar + family voice'],['Intervention','A support we can deliver']],3.10);
   break}
 case 'schoolwide':{
   // Editorial composition with the actual GRPS Attendance Playbook photograph.
   ink(.66,1.72,5.08,4.18);sh(.66,1.72,.09,4.18,C.orange);
   overline(.94,1.91,4.55,'EVERY SCHOLAR. EVERY DAY.',C.white);
   const moments=[['Arrival','Welcome scholars; record attendance accurately.'],['During the day','Connect with a trusted adult.'],['After an absence','Reconnect, listen and offer support.']];
   moments.forEach((r,i)=>{let y=2.39+i*1.03;
     sh(.96,y+.07,.08,.72,C.orange);t(1.16,y,4.26,.39,r[0],25,true,C.white);
     t(1.16,y+.40,4.26,.59,r[1],19,false,C.white);
     if(i<2)line(1.16,y+.96,4.20,.016,C.sky);
   });
   asset(5.96,1.72,6.67,3.76,'schoolwide-photo',1744/982,'GRPS Attendance Playbook, universal and proactive strategies');
   t(5.96,5.52,6.62,.34,'GRPS Attendance Playbook · Universal & proactive strategies',14,false,C.muted);
   foot('Recognize good and improving attendance, including punctuality.');
   break}
 case 'recognition':{
   overline(.70,1.69,12,'ILLUSTRATIVE 10-DAY ATTENDANCE WINDOWS');
   // Three two-week attendance calendars with filled dates; compare directly.
   const examples=[['Consistent',v.consistent+' / 10',v.consistent,C.blue],['Earlier window',v.earlier+' / 10',v.earlier,C.blue],['Recent window',v.recent+' / 10',v.recent,C.rust]];
   examples.forEach((r,i)=>{let x=.75+i*4.05;overline(x,2.20,3.70,r[0].toUpperCase(),i===2?C.rust:C.blue);t(x,2.59,3.68,.80,r[1],43,true,r[3]);
     ['M','T','W','T','F'].forEach((d,j)=>t(x+j*.63,3.54,.48,.30,d,14,true,C.muted,'ctr'));
     for(let j=0;j<10;j++){let xx=x+(j%5)*.63,yy=3.94+Math.floor(j/5)*.58;circle(xx,yy,.45,j<r[2]?r[3]:C.gray);if(j<r[2])label(xx,yy,.45,.45,'✓',19,C.white);}
   });
   line(4.53,2.22,.025,3.01,C.line);arrow(8.35,4.13,.42,.30,C.orange);
   t(.77,5.25,11.8,.54,v.recent>v.earlier?'Celebrate consistency and improvement: '+(v.recent-v.earlier)+' more days attended.':v.recent===v.earlier?'Attendance held steady. Recognize consistency.':'Attendance declined by '+(v.earlier-v.recent)+' days. Explore barriers.',26,true,C.navy);
   foot('Recognize progress without pressuring ill scholars to attend.');
   break}
 case 'calendar':{
   overline(.68,1.70,11.9,'BUILD A REPEATABLE ATTENDANCE RHYTHM');
   // Calendar cadence: pre-launch, weekly cycle, then re-entry.
   const x=[.80,4.73,8.66],w=3.86;
   const entries=[['BEFORE SCHOOL','Start strong','Review prior data + personalize welcomes'],['EVERY WEEK','Check + reconnect','Respond to emerging absences'],['AROUND BREAKS','Return ready','Outreach + transition support']];
   entries.forEach((r,i)=>{let a=x[i];t(a,2.14,w,.40,r[0],18,true,C.rust);t(a,2.63,w,.76,r[1],31,true,C.navy);t(a,4.78,w,.92,r[2],22,false,C.deep)});
   // Calendar strip: starting, recurring days of week and re-entry.
   [0,1,2].forEach(i=>{let a=x[i];sh(a,3.62,w-.22,.82,'FFFFFF','rect',C.line);sh(a,3.62,w-.22,.12,i===2?C.orange:C.blue);});
   ['M','T','W','T','F'].forEach((d,i)=>{let a=4.81+i*.69;circle(a,3.87,.57,i===0?C.orange:C.pale);label(a,3.87,.57,.57,d,19,i===0?C.deep:C.navy)});
   circle(.99,3.87,.57,C.blue);label(.99,3.87,.57,.57,'✓',22,C.white);t(1.72,3.80,2.49,.60,'Launch',23,true,C.navy,'l','ctr');
   arrow(8.83,3.95,.72,.37,C.orange);t(9.70,3.80,2.39,.60,'Reconnect',23,true,C.navy,'l','ctr');
   foot('Every campaign needs a named owner and a way to review its results.');
   break}
 case 'root':{
   // Authentic pictograms from the GRPS CoP 2 deck; editable captions.
   const items=[['Barriers','Transportation, housing, health','barriers',128/92],['Aversion','Safety or learning concerns','aversion',121/123],['Disengagement','Weak relationships or engagement','disengagement',119/118],['Myths / misconceptions','Missed learning or cumulative days','myths',116/133]];
   items.forEach((r,i)=>{let x=.72+(i%2)*6.08,yy=1.86+Math.floor(i/2)*1.94;asset(x,yy,1.60,1.52,r[2],r[3],r[0]+' pictogram from CoP 2');t(x+1.84,yy+.10,4.15,.72,r[0],28,true,C.navy);t(x+1.84,yy+.90,4.10,.68,r[1],21,false,C.deep)});
   line(.78,3.65,11.77,.025,C.line);
   foot('Confirm the cause with scholars and families before selecting support.');
   break}
 case 'action':{
   overline(.72,1.87,5.27,'ACTION',C.rust);overline(7.03,1.87,5.27,'INTERVENTION',C.blue);
   // The path shows a call revealing a barrier, and support that addresses it.
   circle(.87,2.57,1.21,C.warm);label(.87,2.57,1.21,1.21,'1',43,C.rust);
   t(2.26,2.62,3.65,1.12,'Call home',35,true,C.navy);
   t(.78,4.08,5.30,.88,'Task completed',30,true,C.deep);
   arrow(5.87,3.06,.95,.35,C.orange);
   circle(7.10,2.57,1.21,C.pale);label(7.10,2.57,1.21,1.21,'2',43,C.blue);
   t(8.51,2.62,3.96,1.12,'Reliable ride',35,true,C.navy);
   t(7.03,4.08,5.45,1.24,'Designed to remove the transportation barrier',29,true,C.deep);
   foot('Record completed actions. Measure intervention delivery and impact separately.');
   break}
 case 'match':{
   overline(.77,1.75,4.68,'CONFIRMED BARRIER');overline(7.19,1.75,5.35,'MATCHED SUPPORT',C.rust);
   const rows=[['Repeated missed bus','Reliable ride + backup'],['Weak adult connection','Daily trusted-adult check-in'],['Avoided course','Scheduled academic support']];
   rows.forEach((r,i)=>{let y=2.35+i*1.13;circle(.79,y+.20,.35,C.blue);t(1.34,y,4.11,.83,r[0],27,true,C.navy,'l','ctr');line(5.48,y+.40,.80,.06,C.sky);arrow(6.17,y+.28,.65,.30,C.orange);circle(7.18,y+.12,.52,C.pale);label(7.18,y+.12,.52,.52,'✓',22,C.blue);t(7.92,y,4.62,.83,r[1],26,true,C.navy,'l','ctr');if(i<2)line(.77,y+.97,11.81,.025,C.line)});
   foot('Match the intervention to the actual barrier, not just the attendance number.');
   break}
 case 'tier2':{
   ink(.66,1.72,12.0,.93);t(.92,1.83,11.45,.69,'Target the support to a shared, confirmed barrier.',32,true,C.white,'l','ctr');
   flow([['Identify','Emerging or moderate need'],['Match','Shared barrier'],['Deliver','Owner + frequency'],['Review','Attendance + experience']],2.80);
   foot('Define the review window before delivering the support.');break}
 case 'tier3':{
   // An actual coordination model, with a single native editable planning document
   // and barrier-matched partner routes; not four separate plans or automatic referrals.
   ink(.66,1.73,5.07,4.18);sh(.66,1.73,.09,4.18,C.orange);
   overline(.92,1.89,4.50,'FSS + SCHOOL ATTENDANCE TEAM',C.white);
   t(.93,2.29,4.49,.61,'One individualized plan',31,true,C.white);
   sh(.94,3.07,4.47,2.53,C.white);
   const fields=[['BARRIER','What is keeping the scholar away?'],['INTERVENTION','What support removes the barrier?'],['OWNER + REVIEW','Who will deliver and review it?']];
   fields.forEach((r,i)=>{let y=3.30+i*.73;t(1.15,y,3.97,.27,r[0],13,true,C.rust);t(1.15,y+.27,3.97,.39,r[1],18,true,C.navy);if(i<2)line(1.15,y+.66,3.98,.024,C.line)});
   t(6.06,1.82,6.49,.40,'CONNECT AS NEEDED',18,true,C.rust);
   t(6.06,2.30,6.49,.53,'Match the support to the barrier',30,true,C.navy);
   const rows=[['Health barrier','Health services'],['Social-emotional need','Counseling'],['Housing barrier','McKinney-Vento'],['Community supports','KSSN (where assigned)']];
   rows.forEach((r,i)=>{let y=3.00+i*.68;sh(6.07,y+.02,.065,.46,i===3?C.orange:C.blue);t(6.25,y,2.73,.51,r[0],19,false,C.deep,'l','ctr');arrow(9.07,y+.14,.36,.20,C.sky);t(9.57,y,3.01,.51,r[1],22,true,C.navy,'l','ctr');if(i<3)line(6.25,y+.59,6.31,.024,C.line)});
   foot('Follow district procedures and relevant IEP / 504 processes.');
   break}
 case 'scenario':{
   overline(.67,1.68,4.78,'ILLUSTRATIVE CASE');
   chart(.67,2.04,4.68,3.67,['Absent','Attended'],[v.absent,v.enrolled-v.absent],[C.orange,C.pale],v.enrolled,'donut',{format:'number',name:'Enrolled days'});
   label(1.88,3.34,2.26,.99,pct(v.absent/v.enrolled*100),53,C.navy);
   t(.67,5.55,4.70,.43,v.absent+' absent / '+v.enrolled+' enrolled days',21,true,C.rust,'ctr');
   ink(5.66,1.77,6.97,4.34);overline(5.96,2.01,6.35,'WHAT WE KNOW',C.white);
   panelText(5.96,2.46,6.28,.80,'Repeated missed transportation',30,C.white,true);
   line(5.96,3.32,6.26,.034,C.sky);
   panelText(5.96,3.56,6.28,.80,'Scholar feels disconnected',30,C.white,true);
   sh(5.96,4.68,6.35,1.04,C.orange);t(6.13,4.80,6.01,.81,'What would you do next?',31,true,C.deep,'l','ctr');
   break}
 case 'voice':{
   // A speaking prompt, designed for reading aloud and discussion.
   t(.67,1.68,1.35,1.43,'“',100,true,C.orange);
   t(1.99,2.04,10.38,1.65,'What gets in the way of coming to school?',43,true,C.navy);
   line(2.02,3.93,10.15,.045,C.sky);
   t(2.02,4.24,10.12,1.15,'What helps on the days you attend?',33,true,C.deep);
   foot('Agree on an achievable next step and a follow-up date.');
   break}
 case 'outreach':{
   // Choose the communication tool by purpose, not a required sequence.
   overline(.68,1.67,11.9,'CHOOSE THE TOOL THAT MATCHES THE PURPOSE');
   const rows=[['Positive contact','Scripts + letters',C.pale],['Tier II','Invitation to plan',C.sky],['Tier III','Meeting confirmation',C.navy]];
   rows.forEach((r,i)=>{let y=2.18+i*1.11;sh(.67,y,4.66,.88,r[2]);t(.91,y+.12,4.18,.64,r[0],28,true,i===2?C.white:C.navy,'l','ctr');line(5.33,y+.43,.77,.05,C.orange);t(6.29,y+.08,6.12,.72,r[1],29,true,C.navy,'l','ctr');if(i<2)line(6.29,y+.92,6.12,.024,C.line)});
   foot('Use accessible communication and confirm the next step; a letter alone is an action.');break}
 case 'plan':{
   ink(.67,1.76,3.73,4.08);sh(.67,1.76,3.73,.08,C.orange);
   overline(.95,2.00,3.14,'FICTIONAL EXAMPLE',C.white);
   t(.95,2.57,3.13,.81,'Missed bus',39,true,C.white);
   t(.95,3.51,3.12,.77,'Strength: wants to be in class',23,false,C.white);
   line(.96,4.43,3.11,.045,C.sky);
   t(.95,4.62,3.12,.94,'Goal: reliable morning arrival',27,true,C.white);
   const rows=[['School support','Confirm route and greet at arrival'],['Family commitment','Share schedule; flag ride problems'],['Backup plan','Agree on alternate ride and contact'],['Owner and review','Team lead; review in 10 school days']];
   rows.forEach((r,i)=>{let y=1.91+i*.97;t(4.77,y,2.99,.78,r[0],22,true,C.rust,'l','ctr');t(8.00,y,4.56,.78,r[1],23,true,C.navy,'l','ctr');if(i<3)line(4.77,y+.87,7.80,.023,C.line)});
   foot('Illustrative plan. Keep actual student-level records in approved systems.');break}
 case 'conditions':{
   overline(.68,1.68,11.8,'WHAT MAKES IT POSSIBLE FOR SCHOLARS TO ATTEND AND ENGAGE?');
   const rows=[['Safe + supported','Physical and emotional safety; belonging, connection and support'],['Challenged + engaged','Meaningful academic challenge and engagement'],['Well-being','Adult and scholar well-being; social-emotional competency']];
   rows.forEach((r,i)=>{
     const y=2.18+i*1.18;
     sh(.68,y,3.60,1.02,i===2?C.rust:C.navy);
     label(.84,y+.10,3.28,.82,r[0],26,C.white);
     line(4.28,y+.49,.55,.045,C.orange);
     t(5.02,y+.12,7.50,.78,r[1],27,true,C.navy,'l','ctr');
     if(i<2)line(5.02,y+1.09,7.50,.025,C.line);
   });
   foot('Build positive conditions as the foundation of schoolwide attendance prevention.');break}
 case 'responsibility':{
   // A continuous MTSS triangle with distinct, editable native polygon tiers.
   const x=.73,y=1.70,w=6.03,h=4.12,cx=x+w/2;
   function tier(a,b,fill,name){
     const bw=w*b,aw=w*a,d=(1-aw/bw)/2;
     poly(cx-bw/2,y+h*a,bw,h*(b-a),[[d,0],[1-d,0],[1,1],[0,1]],fill,name);
   }
   tier(0,.36,C.rust,'Tier 3 pyramid apex');
   tier(.374,.68,C.blue,'Tier 2 pyramid middle');
   tier(.694,1,C.navy,'Tier 1 pyramid base');
   label(cx-.83,y+1.00,1.66,.42,'Tier 3',25,C.white);
   label(cx-1.73,y+1.94,3.46,.52,'Tier 2',30,C.white);
   label(cx-2.36,y+3.37,4.72,.52,'Tier 1',32,C.white);
   const rows=[
     {f:.28,y:1.99,h:.68,title:'Family Support Specialist + attendance team',sub:'Individualized, coordinated support'},
     {f:.53,y:3.19,h:.54,title:'Building attendance team',sub:'Targeted, barrier-matched support'},
     {f:.84,y:4.64,h:.54,title:'All school staff',sub:'Schoolwide prevention'},
   ];
   for(const r of rows){
     const rx=cx+w*r.f/2,ly=y+h*r.f;
     line(rx+.04,ly,6.98-rx-.04,.04,C.sky);
     circle(6.90,ly-.055,.15,C.orange);
     t(7.17,r.y,5.34,r.h,r.title,25,true,C.navy,'l','ctr');
     t(7.17,r.y+r.h+.09,5.34,.54,r.sub,20,false,C.deep);
   }
   foot('The tier describes the intensity of support, not the scholar.');break}
 case 'burton-video':{
   // A video opening slide; the large link is a native, editable PowerPoint hyperlink.
   ink(.67,1.77,5.58,4.03);
   sh(.67,1.77,.10,4.03,C.orange);
   overline(.99,2.10,4.95,'GRPS SCHOOL SPOTLIGHT',C.white);
   big(.99,2.69,4.93,1.04,'Attendance\nteam in practice',34,C.white);
   sh(.99,4.15,4.89,.95,C.white,'roundRect');
   t(1.17,4.28,4.53,.68,'Watch video on Vimeo',27,true,C.blue,'ctr','ctr','Watch video on Vimeo');
   els[els.length-1].linkRef=192;
   overline(6.80,2.06,5.70,'AS YOU WATCH',C.rust);
   t(6.80,2.66,5.74,1.19,'How does the team organize its attendance work?',30,true,C.navy);
   line(6.80,4.00,5.74,.04,C.sky);
   t(6.80,4.30,5.74,1.35,'What could your school’s attendance team adapt?',30,true,C.navy);
   break}
 case 'team':{
   overline(.68,1.68,11.9,'THE ATTENDANCE TEAM’S CONTINUOUS IMPROVEMENT CYCLE');
   const steps=[['Review data','Trends, grade bands, subgroups and emerging risk'],['Understand + design','Listen to scholars and families; match support to barriers'],['Monitor + adjust','Check implementation and results; mobilize partners']];
   const cw=3.65;
   steps.forEach((r,i)=>{
     const x=.68+i*4.12;
     sh(x,2.23,cw,2.64,i===2?C.warm:C.pale);
     sh(x,2.23,cw,.11,i===2?C.orange:C.blue);
     circle(x+.18,2.51,.52,i===2?C.rust:C.blue);
     label(x+.18,2.51,.52,.52,''+(i+1),19,C.white);
     t(x+.18,3.14,cw-.36,.59,r[0],25,true,C.navy);
     t(x+.18,3.90,cw-.36,.84,r[1],20,false,C.deep);
     if(i<2)arrow(x+cw+.05,3.27,.37,.29,C.blue);
   });
   line(2.51,5.17,8.25,.045,C.sky);
   arrow(2.25,5.06,.37,.27,C.blue,'left');
   t(3.03,5.37,7.20,.40,'Revisit evidence and refine the support',21,true,C.navy,'ctr');
   foot('Each meeting ends with an assigned support, owner and review date.');break}
 case 'measure':{
   // A three-part evidence chain, not three generic cards.
   const cols=[['REACH','Who received it?','Eligible scholars'],['DELIVERY','Did it happen?','Frequency + quality'],['OUTCOME','Did it help?','Attendance + barrier indicators']];
   line(2.15,3.08,8.99,.065,C.sky);
   cols.forEach((r,i)=>{let x=.77+i*4.05,cx=x+1.74;
   circle(cx-.68,2.43,1.36,i===2?C.orange:C.blue);
   if(i===0){for(let k=0;k<3;k++)circle(cx-.38+.29*k,2.92,.18,C.white)}
   if(i===1){label(cx-.53,2.56,1.06,1.10,'✓',40,C.white)}
   if(i===2){arrow(cx-.37,2.83,.76,.42,C.white,'up')}
   t(x,1.83,3.49,.40,r[0],19,true,C.rust,'ctr');
   t(x,4.02,3.49,1.00,r[1],32,true,C.navy,'ctr');t(x,5.03,3.49,.77,r[2],20,false,C.deep,'ctr')});
   foot('Measure outcomes and implementation; one without the other is incomplete.');
   break}
 case 'example':{
   overline(.68,1.67,8.00,'ILLUSTRATIVE CASE: RECENT ABSENCE');
   chart(.60,2.07,7.84,3.73,['Baseline ('+v.baseAbsent+' of '+v.baseEnrolled+')','Follow-up ('+v.nextAbsent+' of '+v.nextEnrolled+')'],[v.baseAbsent/v.baseEnrolled*100,v.nextAbsent/v.nextEnrolled*100],[C.blue,C.orange],axisMax([v.baseAbsent/v.baseEnrolled*100,v.nextAbsent/v.nextEnrolled*100],20),'column',{majorUnit:5,labelSize:26,catSize:17,name:'Absence rate (%)'});
   ink(8.70,1.79,3.95,4.04);overline(8.99,2.06,3.30,'YEAR TO DATE',C.white);
   big(8.99,2.47,3.35,1.19,pct((v.baseAbsent+v.nextAbsent)/(v.baseEnrolled+v.nextEnrolled)*100),65,C.white);
   panelText(8.99,3.67,3.34,.54,(v.baseAbsent+v.nextAbsent)+' of '+(v.baseEnrolled+v.nextEnrolled)+' days absent',20,C.white,true);
   line(8.99,4.43,3.31,.04,C.sky);
   panelText(8.99,4.60,3.34,.51,v.completed+' / '+v.planned+' check-ins',24,C.white,true);
   if(!changed)unit(9.00,5.12,20,18,.132,.34,.027,C.orange,C.sky);else{sh(9.00,5.12,3.15,.34,C.sky);if(v.completed>0)sh(9.00,5.12,3.15*v.completed/v.planned,.34,C.orange)};
   foot('Recent improvement matters. Prior absences remain in the year-to-date rate.');break}
 case 'decision':{
   overline(.73,1.75,6.78,'EVIDENCE AT REVIEW');overline(8.10,1.75,4.43,'NEXT DECISION',C.rust);
   line(.73,2.16,11.84,.04,C.orange);
   const rows=[['Delivery inconsistent','Fix implementation first'],['Delivered but not improving','Revisit barrier; adapt or intensify'],['Delivered and improving','Continue and review before fading']];
   rows.forEach((r,i)=>{let y=2.37+i*1.08;circle(.75,y+.12,.42,i===2?C.blue:C.rust);t(1.43,y,5.95,.78,r[0],27,true,C.navy,'l','ctr');arrow(7.35,y+.30,.51,.25,C.sky);t(8.10,y,4.46,.78,r[1],25,true,C.navy,'l','ctr');if(i<2)line(.75,y+.92,11.81,.025,C.line)});
   foot('Check implementation evidence before deciding whether an intervention is effective.');
   break}
 case 'cop':{
   const marks=[['OCT 6','Foundational practices'],['DEC 8','Root causes + advanced tiers'],['NEXT SESSIONS','Peer check-ins + evidence']];
   line(.91,3.04,11.46,.10,C.blue);
   marks.forEach((r,i)=>{let x=.67+i*4.03;circle(x+1.48,2.78,.66,i===2?C.orange:C.blue);t(x+.05,1.77,3.72,.76,r[0],27,true,C.navy,'ctr','ctr');t(x+.11,3.85,3.58,1.35,r[1],30,true,C.navy,'ctr','t')});
   foot('Use evidence from schools to shape the next sessions.');break}
 case 'closing':{
   ink(.67,1.76,5.20,4.13);sh(.67,1.76,5.20,.10,C.orange);
   overline(.99,2.07,4.53,'THE NEXT',C.white);
   big(.99,2.57,4.51,1.39,'4 weeks',64,C.white);
   panelText(.99,4.07,4.50,1.11,'What will we change?',32,C.white,true);
   const entries=['One commitment','Named owner','Evidence of implementation','Next review date'];
   entries.forEach((r,i)=>{let y=1.91+i*.97;sh(6.20,y+.05,.30,.30,null,'rect',C.blue);t(6.68,y,5.86,.58,r,27,true,C.navy);line(6.20,y+.76,6.34,.035,C.line)});
   break}
 default:{
   // Customized content remains exact. The graphic layout stays source-linked unless content is replaced.
   let n=Math.max(1,bullets.length),h=4.46/n,fs=n>4?20:n===4?22:bullets.join('').length>400?22:28;
   bullets.forEach((b,i)=>{let y=1.80+i*h;sh(.66,y+.10,.10,h-.23,i===0?C.orange:C.blue);t(.96,y+.04,11.76,h-.14,b,fs,false,C.deep)});break}
 }
 return {title,header:titleLayout(title),category:s.group||'',kind:id,els};
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const position=e=>`left:${e.x/W*100}%;top:${e.y/H*100}%;width:${e.w/W*100}%;height:${e.h/H*100}%`;
const font=sz=>`${sz/72/W*100}cqw`;
const titleSize=t=>titleLayout(t).size;
function chartPreview(e){
 const fmt=v=>e.format==='number'?String(v):v.toFixed(1)+'%';
 if(e.variant==='donut'){
   let at=0;const total=e.vals.reduce((a,b)=>a+b,0),parts=e.vals.map((v,i)=>{let from=at;at+=100*v/total;return '#'+e.colors[i]+' '+from+'% '+at+'%'});
   return `<div class="slide-el chart-donut" style="${position(e)}" aria-label="${esc(e.name)}"><div class="donut-ring" style="background:conic-gradient(from 0deg,${parts.join(',')})"><div class="donut-hole"></div></div></div>`;
 }
 if(e.variant==='column'){
   return `<div class="slide-el slide-chart chart-column" style="${position(e)}" aria-label="${esc(e.name)}"><div class="column-axis"><span>${e.axisMax}%</span><span>${e.axisMax/2}%</span><span>0%</span></div><div class="column-plot" style="--count:${e.cats.length}">${e.cats.map((c,i)=>`<div class="column-slot"><div class="column-bar" style="height:${e.vals[i]/e.axisMax*100}%;background:#${e.colors[i]}"><b>${fmt(e.vals[i])}</b></div><span>${esc(c)}</span></div>`).join('')}</div></div>`;
 }
 return `<div class="slide-el slide-chart" style="${position(e)}" aria-label="${esc(e.name)}"><div class="chart-rows">${e.cats.map((label,i)=>`<div class="chart-row"><span>${esc(label)}</span><div class="chart-track"><div class="chart-bar" style="width:${e.vals[i]/e.axisMax*100}%;background:#${e.colors[i]}"></div></div><b>${fmt(e.vals[i])}</b></div>`).join('')}</div><div class="chart-scale"><span>0%</span><span>${e.axisMax}%</span></div></div>`;
}
function preview(s,sourceById,interactiveLinks=false){
 const d=design(s),src=(s.refs||[]).map(id=>sourceById?.[id]?.title).filter(Boolean).slice(0,3).map(t=>t.length>39?t.slice(0,37)+'…':t).join(' / ');
 const body=d.els.map(e=>{
  if(e.type==='text'){
   const url=sourceById?.[e.linkRef]?.url,linked=interactiveLinks&&e.linkRef&&/^https:\/\//i.test(url||''),tag=linked?'a':'div';
   return `<${tag} class="slide-el slide-text${linked?' slide-video-link':''}" ${linked?`href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Watch Burton Elementary Attendance Team video on Vimeo"`:''} style="${position(e)};font-size:${font(e.size)};font-weight:${e.bold?700:400};color:#${e.color};text-align:${e.align==='ctr'?'center':e.align==='r'?'right':'left'};${e.vAlign==='ctr'?'display:flex;flex-direction:column;justify-content:center;':''}" data-fit-text><span class="slide-text-content">${esc(e.text)}</span></${tag}>`;
  }
  if(e.type==='rect')return `<div class="slide-el slide-shape geom-${esc(e.geom||'rect')}" style="${position(e)};background:${e.fill?'#'+e.fill:'transparent'};${e.stroke?'border:1px solid #'+e.stroke:''}"></div>`;
  if(e.type==='poly')return `<div class="slide-el" aria-label="${esc(e.name)}" style="${position(e)};background:#${e.fill};clip-path:polygon(${e.points.map(p=>p.map(n=>n*100+'%').join(' ')).join(',')})"></div>`;
  if(e.type==='image')return `<img class="slide-el" alt="${esc(e.name)}" src="${esc(e.src)}" style="${position(e)};object-fit:contain" loading="lazy">`;
  if(e.type==='chart')return chartPreview(e);
  return '';
 }).join('');
 return `<div class="preview-slide designed" role="${interactiveLinks&&d.els.some(e=>e.linkRef)?'group':'img'}" aria-label="Slide preview: ${esc(d.title)}"><div class="slide-el slide-header-mask"></div><div class="slide-el slide-header-accent"></div><div class="slide-el slide-header-rule"></div><div class="slide-el slide-title" style="left:5.05%;top:4.65%;width:91%;height:12.13%;font-size:${font(d.header.size)}" data-fit-text><span class="slide-text-content">${esc(d.header.text)}</span></div>${body}${src?`<div class="slide-el slide-sources">${esc((customData(s)?'Framework sources: ':'Sources: ')+src)}</div>`:''}</div>`;
}

// Fallback for browser/device font metric variations. Fit at each render and size change.
// Explicit shared line breaks keep visuals faithful to the exported PowerPoint.
function fitPreviewText(root=document){
 for(const slide of root.querySelectorAll('.preview-slide.designed')){
   const width=slide.clientWidth;if(!width)continue;
   for(const el of slide.querySelectorAll('[data-fit-text]')){
     const span=el.firstElementChild;if(!span)continue;
     const original=el.dataset.baseFont||el.style.fontSize;el.dataset.baseFont=original;el.style.fontSize=original;
     const px=parseFloat(getComputedStyle(el).fontSize);
     const r=el.getBoundingClientRect(), q=span.getBoundingClientRect();
     let ratio=Math.min(1,(r.width-.1)/Math.max(span.scrollWidth,q.width,.1),(r.height-.1)/Math.max(span.scrollHeight,q.height,.1));
     if(ratio<.99)el.style.fontSize=(px*Math.max(.65,ratio*.98))+'px';
   }
 }
}
if(typeof document!=='undefined'){
 const observed=new WeakSet();const schedule=()=>requestAnimationFrame(()=>{fitPreviewText();document.querySelectorAll('.preview-slide.designed').forEach(e=>{if(!observed.has(e)){observed.add(e);resizer.observe(e)}})});
 const resizer=new ResizeObserver(schedule);
 const watcher=new MutationObserver(schedule);
 const start=()=>{watcher.observe(document.body,{childList:true,subtree:true});schedule();document.fonts?.ready.then(schedule)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}

globalThis.SlideDesign={design,preview,titleSize,titleLayout,fitText,colors:C,W,H,kind,dataFields,dataValues,dataDefaults,customData,validateData,withData,notesFor,facilitatorFor};
})();
