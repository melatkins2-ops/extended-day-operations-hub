// Site check: opens the site in a real browser at desktop, phone, and small-phone widths and
// clicks through it the way a person would. It fails on JavaScript errors, missing
// local files, sideways scrolling, a page that renders empty, a broken in-site link,
// or a tracker row that does not map to any school.
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';

const BASE = process.env.SITE_URL || 'http://localhost:8000/';
const pages = readdirSync('.').filter(f => f.endsWith('.html') && !/[()]/.test(f)).sort();
const widths = [1366, 390, 320];
const problems = [];
const note = (where, msg) => problems.push(`${where}: ${msg}`);

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  // Outside sites are not part of this check; keep the run fast and offline-safe.
  await context.route(u => !u.href.startsWith(BASE), r => r.abort());
  for (const page of pages) {
    const tab = await context.newPage();
    const errors = [];
    tab.on('pageerror', e => errors.push(`JavaScript error: ${e.message.split('\n')[0]}`));
    tab.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) errors.push(`Missing file (${r.status()}): ${r.url().slice(BASE.length)}`); });
    const where = (route = '') => `${page}${route} @ ${width}px`;
    const sideways = async route => {
      const extra = await tab.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (extra > 1) note(where(route), `page scrolls sideways by ${extra}px`);
    };
    try {
      await tab.goto(BASE + page, { waitUntil: 'load', timeout: 30000 });
      await tab.waitForTimeout(500);
      await sideways('');

      if (page === 'index.html') {
        // Every view the site can show, including each school, journey step, and task.
        const routes = await tab.evaluate(() => [
          ...Object.keys(P).map(k => '#/' + k),
          ...Object.entries(P).flatMap(([k, p]) => (p.tasks || []).map(t => `#/${k}/${t}`)),
          ...GRPS_SCHOOLS.map(s => '#/schools/' + slug(s)),
          ...STAGE_ORDER.map(s => '#/step/' + s),
          ...Object.keys(GUIDANCE).map(g => '#/guidance/' + g),
          '#/faq?who=principal', '#/faq?topic=invoice', '#/search?q=supplies', '#/print/signin', '#/journey', '#/start', '#/'
        ]);
        const linked = new Set();
        for (const r of routes) {
          await tab.evaluate(h => { location.hash = h; }, r);
          await tab.waitForTimeout(30);
          const info = await tab.evaluate(() => {
            const active = document.querySelector('.page.active');
            return { id: active && active.id, h1: (active && active.querySelector('h1') || {}).textContent || '', bad: /undefined|\[object|NaN/.test(active ? active.innerText : ''),
              links: [...document.querySelectorAll('a[href^="#/"]')].map(a => a.getAttribute('href')) };
          });
          const isHome = ['#/', '#/journey', '#/start'].includes(r);
          if (!isHome && (info.id !== 'panel' || !info.h1.trim())) note(where(r), 'view did not open or has no heading');
          if (isHome && info.id !== 'home') note(where(r), 'did not return to Home');
          if (info.bad) note(where(r), 'shows broken text (undefined or NaN)');
          info.links.forEach(l => linked.add(l));
          await sideways(r);
        }
        // Every in-site link must lead to a real view, not a blank page.
        for (const l of linked) {
          const ok = await tab.evaluate(h => {
            const [path] = h.replace(/^#\/?/, '').split('?'); const [k, a] = path.split('/');
            if (!k || ['journey', 'start', 'print'].includes(k)) return true;
            if (k === 'step') return !!STAGES[a];
            if (!P[k]) return false;
            if (k === 'schools' && a) return !!schoolBySlug(a);
            if (P[k].tasks && a) return P[k].tasks.includes(a);
            if (k === 'guidance' && a) return !!GUIDANCE[a];
            return true;
          }, l);
          if (!ok) note(where(), `link goes nowhere: ${l}`);
        }
        const open = async h => { await tab.evaluate(x => { location.hash = x; }, h); await tab.waitForTimeout(60); };
        // Every search result that points at an FAQ or program must find it.
        const empty = await tab.evaluate(async () => { const bad = []; for (const x of searchIndex().filter(x => /^#\/(faq|programs)\?/.test(x.h))) { location.hash = x.h; await new Promise(r => setTimeout(r, 15)); if (!document.querySelector('#faqList details, #pl article')) bad.push(x.t); } return bad; });
        empty.forEach(t => note(where(), `search result opens an empty page: ${t}`));
        // Homepage search finds a school and Enter opens it.
        await open('#/'); await tab.fill('#homeSearch', 'Coit'); await tab.press('#homeSearch', 'Enter'); await tab.waitForTimeout(60);
        if (!tab.url().includes('#/schools/coit')) note(where(), 'homepage search did not open the school');
        // Choosing a school opens it and changes the address; Back returns.
        await open('#/schools'); await tab.selectOption('#schoolSelect', 'aberdeen-academy'); await tab.waitForTimeout(60);
        if (!tab.url().endsWith('#/schools/aberdeen-academy')) note(where(), 'choosing a school did not update the address');
        if (!(await tab.locator('.prog').count())) note(where(), 'Aberdeen Academy shows no programs');
        await tab.goBack(); await tab.waitForTimeout(60);
        if (!tab.url().endsWith('#/schools')) note(where(), 'browser Back did not return to Schools');
        await open('#/schools/southwest-elementary-academia-bilingue');
        if (!(await tab.locator('#content h1').textContent()).includes('SWCC')) note(where(), 'the old Southwest Elementary link stopped working');
        // Filters respond.
        await open('#/programs'); const all = await tab.locator('#pl article').count(); await tab.selectOption('#pt', 'st'); const some = await tab.locator('#pl article').count();
        if (!some || some >= all) note(where(), 'program filter did not narrow the list');
        await open('#/faq'); await tab.fill('#faqSearch', 'invoice'); const faqs = await tab.locator('#faqList details').count();
        if (!faqs || faqs === (await tab.evaluate(() => FAQS.length))) note(where(), 'FAQ search did not filter');
        // Tapping each task opens something useful.
        for (const path of ['principal', 'staff', 'partner', 'secretary', 'manage']) {
          await open('#/' + path);
          for (const s of await tab.locator('.task > summary').all()) {
            const d = s.locator('xpath=..');
            if (!(await d.evaluate(e => e.open))) await s.click();
            await tab.waitForTimeout(20);
            if (!(await d.locator('.task-body').evaluate(e => e.innerHTML.trim().length))) note(where('#/' + path), `task "${(await s.textContent()).trim().slice(0, 40)}" opened empty`);
          }
        }
        // An out-of-date Board amount must not creep back in.
        if (await tab.evaluate(() => /31,32[01]|30,321/.test(JSON.stringify([P, GUIDANCE, STAGES, CHECKLISTS, FAQS, window.EXTENDED_DAY_TRACKER])))) note(where(), 'an old Board approval amount is still on the site');
        // Tools give the right answer.
        await open('#/principal/review');
        for (const [amt, want] of [['17,999', 'OEL and department'], ['18000', 'Two more'], ['32,305', 'Two more'], ['32306', 'Board']]) { await tab.fill('#amt', amt); if (!(await tab.locator('#amtOut').textContent()).includes(want)) note(where(), `budget check is wrong for ${amt}`); }
        await open('#/staff/send'); await tab.fill('#em-send .em-p', 'Chess Club'); await tab.fill('#em-send .em-b', 'Union');
        if (!(await tab.inputValue('#em-send .em-s')).includes('Chess Club')) note(where(), 'email subject did not fill in');
        await tab.fill('#em-send .em-m', 'my own words'); await tab.fill('#em-send .em-p', 'Photo Club');
        if ((await tab.inputValue('#em-send .em-m')) !== 'my own words') note(where(), 'email tool overwrote what the person typed');
        await tab.locator('.tabs button').nth(4).click();
        if (!(await tab.inputValue('#em-send .em-s')).startsWith('Inventory')) note(where(), 'email tabs did not switch');
        await open('#/staff/supplies'); await tab.fill('#need', '2030-03-15'); await tab.locator('#need').dispatchEvent('change');
        if (!(await tab.locator('#needOut').textContent()).includes('March 1')) note(where(), 'supply date is wrong');
        await open('#/secretary/hours'); await tab.locator('.choose button').nth(1).click();
        if (!(await tab.locator('.choose .answer').textContent()).includes('AWF')) note(where(), 'secretary answer did not appear');
        await open('#/partner/myprograms'); await tab.locator('#pl-mine').selectOption({ index: 1 }); await tab.waitForTimeout(60);
        if (!(await tab.locator('#plr-mine .prog').count())) note(where(), 'partner lookup showed no programs');
        await open('#/principal/launch');
        for (const box of await tab.locator('#cl-launch input[type=checkbox]').all()) if (!(await box.isChecked())) await box.check();
        if (!(await tab.locator('#cl-launch .ck-result.ok').count())) note(where(), 'start checklist did not finish');
        await tab.reload(); await tab.waitForTimeout(200);
        if (!(await tab.locator('#cl-launch .ck-result.ok').count())) note(where(), 'start checklist did not remember the ticks');
        await tab.locator('#cl-launch button', { hasText: 'Start over' }).click();
        if (await tab.locator('#cl-launch input:checked').count()) note(where(), 'Start over did not clear the checklist');
        await open('#/guidance/cancel'); await tab.locator('#g-cancel button', { hasText: 'Write the email' }).click();
        if (!(await tab.locator('#g-cancel .em-m').inputValue()).length) note(where(), 'guidance email did not open');
        // Every tracker row must belong to at least one school, or it would never be shown.
        if (width === widths[0]) {
          const lost = await tab.evaluate(() => trackerRows().filter(r => !schoolsForRow(r).length).map(r => `${r['Program Name']} (${r['Location/schools']})`));
          lost.forEach(l => note('tracker-data.js', `program not matched to any school: ${l}. Add its spelling to SCHOOL_MATCH in app.js.`));
          // Privacy guard: names, decline reasons and exact budgets must never reach the public file.
          const leaked = await tab.evaluate(() => { const banned = ['VP', 'Program Lead', 'Staff Names', 'Changes/Decline Reason', 'Original Budget', 'Adjusted Budget', 'Final Budget', 'Vendor/ Principal in Charge']; return [...new Set((window.EXTENDED_DAY_TRACKER || []).flatMap(r => Object.keys(r).filter(k => banned.includes(k))))]; });
          const mixed = await tab.evaluate(() => programsFor('Gerald R. Ford Academic Center').some(r => /blandford/i.test(r['School'])));
          if (mixed) note('app.js', 'Blandford programs are showing under Gerald R. Ford');
          leaked.forEach(k => note('tracker-data.js', `contains a private column that must not be published: ${k}. Regenerate it with tools/update-tracker.mjs.`));
        }
      }
    } catch (e) { note(where(), `could not finish: ${e.message.split('\n')[0]}`); }
    for (const f of new Set(errors)) note(where(), f);
    console.log(`checked ${page} @ ${width}px`);
    await tab.close();
  }
  await context.close();
}
await browser.close();

if (problems.length) {
  console.log('\nProblems found:\n' + [...new Set(problems)].map(p => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log('\nAll checks passed.');
