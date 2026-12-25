/* GRPS Extended Day Operations Hub: how the site works. The words live in content.js.
   Every view has its own address (for example #/schools/aberdeen-academy), so the browser
   Back button works and any page can be bookmarked or shared. */

/* ---------- Schools and the tracker snapshot ---------- */
const GRPS_SCHOOLS = ["Aberdeen Academy", "Blandford", "Brookside Elementary", "Buchanan Elementary", "Burton Elementary", "Burton Middle School", "C.A. Frost Environmental Science Academy Elementary", "C.A. Frost Environmental Science Academy Middle/High School", "Campus Elementary", "Center for Economicology", "Cesar E. Chavez Elementary", "City Middle/High School", "Coit Creative Arts Academy", "Congress Elementary", "Dickinson Academy", "Gerald R. Ford Academic Center", "Grand Rapids Learning Center", "Grand Rapids Montessori Academy Elementary", "Grand Rapids Montessori Academy Middle/High School", "Grand Rapids Museum Middle School", "Grand Rapids Museum High School", "Grand Rapids University Preparatory Academy", "Harrison Park Academy", "Innovation Central Middle School", "Innovation Central High School", "Ken-O-Sha Park Elementary", "Kent Hills Elementary", "Martin Luther King Jr. Leadership Academy", "Mulick Park Elementary", "Newcomers Community Schools", "North Park Montessori", "Ottawa Hills Middle School", "Ottawa Hills High School", "Palmer Elementary", "Ridgemoor Park Montessori", "Shawmut Hills Elementary", "Sherwood Park Global Studies Academy", "Sibley Elementary", "Southeast Career Pathways", "SWCC Elementary", "Southwest Middle High School - Academia Bilingüe", "Union High School", "Westwood Middle School", "Zoo School"];

/* The source tracker writes school names in many short forms, so each official school has a
   pattern for the names the tracker uses. The site check fails if a tracker row matches none. */
const SCHOOL_MATCH = [['Aberdeen Academy', /aberdeen/], ['Blandford', /blandford/], ['Brookside Elementary', /brookside/], ['Buchanan Elementary', /buchanan/], ['Burton Elementary', /burton el/], ['Burton Middle School', /burton ms/], ['C.A. Frost Environmental Science Academy Elementary', /frost el/], ['C.A. Frost Environmental Science Academy Middle/High School', /frost mhs/], ['Campus Elementary', /(^|, *)campus/], ['Cesar E. Chavez Elementary', /chavez/], ['City Middle/High School', /city mhs|city high/], ['Coit Creative Arts Academy', /coit/], ['Congress Elementary', /congress/], ['Dickinson Academy', /dickinson/], ['Gerald R. Ford Academic Center', /\bford/], ['Grand Rapids Learning Center', /learning center/], ['Grand Rapids Montessori Academy Elementary', /montessori el/], ['Grand Rapids Montessori Academy Middle/High School', /grmontessori mhs|gr montessori hs/], ['Grand Rapids Museum High School', /museum hs/], ['Grand Rapids University Preparatory Academy', /university prep/], ['Harrison Park Academy', /harrison/], ['Innovation Central Middle School', /innovation (cms|central ?ms)/], ['Innovation Central High School', /innovation (chs|central ?hs)/], ['Ken-O-Sha Park Elementary', /ken-o-sha/], ['Kent Hills Elementary', /kent hills/], ['Martin Luther King Jr. Leadership Academy', /mlk/], ['Mulick Park Elementary', /mulick/], ['North Park Montessori', /north ?park/], ['Ottawa Hills Middle School', /ottawa ?hms|ottawahillsms/], ['Ottawa Hills High School', /ottawa hills hs/], ['Ridgemoor Park Montessori', /ridgemoor/], ['Shawmut Hills Elementary', /shawmut/], ['Sherwood Park Global Studies Academy', /sherwood/], ['Sibley Elementary', /sibley/], ['SWCC Elementary', /southwest el/], ['Southwest Middle High School - Academia Bilingüe', /southwest mhs/], ['Union High School', /union/], ['Westwood Middle School', /westwood/], ['Zoo School', /zoo/]];

const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* Old addresses that people may have saved keep working. */
const SLUG_ALIAS = { 'southwest-elementary-academia-bilingue': 'swcc-elementary' };
const schoolBySlug = s => GRPS_SCHOOLS.find(n => slug(n) === (SLUG_ALIAS[s] || s));
const esc_ = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function trackerRows() { return Array.isArray(window.EXTENDED_DAY_TRACKER) ? window.EXTENDED_DAY_TRACKER.filter(r => String(r['Program Name'] || '').trim()) : []; }
/* Match on the tracker's School column; fall back to the Building column if the short name is unfamiliar. */
function schoolsForRow(r) {
  const find = v => { const loc = String(v || '').toLowerCase(); return loc ? SCHOOL_MATCH.filter(m => m[1].test(loc)).map(m => m[0]) : []; };
  const hit = find(r['School'] || r['Location/schools']);
  return hit.length ? hit : find(r['Building']);
}
function programsFor(school) { return trackerRows().filter(r => schoolsForRow(r).includes(school)); }

/* OEL reviews, then the principal decides whether the building takes the program on.
   The Status column (Accepted / Declined / Pending) is the building's final word. */
