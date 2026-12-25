/* GRPS Extended Day Operations Hub: the words on the site.
   Edit this file to change guidance, checklists, emails, FAQs or contacts.
   Sources (Office of Extended Learning, 2026-27): Staff Submission Requirements (Nov 19), Vendor FAQ (Nov 19),
   Vendor Staffing & Documentation Guide (Nov 20), Teacher/Staff Ordering Supplies (Dec 1), Secretary SOP (Dec 9),
   Program Observation Form (Dec 11), OEL Program Process, Program Expectations and Next Steps letters, Invoice Checklist. */

/* Budgets at this amount or more need Board of Education approval. FY 2026-27 amount, confirmed by Mel Atkins.
   The state updates it every fall: change it here and in tools/update-tracker.mjs, then refresh the snapshot. */
const BOARD_LIMIT = 32306;
const BOARD = '$' + BOARD_LIMIT.toLocaleString('en-US');

const OEL_CONTACTS = [
  ['Dr. Kyle Krol', 'Director, Office of Extended Learning', 'Approval status, Board review, partner invoices and background checks, attendance, whether a purchase is allowed', 'krolk@grps.org', '616-819-7394'],
  ['Laura Brevis', 'OEL Coordinator', 'Attendance, program and staff details, onboarding, general questions', 'brevisl@grps.org', '616-819-3136'],
  ['LyRee Adams', 'Academic OEL Coordinator', 'Attendance, program and staff details, onboarding, general questions', 'adamsl@grps.org', '616-819-2114'],
  ['Leonidia “Nia” Tolbert', 'OEL Secretary', 'Staff names, program changes, supplies, work forms (AWFs), family messages, inventory', 'tolbertl@grps.org', '616-819-2165']
];

/* ---------- The five ways in ---------- */
const P = {
  principal: { photo: ['boys', 'Three scholars with their arms around each other on the playground'], nav: 'I lead a school', sub: 'See my programs, check a budget, get one ready to start', title: 'For principals', lead: 'You decide which programs your building takes on. Here is what you need to do that.',
    tasks: ['school', 'review', 'afteryes', 'launch', 'budget', 'change'], more: [['Questions principals ask', '#/faq?who=principal']] },
  staff: { photo: ['board', 'A scholar writing on a whiteboard'], nav: 'I run a program', sub: 'Get started, send attendance, order supplies, get paid', title: 'For GRPS staff running a program', lead: 'What to do before the first session, every pay period, and at the end.',
    tasks: ['first', 'signin', 'send', 'supplies', 'pay', 'cancel', 'observe', 'finish'], more: [['Questions staff ask', '#/faq?who=staff']] },
  partner: { photo: ['eggs', 'Two scholars working on a hands-on science project'], nav: 'I am a community partner', sub: 'Check my programs, get cleared, send invoices', title: 'For community partners', lead: 'What you need before you start, what to send each month, and who to call.',
    tasks: ['myprograms', 'launch', 'clearance', 'package', 'cancel', 'change', 'observe'], more: [['Questions partners ask', '#/faq?who=partner']] },
  secretary: { photo: ['pencil', 'Two scholars with pencils and notebooks'], nav: 'I am a building secretary', sub: 'Extended Day hours and vendor questions', title: 'For building secretaries', lead: 'You have one Extended Day task: enter hours for GRPS staff who are on your Extended Day longsheet.',
    tasks: ['hours', 'longsheet', 'parents', 'school'], more: [['Questions secretaries ask', '#/faq?who=secretary']] },
  manage: { photo: ['library', 'Scholars reading together in the library'], nav: 'I work in OEL', sub: 'The whole district, and what is waiting on someone', title: 'District view', lead: 'Every program in the Master Program Doc snapshot, starting with what is waiting on someone.',
    tasks: ['portfolio', 'lookup', 'visits'], more: [['Browse every program', '#/programs?show=all']] },
  schools: { title: 'Find your school', lead: 'See every program proposed for a school, where it stands, and what comes next.' },
  programs: { title: 'Programs across the district', lead: 'See what each program does and which schools have it.' },
  guidance: { title: 'Before you commit or change anything', lead: 'Pick what is happening. You will see who needs to know and whether it needs review first.' },
  change: { title: 'Before you commit or change anything', lead: 'Pick what is happening. You will see who needs to know and whether it needs review first.' },
  resources: { title: 'Forms and tools', lead: 'The things people ask for most, ready to use.' },
  faq: { title: 'Questions and answers', lead: 'Search, or choose who you are.' },
  search: { title: 'Search the hub', lead: 'Find a school, a program, a partner, or an answer.' },
  contacts: { title: 'Who to contact at OEL', lead: 'Office of Extended Learning, 1331 Franklin, 4C building. Main line 616-819-2165.' }
};

