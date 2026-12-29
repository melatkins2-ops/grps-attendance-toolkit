/* The year, month by month. Wording has no year in it, so it can be used every year. Text in [brackets] is updated each time.
   Newsletter wording follows the issues of The Attendance Blueprint written since 2025. */
(()=>{
'use strict';
const AW='https://www.attendanceworks.org/',PB=['Strive for Less Than 5 Playbook','https://grps.org/downloads/css/sflt5_playbook-5.22.26.pdf'];
window.MONTHS=[
{id:'jul',m:7,name:'July',theme:'Get ready',focus:'Enter the new school year’s dates here. Update contacts, choose newsletter themes and set the four CoP dates.',
 session:['team','principal',30],msg:'start',report:'',slides:[],news:null},
{id:'aug',m:8,name:'August',theme:'Welcome back',focus:'Form the attendance team, set the meeting schedule and welcome every family.',
 session:['basics','all',30],msg:'start',report:'U-CHRON-028',slides:['definition','tiers','responsibility'],news:{
 title:'Welcome back!',open:'Welcome back! Each month, this newsletter will share updates, tips and tools to help your school improve attendance.\nChronic absence means missing 10% or more of the school year for any reason. That is about 18 days in a full year, or 2 days a month. Scholars who miss that much are more likely to read below grade level, fail courses and leave high school.\n[Add one sentence about last year’s results.]',
 data:'End of last school year',need:['Let’s get started','- Create a team, or use one you already have, such as ILT or PBIS+.\n- Look at your attendance data in Synergy Analytics.\n- Match supports to each tier.\n- Keep reviewing the data to see if the supports are working.'],
 strat:['Welcoming families back','Call families to introduce yourself. Make sure they have the right start time and transportation information, and know who to ask for help.\nMake a personal call to the families of scholars who were chronically absent last year.'],
 know:'',rep:['U-CHRON-028','Shows how many scholars are in each attendance category in your building. It does not list names, so it is safe to share with your team.'],
 links:[PB,['Build positive relationships with families',AW+'resources/toolkits/teaching-attendance-2-0/create-a-welcoming-environment-that-engages-students-and-families/strategy-1-build-positive-relationships/']]}},
{id:'sep',m:9,name:'September',theme:'Attendance Awareness Month',focus:'Hold the first team meeting with data and find out who has already missed 2 or more days.',
 session:['team','teams',60],msg:'long-weekend',report:'ATD406 / ATP405',slides:['mt-roles','root','team'],news:{
 title:'Attendance Awareness Month',open:'September is National Attendance Awareness Month. It is a great time to help families build strong routines.\nHow a scholar starts the year often shows how they will finish. Early outreach, connection and support pay off all year.',
 data:'August',need:['Why do scholars miss school?','- Barriers: transportation, housing, health or family schedules get in the way.\n- Aversion: something about school is hard, such as anxiety, safety or a bad experience.\n- Disengagement: the scholar does not feel connected to school.\n- Myths: families may not know how quickly absences add up, or that early grades count too.'],
 strat:['Build your attendance team','- Include different roles: the principal, a teacher, the secretary, your Family Support Specialist and your KSSN coordinator if you have one.\n- Meet on a regular schedule and use a common agenda.\n- Review your data at every meeting.\n- Match each support to the reason a scholar is missing school.'],
 know:'[Ask Assessment and Evaluation for this year’s number.] Many scholars who are chronically absent in October are still chronically absent in June.',
 rep:['Synergy Analytics','Use the attendance dashboards to look at your school by grade and group, and to spot patterns early.'],
 links:[PB,['Attendance Awareness Campaign','https://awareness.attendanceworks.org/'],['Why students are absent',AW+'chronic-absence/addressing-chronic-absence/3-tiers-of-intervention/root-causes/']]}},
{id:'oct',m:10,name:'October',theme:'Start strong with your team',focus:'Reach out to scholars who missed several days in September. Pick one schoolwide move.',
 session:['cop1','teams',90],msg:'long-weekend',report:'EWI 204',slides:['agenda','mt-meeting-1','recognition'],news:{
 title:'How you start is how you finish',open:'A team that looks at attendance data and acts on it is one of the best ways to reduce absences.\nInvite people who see attendance from different sides, such as the school nurse or health aide, youth advocates, KSSN and building secretaries. Try to meet at least once a month.',
 data:'September',need:['Chronic absence starts early','Strong routines in the first weeks set scholars up for the year. Postcards, phone calls, orientation and fall PBIS events all help scholars and families feel they belong.'],
 strat:['Attendance challenges','A challenge can build excitement around good and improving attendance. Try a grade-level competition, a classroom challenge or teacher shout-outs.\nKeep it short, celebrate improvement and pick rewards that cost little.'],
 know:'Attendance can be part of a team you already have. Adding it to PBIS puts everyone who supports scholars in one room.',
 rep:['EWI 204: Early Warning Indicators','Brings grades, attendance, suspensions and test data together. Look for scholars with 3 or 4 indicators off track, and start there.'],
 links:[PB,['Attendance incentives and contests','https://awareness.attendanceworks.org/attendance-incentives-contests/']]}},
{id:'nov',m:11,name:'November',theme:'Connect and celebrate',focus:'Check on the October schoolwide move. Send the before-break message to families.',
 session:['prevention','all',30],msg:'before-break',report:'ATD201 / ATP201',slides:['schoolwide','recognition','conditions'],news:{
 title:'Connecting and celebrating',open:'Talking with families and celebrating good and improved attendance help build a strong culture at your school. Supports that reach every scholar make the biggest difference.',
 data:'October',need:['Tier 1: supports for every scholar','Celebrations, friendly competitions and shout-outs are low-cost ways to recognize good and improving attendance. Certificates and positive calls home tell scholars and families, “We see you.”'],
 strat:['Help families plan travel','Holidays often mean travel. Ask families to plan trips for days when school is closed.\nShare the school calendar in a newsletter, a social media post or a call, and say why each day matters.'],
 know:'Scholars tend to miss more school in the winter months. Reaching families before then can make a real difference.',
 rep:['ATD201 / ATP201: Attendance Profile','Shows one scholar’s full attendance record, including reasons. Use it in conferences and support meetings, and keep it in Synergy.'],
 links:[PB,['Examples of tiered practices',AW+'chronic-absence/addressing-chronic-absence/examples-of-tiered-practices/'],['Holiday messages',AW+'resources/messaging/holiday-messaging/']]}},
{id:'dec',m:12,name:'December',theme:'Before winter break',focus:'Plan a reason to come on the last days before break. Share winter resources with families.',
 session:['cop2','teams',90],msg:'before-break',report:'ATD406 / ATP405',slides:['tiers','match','action'],news:{
 title:'Finishing the semester strong',open:'December is here. As the first semester ends, these resources can help scholars keep coming and keep learning.',
 data:'November',need:['Winter resources for families','Break is welcome for many families and hard for others. Share local food, health and housing resources before school closes, and tell families who to call if they need help.'],
 strat:['Act early','Look for scholars who are at risk (missing 5% to under 10% of days) or moderately chronically absent (10% to under 20%).\nTalk with the scholar and family to learn the reason, then work with your team to match a support to it.'],
 know:'The days just before a break are some of the most missed days of the year. Plan something scholars will not want to miss.',
 rep:['ATD406 / ATP405: Student List by Attendance','Lists scholars who have missed the number of days you choose, so you can reach out early. Keep the list in Synergy.'],
 links:[PB,['Grand Rapids Public Library','https://www.grpl.org/'],['Holiday messages',AW+'resources/messaging/holiday-messaging/']]}},
{id:'jan',m:1,name:'January',theme:'Navigating winter and health',focus:'Call scholars who were absent before break. Review semester 1 by grade and group.',
 session:['data','teams',60],msg:'welcome-back',report:'ATD401 / ATP402',slides:['data','baseline','voice'],news:{
 title:'Navigating winter',open:'Welcome back from winter break! Cold weather, illness and transportation can make it harder to get to school. This is a good time to remind families why each day matters and where to find help.',
 data:'Semester 1',need:['How sick is too sick?','Families often are not sure when to keep a child home. Fever, vomiting or diarrhea means stay home. A mild cold with no fever usually means come to school.\nShare the flyer below. Families can call the school nurse or health aide with questions.'],
 strat:['Personalized outreach','A call or message from a caring adult works best when it fits the scholar. It moves the talk from reminders to solving the problem together.\n- Look at the scholar’s attendance profile first.\n- Start with something positive.\n- Ask what gets in the way, and listen.\n- Agree on one next step and a day to check back.'],
 know:'',rep:['ATD401 / ATP402: Student Absence Totals','Shows scholars over the number of absences you choose, with reasons. Use it to plan outreach, and keep it in Synergy.'],
 links:[PB,['When is sick too sick for school?',AW+'wp-content/uploads/2019/06/Attendance-Works-When-Is-Sick-Too-Sick-092524.pdf'],['Winter weather tips for families',AW+'wp-content/uploads/2019/06/Winter_parents-handout-121625.pdf']]}},
{id:'feb',m:2,name:'February',theme:'Get ahead of the spring slump',focus:'Recheck who is close to 10% and 20%. Plan for the weeks around spring break.',
 session:['cop3','teams',90],msg:'long-weekend',report:'U-CHRON-028',slides:['tier2','tier3','mt-monitor'],news:{
 title:'Get ahead of the spring slump',open:'Spring is coming, and so is the drop in attendance that often comes with it. Schools call it the spring slump.\nWe can stay ahead of it by reviewing data, finding the reasons behind absences and reaching out often.',
 data:'January',need:['What is the spring slump?','Attendance often dips before and after spring break. Set your plan now, so supports are in place before the dip starts.'],
 strat:['Tiered interventions','Some scholars need more than schoolwide supports. Choose the support that fits the reason:\n- Small groups for social and emotional skills, grief or mentoring\n- Mental health therapists, KSSN coordinators, health staff or social workers\n- Tutoring or academic support\n- A Scholar Success Team meeting\n- A referral to the McKinney-Vento office'],
 know:'',rep:['U-CHRON-028: Cumulative CA Status','Shows counts by attendance category. Compare this month with January to see which way scholars are moving.'],
 links:[PB,['Spring slide resources',AW+'resources/spring-attendance-slide/'],['GRPS mental health services','https://grps.org/departments/school-based-mental-health-services/'],['GRPS homeless services','https://grps.org/departments/homeless-services/']]}},
{id:'mar',m:3,name:'March',theme:'Testing season',focus:'Tell families about test dates. Plan an attendance challenge for after spring break.',
 session:['family','all',30],msg:'before-break',report:'U-ATRW-001',slides:['calendar','recognition','integrated-family-updates'],news:{
 title:'Spring testing season',open:'Testing season is close, and scholars need to be here to show what they have learned.\nTell families which tests are coming, the dates and times, and how they can help at home. That helps attendance on test days and gets scholars ready to do their best.\n[Add this year’s test dates and links to family guides.]',
 data:'February',need:['Every test day counts','Make-up days are limited. Ask families to plan appointments and travel around test dates.'],
 strat:['Plan an attendance challenge','- One month before: set the goal, ask scholars for ideas and tie it to PBIS+.\n- One week before: tell families and put up signs.\n- Kickoff: start with a short event.\n- Halfway: share progress and cheer people on.\n- End: celebrate, and recognize improvement too.'],
 know:'',rep:['U-ATRW-001: Attendance Reward List','Lists scholars at or below the number of absences you choose. Use it to plan recognition.'],
 links:[PB,['What makes an attendance incentive work',AW+'what-makes-an-attendance-incentive-program-successful/']]}},
{id:'apr',m:4,name:'April',theme:'Finish strong',focus:'Welcome scholars back from spring break. Decide which grades can still reach the goal.',
 session:['cop4','teams',90],msg:'improved',report:'U-TAR-001 / U-TAR-002',slides:['recognition','measure','decision'],news:{
 title:'Celebrating good and improved attendance',open:'The last stretch of the year is here. It is a great time to celebrate scholars who come every day and scholars who are getting better.\n[If the send date falls in spring break, move it to the week after.]',
 data:'March',need:['Improvement deserves a celebration','A scholar who went from missing two days a week to one has made real progress. Tell the scholar and the family that you noticed.'],
 strat:['Recognize progress','- Make a positive call or send a note home.\n- Give shout-outs in class or at an assembly.\n- Recognize whole classes or grades that improve.\n- Avoid perfect-attendance awards that may push sick scholars to come.'],
 know:'',rep:['U-TAR-001 / U-TAR-002: Tardy Count by Grade','Shows total tardies by grade, with no names. Look for a time of day or a grade that needs a schoolwide fix.'],
 links:[PB,['Attendance incentives and contests','https://awareness.attendanceworks.org/attendance-incentives-contests/']]}},
{id:'may',m:5,name:'May',theme:'Mental Health Awareness Month',focus:'Connect attendance to belonging. Start planning next year’s attendance calendar.',
 session:['prevention','all',60],msg:'improved',report:'U-CHRON-028',slides:['condition-belonging','condition-wellbeing','sel-in-practice'],news:{
 title:'Mental health and attendance',open:'May is Mental Health Awareness Month. When scholars feel well and feel they belong, they are more likely to come to school.\nGRPS has resources for scholars and families who need support, including help in a crisis.',
 data:'April',need:['Listen to scholars','Scholar voice helps everyone feel seen, heard and valued. Ask scholars what would make school a place they want to be.'],
 strat:['Use your Panorama results','Panorama asks scholars about topics tied to attendance, such as sense of belonging.\n- Find one strength and one need in your results.\n- Look for groups of scholars who feel less connected.\n- Choose one change to make before the year ends.'],
 know:'',rep:['U-CHRON-028: Cumulative CA Status','Shows counts by attendance category. Compare April with the start of the year.'],
 links:[PB,['GRPS mental health services','https://grps.org/departments/school-based-mental-health-services/'],['Crisis resources','https://grps.org/departments/school-based-mental-health-services/crisis-resources/']]}},
{id:'jun',m:6,name:'June',theme:'Year in review',focus:'Review the year. Decide what to keep, change and stop. Save your best practices for next year.',
 session:['monitoring','teams',60],msg:'improved',report:'U-CHRON-031',slides:['measure','mt-example','closing'],news:{
 title:'A year in review',open:'Thank you for everything you did this year to help scholars be here and be ready to learn.\n[Add one sentence about this year’s results.]\nBefore you leave for summer, take a few minutes to plan for a strong start in the fall.',
 data:'Year to date',need:['What did we learn?','- What worked for the whole school?\n- Which supports helped scholars the most?\n- Which scholars should we reach out to first in August?'],
 strat:['Plan the whole year','Use a year-long planning calendar to map activities, leads and dates for each month. Start with the weeks before and after breaks.'],
 know:'',rep:['U-CHRON-031: Attendance Tracking Tool','Compares results by marking period, semester and end of year. Use it to set next year’s goal.'],
 links:[PB,['Year-long planning calendar',AW+'wp-content/uploads/2019/06/Attendance-Planning-Calendar-K-12-BLANK-FORM-rev-3-28-23.pdf']]}}];
})();