function programStatus(r) {
  const t = k => String(r[k] || '').trim().toLowerCase();
  const status = t('Status'), principal = t('Principal Decision'), oel = t('OEL Approval'), letter = t('Approval Letter');
  const saidYes = /^yes/.test(principal);
  if (oel === 'denied' || /^deny/.test(letter)) return ['denied', 'Not approved'];
  if (status === 'declined' || principal === 'no') return ['declined', 'Declined by school'];
  if (status === 'accepted' && !/waiting/.test(principal)) {
    if (oel === 'revise' || (!oel && /revise/.test(letter))) return ['revise', 'Accepted, revision needed'];
    return ['approved', 'Moving forward'];
  }
  if (saidYes) return oel === 'revise' ? ['revise', 'Revision needed'] : ['review', 'Final status pending'];
  if (/waiting/.test(principal) || status === 'pending' || oel === 'approved') return ['pending', 'Waiting on principal'];
  if (oel === 'revise' || /revise/.test(letter)) return ['revise', 'Revision needed'];
  return ['review', 'Final status pending'];
}
const NEXT_STEP = {
  revise: ['OEL asked for changes. Update the proposal or budget; the principal sends it back to OEL.', 'How to revise a budget', '#/principal/budget'],
  pending: ['The principal still has to say yes or no. Partners should confirm the budget with the principal.', 'How decisions work', '#/step/approve'],
  review: ['The final status is not recorded yet. Ask OEL if you expected an answer.', 'Contact OEL', '#/contacts'],
  approved: ['Finish clearance before the first session. Moving forward does not mean cleared to start.', 'Can it start?', '#/step/clear'],
  declined: ['The school chose not to take this on. Talk with the principal about what the building can support.', 'See other programs', '#/programs'],
  denied: ['OEL did not approve this proposal. Talk with OEL about another way to meet the need.', 'Contact OEL', '#/contacts']
};
const OPEN = ['revise', 'pending', 'review'], NO = ['declined', 'denied'];
const CATEGORY = { 'vendor cont': 'Returning partner', 'vendor new': 'New partner', 'academic new': 'New academic program', 'academic continue': 'Returning academic program', 'non-ac new': 'New enrichment program', 'non-ac continue': 'Returning enrichment program' };
const category = r => CATEGORY[String(r['Category'] || '').trim().toLowerCase()] || '';
const runBy = r => r['Provider'] === 'District-run' ? 'Run by GRPS staff' : r['Provider'] ? `Run by ${r['Provider']}` : '';
const about = name => ABOUT.find(a => a[0].test(name));
const displayName = name => { const a = about(name); return a ? a[1] : String(name).trim(); };

function fmtDate(v) {
  const s = String(v || '').trim(); let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/), d = null;
  if (m) d = new Date(+m[1], +m[2] - 1, +m[3]);
  else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) d = new Date(+(m[3].length === 2 ? '20' + m[3] : m[3]), +m[1] - 1, +m[2]);
  return d && !isNaN(d) ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : s;
}
const MONEY = '$' + BOARD_LIMIT.toLocaleString('en-US');
function snapshotAge() { const m = String(window.EXTENDED_DAY_TRACKER_DATE || '').split('-').map(Number); return m.length === 3 ? Math.floor((Date.now() - new Date(m[0], m[1] - 1, m[2])) / 864e5) : 0; }
function snapshotNote() {
  const old = snapshotAge() > 30;
  return `<p class="note${old ? ' old' : ''}">${old ? '<b>This information is more than a month old.</b> ' : ''}From the 2026–27 Master Program Doc on ${fmtDate(window.EXTENDED_DAY_TRACKER_DATE)}. That document is the official record. Budgets are shown as ranges.</p>`;
}
const arrow = '<span aria-hidden="true">→</span>';
const links = list => `<p class="links">${list.map(([t, h]) => `<a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${esc_(t)} ${arrow}</a>`).join('')}</p>`;
const store = { get(k) { try { return JSON.parse(localStorage.getItem('edh-' + k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('edh-' + k, JSON.stringify(v)); } catch (e) {} } };
const $ = id => document.getElementById(id);

/* ---------- Tools ---------- */
function checklist(id) {
  const c = CHECKLISTS[id], st = store.get('cl2-' + id) || [];
  return `<div class="checklist" id="cl-${id}">${c.items.map((t, i) => `<label class="ck"><input type="checkbox" ${st[i] ? 'checked' : ''} onchange="tick('${id}')"><span>${t}</span></label>`).join('')}<p class="ck-result" aria-live="polite"></p><p class="tools-row">${c.email ? `<button type="button" class="btn" onclick="showEmail('cle-${id}','${c.email}')">Write the email</button>` : ''}<button type="button" class="quiet" onclick="resetTicks('${id}')">Start over</button></p><div id="cle-${id}"></div></div>`;
}
function tick(id) {
  const box = $('cl-' + id); if (!box) return;
  const vals = [...box.querySelectorAll('input[type=checkbox]')].map(i => i.checked), left = vals.filter(v => !v).length, c = CHECKLISTS[id], r = box.querySelector('.ck-result');
  store.set('cl2-' + id, vals);
  r.className = 'ck-result ' + (left ? 'todo' : 'ok');
  r.textContent = left ? c.left(left) : c.done;
}
function resetTicks(id) { store.set('cl2-' + id, []); $('cl-' + id).querySelectorAll('input[type=checkbox]').forEach(i => { i.checked = false; }); tick(id); }

/* A ready-to-send email. Program and school are remembered on this device only. */
function emailTool(uid, key, program, building) {
  const m = EMAILS[key], who = store.get('who') || {};
  return `<div class="email" data-email="${key}" id="em-${uid}"><p class="email-when"><b>When:</b> ${m.when}<br><b>To:</b> ${m.to.join(', ')}</p>
  <div class="two"><label>Program<input class="em-p" value="${esc_(program || who.p || '')}" oninput="fillEmail('${uid}')" autocomplete="off"></label><label>School<input class="em-b" value="${esc_(building || who.b || '')}" oninput="fillEmail('${uid}')" autocomplete="off"></label></div>
  <label>Subject<input class="em-s"></label><label>Message<textarea class="em-m" rows="11"></textarea></label>${m.note ? `<p class="note">${m.note}</p>` : ''}
  <p class="tools-row"><button type="button" class="btn" onclick="openEmail('${uid}')">Open in my email</button><button type="button" class="quiet" onclick="copyEmail('${uid}',this)">Copy the message</button></p></div>`;
}
function fillEmail(uid) {
  const box = $('em-' + uid); if (!box) return; const m = EMAILS[box.dataset.email];
  const p = box.querySelector('.em-p').value.trim(), b = box.querySelector('.em-b').value.trim(), s = box.querySelector('.em-s'), t = box.querySelector('.em-m');
  const put = x => x.replace(/{program}/g, () => p || '[program]').replace(/{building}/g, () => b || '[school]');
  /* Never overwrite words the person has already typed. */
  if (!s.value || s.value === s.dataset.auto) { s.value = s.dataset.auto = put(m.subject); }
  if (!t.value || t.value === t.dataset.auto) { t.value = put(m.body); t.dataset.auto = t.value; }
  if (p || b) store.set('who', { p, b });
}
const emailParts = uid => { const b = $('em-' + uid); return { to: EMAILS[b.dataset.email].to, s: b.querySelector('.em-s').value, m: b.querySelector('.em-m').value }; };
function openEmail(uid) { const e = emailParts(uid); const a = document.createElement('a'); a.href = `mailto:${e.to.join(',')}?subject=${encodeURIComponent(e.s)}&body=${encodeURIComponent(e.m)}`; a.click(); }
function copyEmail(uid, btn) { const e = emailParts(uid); copyText(`To: ${e.to.join(', ')}\nSubject: ${e.s}\n\n${e.m}`, btn); }
function copyText(text, btn) {
  const was = btn.dataset.was || (btn.dataset.was = btn.textContent), say = t => { btn.textContent = t; setTimeout(() => { btn.textContent = was; }, 2200); };
  const fallback = () => { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = 0; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); say(ok ? 'Copied' : 'Could not copy. Select the text instead.'); };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => say('Copied'), fallback); else fallback();
}
function showEmail(slot, key, program, building) { const el = $(slot); if (el.innerHTML) { el.innerHTML = ''; return; } el.innerHTML = emailTool(slot, key, program, building); fillEmail(slot); el.querySelector('input').focus(); }