/* ---------- What is happening? ---------- */
const GUIDANCE = {
  launch: { label: 'A program was approved and wants to start', tag: 'Check clearance first', text: 'Approval is not clearance to start. A partner program needs a signed MOU, cleared background checks, and Board approval if the budget is ' + BOARD + ' or more. Time run before full approval is not reimbursed.', go: ['Use the start checklist', '#/step/clear'], words: 'begin launch clearance' },
  schedule: { label: 'Days, times, or location are changing', tag: 'Tell OEL now', text: 'Email OEL as soon as it is decided so records and visits stay accurate. If it changes cost, transportation, dismissal, or staffing, wait for OEL’s review before you act.', email: 'change', words: 'schedule room move' },
  cancel: { label: 'Today’s session is canceled or changed', tag: 'Tell everyone by 10:00 a.m.', text: 'Tell families, the school secretary, your staff, the principal, and OEL by 10:00 a.m. or as soon as possible, so every scholar gets safely to the right place.', email: 'cancel', words: 'cancel closed snow day' },
  staff: { label: 'Staff are joining, leaving, or subbing', tag: 'Tell OEL first', text: 'Send the new names right away. Anyone who is not a GRPS employee needs a cleared background check on file before working with scholars. GRPS staff need to be added so they are paid correctly.', email: 'roster', words: 'new substitute hire' },
  vendor: { label: 'I want to bring in a new partner', tag: 'Review before you commit', text: 'Principals may propose a new partner. Before anyone makes a promise, the partner needs OEL intake, a budget that fits, an approved proposal, a signed MOU, and cleared staff.', go: ['See how review works', '#/step/review'], words: 'vendor organization provider' },
  cost: { label: 'The cost is changing, or I have money left', tag: 'Budget and MOU review', text: 'Confirm what is available with the principal first. The principal sends the revised budget to OEL. Do not spend or promise anything until review is done.', go: ['How to revise a budget', '#/principal/budget'], words: 'budget funds leftover increase' },
  scope: { label: 'The activity or program design is changing', tag: 'Budget and MOU review', text: 'The original approval does not cover a different program. Send the change to OEL before acting. A big enough change may need new approval, including the Board when the budget is ' + BOARD + ' or more.', email: 'change', words: 'scope design different' },
  low: { label: 'Fewer scholars are coming than planned', tag: 'Act early', text: 'Do not wait for the end of the program. Look at why: timing, transportation, staffing, or the activity itself. Agree on one fix with the principal, tell OEL, and check attendance again in a few weeks.', go: ['What to watch while it runs', '#/step/monitor'], words: 'attendance participation enrollment' },
  damage: { label: 'Equipment is lost, broken, or used up', tag: 'Tell OEL when it happens', text: 'Do not wait for the final inventory. Tagged equipment such as STEM kits and electronics has to be reported so the asset record stays right.', email: 'inventory', words: 'inventory damaged' },
  minor: { label: 'It’s a small detail', tag: 'Just write it down', text: 'A different snack or the order of activities goes in your program notes. No approval needed as long as cost, provider, staff, schedule, and the approved program stay the same.', words: 'minor small' }
};

