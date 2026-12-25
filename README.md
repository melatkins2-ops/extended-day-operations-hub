# GRPS Extended Day Operations Hub (2026–27)

One place for principals, partners, and district staff to understand Extended Day programs: what is required, where each school's programs stand, and what comes next.

**Live site:** https://melatkins2-ops.github.io/extended-day-operations-hub/

## Share a direct link

Every page has its own address, so you can bookmark it or send it to someone. The browser Back button works too.

| To open | Link ends with |
| --- | --- |
| A path for one group | `#/principal` · `#/staff` · `#/partner` · `#/secretary` · `#/manage` (district view) |
| One task, already open | `#/staff/pay` · `#/staff/supplies` · `#/staff/send` · `#/principal/review` · `#/partner/package` · `#/secretary/hours` |
| A school's programs | `#/schools/aberdeen-academy` (school name, lowercase, dashes for spaces) |
| Programs by focus or name | `#/programs` · `#/programs?type=st` (`ac`, `ar`, `he`, `we`, `st`) · `#/programs?q=tutoring` |
| Guidance for a situation | `#/guidance/cancel` · `schedule` · `staff` · `vendor` · `cost` · `scope` · `low` · `damage` · `launch` |
| A journey step | `#/step/clear` · `plan` · `submit` · `review` · `approve` · `operate` · `monitor` · `adjust` · `evaluate` · `close` · `decide` |
| FAQs for one audience or topic | `#/faq?who=staff` · `#/faq?who=partner` · `#/faq?topic=invoice` |
| Forms, contacts, search | `#/resources` · `#/print/signin` · `#/contacts` · `#/search?q=supplies` |

Links shared before this version still work.

## Refresh the program snapshot

1. In the **2026-27 Master Program Doc**, open the **Program Tracking** tab and choose **File → Download → Comma-separated values (.csv)**.
2. Run `node tools/update-tracker.mjs path/to/export.csv` from this folder.
3. Commit the new `tracker-data.js` on a branch and open a pull request. The site check confirms every program still maps to a school.

The tool keeps only what the site displays. Principal, program lead, and staff names, decline reasons, and exact budgets are never written to the public file. Budgets appear as ranges. The site check fails if a private column ever shows up.

A person who applied on their own shows as "Individual provider." Add new names to `people` in `tools/update-tracker.mjs`.

**How a program's status is read:** OEL reviews it, then the principal accepts or declines it. *Accepted* programs that OEL still marks *Revise* show "Accepted, revision needed." If the principal said yes but the Status column is blank or pending, it shows "Final status pending."

## What's here

- `content.js`: **the words**. Guidance, checklists, emails, FAQs, program descriptions, and contacts. Edit this one to change what the site says.
- `index.html`, `styles.css`, `app.js`: the page, the look, and how it works
- `tracker-data.js`: snapshot of the 2026-27 Master Program Doc, used by Schools & Programs and the OEL portfolio view
- `tools/update-tracker.mjs`: turns a Program Tracking CSV export into `tracker-data.js`
- `images/people/`: photos from the GRPS photo library, one for each path. To swap one, keep the same file name (about 1000 pixels wide)
- `images/grps-logo.png`, `favicon.png`: logo and icon
- `fonts/`: Figtree, the site's typeface, with its open license
- `docs/archive/`: earlier audit notes

## Good to know

- The Master Program Doc is the official, most current record.
- Board of Education threshold: **$31,321** (OEL Vendor FAQ, Nov 19, 2026). Programs above it need Finance Committee review and Board approval.
- OEL's *Program Process* SOP says $31,000 for Board review; the Vendor FAQ says $31,321. The site uses $31,321. Change `BOARD_LIMIT` in `content.js` and the matching text if OEL confirms otherwise.
- Attendance from GRPS staff is every two weeks (Staff Submission Requirements, Nov 19). The October letters said weekly.
- Never link to a Drive file that holds staff names, exact budgets, or scholar information.
- Partner guidance and OEL contacts come from the OEL Vendor FAQ and the Vendor Staffing & Documentation Guide (Nov 2026).
- If the tracker spells a school a new way, add that spelling to `SCHOOL_MATCH` in `app.js`. The site check names any program it can't place.

## Updating the site

Edit the files on a branch and open a pull request. GitHub Pages publishes `main` automatically, usually within a minute or two of a merge.

## Automated site check

Every pull request and every push to `main` runs **Site check** (`.github/workflows/site-check.yml`). At desktop (1366px), phone (390px), and small phone (320px) widths it opens every page, school, step, task, and guidance situation, uses the search, filters, checklists, budget check, email writer, and supply date tool, and fails if it finds:

- a JavaScript error, missing file, broken text, blank page, or sideways scrolling
- an in-site link or search result that goes nowhere
- a tool that gives the wrong answer or overwrites what someone typed
- a tracker program that doesn't match any school, or lands under the wrong one
- a private column (names, decline reasons, exact budgets) in the public data file

See the Actions tab for results.

Maintained by GRPS Community & Student Affairs.