/* Pick one, get one answer. */
function choose(uid, key) { const c = CHOICES[key]; return `<div class="choose" id="ch-${uid}"><p class="ask">${c.ask}</p>${c.opts.map((o, i) => `<button type="button" onclick="chose('${uid}','${key}',${i})">${o[0]}</button>`).join('')}<div class="answer" aria-live="polite"></div></div>`; }
function chose(uid, key, i) { const box = $('ch-' + uid), o = CHOICES[key].opts[i]; box.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === i)); box.querySelector('.answer').innerHTML = `<b>${o[1]}</b><p>${o[2]}</p>`; }

function reviewTool() { return `<label>Program budget<span class="money"><i>$</i><input id="amt" inputmode="decimal" placeholder="12,500" oninput="reviewAmt()"></span></label><div id="amtOut" class="answer" aria-live="polite"></div>`; }
function reviewAmt() {
  const n = parseFloat($('amt').value.replace(/[^0-9.]/g, '')), out = $('amtOut'); if (!(n > 0)) { out.innerHTML = ''; return; }
  const a = n < 18000 ? ['OEL and department review', 'Budgets under $18,000 need no further financial review after the initial approvals.']
    : n <= BOARD_LIMIT ? ['Two more reviews', `Budgets from $18,000 to ${MONEY} are also reviewed by the Executive Director of Community & Student Affairs and the Deputy Superintendent.`]
      : ['Board of Education approval', `Budgets over ${MONEY} go to the Deputy Superintendent, the Finance Committee (usually the last Monday of the month), and then the Board (usually the first Monday). The MOU is signed after the Board approves.`];
  out.innerHTML = `<b>${a[0]}</b><p>${a[1]}</p>`;
}

function supplyTool() {
  return `<ol class="steps"><li>Check that every item is in your approved budget.</li><li>Email OEL the exact items, quantities, vendor, and links, or a shared cart.</li><li>Pick up the order at the OEL office when the secretary tells you it’s in. Supplies are not delivered to buildings.</li></ol>
  <label>When do you need them?<input type="date" id="need" onchange="supplyDate()"></label><p id="needOut" class="answer-line" aria-live="polite"></p>${emailTool('sup', 'supplies')}<p class="note">OEL does not reorder automatically. Send a new request each time. Robotics programs follow a separate ordering process; <a href="#/faq?who=staff&amp;topic=funding">see the robotics question</a>.</p>`;
}
function supplyDate() {
  const [y, m, d] = $('need').value.split('-').map(Number), out = $('needOut'); if (!y) { out.textContent = ''; return; }
  const by = new Date(y, m - 1, d - 14), today = new Date(); today.setHours(0, 0, 0, 0);
  const f = x => x.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  out.textContent = by < today ? 'That’s less than two weeks away. Send it today, and call 616-819-2165 to ask what is possible.' : `Send your request by ${f(by)}.`;
}

function sendTool() { return `<div class="tabs" role="group" aria-label="What are you sending?">${STAFF_EMAILS.map((k, i) => `<button type="button" aria-pressed="${!i}" onclick="pickSend('${k}',this)">${EMAILS[k].label}</button>`).join('')}</div><div id="sendBox">${emailTool('send', STAFF_EMAILS[0])}</div>`; }
function pickSend(k, btn) { btn.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn)); $('sendBox').innerHTML = emailTool('send', k); fillEmail('send'); }

function schoolPicker(id, current) { return `<select id="${id}" onchange="if(this.value)go('#/schools/'+this.value)"><option value="">Choose a school…</option>${GRPS_SCHOOLS.map(n => `<option value="${slug(n)}"${n === current ? ' selected' : ''}>${esc_(n)}</option>`).join('')}</select>`; }
function providers() { return [...new Set(trackerRows().map(r => r['Provider']).filter(p => p && p !== 'District-run' && p !== 'Individual provider'))].sort((a, b) => a.localeCompare(b)); }
function partnerLookup(uid) { const sel = store.get('partner'); return `<label>Organization<select id="pl-${uid}" onchange="showPartner('${uid}')"><option value="">Choose an organization…</option>${providers().map(p => `<option${p === sel ? ' selected' : ''}>${esc_(p)}</option>`).join('')}</select></label><div id="plr-${uid}" aria-live="polite"></div>`; }
function showPartner(uid) {
  const v = $('pl-' + uid).value, out = $('plr-' + uid); if (!v) { out.innerHTML = ''; return; } store.set('partner', v);
  out.innerHTML = programList(trackerRows().filter(r => r['Provider'] === v), r => schoolsForRow(r).join(', ')) + snapshotNote();
}