/* ---------- The journey ---------- */
const STAGE_ORDER = ['plan', 'submit', 'review', 'approve', 'clear', 'operate', 'monitor', 'adjust', 'evaluate', 'close', 'decide'];
const STAGES = {
  plan: { phase: 'Build it', title: 'Plan the right program', lead: 'Start with what scholars need, then choose the activity or partner.', list: ['Which scholars, and what they need', 'What the program will do about it', 'Who will run it: GRPS staff or a partner', 'Days, times, and how many scholars', 'A budget that fits what your building has'], next: 'Check the idea against your available budget before you promise anything to a partner or family.', go: [['See programs at other schools', '#/programs'], ['What review will my budget need?', '#/principal/review']] },
  submit: { phase: 'Build it', title: 'Submit one complete proposal', lead: 'A complete proposal is reviewed faster. OEL announces when each application window opens.', list: ['The current Extended Day application, one per program', 'An itemized budget: staffing, supplies, transportation, snacks', 'How the program meets the pillars it claims', 'Who will take attendance and send it', 'Partner intake form, if a partner is involved'], next: 'Ask OEL for the current application link and window, then watch for a request to revise.', go: [['Contact OEL', '#/contacts']] },
  review: { phase: 'Build it', title: 'Know what GRPS reviews', lead: 'OEL and district teams review the program. Then the principal decides whether the building takes it on.', list: ['Fit with school need and the GRPS instructional framework', 'Section 31a outcomes, such as early literacy and grade 8 math', 'Itemized budget and allowable costs', 'Partner clearance and agreements', 'Extra review for larger budgets'], next: 'If OEL asks for changes, the principal sends the revised budget back.', go: [['What review will my budget need?', '#/principal/review'], ['See my school’s programs', '#/schools']] },
  approve: { phase: 'Get ready', title: 'Understand the decision', lead: 'Approval settles whether the program happens. It does not mean the program can start.', list: ['OEL records its decision and any conditions', 'The principal accepts or declines, sometimes with a smaller budget', BOARD + ' or more: Finance Committee, then the full Board of Education', 'Letters go to the principal, staff, and partner'], next: 'If it’s a yes, move to clearance and finish every remaining item.', go: [['See my school’s programs', '#/schools']] },
  clear: { phase: 'Get ready', title: 'Get cleared to start', lead: 'Services begin only when every item is done. Time run before full approval is not reimbursed.', tool: 'launch', next: 'Partners: do not contact families until the MOU is signed, unless OEL tells you otherwise.', go: [['Running it with GRPS staff? Use the staff checklist', '#/staff/first'], ['Background checks', '#/partner/clearance']] },
  operate: { phase: 'Run and improve', title: 'Run what was approved', lead: 'Keep the program, the budget, and the records matched to what was approved.', list: ['Sign every scholar in and out, every session', 'Write down what each session covered', 'A GRPS facilitator stays for the whole session', 'Buy supplies through OEL, never on your own', 'Send same-day changes by 10:00 a.m.'], next: 'GRPS staff send attendance every pay period. Partners send one complete package on their MOU schedule.', go: [['For GRPS staff', '#/staff'], ['For partners', '#/partner']] },
  monitor: { phase: 'Run and improve', title: 'Know if it’s on track', lead: 'OEL visits every program at least once. You should be looking more often than that.', list: ['Attendance compared with what was planned', 'Spending compared with the budget', 'What scholars are actually doing', 'Anything OEL noted on a visit'], next: 'When something is off, agree on one fix and a date to check it again.', go: [['What visitors look for', '#/staff/observe'], ['Fewer scholars than planned', '#/guidance/low']] },
  adjust: { phase: 'Run and improve', title: 'Change it the right way', lead: 'Most changes are fine. Some need review before you act.', list: ['Schedule, room, or staff: tell OEL right away', 'Cost, partner, or activity: get review first', 'Same-day changes: tell everyone by 10:00 a.m.'], next: 'Pick what is changing to see exactly what to do.', go: [['Something is changing', '#/guidance']] },
  evaluate: { phase: 'Learn and decide', title: 'See what scholars got from it', lead: 'Look at the results next to what the program said it would do.', list: ['Who came, and how often', 'Evidence for the outcome named in the proposal', 'What OEL saw on visits', 'What scholars, families, and staff say'], next: 'Write down what to keep, fix, or stop while it is fresh.', go: [['What visitors look for', '#/staff/observe']] },
  close: { phase: 'Learn and decide', title: 'Close it out', lead: 'A program is finished when the paperwork is, too.', list: ['Attendance for every session is in', 'Final timesheets or invoice are in', 'Supplies and equipment are counted: left, used, lost, or damaged', 'Anything OEL asked for is answered'], next: 'Send the inventory to OEL and settle anything still open.', go: [['Finish a program', '#/staff/finish'], ['Partner package', '#/partner/package']] },
  decide: { phase: 'Learn and decide', title: 'Decide what comes next', lead: 'Continue it, change it, grow it, replace it, or stop.', list: ['Did it reach the scholars it was for?', 'Did it do what it said it would?', 'Was it worth what it cost?', 'Would you choose this partner again?'], next: 'Record the reason so next year’s plan starts from what you learned.', go: [['Plan the next one', '#/step/plan']] }
};

/* ---------- Checklists people tick ---------- */
const CHECKLISTS = {
  launch: { items: ['Signed MOU on file with OEL', 'OEL approval recorded', 'Board of Education approval (check this off if the budget is under ' + BOARD + ')', 'Staff list with contact information sent to OEL', 'Cleared fingerprint background check (MSP and FBI) for every staff member, with proof sent to OEL', 'Start date, days, times, and site confirmed with OEL', 'One main contact named'],
    done: 'Everything is checked. Confirm the start date with OEL before the first session.', left: n => `Not yet. ${n} item${n === 1 ? '' : 's'} left.` },
  first: { items: ['My name and every staff member’s name has been sent to OEL', 'Days, times, room, and start date are right with OEL', 'One person is named to send attendance and records', 'Sign-in and sign-out sheets are ready', 'Helpers who don’t work for GRPS have finished the volunteer application and vendor clearance', 'Transportation is requested at least two weeks ahead, if we need it', 'Snacks are set up with GRPS Nutrition Services, if we want them'],
    done: 'You’re ready for the first session.', left: n => `${n} thing${n === 1 ? '' : 's'} left before the first session.` },
  package: { items: ['Invoice Checklist (attached to your MOU) on page 1', 'Invoice with number, date, GRPS PO number, MOU reference, funding source, and site', 'Each date of service: what scholars did, hours, who delivered it, how many scholars', 'Rates and totals that match the MOU, with no tax and no administrative costs', 'Attendance sheet for every date billed', 'Lesson plans or activity descriptions', 'Time and Effort Log or itemized staffing', 'Signed statement that the services were delivered', 'Supplies, technology, or equipment records (check this off if there were none)'],
    done: 'Your package is complete. Send it all in one email.', left: n => `${n} piece${n === 1 ? '' : 's'} missing. A missing piece delays payment.`, email: 'package' },
  cancel: { items: ['Families, so they can pick up their child or meet the bus', 'The school secretary', 'Everyone who works in the program', 'The building principal', 'OEL'],
    done: 'Everyone knows.', left: n => `${n} still to tell. Aim for 10:00 a.m.`, email: 'cancel' },
  finish: { items: ['Attendance for every session has been sent', 'Final timesheets are in', 'Supplies are counted: what’s left, what was used, what was lost or damaged', 'Tagged equipment is accounted for', 'Every message we sent families has been copied to OEL'],
    done: 'All set. Send the inventory to close the program.', left: n => `${n} thing${n === 1 ? '' : 's'} left to close out.`, email: 'inventory' },
  observe: { items: ['The activity matches the program that was approved', 'Adults are prepared, and there is a plan or agenda', 'Scholars are doing something, not just sitting quietly', 'Scholars have a voice or a choice in the activity', 'Staff are warm, encourage scholars, and help them through hard parts', 'The session ends with a wrap-up, a product, or work to show', 'Attendance was taken', 'Every scholar is within sight of an adult', 'The roster with emergency contacts is in the room', 'Exits are clear and the space is safe', 'There is a sign-out or dismissal routine'],
    done: 'This is what a strong visit looks like.', left: n => `${n} to work on.` }
};