/* One program in a list: open it for what it does, what comes next, and the facts. */
const RANK = { revise: 0, pending: 1, review: 2, approved: 3, declined: 4, denied: 5 };
function programRow({ r, st }, sub) {
  const a = about(r['Program Name']), ns = NEXT_STEP[st[0]], school = schoolsForRow(r)[0] || r['School'];
  const f = (l, v) => String(v || '').trim() ? `<div><dt>${l}</dt><dd>${esc_(String(v).trim())}</dd></div>` : '';
  return `<details class="prog"><summary><span><b>${esc_(displayName(r['Program Name']))}</b><small>${esc_(sub(r))}</small></span>${st[0] === 'approved' ? '' : `<em class="st ${st[0]}">${st[1]}</em>`}</summary><div class="prog-body">${a && a[3] ? `<p>${a[3]}</p>` : ''}<p><b>Next:</b> ${ns[0]} <a href="${ns[2]}">${ns[1]} ${arrow}</a></p><dl>${f('Days and times', r['Days/Times'])}${f('Starts', fmtDate(r['Start Date']))}${f('Length', r['Duration'])}${f('Scholars expected', r['Expected Students'])}${f('Budget range', r['Budget Range'])}${f('School', schoolsForRow(r).join(', '))}${f('Run by', r['Provider'] === 'District-run' ? 'GRPS staff' : r['Provider'])}</dl>${NO.includes(st[0]) ? '' : `<button type="button" class="quiet" data-p="${esc_(displayName(r['Program Name']))}" data-b="${esc_(school)}" onclick="rowEmail(this)">Tell OEL something changed</button><div class="row-email"></div>`}</div></details>`;
}
function rowEmail(btn) { const slot = btn.nextElementSibling; if (slot.innerHTML) { slot.innerHTML = ''; return; } slot.id = 'row' + Math.random().toString(36).slice(2, 8); showEmail(slot.id, 'change', btn.dataset.p, btn.dataset.b); }
function programList(rows, sub) {
  const all = rows.map(r => ({ r, st: programStatus(r) })).sort((a, b) => RANK[a.st[0]] - RANK[b.st[0]] || displayName(a.r['Program Name']).localeCompare(displayName(b.r['Program Name'])));
  const open = all.filter(x => OPEN.includes(x.st[0])), yes = all.filter(x => x.st[0] === 'approved'), no = all.filter(x => NO.includes(x.st[0]));
  const part = (t, l) => l.length ? `<section class="group"><h3>${t} <span>${l.length}</span></h3>${l.map(x => programRow(x, sub)).join('')}</section>` : '';
  return part('Needs something', open) + part('Moving forward', yes) + (no.length ? `<details class="more"><summary>${no.length} not going forward</summary>${no.map(x => programRow(x, sub)).join('')}</details>` : '');
}

/* ---------- What people come to do ---------- */
const contactList = () => `<div class="people">${OEL_CONTACTS.map(([n, r, f, e, ph]) => `<div><b>${n}</b><small>${r}</small><p>${f}</p><a href="mailto:${e}">${e}</a><a href="tel:+1${ph.replace(/-/g, '')}">${ph}</a></div>`).join('')}</div>`;
const GUIDE_PDF = 'https://drive.google.com/file/d/1Q5kBaUx5-KP38GXeMrLJuXBAErVe6C80/view', FAQ_PDF = 'https://drive.google.com/file/d/1KVYDYZUXFzIbEMiwdjMsXacUKU5pJUIe/view', SEC_SOP = 'https://docs.google.com/document/d/1AxhFVft0i_9Tb2nUGDESlsfeSsmwEG5pgaifVscdUkA/view';
const TASKS = {
  school: ['See the programs at my school', 'Where each one stands and what comes next', () => `<label>School${schoolPicker('taskSchool')}</label>`],
  review: ['What review will my budget need?', 'Type an amount to see who has to approve it', reviewTool],
  afteryes: ['I said yes to a program. Now what?', 'Three things to send OEL', () => `<ol class="steps"><li><b>Staff names.</b> For a GRPS-run program, everyone working in it. For a partner program, your GRPS facilitator. This is how people get paid.</li><li><b>Details.</b> Start and end dates, days, times, and room. Send what you have; it does not have to be final.</li><li><b>One person per program</b> who will send attendance, activity logs, and budget information.</li></ol><p class="tools-row"><button type="button" class="btn" onclick="showEmail('ay','roster')">Write the email</button></p><div id="ay"></div><p class="note">A GRPS facilitator has to be there for the whole session, every session.</p>`],
  launch: ['Can this partner program start?', 'Seven things that have to be done first', () => checklist('launch') + links([['Running it with GRPS staff? Use the staff checklist', '#/staff/first']])],
  budget: ['Revise a budget', 'What to send and who sends it', () => `<ol class="steps"><li><b>Agree on the amount.</b> The principal decides what the building can fund.</li><li><b>Update the itemized budget</b> with the new total.</li><li><b>Add a short note:</b> what changed, why, and what it means for scholars.</li><li><b>The principal sends it to OEL.</b> Partners send revisions to the principal, not to OEL.</li></ol>`],
  change: ['Something is changing', 'Schedule, staff, cost, or the program itself', () => `<ul class="plain">${['schedule', 'staff', 'cost', 'scope', 'vendor', 'low'].map(k => `<li><a href="#/guidance/${k}">${GUIDANCE[k].label} ${arrow}</a></li>`).join('')}</ul>`],
  first: ['Before the first session', 'A checklist to get ready', () => checklist('first')],
  signin: ['Print a sign-in sheet', 'First name, last name, time in, time out', () => `<p>Every scholar signs in and out, every session. Fill in the program once, then print as many as you need.</p><p class="tools-row"><a class="btn" href="#/print/signin">Open the sign-in sheet</a></p><p class="note">Completed sheets have scholar names on them. Keep them somewhere secure.</p>`],
  send: ['Send something to OEL', 'Attendance, staff names, changes, family messages, inventory', sendTool],
  supplies: ['Order supplies', 'OEL buys them for you, so plan two weeks ahead', supplyTool],
  pay: ['Get paid', 'Timesheet or work form, depending on one thing', () => choose('pay', 'pay')],
  cancel: ['Cancel or change today’s session', 'Who to tell by 10:00 a.m.', () => checklist('cancel')],
  observe: ['Get ready for a visit from OEL', 'What visitors look for', () => `<p>Every program is visited at least once, sometimes without notice. Use this to look at your own session first.</p>${checklist('observe')}`],
  finish: ['Finish the program', 'Final records and inventory', () => checklist('finish')],
  myprograms: ['See where my programs stand', 'Every program your organization proposed, by school', () => partnerLookup('mine')],
  clearance: ['Get my staff cleared', 'Fingerprints, ICHAT, and what to send', () => `<ol class="steps"><li><b>Fingerprints for everyone who works with scholars.</b> Michigan State Police and FBI checks, cleared before the first day. Your organization arranges and pays for them.</li><li><b>Ask OEL which form to bring.</b> Most local police departments take fingerprints. In Grand Rapids, call the GRPD Records Unit at 616-456-4177 for an appointment (city residents only).</li><li><b>Send proof to Dr. Kyle Krol</b> along with your staff list: name, role, phone, email, site, days, and start date.</li><li><b>Repeat for every new person.</b> They cannot work with scholars until OEL has their clearance on file.</li></ol><p class="note">GRPS also runs a statewide ICHAT check on all program staff. Those 19 and under who are not GRPS students need written consent from a parent or guardian. Anyone charged with a felony or certain misdemeanors must tell GRPS in writing within three business days of arraignment.</p>${links([['Vendor Staffing & Documentation Guide (PDF)', GUIDE_PDF]])}`],
  package: ['Put together my monthly package', 'Nine things to check before you send it', () => checklist('package')],
  hours: ['Do I need to enter hours for this person?', 'Pick who is asking', () => choose('hours', 'hours')],
  longsheet: ['Enter hours on the longsheet', 'Three rules', () => `<ol class="steps"><li>Put Extended Day hours on a <b>separate line</b> from regular hours.</li><li>Count only time <b>outside the regular workday</b>.</li><li>Submit on your <b>normal payroll schedule</b>.</li></ol>${links([['Read the full secretary procedure', SEC_SOP]])}`],
  parents: ['Answer a parent’s question', 'Who runs it, is it approved, when does it meet', () => `<dl class="qa"><dt>Who runs this program?</dt><dd>GRPS staff or an approved partner. Look it up on your school’s page.</dd><dt>Is the partner approved by the district?</dt><dd>A partner can operate only with OEL approval and a signed MOU. OEL tells the building when that is done.</dd><dt>What days does it run?</dt><dd>Check with the program lead or the principal, since schedules change.</dd></dl>${links([['Find your school', '#/schools']])}`],
  portfolio: ['What needs attention', 'Programs waiting on someone, and every school', () => portfolio()],
  lookup: ['Look up a partner', 'All programs for one organization', () => partnerLookup('oel')],
  visits: ['Plan a program visit', 'Before, during, and after', () => `<ol class="steps"><li><b>Before:</b> confirm the site, program, date, and time. Bring the form and the program’s outcome and pillars.</li><li><b>During:</b> count engagement in the first 10 minutes, at the midpoint, and in the last 10. Score only the pillars the proposal claimed.</li><li><b>After:</b> enter paper forms within two business days, exactly as written.</li><li><b>If follow-up is needed:</b> share notes with the principal and visit again in two to three weeks.</li></ol>${links([['The same list, for program staff', '#/staff/observe']])}`]
};