/* ---------- Ready-to-send emails. Subject lines follow OEL’s Staff Submission Requirements. ---------- */
const NIA = 'tolbertl@grps.org', KROL = 'krolk@grps.org', BREVIS = 'brevisl@grps.org';
const EMAILS = {
  roster: { label: 'Staff names', when: 'Before you start, and any time staff change', to: [NIA], subject: 'Staff Roster – {program}, {building}', body: 'Hello OEL,\n\nHere is everyone working in {program} at {building}.\n\nName – role (lead, assistant, support) – start date:\n1. \n2. \n\nLeaving, with end date (if any): \n\nThank you,\n' },
  change: { label: 'A program change', when: 'As soon as it is decided', to: [NIA], subject: 'Program Change – {program}, {building}', body: 'Hello OEL,\n\nStarting [date], {program} at {building} will change:\n\nWas: \nWill be: \nWhy: \n\nDoes this affect cost, transportation, dismissal, or staffing? \n\nThank you,\n' },
  attendance: { label: 'Attendance', when: 'Every two weeks, by the end of the pay period', to: [KROL, BREVIS], subject: 'Attendance & Timesheets – {program} – Pay Period Ending [date]', body: 'Hello,\n\nAttendance for every session of {program} at {building} this pay period is attached.\n\nSessions held: \nSessions canceled: \n\nThank you,\n', note: 'Attach the sign-in sheets. Keep scholar names out of the email itself.' },
  family: { label: 'A message we sent families', when: 'Each time one goes out', to: [NIA], subject: 'Family Communication – {program}, {building}', body: 'Hello OEL,\n\nAttached is a message that went to {program} families at {building}.\n\nDate sent: \nHow it was sent (flyer, email, text, social post): \n\nThank you,\n' },
  inventory: { label: 'Inventory', when: 'At the end, and when something is lost, damaged, or used up', to: [NIA], subject: 'Inventory – {program}, {building}', body: 'Hello OEL,\n\nInventory for {program} at {building}:\n\nStill available: \nUsed: \nLost, damaged, or destroyed: \nTagged equipment (tag number and condition): \n\nThank you,\n' },
  supplies: { label: 'A supply order', when: 'At least two weeks before you need it', to: [NIA], subject: 'Supply Request – {program}, {building}', body: 'Hello OEL,\n\nI would like to order these from the approved budget for {program} at {building}:\n\n1. Item – quantity – vendor – link\n2. \n\nShared cart or wishlist link: \nNeeded by: \n\nThank you,\n', note: 'Share access to the cart so OEL can open it.' },
  cancel: { label: 'A canceled or changed day', when: 'By 10:00 a.m. the same day', to: [NIA, BREVIS], subject: 'Program Change – {program}, {building}', body: 'Hello OEL,\n\n{program} at {building} is [canceled / changed] today, [date].\n\nWhat is different: \nFamilies were told by: \nThe school secretary and principal have been told: yes / no\n\nThank you,\n' },
  package: { label: 'Monthly partner package', when: 'On your MOU schedule, usually monthly', to: [KROL], subject: 'Invoice Package – {program}, {building} – [month]', body: 'Hello Dr. Krol,\n\nOur documentation for {program} at {building} is attached in one package, with the Invoice Checklist on page 1.\n\nInvoice number: \nService dates: \nTotal: \n\nThank you,\n', note: 'Attach attendance as a file. Keep scholar names out of the email itself.' }
};
const STAFF_EMAILS = ['attendance', 'roster', 'change', 'family', 'inventory'];

/* ---------- Pick-one answers ---------- */
const CHOICES = {
  hours: { ask: 'Who is asking?', opts: [
    ['A GRPS staff member who is on my Extended Day longsheet', 'Collect their timesheet and enter the hours', 'Put Extended Day hours on a separate line from their regular hours, then submit the longsheet on your normal payroll schedule. They no longer need work forms (AWFs) for Extended Day.'],
    ['A GRPS staff member who is not on it yet', 'Nothing to enter', 'Ask them to send a paper or PDF Additional Work Form (AWF) to Nia Tolbert at tolbertl@grps.org. Electronic AWFs are not accepted for this.'],
    ['Someone who works for a partner', 'Nothing to enter', 'Their employer pays them. Do not submit any payroll or paperwork for partner-run programs.'],
    ['A partner who wants to start in our building', 'Check with OEL first', 'A partner may start only after OEL approval and a signed MOU. If OEL has not told you they are cleared, call 616-819-2165 before services begin.']] },
  pay: { ask: 'Is your name on your building’s Extended Day longsheet?', opts: [
    ['Yes', 'Give your timesheet to the building secretary', 'Use the normal payroll schedule and report only the Extended Day hours you worked. You do not need work forms (AWFs) anymore.'],
    ['No', 'Send a work form to Nia', 'Complete a paper or PDF Additional Work Form (AWF) and send it to Nia Tolbert at tolbertl@grps.org. Electronic AWFs will be denied because they have to go through OEL.'],
    ['I’m not sure', 'Ask your building secretary', 'They can check the longsheet. If you’re missing, ask your principal to send your name to OEL.']] }
};

/* ---------- What each program does. Matched to the tracker by name. ---------- */
const TYPES = { ac: 'Academic', ar: 'Arts', he: 'Healthy living', we: 'Wellness and community', st: 'STEM' };
const ABOUT = [
  [/b&gc/i, 'Boys & Girls Club after-school', 'ac ar he we st', 'A safe, supportive place after school with a mix of activities.'],
  [/bridge to success/i, 'Bridge to Success', 'ac we', 'Targeted academic help and positive youth development.'],
  [/cerebritos/i, 'Cerebritos', 'ac we', 'Hands-on brain science.'],
  [/e-?\s?sports/i, 'E-Sports', 'ac we', 'Team gaming that builds strategy, digital skills, and belonging.'],
  [/girls choral/i, 'Girls Choral Academy', 'ac we', 'Music education and performance for girls.'],
  [/green team/i, 'Green Team', 'ac he we', 'Student-led projects that care for the environment.'],
  [/garden/i, 'Gardening Club', 'ac he we', 'Scholars learn to grow food for themselves and their families.'],
  [/learning lounge/i, 'Learning Lounge', 'ac', 'Homework help and study habits in a focused space.'],
  [/jump club/i, 'Little Red Hawks Jump Club', 'he we', 'Movement, teamwork, and confidence.'],
  [/ost enrichment/i, 'OST Enrichment & Academic Support', 'ac ar', 'Academic support and enrichment right after school.'],
  [/poetry empowered/i, 'Poetry Empowered', 'ac we', 'Creative writing, poetry, and spoken word.'],
  [/resurgence/i, 'Resurgence', 'ac ar we st', 'Open play, snacks, and learning labs in STEM, arts, and sports.'],
  [/lego league/i, 'FIRST LEGO League Robotics', 'ac we st', 'Teams design, build, and program LEGO robots.'],
  [/ftc|first team/i, 'FIRST Robotics', 'ac we st', 'Scholars design, build, and code a competition robot.'],
  [/robotics/i, 'Robotics', 'ac we st', 'Scholars build and code robots as a team.'],
  [/creative corner/i, 'Creative Corner', 'ac ar we', 'Art and hands-on making for elementary scholars.'],
  [/stem scholars/i, 'STEM Scholars', 'ac st', 'STEM projects that connect to college and careers.'],
  [/kids count/i, 'Kids Count', 'ac st', 'A new STEM topic each week, plus math-fact games.'],
  [/math tutoring/i, 'Math Tutoring', 'ac', 'Extra help to raise math proficiency.'],
  [/mastodons/i, 'Mastodons on the Move', 'ac', 'Tutoring and academic support.'],
  [/8th hour/i, '8th Hour', 'ac', 'Tutoring and structured study time after school.'],
  [/saturday academics/i, 'Saturday Academics and Behavior Support', 'ac we', 'Saturday academic support and behavior follow-up.'],
  [/saturday school/i, 'Saturday School', 'ac we', 'Academic help and credit recovery.'],
  [/literacy program/i, 'After-School Reading and Literacy', 'ac', 'Focused reading instruction in addition to class.'],
  [/^tutoring/i, 'Tutoring', 'ac', 'Extra help in core subjects.'],
  [/wmcat/i, 'WMCAT Teen Arts & Tech', 'ac ar we', 'Studio space, equipment, and mentoring from local artists.'],
  [/african drumming/i, 'African Drumming and Culture', 'ar he we', 'Drumming, composing, and performing.'],
  [/storytelling/i, 'West African & Congo Storytelling', 'ac ar we', 'Culture and performance through storytelling.'],
  [/art of dance/i, 'Art of Dance', 'ar he we', 'Classical ballet taught around scholars’ interests.'],
  [/aviators/i, 'Young Aviators Club', 'ac we st', 'Navigation, weather, drones, and a short flight.'],
  [/girls just/i, 'Girls Just Want to Have Fun', 'ac ar he we', 'A club for high school girls to learn, lead, and lift each other up.'],
  [/healing through play/i, 'Healing Through Play', 'he we', 'Weekly tools for emotional health, taught through play.'],
  [/kidstage/i, 'KidStage', 'ac ar we', 'Theater skills that end in a show for family and friends.'],
  [/momentum/i, 'Momentum', 'ac ar he we', 'Dance and movement that build confidence and leadership.'],
  [/project emma/i, 'Project Emma', 'ac he we st', 'Technology education, coding, and career pathways.'],
  [/school support/i, 'School Support for Success', 'ac we', 'Tools and support that help scholars thrive.'],
  [/strategic minds/i, 'Strategic Minds Gaming Club', 'ac we', 'Tabletop games that build critical thinking.'],
  [/book club/i, 'Student-Led Book Club', 'ac we', 'Scholars choose, read, and discuss books together.'],
  [/writing club/i, 'Writing Club', 'ac we', 'Time and support for creative writing.'],
  [/boys to men/i, 'Boys to Men', 'ac he we', 'Mentoring in character, leadership, and academics.'],
  [/^camp$/i, 'Camp', 'ac ar he we st', 'Cabin living and outdoor learning for sixth graders.'],
  [/environmental exp/i, 'Environmental Experiences', 'ac ar he we st', 'Overnight outdoor learning for elementary scholars.'],
  [/overnight/i, 'Overnight Outdoor Learning Camp', 'ac ar he we st', 'Hands-on environmental science in nature.'],
  [/k-5 after/i, 'K-5 After-School Program', 'ac ar he we st', 'Academics, enrichment, and caring adults after school.'],
  [/red hawk round/i, 'Red Hawk Round Up', 'ac ar he we st', 'Athletics, STEM, and visual arts for grades 3 to 8.'],
  [/school of hope/i, 'School of Hope Readers', 'ac we', 'Focused help with reading, writing, and speaking.'],
  [/soccer/i, 'Soccer Buddies', 'he we', 'Soccer skills and good sportsmanship.'],
  [/social media/i, 'Social Media Scholars', 'ac ar we', 'Scholars learn journalism and tell their school’s story.'],
  [/yearbook/i, 'Yearbook Club', 'ac we', 'Scholars write, edit, and design the yearbook.'],
  [/nutrition/i, 'Nutrition and Agricultural Education', '', '']
];