/* ---------- Pages ---------- */
const head = (title, lead, kicker) => `${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h1 tabindex="-1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}`;
function rolePage(key, open) {
  const p = P[key], first = p.tasks.includes(open) ? open : key === 'manage' ? 'portfolio' : '';
  return `<img class="page-photo" src="images/people/${p.photo[0]}.jpg" alt="">` + head(p.title, p.lead) + `<div class="tasks">${p.tasks.map(t => { const [a, b, body] = TASKS[t]; return `<details class="task" id="task-${t}"${t === first ? ' open' : ''} ontoggle="openTask(this,'${key}','${t}')"><summary><span><b>${a}</b><small>${b}</small></span></summary><div class="task-body">${t === first ? body() : ''}</div></details>`; }).join('')}</div>${links([...p.more, ['Contact OEL', '#/contacts']])}`;
}
function openTask(el, key, t) {
  const body = el.querySelector('.task-body'); if (!el.open) return;
  if (!body.innerHTML) { body.innerHTML = TASKS[t][2](); wake(body); }
  /* Keep the address in step, so the open task can be shared. */
  try { history.replaceState(null, '', `#/${key}/${t}`); } catch (e) {}
}
function wake(root) {
  root.querySelectorAll('.checklist').forEach(b => tick(b.id.slice(3)));
  root.querySelectorAll('.email').forEach(b => fillEmail(b.id.slice(3)));
  root.querySelectorAll('[id^="pl-"]').forEach(s => { if (s.value) showPartner(s.id.slice(3)); });
}

function schoolsPage(s) {
  const school = schoolBySlug(s || ''), p = P.schools;
  if (!school) return head(p.title, p.lead) + `<label class="big">School${schoolPicker('schoolSelect')}</label><ul class="school-index">${GRPS_SCHOOLS.map(n => { const c = programsFor(n).filter(r => !NO.includes(programStatus(r)[0])).length; return `<li><a href="#/schools/${slug(n)}">${esc_(n)}<span>${c || ''}</span></a></li>`; }).join('')}</ul><p class="note">The number is how many programs are moving forward or in progress.</p>`;
  const rows = programsFor(school), st = rows.map(r => programStatus(r)[0]), n = k => st.filter(x => k.includes(x)).length;
  return `<div class="switch"><label for="schoolSelect">School</label>${schoolPicker('schoolSelect', school)}</div>` + head(esc_(school), rows.length ? `${n(['approved'])} moving forward${n(OPEN) ? `, ${n(OPEN)} that need${n(OPEN) === 1 ? 's' : ''} something` : ''}.` : '') +
    (rows.length ? programList(rows, r => [runBy(r), /partner/.test(category(r)) ? category(r).toLowerCase() : ''].filter(Boolean).join(', ')) + snapshotNote() : `<p>No Extended Day proposals are listed for this school in the current snapshot. If that looks wrong, contact OEL.</p>`) +
    `<p class="tools-row"><button type="button" class="quiet" onclick="copyText(location.href,this)">Copy the link to this page</button></p>` + links([['What are other schools running?', '#/programs'], ['Contact OEL', '#/contacts']]);
}