/* ---------- FAQs ---------- */
const FAQ_AUDIENCES = { principal: 'Principals', staff: 'GRPS staff running a program', partner: 'Community partners', secretary: 'Building secretaries', shared: 'Everyone' };
const FAQ_TOPICS = { funding: 'Budget and spending', partner: 'Choosing a partner', approval: 'Approval and starting', operations: 'Running and changing', pay: 'Pay and hours', invoice: 'Invoices and closing out', why: 'About Extended Day' };
const FAQS = [
  { audience: 'shared', topic: 'approval', q: 'My program was approved. Can we start?', a: 'Not until it is cleared. Partner programs need a signed MOU, OEL approval, a cleared background check for every staff member, and Board of Education approval if the budget is ' + BOARD + ' or more. Time run before full approval is not reimbursed, even if approval comes later. If you are not sure, ask Dr. Kyle Krol before you begin.' },
  { audience: 'shared', topic: 'operations', q: 'We have to cancel today. Who do we tell?', a: 'Families, the school secretary, everyone who works in the program, the principal, and OEL. Do it by 10:00 a.m. or as soon as you can, so every scholar gets safely to the right place.' },
  { audience: 'principal', topic: 'funding', q: 'How much choice do I have in picking a program?', a: 'A lot. You choose the program or partner that fits what your scholars need, within your building’s budget, Section 31a rules, and GRPS approval requirements.' },
  { audience: 'principal', topic: 'funding', q: 'Can I use leftover Extended Day money for something else?', a: 'Possibly. Confirm the money is still available and the new use is allowed. If it changes the program, cost, or partner, it needs OEL review before you commit.' },
  { audience: 'principal', topic: 'partner', q: 'Can I choose a new community partner?', a: 'Yes, you may propose one. The partner has to finish GRPS intake, clearance, budget, agreement, and approval steps before services begin, so do not make a final promise until review is complete.' },
  { audience: 'principal', topic: 'approval', q: 'When does a budget go to the Board of Education?', a: 'When it is ' + BOARD + ' or more. The Finance Committee reviews it first, usually on the last Monday of the month, and then the Board, usually on the first Monday. The MOU can be signed only after the Board approves, so plan ahead. Dr. Kyle Krol can confirm dates.' },
  { audience: 'principal', topic: 'operations', q: 'What if fewer scholars come than we planned?', a: 'Act early. Look at timing, transportation, staffing, and the activity itself. Agree on one fix, tell OEL, and check attendance again in a few weeks.' },
  { audience: 'principal', topic: 'operations', q: 'What happens after an OEL visit?', a: 'If the observer suggests follow-up, they share their notes with you, because programs in your building are yours to oversee. OEL then visits again two to three weeks later.' },
  { audience: 'principal', topic: 'operations', q: 'Who arranges transportation?', a: 'The building does. Send the request at least two weeks before you need it, and let OEL know. A request is not a guarantee, so have a parent pick-up plan.' },
  { audience: 'staff', topic: 'pay', q: 'How do I get paid for Extended Day hours?', a: 'If you are on your building’s Extended Day longsheet, give your timesheet to the building secretary. If you are not on it yet, send a paper or PDF Additional Work Form (AWF) to Nia Tolbert at tolbertl@grps.org. Electronic AWFs are not accepted for this.' },
  { audience: 'staff', topic: 'operations', q: 'When do I send attendance?', a: 'Every two weeks, by the end of the GRPS pay period, to Dr. Kyle Krol and Laura Brevis. Include every session held in that period, with each scholar’s time in and time out.' },
  { audience: 'staff', topic: 'funding', q: 'Can I buy supplies and be paid back?', a: 'No. All purchases go through OEL because of grant rules, and purchases made another way are not reimbursed. Email your list at least two weeks before you need it. You pick up the order at the OEL office.' },
  { audience: 'staff', topic: 'funding', q: 'What can’t we spend program money on?', a: 'T-shirts and celebrations such as parties or banquets are not allowed. If you are unsure about anything else, ask Dr. Kyle Krol before you order.' },
  { audience: 'staff', topic: 'operations', q: 'Can we have snacks?', a: 'Yes. Contact Catherine Walter in GRPS Nutrition Services to set up free snacks and complete the paperwork.' },
  { audience: 'staff', topic: 'operations', q: 'Can someone who doesn’t work for GRPS help?', a: 'Yes, after they finish the volunteer application and vendor clearance. That has to happen before they are with scholars.' },
  { audience: 'staff', topic: 'funding', q: 'How do robotics programs order parts or pay registration?', a: 'Email Nia Tolbert with the program and school, vendor, items, total, deadline, and a quote, cart link, or invoice. Use the subject line “Order Request – [Program] – [Vendor].” Send it as early as you can so payment lands before the vendor’s deadline.' },
  { audience: 'shared', topic: 'operations', q: 'What should we expect from an OEL visit?', a: 'OEL visits every program at least once, sometimes without notice. Visitors look at whether scholars are engaged, whether the activity matches what was approved, safety, and only the pillars your proposal named. Tell OEL if there is a session you would like them to see.' },
  { audience: 'partner', topic: 'funding', q: 'Who decides how much money my program gets?', a: 'The principal at each school. Do not assume a figure; ask. If you cannot run the program within the budget, tell the principal early and OEL will help you both work out next steps.' },
  { audience: 'partner', topic: 'funding', q: 'How do I send a revised budget?', a: 'Send it to the principal, who sends it to OEL. Include the updated line items and total, a short note on what changed and why, and how it affects the program.' },
  { audience: 'partner', topic: 'invoice', q: 'What goes in my monthly package?', a: 'The Invoice Checklist on page 1, then your invoice, attendance, lesson plans, and a Time and Effort Log or itemized staffing. Send it all together to Dr. Kyle Krol at krolk@grps.org on your MOU schedule, which is monthly for most partners.' },
  { audience: 'partner', topic: 'invoice', q: 'Why was my invoice returned?', a: 'Usually because attendance or service dates were missing. Rates also have to match your MOU, and invoices cannot include tax or administrative costs.' },
  { audience: 'partner', topic: 'approval', q: 'What background checks do my staff need?', a: 'A Michigan State Police and FBI fingerprint check, cleared before their first day, under GRPS Policy 3740. Your organization arranges and pays for them and sends OEL proof. GRPS also runs a statewide ICHAT check on all program staff.' },
  { audience: 'partner', topic: 'approval', q: 'When can we contact families?', a: 'After the MOU is signed, unless OEL tells you otherwise. Confirm your start date with OEL before you begin sign-ups.' },
  { audience: 'secretary', topic: 'pay', q: 'Do I enter hours for partner staff?', a: 'No. Partners pay their own employees. Do not submit payroll or paperwork for a partner-run program.' },
  { audience: 'secretary', topic: 'pay', q: 'Why do Extended Day hours go on a separate line?', a: 'They are paid from grant funds, so they have to be tracked apart from the regular contractual workday.' },
  { audience: 'secretary', topic: 'operations', q: 'A parent asked who runs the program. What do I say?', a: 'It may be GRPS staff or an approved partner. Your school’s page on this site shows which. For other questions, send them to the program lead or OEL at 616-819-2165.' },
  { audience: 'shared', topic: 'invoice', q: 'What has to happen when a program ends?', a: 'Send the last attendance, final timesheets or invoice, and an inventory of what is left, used, lost, or damaged. Then the school can decide whether to continue.' },
  { audience: 'shared', topic: 'why', q: 'Why are the expectations changing?', a: 'Extended Day has grown quickly. Clearer steps protect scholars, get people paid on time, and keep the funding secure. Partners remain essential, and principals still choose what fits their school.' }
];