function programsPage(q) {
  const t = TYPES[q.get('type')] ? q.get('type') : '';
  return head(P.programs.title, P.programs.lead) + `<div class="filters"><label>Search<input id="pq" type="search" value="${esc_(q.get('q') || '')}" placeholder="Robotics, dance, tutoring…" oninput="listPrograms()"></label><label>Focus<select id="pt" onchange="listPrograms()"><option value="">Any focus</option>${Object.entries(TYPES).map(([k, v]) => `<option value="${k}"${k === t ? ' selected' : ''}>${v}</option>`).join('')}</select></label><label>Show<select id="ps" onchange="listPrograms()"><option value="yes">Moving forward or in progress</option><option value="all"${q.get('show') === 'all' ? ' selected' : ''}>Every proposal</option></select></label></div><p id="pc" class="count" aria-live="polite"></p><div id="pl"></div>${snapshotNote()}`;
}
function listPrograms() {
  const q = $('pq').value.toLowerCase().trim(), t = $('pt').value, all = $('ps').value === 'all', by = {};
  trackerRows().forEach(r => { const st = programStatus(r); if (!all && NO.includes(st[0])) return; const a = about(r['Program Name']), name = displayName(r['Program Name']);
    if (t && !(a && a[2].split(' ').includes(t))) return;
    const g = by[name] || (by[name] = { a, rows: [], text: name + ' ' + (a ? a[3] : '') }); g.rows.push({ r, st }); g.text += ' ' + r['Program Name'] + ' ' + r['Provider'] + ' ' + schoolsForRow(r).join(' '); });
  const list = Object.entries(by).filter(([, g]) => !q || q.split(/\s+/).every(w => g.text.toLowerCase().includes(w))).sort((a, b) => a[0].localeCompare(b[0]));
  $('pc').textContent = `${list.length} program${list.length === 1 ? '' : 's'}`;
  $('pl').innerHTML = list.map(([name, g]) => { const who = [...new Set(g.rows.map(x => x.r['Provider'] === 'District-run' ? 'GRPS staff' : x.r['Provider']).filter(Boolean))]; return `<article class="pcard"><div><h2>${esc_(name)}</h2>${g.a && g.a[3] ? `<p>${g.a[3]}</p>` : ''}<p class="by">${who.length ? 'Run by ' + esc_(who.join(', ')) : ''}${g.a && g.a[2] ? ' · ' + g.a[2].split(' ').map(k => TYPES[k]).join(', ') : ''}</p></div><ul>${g.rows.flatMap(x => schoolsForRow(x.r).map(s => [s, x.st])).map(([s, st]) => `<li><a href="#/schools/${slug(s)}">${esc_(s)}</a>${st[0] === 'approved' ? '' : ` <em class="st ${st[0]}">${st[1]}</em>`}</li>`).join('')}</ul></article>`; }).join('') || '<p>No programs match. Try fewer words, or choose “Any focus.”</p>';
}

function portfolio() {
  const rows = trackerRows().map(r => ({ r, st: programStatus(r) })), c = k => rows.filter(x => k.includes(x.st[0])).length;
  const q = (t, note, k) => { const l = rows.filter(x => x.st[0] === k); return l.length ? `<details class="queue"><summary><b>${l.length}</b><span>${t}<small>${note}</small></span></summary><ul class="plain">${l.map(({ r }) => { const s = schoolsForRow(r)[0]; return `<li><a href="#/schools/${slug(s)}">${esc_(displayName(r['Program Name']))}</a>, ${esc_(s)}</li>`; }).join('')}</ul></details>` : ''; };
  const big = rows.filter(x => /board approval/i.test(x.r['Budget Range']) && !NO.includes(x.st[0])).length;
  const by = GRPS_SCHOOLS.map(s => { const p = programsFor(s).map(r => programStatus(r)[0]); return { s, open: p.filter(x => OPEN.includes(x)).length, ok: p.filter(x => x === 'approved').length, no: p.filter(x => NO.includes(x)).length, n: p.length }; }).filter(x => x.n).sort((a, b) => b.open - a.open || b.n - a.n);
  return `<p class="figures"><span><b>${rows.length}</b> proposed</span><span><b>${c(['approved'])}</b> moving forward</span><span><b>${c(OPEN)}</b> need something</span><span><b>${c(NO)}</b> not going forward</span></p>
  ${q('need a revision', 'OEL asked for changes to the proposal or budget', 'revise')}${q('waiting on a principal', 'No yes or no recorded yet', 'pending')}${q('missing a final status', 'The principal said yes, but the Status column is blank or pending', 'review')}
  <p>${big} active proposal${big === 1 ? ' is' : 's are'} over ${MONEY} and need${big === 1 ? 's' : ''} Board approval.</p>
  <details class="more"><summary>All ${by.length} schools</summary><table><thead><tr><th scope="col">School</th><th scope="col">Moving</th><th scope="col">Open</th><th scope="col">No</th></tr></thead><tbody>${by.map(x => `<tr><td><a href="#/schools/${slug(x.s)}">${esc_(x.s)}</a></td><td>${x.ok}</td><td>${x.open || ''}</td><td>${x.no || ''}</td></tr>`).join('')}</tbody></table></details>${snapshotNote()}`;
}

function guidancePage(k) {
  const p = P.guidance;
  return head(p.title, p.lead) + `<div class="tasks">${Object.entries(GUIDANCE).map(([key, g]) => `<details class="task" id="g-${key}"${key === k ? ' open' : ''}><summary><span><b>${g.label}</b></span></summary><div class="task-body"><div class="answer"><b>${g.tag}</b><p>${g.text}</p></div>${g.go ? links([g.go]) : ''}${g.email ? `<p class="tools-row"><button type="button" class="btn" onclick="showEmail('ge-${key}','${g.email}')">Write the email</button></p><div id="ge-${key}"></div>` : ''}</div></details>`).join('')}</div><p>Not on the list? Ask OEL before you act.</p>${links([['Contact OEL', '#/contacts']])}`;
}

function stagePage(k) {
  const s = STAGES[k], i = STAGE_ORDER.indexOf(k), prev = STAGE_ORDER[i - 1], next = STAGE_ORDER[i + 1], cap = x => x[0].toUpperCase() + x.slice(1);
  return head(s.title, s.lead, `${s.phase} · Step ${i + 1} of ${STAGE_ORDER.length}`) + (s.tool ? checklist(s.tool) : `<ul class="ticks">${s.list.map(x => `<li>${x}</li>`).join('')}</ul>`) + `<div class="answer"><b>What comes next</b><p>${s.next}</p></div>${links(s.go)}<nav class="pager" aria-label="Steps">${prev ? `<a href="#/step/${prev}">← ${cap(prev)}</a>` : '<span></span>'}<a href="#/journey">All steps</a>${next ? `<a href="#/step/${next}">${cap(next)} →</a>` : '<span></span>'}</nav>`;
}

function formsPage() {
  const row = (t, d, h) => `<li><a href="${h}"${/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : ''}><b>${t}</b><span>${d}</span></a></li>`;
  const g = (t, l) => `<section class="group"><h2>${t}</h2><ul class="forms">${l.map(x => row(...x)).join('')}</ul></section>`;
  return head(P.resources.title, P.resources.lead) +
    g('For running a program', [['Sign-in sheet', 'Fill in the program and print', '#/print/signin'], ['Emails to OEL', 'Attendance, staff names, changes, family messages, inventory', '#/staff/send'], ['Supply request', 'With a send-by date', '#/staff/supplies'], ['What OEL looks for on a visit', 'Check your own session first', '#/staff/observe']]) +
    g('For partners', [['Start checklist', 'Seven things before the first session', '#/partner/launch'], ['Monthly package checklist', 'What to send so payment isn’t delayed', '#/partner/package'], ['Vendor Staffing & Documentation Guide', 'PDF, November 20, 2026. Includes a sample invoice', GUIDE_PDF], ['Vendor FAQ', 'PDF, November 19, 2026', FAQ_PDF]]) +
    g('For principals and offices', [['Budget review check', 'Who has to approve this amount', '#/principal/review'], ['Secretary procedure', 'Google Doc, December 9, 2026', SEC_SOP]]) +
    `<div class="answer"><b>Need the application, an MOU, or the vendor intake form?</b><p>Ask OEL for the current version so you don’t start on an old one: 616-819-2165.</p></div>` + links([['Contact OEL', '#/contacts']]);
}

function faqPage(q) {
  const sel = (id, label, all, map, cur) => `<label>${label}<select id="${id}" onchange="renderFaq()"><option value="all">${all}</option>${Object.entries(map).filter(([k]) => k !== 'shared').map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`;
  return head(P.faq.title, P.faq.lead) + `<div class="filters"><label>Search<input id="faqSearch" type="search" value="${esc_(q.get('q') || '')}" oninput="renderFaq()"></label>${sel('faqAudience', 'Who are you?', 'Everyone', FAQ_AUDIENCES, q.get('who'))}${sel('faqTopic', 'Topic', 'All topics', FAQ_TOPICS, q.get('topic'))}</div><p id="faqCount" class="count" aria-live="polite"></p><div id="faqList" class="tasks"></div>${links([['Still not sure? Contact OEL', '#/contacts']])}`;
}
function renderFaq() {
  const s = $('faqSearch').value.toLowerCase().trim(), who = $('faqAudience').value, topic = $('faqTopic').value;
  const rows = FAQS.filter(x => (who === 'all' || x.audience === who || x.audience === 'shared') && (topic === 'all' || x.topic === topic) && (!s || s.split(/\s+/).every(w => (x.q + ' ' + x.a).toLowerCase().includes(w))));
  $('faqCount').textContent = `${rows.length} question${rows.length === 1 ? '' : 's'}`;
  $('faqList').innerHTML = rows.map(x => `<details class="task faq"${rows.length === 1 ? ' open' : ''}><summary><span><b>${x.q}</b></span></summary><div class="task-body"><p>${x.a}</p></div></details>`).join('') || '<p>Nothing matches. Try one word, or choose “Everyone.”</p>';
}

/* ---------- Search across everything ---------- */
let INDEX = null;
function searchIndex() {
  if (INDEX) return INDEX; const out = [], add = (kind, t, d, h, extra) => out.push({ kind, t, d, h, text: `${t} ${d} ${extra || ''}`.toLowerCase() });
  GRPS_SCHOOLS.forEach(s => { const n = programsFor(s).filter(r => !NO.includes(programStatus(r)[0])).length; add('School', s, `${n} program${n === 1 ? '' : 's'}`, '#/schools/' + slug(s), s.replace(/Middle\/High School/, 'mhs').replace(/High School/, 'hs').replace(/Middle School/, 'ms') + (/^SWCC/.test(s) ? ' southwest elementary academia bilingue' : '')); });
  const seen = {}; trackerRows().forEach(r => { const n = displayName(r['Program Name']); (seen[n] = seen[n] || new Set()).add(r['Provider']); });
  Object.entries(seen).forEach(([n, who]) => { const a = ABOUT.find(x => x[1] === n), ps = [...who].filter(x => x && x !== 'District-run'); add('Program', n, a && a[3] || '', '#/programs?show=all&q=' + encodeURIComponent(n), ps.join(' ')); });
  ['principal', 'staff', 'partner', 'secretary', 'manage'].forEach(k => P[k].tasks.forEach(t => { if (!out.some(o => o.t === TASKS[t][0])) add('Do this', TASKS[t][0], TASKS[t][1], `#/${k}/${t}`, { pay: 'timesheet awf paid payroll longsheet', supplies: 'buy purchase amazon order', clearance: 'background check fingerprint ichat', package: 'invoice payment', hours: 'timesheet awf payroll', signin: 'attendance roster' }[t]); }));
  Object.entries(GUIDANCE).forEach(([k, g]) => add('Guidance', g.label, g.tag, '#/guidance/' + k, g.words + ' ' + g.text));
  FAQS.forEach(f => add('Answer', f.q, '', '#/faq?q=' + encodeURIComponent(f.q.replace(/[^\w\s]/g, ' ').split(/\s+/).filter(w => w.length > 3).slice(0, 5).join(' ')), f.a));
  OEL_CONTACTS.forEach(c => add('Contact', c[0], c[1], '#/contacts', c[2]));
  return (INDEX = out);
}
function findAll(q) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!words.length) return [];
  return searchIndex().map(x => { if (!words.every(w => x.text.includes(w))) return null; const t = x.t.toLowerCase(); return { x, s: (t.startsWith(words.join(' ')) ? 6 : 0) + words.filter(w => new RegExp('\\b' + w.replace(/[^\w]/g, '.')).test(t)).length * 3 + ({ School: 1.5, 'Do this': 1, Program: 1 }[x.kind] || 0) }; }).filter(Boolean).sort((a, b) => b.s - a.s).map(r => r.x);
}
const searchBox = id => `<form class="finder" role="search" onsubmit="event.preventDefault();const a=$('${id}-r').querySelector('a');if(a)go(a.getAttribute('href'))"><label for="${id}">What are you looking for?</label><input id="${id}" type="search" autocomplete="off" placeholder="Try “Coit” or “supplies”" oninput="showFound('${id}',${id === 'homeSearch' ? 6 : 30})"><div id="${id}-r" class="found" aria-live="polite"></div></form>`;
function showFound(id, max) {
  const q = $(id).value, r = findAll(q), box = $(id + '-r'); if (!q.trim()) { box.innerHTML = ''; return; }
  box.innerHTML = r.length ? `<ul>${r.slice(0, max).map(x => `<li><a href="${x.h}"><small>${x.kind}</small><b>${esc_(x.t)}</b>${x.d ? `<span>${esc_(x.d)}</span>` : ''}</a></li>`).join('')}</ul>${r.length > max ? `<p><a href="#/search?q=${encodeURIComponent(q)}">See all ${r.length} results ${arrow}</a></p>` : ''}` : `<p>Nothing found for “${esc_(q)}.” Try one word, or <a href="#/contacts">contact OEL</a>.</p>`;
}

/* ---------- Printable sign-in sheet ---------- */
function printSheet() {
  const w = store.get('who') || {}, f = (l, v) => `<label>${l}<input value="${esc_(v || '')}"></label>`;
  return `<div class="no-print">${head('Sign-in sheet', 'Fill in the top, then print. Leave the date blank to reuse it every session.')}<p class="tools-row"><button type="button" class="btn" onclick="window.print()">Print</button><a class="quiet" href="#/staff/signin">Back to staff tools</a></p></div>
  <div class="sheet"><div class="sheet-top"><img src="images/grps-logo.png" alt="GRPS"><b>Extended Day sign-in</b></div><div class="sheet-fields">${f('Program', w.p)}${f('Date')}${f('School and room', w.b)}${f('Site staff')}</div><table><thead><tr><th>First name</th><th>Last name</th><th>Time in</th><th>Time out</th><th>Working on</th></tr></thead><tbody>${'<tr><td></td><td></td><td></td><td></td><td></td></tr>'.repeat(20)}</tbody></table></div>`;
}

/* ---------- Homepage ---------- */
function renderHome() {
  if (!$('homeSearch')) $('homeFind').innerHTML = searchBox('homeSearch');
  if (!$('edPaths').innerHTML) $('edPaths').innerHTML = ['principal', 'staff', 'partner', 'secretary', 'manage'].map(k => `<a href="#/${k}"><img src="images/people/${P[k].photo[0]}.jpg" alt="${P[k].photo[1]}"><b>${P[k].nav}</b><i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></a>`).join('');
  const rows = trackerRows(), st = rows.map(r => programStatus(r)[0]), c = k => st.filter(x => k.includes(x)).length;
  const active = rows.filter(r => !NO.includes(programStatus(r)[0])), schools = new Set(active.flatMap(schoolsForRow)).size;
  $('edNumbers').innerHTML = `<p>Extended Day on ${fmtDate(window.EXTENDED_DAY_TRACKER_DATE)}</p><div><b>${c(['approved'])}</b>programs moving forward</div><div><b>${c(OPEN)}</b>still need something</div><div><b>${schools}</b>schools taking part</div><a href="#/programs">See the programs ${arrow}</a>`;
}

/* ---------- Routing ---------- */
const NAV_FOR = { schools: 'schools', programs: 'programs', guidance: 'guidance', change: 'guidance', resources: 'resources', print: 'resources', faq: 'faq', search: 'search' };
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
function render() {
  const [path, qs] = location.hash.replace(/^#\/?/, '').split('?'), [key, arg] = path.split('/'), q = new URLSearchParams(qs || '');
  let html = null, title = '';
  if (P[key]) {
    title = P[key].title;
    html = P[key].tasks ? rolePage(key, arg) : key === 'schools' ? schoolsPage(arg) : key === 'programs' ? programsPage(q) : key === 'guidance' || key === 'change' ? guidancePage(arg) : key === 'resources' ? formsPage() : key === 'faq' ? faqPage(q) : key === 'contacts' ? head(title, P.contacts.lead) + contactList() : head(title, P.search.lead) + searchBox('siteSearch');
    if (key === 'schools' && schoolBySlug(arg || '')) title = schoolBySlug(arg);
  } else if (key === 'step' && STAGES[arg]) { html = stagePage(arg); title = STAGES[arg].title; }
  else if (key === 'print') { html = printSheet(); title = 'Sign-in sheet'; }
  const isHome = html === null, content = $('content');
  $('home').classList.toggle('active', isHome); $('panel').classList.toggle('active', !isHome);
  document.querySelectorAll('nav [data-nav],.head-search').forEach(b => { const on = b.dataset.nav === (isHome ? 'home' : NAV_FOR[key]); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  document.title = (isHome ? '' : title + ' · ') + 'GRPS Extended Day Hub';
  if (isHome) {
    content.innerHTML = ''; renderHome();
    const to = key === 'journey' ? '.ed-journey' : key === 'start' ? '.ed-start' : ''; if (to) document.querySelector(to).scrollIntoView(); else scrollTo(0, 0);
    return;
  }
  content.innerHTML = html;
  if (key === 'faq') renderFaq();
  if (key === 'programs') listPrograms();
  if (key === 'search') { const i = $('siteSearch'); i.value = q.get('q') || ''; showFound('siteSearch', 30); }
  wake(content);
  scrollTo(0, 0);
  const open = arg && content.querySelector('details.task[open]');
  if (open) open.scrollIntoView({ block: 'center' });
  if (render.ready) { const h = key === 'search' ? $('siteSearch') : open ? open.querySelector('summary') : content.querySelector('h1'); h && h.focus({ preventScroll: true }); }
}
window.addEventListener('hashchange', render);
render(); render.ready = true;
