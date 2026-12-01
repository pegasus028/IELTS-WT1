# QA report — Quillmoor · The Observatory (IELTS-WT1)

## 1 Dec 2026 · Trend Words (C1): 15 C1 trend words with live app charts, Signal → word practice, podcast (Claude Opus 5.5; branch `trend-c1-words`, not merged)

- New room `trend-words.js` + `trend-words.css`, data `trend-words-content.js` (built from the Trend C1 vocab package: words.json, questions.json, Blooket set A + key, the T1-TV transcript), podcast `audio/t1-tv.mp3` (5:58, `preload="none"`).
- Parts 1–3 (Size and speed · Turning points · Patterns, two lines, the future), 5 cards each: word, POS, CEFR, meaning, signals, grammar pattern, example, the word's own TREND prompt drawn live by `Charts.render`, evidence line, similar/opposite at B1/B2/C1, word family, trap ✗ → ✓. No pictures.
- Signal → word: 20 MCQs (6 deck checks + 14 Blooket A fill-ins; keys moved to 5/5/5/5), instant feedback with the reason, "See the card" pop-up, score, missed-items list; +30 merits once at ≥ 60 % (`p.trendWords` = best, runs, merit), as the Orrery does.
- Entry: nav tab "Trend Words" (on the map with the Orrery) and a "Trend Words (C1) →" card on the Orrery landing. `index.html`: `trend-words.css`, the two scripts after orrery.js, `orrery.js?v=20261201a`, `student.js?v=20261201a`.
- Checks: new `tools/trend-words-test.js` (15 words 5/5/5, every chart_id a TREND prompt, syn/ant 3 levels, trap form, 15–20 items, keys spread, MP3 present) and `tools/trend-words-smoke.py` (15 charts drawn, feedback, score, merits once, card pop-up, podcast, 390 px no overflow, 0 console errors). Full test line green. No backend change.

## 27 Nov 2026 · The Orrery: the 13 TREND variables as a program, Band 6/7/8, four guidance levels (Claude Opus 5.5, reviewed by Fable 5.2)

Asked by T.Chris (26 Nov 2026): imagine a computer program that populates the 13 variables of the Task 1 template for band targets 6–8 (inputs, where to look, processing and logic, the output text), refine it on examples at different bands, teach it through app exercises with Scriptorium-like guidance levels, and explain it in an animated decision-tree / signal deck. Method: `docs/ORRERY.md`.

- New: `orrery-engine.js` (signals → four decision trees → 13 variables per band → compiled report; `Orrery.exercise` builds the steps with one planned error per wrong option; `Orrery.checkValue` checks typed values), `orrery-content.js` (Rule P paraphrases per band, measure frames, label names), `orrery.js` + `orrery.css` (the room: High / Medium / Low / Exam, LOOK lights up the chart part, finish table, band tabs, "what the band changes"), `tools/orrery-test.js`, `tools/orrery-smoke.py`.
- `index.html`: nav button "The Orrery", `#view-orrery`, three scripts after guide.js, `orrery.css`; `student.js?v=20261127a`: view registered, leave/confirm, visible once the Scriptorium (or the Workshop) is on her map.
- Fable 5.2 audited the first engine on all 57 chart × band outputs and found 27 issues (wrong multiples, crossover year/figure mismatch, "steadily" for jumpy lines, vague overviews for mixed groups, unreadable read-offs, entity-as-subject English …); all fixed (list in `docs/ORRERY.md` §7).
- Checks: `orrery-test.js` 19 charts × 3 bands: 0 errors (every variable passes the Spellbook data checker, every report passes the Ten Wards with no red row, every figure is on the chart, 150–215 words, Band 8 has an add-on; every exercise step has three distinct wrong options with hints that never give the answer, and the Medium check accepts every right value); grouping agrees with the prompts' own groupings on 16 of 19 (the other three are defensible alternatives). `orrery-smoke.py`: High B8 / Medium B7 / Low B6 / Exam B7 runs, merits once, band tabs, 390 px no overflow, no console errors. Full test line green.
- No backend change (merits ride on the existing save).

## 19 Nov 2026 (evening) · Scriptorium: four panes (Claude Opus 5.5, reviewed by Fable 5.2)

Asked by T.Chris: "4 panes: Top: horizontal pane displaying 4 rows (scrolling) of items under construction (triage variables as two columns, each paragraph scrolling under title (intro, overview, Detail A/B). Left: the figure including all associated text i.e. the title, type, level. Right: question and options. Bottom: only displayed when essay is complete or when the 'expand' button in the top pane is selected. Whenever the bottom pane is displayed the view should scroll down so that it takes over the screen." Replaces the three panes of the morning. High and Medium guidance only; Low and Exam unchanged.

- `guide.js` `mount`: new markup (`#gd-strip` with `#gd-triage`/`#gd-tlist` and `#gd-sc0–3`/`#gd-s0–3`; `#gd-fig`; `#gd-side`; `#gd-full` with `#gd-box0–3`, the plan `#gd-fplist`, `#gd-fullend` and `#wr-panel`), `fitChart()`, `stripFollow()`, `placeStrip()`, `paintFull()`, `scrollToFull()`, `#gd-expand`; `placeQ()`, `#gd-sidein`, `#gd-chartslot` and "Chart ▾" removed. Every id the tests use is kept. `writer.css`: the four-pane block replaces the three-pane block. `student.js`: the resume toast no longer says "step 47 of 46".
- Fable 5.2 reviewed the first build (screenshots at 1180×820, 820×1180, 1440×900, 390×844, 844×390 and its own runs) and found 11 issues, all fixed: Expand left the strip hidden after scrolling back up; phone landscape got the tablet layout; Expand wrapped to its own row at 720–899 px; Medium polish boxes had fixed heights; a finished run reopened did not scroll to the report; the Wards button was far down on phones; the Wards panel sat in a narrow column; rotating while expanded; the report header wrapped on phones; scroll calls without an old-Safari fallback; stale comments and CSS. Also: a hint opening below the screen is scrolled into view; two visuals keep the bar chart at least 240 px high (the left pane scrolls); the plan column goes back to its first rows once the triage is done.
- Checked: iPad landscape, the chart and all four options fit without scrolling on all 46 steps of p-line-museums (Fable's run); all node suites, smoke, lab-smoke, tickets-smoke, assembly-smoke, guide-smoke and guide-smoke-all (p-line-museums, p-bar-homework, p-map-park, p-mixed-gym, p-table-phones, p-pie-budget, p-proc-frog) green; no sideways overflow at 390 px; no console errors. `guide.js`, `writer.css`, `student.js` `?v=20261119c`.

## 19 Nov 2026 · Scriptorium: B1 / B2 / C1 levels, three panes, two clocks, wrong count (Claude Opus 5.5)

Asked by T.Chris: the Task 2 change (IELTS-WT2, 15 Nov) in the Task 1 app, plus: hide the two header panes while writing, and two countdowns (the phase and the whole 20 minutes). Handover: `HANDOVER-WT1-SCRIPTORIUM-LEVELS.md`. Contract: `docs/GUIDANCE-LEVELS.md` (last section); writers' standard: `docs/GUIDE-AUTHORING.md` §11.

**Batch 1 (engine and layout; no new script content yet).**
- `guide.js`: levels (`Guide.has / ready / load / script (id, cefr)`, `hasAny`, `keyOf`, base level C1 = the original 48 scripts); balanced answer positions (`placeOf`, all 48 scripts now max − min ≤ 1: p-line-museums was 11 / 9 / 11 / 15); wrong count; phase clock + total clock with red overtime; three-pane layout (sticky task bar under the ribbon, plan + report left, chart + question right beside the part being built, phone: one column and "Chart ▾"); level and wrong count in `plan.guide`.
- `student.js`: B1 / B2 / C1 radios under the guidance level (default = Track, choice saved as `scrCefr`); `startWrite` loads the chosen level and falls back to C1 with a toast; the header and room menu hidden while a report is open (`body.writing`).
- `writer.js`: hands High / Medium to the guide when a script exists at that level or the base level. `writer.css`: the new layout.
- Tests: `guide-test.js` accepts `<id>.b1|.b2.js`, checks tier = file level, bare promptId, balance, B1 wording limits, prints long-word % and words per question; new `tools/guide-smoke-all.py` (every script at its level in the browser; checks the bar names the level, the header is hidden, the wrong count, panes = essay, the phase clock ends at Review, all Wards green). Piloted on a throwaway B1 copy of p-line-museums before any writer starts.
- All node suites, smoke, lab-smoke, tickets-smoke, assembly-smoke, guide-smoke and guide-smoke-all (p-line-museums, p-bar-homework) green; 390 px: no sideways overflow, no console errors. `?v=20261119a`.

## 13 Nov 2026 · Examiners' panel: small misreadings of chart values are no longer penalised (Claude Opus 5.5)

Asked by T.Chris (with the handover "Misread figures and approximation in IELTS Task 1"): the chart is hard to read on a phone, so relax the penalty for small differences between a stated and the true figure, soften the feedback, and re-mark Pasta's two reports.

**Why the AI was harsh.** The examiners were given the true values as a list and told "the data below are exact values: a figure stated without an approximation word that differs from them is inaccurate". They never knew what the student actually saw: the museums chart has axis labels every 200, and only the 2020 values are printed. Pasta's exam report got TA 5.5 with a "factual error" ceiling for 600 (true 610) and 400 (true 380).

**Change (Code.gs; writer.js "Copy AI prompt" text kept in step).**
- The server works out the chart the student saw, with the same rules as `charts.js`: the axis top and the five gridline intervals, which values are printed (line charts: each line's last value; bar charts: every value when there are at most three series; tables and pies: all). A new READING THE CHART section gives the examiners this and the tolerance:
  - within half a gridline interval of a value read off the axis, with or without an approximation word: **correct**, no band lowered, never listed as an error;
  - up to one interval away, when it changes nothing the chart shows: a **small misreading**, not a ceiling and not counted against Band 7; one kind reading tip in the TA "To reach Band N", nowhere else;
  - further, or anything that changes direction, order, largest/smallest, a peak or a crossover: inaccurate, as before;
  - a printed value given differently: one small slip, never a ceiling on its own; one or two still allow Band 7.
- The feedback may not call a figure "wrong", "incorrect", "inaccurate" or a "factual error" unless the rule says it is one.
- After each examiner replies, any error or improvement that only swaps an accepted reading for the true figure is removed (`readingsForgiven` counts them for the teacher).
- This is more generous than the handover's house rule, where a bare figure off by exactly half an interval was borderline.

`tools/gs-test.js` +8 checks (axis and printed values found on the museums chart; tolerance text; 600/610 and 400/380 accepted, 900/760 and a printed 760 written as 750 not; a fix that also corrects grammar is kept; tables and pies get the printed-values rule only; the old "exact values" line gone; forgiven entries removed and counted). All node suites, `smoke.py` and `panel-smoke.py` green. `writer.js?v=20261113b`.

## 13 Nov 2026 · High and Medium guidance on all 48 charts; half merits for High guidance (Claude Fable 5.2 with Claude Opus 5.5)

Asked by T.Chris after the museum test run: "apply the enhancement to all prompts; High guidance should earn half merit."

**What changed for a student.** Every chart in the Scriptorium now opens at High or Medium guidance (the "step by step" label and the "Museum visitors first" note are gone). A High-guidance report earns half the merits of a report she wrote herself: 75 for a full report, 30 for a short one (`engine.js` `recordReport`). No backend change: Code.gs is as deployed in Version 15.

**How it was built.**
- Engine (Fable): one script per chart in `guide/<promptId>.js`, fetched the first time the chart is opened at High or Medium (`Guide.has / ready / load`, `guide-index.js`), so the 48 scripts (3.2 MB in all, 82 KB the largest) do not slow the app's start. A script that cannot be fetched opens the chart at Low guidance with a note. Proper names are matched as whole words (a writer found "US" catching "much").
- Standard (Fable): `docs/GUIDE-AUTHORING.md` — the Task 1 house rules, how the steps differ by mode (TREND, COMPARE, SEQUENCE, SPACE, two visuals), how pieces join, and the lessons of the museum review (one defensible answer, hints that never spell the answer, Medium rules anchored, fact rejects on the steps she composes).
- Scripts (Opus 5.5, twelve writers in parallel, four charts each): the report first, then cut into steps, each chart run to green on the test.
- Review (Fable, twelve reviewers, none of them the writer): every fact against the data, one right answer per step, give-away hints, the report read as an examiner, and the Medium rules tried with realistic entries (about 13,900 are now in `tools/guide-cases/`). The reviewers changed about 1,100 of the 2,008 new steps, mostly Medium rules and hints, and the wording of the built report in roughly half of the charts.

**Numbers.** 48 scripts · 2,054 steps (30–49 a chart) · reports of 163–190 words · reviewers' band estimates 7.5–8.5 (most 8) · `tools/guide-test.js` 120,000+ checks, among them every number of every built report against its chart through `tools/models-check.js`, every Ward green, no hint containing its answer, no regex lookbehind (old iPads), 6+ AI-read steps a script.

**What the reviews caught that would have taught an error** (all fixed): lake map hints telling students to "count the rows of the grid" on a map with no grid; park map hints pointing at a "W" and "E" the compass does not show; "by 1,000 to 3,000 in 2020" reading as a range (e-motorbikes); "Twenty years later … fell" (school travel); "the three South-East Asian cities" on a chart that lists Singapore (living costs); a comparison with a forecast not yet given (music); "the highest share of phones" for a share of students (sleep); defensible "wrong" options on about twenty steps (for example "shrank slightly" for Osaka, "the coast transformed from", "less than Bangkok's 7.4 million"); and on most charts Medium rules that accepted sentence-breaking or false entries when the AI is off.

**For T.Chris to decide.** `docs/MODEL-AND-PROMPT-FINDINGS-2026-11-13.md` lists (A–D) about thirty places where the existing Exemplar Archive models and prompts break a house rule, overstate the data or add what the visual does not show (found while checking the scripts; nothing there was changed), and (E) nine teaching decisions the scripts made that can each be reversed in a line or two (past perfect after "By + year", bare "less than" with a number, hyphens in compass words, fractions on a map, units in a two-visual introduction, three reports at exactly 190 words …).

**Known limits.** As for the museum script: with no AI the Medium rules decide alone (they are now strict on short steps and fact-checked on composed ones, but cannot judge every article in a clause she invents); the AI's own hints have not yet been seen on the live server by a signed-in run; `tools/walkthrough` still clicks the old radios. New: the AI budget (`GUIDE_DAILY_BUDGET` 1500 a day) was sized for one chart; a class doing several Medium runs a day needs it raised in the script properties.

**Tests.** 18 node suites and 7 smoke scripts green. `guide-smoke.py` now also opens every one of the 48 scripts at High guidance, checks that a script is listed but not loaded before it is needed, and checks the merits (High +75, Medium +150). `?v=20261113a` on `writer.js`, `guide.js`, `guide-index.js`, `student.js`, `engine.js`, `teacher.js`.

## 12–13 Nov 2026 · The Scriptorium's four guidance levels, tried first on Museum visitors (Claude Fable 5.2 with Claude Opus 5.5)

Asked: replace Spellbook / Guided / Exam with **High guidance** (every decision a multiple-choice question), **Medium guidance** (the same decisions as free text, a Commit button, an AI check, hints, an override), **Low guidance** (the old Guided mode plus prompts for the introduction) and **Exam mode**; the report builds in the panes on the right as she answers; test on "Museum visitors" first, the other charts after T.Chris's review. Contract: `docs/GUIDANCE-LEVELS.md`.

**Who built what.** Fable 5.2: the contract, `guide.js` (engine), `guide-content.js` (the museum script: 46 steps, every option, hint and expected value), `writer.js`, `student.js`, `teacher.js`, `api.js`, `writer.css`, `tools/guide-test.js`, `tools/guide-smoke.py`, push and deploy. Opus 5.5: `Code.gs` `guideCheck` + `tools/gs-test.js`, and the independent review of the script and the screens. Neither reviewed its own part.

**What a student sees.**
- Scriptorium: four radios (High / Medium / Low / Exam). No Spellbook option. "Museum visitors" carries a "step by step" label; any other chart chosen at High or Medium opens at Low with a note.
- High: 46 questions (triage 6 · introduction 6 · overview 6 · detail A 15 · detail B 13), four options each, one right. A wrong option is greyed and struck through, its own hint appears, and she chooses again until she is right. Each right choice adds its words to the pane (highlighted) and the next question shows "your overview so far … ?".
- Medium: the same 46 decisions as writing tasks. Commit → capitals of names → known slip (its own hint, no AI) → rules → AI check where the rules cannot judge → hint, then "edit and Commit again" or "keep my answer as it is". At the end the four panes open for a last polish.
- Both: no clock limit (a count-up clock), the triage answers listed under the chart, a run kept on the device until sent (answers, greyed options, polished text), "start again", then the Ten Wards and Send.
- Low: the old Guided screen with six introduction notes in the plan (visual, verb, what, units, where, when). Notes only; saved with the plan.
- A High report is stored and shown in the Staff Room as "high guidance · mark by hand"; it is not sent to the examiners' panel (its text is the app's own). Medium, Low and Exam reports go to the panel as before.

**The report the right answers build** (185 words; every Ward green; every figure checked against the chart by `guide-test.js`; Opus's examiner reading: about Band 7.5 — TA 8, CC 7–8, LR 7, GRA 8):

> The line graph illustrates how many people visited three museums in a European city over the ten years from 2010 to 2020, with figures given in thousands.
>
> Overall, visitor numbers at the Science Museum rose strongly over the period, whereas those at the Art Gallery and the History Museum declined. The Science Museum also overtook the Art Gallery to become the most visited of the three, while the History Museum remained the least popular throughout.
>
> In 2010, the Science Museum received 420 thousand visitors, far fewer than the Art Gallery's 610 thousand. Its attendance then rose steadily to 570 thousand in 2014, when it overtook the Art Gallery's total, and peaked at 760 thousand in 2020, almost double its starting figure.
>
> By contrast, visits to the Art Gallery fell gradually from 610 thousand to 520 thousand over the decade, despite a slight recovery to 570 thousand in 2016. The History Museum was the least visited in every year: its figure dropped from 380 thousand in 2010 to 290 thousand in 2016 and, after a small rise in 2018, ended at a low of 260 thousand.

**Departures from the request, for T.Chris to confirm.**
- Introduction order is visual → verb → what → where → when → units (his list had units fourth), so the sentence builds left to right.
- "When" cannot be "between 2010 and 2020": with the words before it that makes ten of the task's words in a row, which the examiner discounts. The right option is "over the ten years from 2010 to 2020"; Medium explains this if she types the task's phrase.
- The overview has six steps (opening word, general claim, linker, contrasting claim, and two more general truths about rank), not two, so that it is "clear", not just "attempted".
- High and Medium have no 20-minute limit; Exam mode keeps it.
- Spellbook mode is gone from the Scriptorium, but a template assignment (A1–A4 owl) still opens her own page in the boxes, so the coursework is unchanged. Say so if that should go too.
- Three High options are correct English and wrong only by the paraphrase rule ("shows", "the number of visitors to three museums", "in Europe" is too wide); their hints say so.

**Independent review (Opus 5.5): 18 findings; 16 applied, 2 kept.** Verdict before the fixes: High ready, Medium not (the rule check let broken or false sentences through whenever the AI was off).
- Applied — Medium rules tightened on 14 steps (doubled prepositions "to to" / "from from", "peaked" without "and", "of" after a verb, "on 2014", "line graph" without "The", "rosed / felled", "thousands" alone, 6100/5200) and fact rules added on the AI steps so that a false statement is sent back even with no AI; names typed without capitals are sent back; her own "." "!" "?" can no longer double up; the a-trend question no longer says the steps were equal (they were not: +50, +100, +60, +80, +50); greyed options, hints and polished text survive a reload; an AI answer that arrives after she leaves is dropped; six hints and five "what to type" lines that spelled the answer out were rewritten; the leak check now also catches short answers and (server) the answer before a bracketed note; "when it overtook the Art Gallery's total" (a figure overtakes a figure); "the least visited in every year" (no repeat of "throughout"); layout: chart and question side by side on a laptop, chart and question together on an iPad in portrait; tap targets 44 px; focus moves to the next question.
- Kept — the three "correct English, wrong by rule" options above; one distractor per step that is an opinion or a reason rather than a parallel form (they teach the no-opinion rule).

**Known limits.**
- Medium with no AI (offline, budget spent, slower than 12 s) falls back to the rules: they are strict on short steps and fact-checked on the long ones, but they cannot judge the grammar of a clause she invents. "Keep my answer" always lets her through, by design.
- AI budget: `GUIDE_DAILY_BUDGET` 1500 calls a day for the class and `GUIDE_STUDENT_CAP` 200 per student (script properties). A Medium run needs about 14 calls plus one per unsure answer, so a class of 30 fits; raise the first number if the whole class does two runs in a day.
- On a phone and on an iPad in portrait the panes are below the question; the "so far" line in each question shows the growing sentence instead.
- `tools/walkthrough` (simulated students) still clicks the old Guided / Spellbook radios: update it before the next simulated run.
- A High report earns the same merits as any full report.

**Tests.** New `tools/guide-test.js` (1,580 checks: shape, one right option, no hint gives the answer, option length and position, the built report against the chart and the Wards, 225 Medium entries accepted or sent back as they should be, joins and punctuation) and `tools/guide-smoke.py` (High with a wrong answer first on every step, reload mid-run, Medium with the AI stubbed, override, polish, Low, fallback, Exam, 390 px). `tools/gs-test.js` 182 → 218 checks. All 18 node suites and `smoke.py`, `lab-smoke.py`, `tickets-smoke.py`, `assembly-smoke.py`, `onward-smoke.py`, `panel-smoke.py`, `guide-smoke.py` green. `?v=20261112g` on `writer.js`, `writer.css`, `guide-content.js`, `guide.js`, `api.js`, `student.js`, `teacher.js`. Code.gs changed: redeploy needed (see the deploy line below).

**Deployed and checked (12 Nov 2026, 23:53).** Pushed to main (efdee2c, merged 59830ed). Code.gs pasted into the Apps Script project from the live site (hash 56a651ec… checked; the editor held 51704886…, the version already live), saved, and deployed as **Version 15** of the existing deployment (same `/exec` URL). Checked from the live page with no writes: `ping` answers; `guideCheck` without a sign-in answers "Not signed in." (Version 14 did not know the action); the page loads `guide-content.js` and `guide.js` at `?v=20261112g` with 46 steps for Museum visitors. Not yet done on the live server: a signed-in Medium run with real AI answers (it needs a student sign-in), so the first real check of the AI's hints is T.Chris's own test run.

## 12 Nov 2026 · Lesson m01s3 "Time frame and tense": two rule corrections (Claude Fable 5.2, reviewed by Opus 5.5)

Found while building the chapter 1 and 2 summary slide decks; T.Chris asked for both to be corrected.

1. **"was increasing" is not an error.** The lesson called *was increasing* and *was increased* both wrong for trend verbs. Now, at every level (C1 in `topic-01.js`; A1, A2, B1, B2 in `lesson-levels.js`): *was increased* is wrong because the figure changed by itself; a finished period takes *increased*, not *was increasing*.
2. **Map tenses follow the map titles** (now the same rule as m09s2): two past dates = past simple (*was demolished*); a past map and a map of now = present perfect for the change (*has been extended*) and present simple for what is there now; a plan = *will be built*. The old text allowed the present perfect when both dates were past.
3. `m01s3q5` (Riverside 1995 and 2025): key unchanged; the "why" no longer offers "has been replaced" for two past dates.

No item tests either old rule (grep of all topic, tickets and assembly files). Sonia clips re-recorded for the changed texts (`tools/build-lesson-audio.py --prune`, 265 texts, 0 failed). `?v=20261112b` on `topic-01.js`, `lesson-levels.js`, `audio/lessons/index.js`. All 17 node suites and `tools/smoke.py` pass (0 console errors). No `.gs` change, so no redeploy.

## 12 Nov 2026 · Examiners' panel, first live report: length and paragraph ceilings are now counted by the server (Claude Fable 5.2)

**First live run (Version 13, 23:29).** "Mark again" on one waiting report set the trigger; it fired within a minute and the first report came back about 45 seconds later (A2-Student, school map, 137 words). The trigger, the two calls, the write and the Staff Room all worked.

**Fault found in that report.** Both examiners gave Task Achievement 6 to a 137-word report. The house rule (100 to 149 words: TA no higher than 5) was in the prompt, and neither applied it. Both also gave identical bands on all four criteria.

**Fix (Code.gs, redeploy needed).** Length and paragraph count are facts, so the server now counts them itself: it tells the examiners ("The script has 137 words and 4 paragraphs. THIS CEILING APPLIES: …") and holds each examiner's band to the ceiling whatever she replies: 20 words or fewer → Band 1 on all four; under 100 → TA ≤ 4; under 150 → TA ≤ 5; one block of text → CC ≤ 5; two paragraphs → CC ≤ 6. The student's "Why not the next band" and "To reach Band N" for that criterion then give the reason and the way up in plain words, and the ceiling is listed for the teacher. A dispute that existed only above a counted ceiling no longer calls the third examiner. The prompt also says that clauses joined by and / but / so are compound, not complex, and that the comment uses no dashes.

Not counted by the server (still the examiners' judgement): copied rubric, missing overview, missing categories, wrong figures.

`tools/gs-test.js` 194 → 202 checks. No front-end change.

**Deployed and confirmed (12 Nov 2026, 23:41).** T.Chris deployed the next version of the same deployment (Code.gs hash 51704886…, which also lets a run start new reports for 3 minutes, was 90 s). The 137-word report, sent to the examiners again, came back with TA 5 (was 6), overall 5.5, and "137 words (under 150): Task Achievement cannot be above Band 5" first in its ceilings. Pace seen on the live Sheet: about 100 seconds a report, one at a time. Note: time-driven triggers run the saved code, not the deployed version, so background marking changes as soon as Code.gs is saved; the web actions (send, Mark again, Mark all waiting) change at the deploy.

## 12 Nov 2026 · Examiners' panel: a different model for the third examiner; over-budget reports queued for the next day (Claude Fable 5.2)

Asked by T.Chris after the first build: use a different model for the third examiner only, for disputes; if the daily budget is reached, queue the remaining jobs for the next day.

- **Third examiner.** Examiners A and B keep the panel's model (`CC_MARK_MODEL`, else `CC_MODEL`). Examiner C, called only when they are a whole band or more apart, uses `CC_MARK_MODEL_C`, default `claude-opus-4-8`, and never the panel's first model. If that model cannot answer, the panel's model marks instead and the Staff Room says so (`panel.thirdSameModel`). The panel sentence names the third examiner's model.
- **Budget.** The marking day is now the Bangkok day (it was the UTC day, which turned over at 07:00). A report is started only when 3 calls are left. When the budget is reached the waiting reports stay queued, with no failure counted, and one trigger (`CC_tomorrow`) is set for 00:05 Bangkok time to mark them from the new day's budget. A dispute the budget cannot settle today waits too. The Staff Room shows "queued for tomorrow (daily AI budget reached)" and re-reads every 5 minutes instead of every 30 seconds.
- Not changed: the per-student limit (6 reports a day to the examiners; later ones wait for "Mark again").

`tools/gs-test.js` 182 → 194 checks (third examiner's model, property, fall-back flag, no third-model call on agreement; Bangkok day; stop at the budget; queue not failed; one trigger at 00:05; more reports join the queue with no kick loop; unpaid dispute waits; next-day run marks all and clears itself). `teacher.js?v=20261112b`. Code.gs changed: redeploy needed.

**Deployed (12 Nov 2026, 23:22).** T.Chris deployed **Version 13** of the existing deployment (same `/exec` URL); the editor's Code.gs matched main 59c9343 (hash 64d42656…) before he did. Checked after: Manage deployments shows Version 13 active; `ping` answers (39 students); `aiStatus` without sign-in is refused; the live Staff Room loads `teacher.js?v=20261112b`. The project has no triggers yet (none is created until a report is sent), so the live trigger and a first real marking are still to be seen on the Sheet.

## 12 Nov 2026 · The examiners' panel: live AI marking of Scriptorium reports (Claude Fable 5.2 with Claude Opus 5.5)

Asked: when a student sends a report (first met in the mission "Your first guided report"), an AI report is made automatically and waits in the Staff Room beside her submission; T.Chris reviews, edits and returns it. Two independent expert examiners, a third when they disagree; four criteria in IELTS bands; strengths and improvements quoting her own words; per criterion, where the next band was not met and what would reach it. Contract: `docs/AI-PANEL-MARKING.md`.

**Who built what.** Fable 5.2: the contract, `Code.gs` (prompts, panel, live trigger), `tools/gs-test.js`, review of the screens, push and deploy. Opus 5.5: the Staff Room review screen and the Report Card (`teacher.js`, `teacher.html`, `student.js`, `index.html`, `api.js`, `tools/panel-smoke.py`) and the independent review of `Code.gs`. Neither reviewed its own part.

**Flow.** `submitReport` stores the report and sets one one-off trigger (`CC_kick`, about a minute; a cache flag stops a class creating thirty). The run calls Examiner A and Examiner B in the same moment (`UrlFetchApp.fetchAll`), each alone, outside the script lock. A whole band or more apart on any criterion: Examiner C marks with both marks and reasons in front of her, and each final band is the middle of the three. Otherwise one examiner's whole set of marks and feedback is kept, the more cautious one. The result is `rep.ai` (version 2: `criteria.{ta,cc,lr,gra}.{band,met,notMet,toNext,next}`, `strengths`, `improvements`, `errors`, `nextGate`, `comment`, `panel`). The student sees nothing until "Return to student".

**The examiner prompt.** Expert-examiner persona; the May 2023 public descriptors for Bands 9 to 4 verbatim; the gate ladder and ceilings of `ielts-writing-task-1` as "how to apply them" (the verbatim descriptor decides where the two differ); the task's exact data; the COMPARE rule for ordered categories. A and B work in different orders (A criterion by criterion; B checks every figure, finds the overview and counts error-free sentences first). Every quotation is checked against the report by code (whole words, in order) and removed if it is not there. The level sentence in the comment is filled in by code from the final band.

**Dry run** (the real prompt, a 132-word B1 report on the museums chart, two models answering as the API would): Opus 5.5 as A gave TA 5 · CC 6 · LR 5.5 · GRA 5.5, Sonnet as B gave 5 · 6 · 6 · 6; both applied the length ceiling, both found the 780/760 slip and the opinion; no quotation was invented. Panel result: 5 / 6 / 5.5 / 5.5, overall 5.5, no third examiner. Five prompt lines were tightened from their notes.

**Staff Room.** Marking list shows waiting / AI report ready / third examiner / could not mark; it re-reads every 30 s while anything waits and never repaints a form with unsaved edits. Detail: her report, the panel table (A, B, C, Final), then every band and every line of feedback editable, Save draft / Return to student / Withdraw / Mark again. "AI estimate all" is now "Mark all waiting". **Report Card:** a card per criterion (What you did · Why not Band N yet · To reach Band N), strengths, To improve, mistakes, next step, comment.

**Independent review of Code.gs (Opus 5.5): 18 findings, 16 fixed, 2 answered.**
- BLOCKER fixed: a submission could carry `aiVisible`, `released` or a `teacher` mark of its own (the last two since before this build) and so skip the review or show a forged Band 9. `submitReport` now discards them and counts the words itself.
- Fixed: a result that cannot be saved no longer stops the run or is paid for again; a run marks for 90 s and attempts are counted before the call, so a killed run cannot retry for ever; a kick that finds another run busy is not counted as idle; retries stop at the daily budget; at most 6 reports per student per day go to the examiners; the script is fenced and the examiner is told that script, name and task are material, never instructions; "next band" = next whole band in prompt and code alike; `thirdFailed` flag; the model that really answered is recorded; `method: 'single'`; reply parser matches braces with strings skipped; C is shown what each examiner said was earned and missing; quotation check stricter; a result that lands after "Mark again" is dropped; newest-first sort on the report's own time; rows trimmed to fit the 50,000-character cell.
- Changed on the review's advice: "lower of the two per criterion" became "the more cautious examiner's whole mark" (the first could put the overall below what both examiners gave).
- Kept, for T.Chris to decide: with a third examiner the median is used on all four criteria, not only the disputed ones. A and B use the same model unless `CC_MARK_MODEL_B` is set, so their marks are correlated and C will fire rarely.
- Known limit: the task data and the Ten Wards rows still come from the student's app; a student who edits them cannot reach her Report Card without passing T.Chris's review, and the Staff Room draws the chart from its own copy.

**Tests.** `tools/gs-test.js` 123 → 182 checks (live trigger, two examiners in one moment, no model call under the lock, third examiner, cautious-examiner rule, forged fields, fencing, write failure, killed run, busy kick, C down, re-mark in flight, parser, quotations, model labels, budget, per-student limit, cell limit). New `tools/panel-smoke.py` (Staff Room form, edit and return, v1 report, Report Card at 390 px, escaping). 17 node suites and `smoke.py`, `lab-smoke.py`, `tickets-smoke.py`, `assembly-smoke.py`, `onward-smoke.py`, `panel-smoke.py` green. `api.js`, `teacher.js`, `student.js?v=20261112a`. Code.gs changed: redeploy needed.

**Deploy state (12 Nov 2026, 22:40).** Pushed to main (dcd55f7); Pages serves the new screens. Code.gs was pasted into the Apps Script project from main (hash b99c5688… checked) and saved to Drive, but the New version step was not completed in this session, so the live `/exec` is still Version 12 and live marking is NOT running yet. Until Version 13 is deployed: reports are sent and stored as before, the Staff Room shows them as waiting, and "Mark again" answers "Unknown field in mark".

## 12 Nov 2026 · Staff Room sign-in: "Lock timeout: another process was holding the lock for too long" (Claude Fable 5.2)

**Reported.** T.Chris could not sign in to the Staff Room; the PIN screen showed the Apps Script lock-timeout error.

**Reproduced.** Three `ping` calls to the live `/exec` at 21:17 (Bangkok): the first failed after 22.5 s with the lock timeout, the second took 15 s, the third 3.5 s. The server is up; requests are queueing for the script lock.

**Cause (Code.gs).** The 30 Oct fix took student `login` out of the lock, but `teacherLogin` and every other action still wait up to 20 s for the ONE script lock. `CC_tick` (every 10 minutes) and "AI estimate all" held that lock for their whole run: up to 6 (or 12) Anthropic calls, two per mock, with retries, so a minute or more whenever unmarked reports are waiting. Reports are arriving this week (A1 is set), so the jam returns every tick. Anything arriving meanwhile, including the PIN check, times out.

**Fix (Code.gs, redeploy needed).**
- NO-LOCK: `teacherLogin`, `ping`, `aiStatus`, `roster`, `detail`, `reports`, `houses` and the read form of `assignments` run without the lock (they write nothing to the Sheet; teacher checks unchanged).
- AI marking no longer holds the lock while the model is called. `aiTick` calls the model unlocked, then `aiWrite` takes the lock for the one row, finds it again by id and adds the result to the row as it is now, so a mark the teacher saved meanwhile is kept (before, the tick could overwrite it with its older copy). A cache flag (`ai:busy`) stops two runs overlapping; a run stops after 4 minutes.
- "AI estimate all" is answered before the lock (teacher token still required).
- A request that cannot get the lock now answers "The class server is busy. Wait a few seconds and try again." (`busy: true`) instead of the raw exception, and `releaseLock` is called only when the lock was taken.

**Deployed and confirmed.** Code.gs pasted from commit c919b0f (hash checked before and after), saved, and deployed 12 Nov 2026 21:24 as **Version 12** of the existing deployment (same `/exec` URL). The Executions list shows the jam: one `doPost` started 21:11:43, ran 360.8 s and ended "Timed out" (the Apps Script limit); every `doPost` from 21:12:27 to 21:17:50 ran 21 s and failed on the lock; from 21:18 they run 1-2 s. No time-driven `CC_tick` rows appear, so the holder was a web request, and the only locked action that can run for minutes is "AI estimate all" (`markReport '*'`). After the deploy, six pings at once and an unauthenticated `roster` (refused, as it should be) answered normally.

No app file changed, so no `?v=` bump. `tools/gs-test.js` +9 checks (no model call while the lock is held; teacher sign-in and read-only actions take no lock and work with the lock jammed; jammed save message; teacher mark kept during an AI call; tick leaves the lock free): 123 checks green; validate, lab-gs, ws-g, tickets, assembly-gs, save-order green.

## 10 Nov 2026 · Process audit: every result screen now leads on (Claude Fable 5.2)

Asked: audit the app, find ways to streamline the process, leave the first room alone. Read as: the Map Room (first tab) is not to change; the sign-in screen and the Sorting were left alone too. `paintPlan` (student.js) and `paintMap` (story.js) are untouched; `index.html` changed only in three `?v=` strings.

**Baseline.** 17 node suites and 4 smoke scripts green before any change; live `index.html`, `student.js`, `story.js`, `engine.js` identical to main 8ecf4e8.

**Finding.** The content is sound; the friction is between tasks. Every activity ended in a dead end, so a student walked back to the chapter page, found the next row and opened it: about three taps and a page of scanning after each of the 54 lessons and 18 gates, and the same after a duel, a report or a saved Spellbook page. Rooms opened from a mission showed their full list (48 charts in the Scriptorium and the Duelling Hall) with nothing chosen.

| Where | Before | After |
|---|---|---|
| Lesson or gate passed (from a chapter) | "Back to the chapter", "Try again" | **"Next: <the chapter's next mission> →"** leads; Back and Try again stay beside it |
| Lesson passed (from the Classes tab) | "Back to the map" | "Next: <next lesson of this class> →", then its gate once the three lessons are passed |
| Lesson not passed | the note said "read the explanation again" but there was no button | "Try again" leads; new **"Read the lesson again"** reopens the text |
| Gate not passed | "Back" led | "Try again: the N you missed come first" leads |
| Next class has an unheard podcast | — | Next reads "Podcast: <class>, then the lessons" and opens the chapter page at its podcast row, so the podcast-first order is kept |
| Writing mission → Scriptorium | a toast, then all 48 charts, mode radio as left last time | a **Chapter mission** card (label and note), the mode filter set to the mission's mode, Spellbook mode if her page for that mode exists (else Guided), and **"Start with: <chart> →"**: a chart of that mode she has not written, nearest her track's level. Mock missions get "Go to the mock examinations ↓". The card goes when she picks a room from the tabs |
| Owl screen after a report | Compare / Copy / Report Card / Write another | plus "Next: … →" on the chapter trail; if the report did not finish the mission (too short), "Back to the chapter" where the gate line says why |
| Duelling Hall | 48 cards | "Your first duel / Your next duel" suggestion on top; after a duel on the trail, "Next: … →" |
| Spellbook Workshop, Save page | toast "Page saved" | on the trail, a second toast with "Next: … →" |

How: `Story.onward(pr)` / `Story.goOnward()` (story.js) read the same `nextMission` the Map Room card uses, so the two can never disagree; a locked gate gives no Next button. `S.trail` (student.js) is true while she follows chapter missions and is cleared when she picks a room from the tabs. No id, `cc.*` key, API action, Sheet column or existing DOM id changed (`#r-map`, `#r-again`, `#bc-back`, `#w-another` kept for the walkthrough harness); new ids `#r-next`, `#r-cnext`, `#r-read`, `#w-mission`, `#w-mgo`, `#w-chap`, `#bc-suggest`. No `.gs` change, no redeploy. `student.js`, `story.js`, `lab.js?v=20261110a`.

Tests: new `tools/onward-smoke.py` (390 px: podcast-first, passed lesson → Next opens the next lesson, failed lesson → Try again + Read again, Classes tab → next lesson of the class, mission card + TREND filter + suggested chart, card cleared by the tabs, mock card, duel suggestion; 0 console errors, no sideways overflow). 17 node suites, `smoke.py`, `lab-smoke.py`, `tickets-smoke.py`, `assembly-smoke.py` green.

**Not changed — for T.Chris to decide** (each alters what students must do, not how they get there):
1. **Time against the homework hour.** Whole-app time is 14 h (C1) to 41 h (A2) and M4.1 has about 14 homework hours this semester. Lessons are over half of it. Options: mark chapter missions CORE / STRETCH on the chapter page, or let a gate passed first time tick its three lessons.
2. **14 tabs.** Castle Wireless and Memory Basin repeat what the chapter and class rows already offer; My Spellbook and Spellbook Workshop could be one room with two views.
3. **Two routes to lessons** (chapter missions and the Classes tab) show different "next" items when a student has worked out of order. The Classes tab could highlight the chapter's lessons.
4. **Scriptorium intro paragraph** (60 words) is shown on every visit; it could collapse after the first report.
5. Still open from earlier reports: boys' names in Grammar Wing items; `example-levels.js` "rises with age" lines; placeholder art.

## 4 Nov 2026 · Passwords tab: reset one or several students, optionally to a password the teacher sets

Asked: a reset-password function for particular students. A per-student Reset button already existed (WS-G, 23 Oct) but sat at the bottom of the Reports section in a student's detail panel, one student at a time; the live server already answered `resetPassword`.

Added (teacher.html, teacher.js, api.js `?v=20261104a`; Code.gs):
- **Passwords tab** in the Staff Room: cohort menu + name/ID filter, a tick box per student, "Select all shown" / "Clear", and two modes — "She chooses a new password the next time she signs in" (the existing reset state) or "I set the new password now" (4+ characters, stored as a v2 hash). One confirm lists the names; a toast reports how many were reset and any IDs not found.
- **Teacher-set password** closes the gap in the reset state, where whoever types the student's ID first sets the password.
- **Roster flag** "new password pending" on the Class roster and in the Passwords tab while a student is in the reset state (Code.gs `roster()` returns `pwReset`). The detail-panel Reset button now sets the flag at once.
- Code.gs `resetPassword` takes `ids[]` and an optional `pw`; `id` alone works as before. Each reset retires the student's token (devices sign out) and clears her lockout; progress is untouched.

Tests: gs-test +13 checks (multi reset, done/missing, short password refused, hash not plain text, someone else's password refused, progress kept, teacher token needed); ws-g-test +3; smoke.py drives the tab offline (flag, disabled button, short password, set Proud's password, Aeh untouched, Proud signs in with it). 17 node suites and 4 smoke scripts green, 0 console errors. Code.gs redeployed 4 Nov 2026 as **Version 11** of the existing deployment (same `/exec` URL); editor copy checked against the previous commit by hash before the paste, then against this commit after it.

## 30 Oct 2026 · Staff Room roster looked empty ("23 enrolled", no rows)

Cause: the Staff Room gate has a password field (PIN) but no username field, so the browser's password manager put the saved username ("T.Chris") into the next text box it found, the roster filter `#q`. The roster was filtered to names containing "T.Chris", so no student row showed while the count still read 23.

Fix (teacher.html, teacher.js `?v=20261030b`): a hidden `autocomplete="username"` field in the gate gives the password manager its target; `#q` is now `type="search"`, `autocomplete="off"` with password-manager ignore hints; signing in clears the filter; a filter that matches nobody now says "No student matches "…". Clear the filter to see all N." with a clear button instead of an empty table.

Tests: 17 node suites and 4 smoke scripts green; headless check: filter pre-filled with "T.Chris" is empty after sign-in, a non-matching filter shows the message and Clear restores the rows, 0 page errors. No Apps Script change, no redeploy.

## "The class server did not answer": lock jam fix, 30 October 2026

**What happened.** 12:58–13:03 (Bangkok) every `save` and `login` in the Log sheet failed with the Apps Script lock timeout; Executions showed doPost calls of 50–167 s arriving every ~15 s, then normal (1–6 s) from 13:04:50. Same pattern on 20 Oct. No AI marking ran (no `ai.at` today), the network was fine (ping 2.9 s from T.Chris's computer). Cause: every request queues for ONE script lock (`waitLock(20000)`) but the app gave up after 14 s and re-sent every 15 s, so timed-out requests kept running on the server while new ones arrived and the queue grew.

**Server (Code.gs — redeploy needed).** LOGIN-FAST: `doPost` runs `login` before the lock. `login(p, lockWrites)` writes only when something changed (first token, upgraded or reset password), takes the lock just for that, re-reads the row, and writes only those cells (`updateCells`), so a sign-in never rewrites the progress cell. The usual sign-in takes no lock and writes nothing. `tools/gs-test.js`: 5 new checks (no lock and untouched row on an ordinary login; legacy upgrade locks once and writes only pw + token; token kept).

**App.** `api.js` `TIMEOUT_MS` 14 → 30 s (longer than the server's 20 s lock wait, so the server answers before the app gives up); the save retry waits 15, 30, 60 s. `student.js`: while the server is not answering, reconnect tries back off 15 → 30 → 60 → 120 s instead of every 15 s. `api.js` / `student.js?v=20261030c`. 17 node suites + 4 smoke scripts green.

## Storybook: "Skip storybook, start mission" button, 30 October 2026

T.Chris asked for a button at the bottom of every storybook page. `paintPage` in `story.js` now adds `#pg-skip` ("Skip storybook, start mission →") under the page controls; `skipToMission(ch)` opens the chapter's first mission that is open and not done (same rules as the mission rows: `_info.ok`, not `locked`, not `done`) through `launch()`, so the return path to the story is kept. If no mission is open, it shows the chapter page (missions + gate). Pages are not marked as read by skipping, so "Continue reading" still works later. Chapter endings (keepsake pages) are unchanged. Style `.story-skip` in `story.css`. `story.js` / `story.css?v=20261030b`. Checked in Chromium at 1100 px and 390 px: chapters 1–8 all show the button; chapter 1 opens the Sorting, chapters 2–8 open their first lesson; no overflow, 0 console errors. 17 node suites + 4 smoke scripts green.

## Sign-in screen: Class code field removed, 30 October 2026

T.Chris asked for the "Class code (only if T.Chris gave you one)" field to go from the sign-in screen. Removed `#wrap-code` / `#f-code` from `index.html` and the tab toggle in `student.js` (`setMode`); `register()` now always sends an empty code. `student.js?v=20261030a`. Code.gs unchanged (no redeploy): it only asks for a code when the `JOIN_CODE` script property is set, so that property must stay unset or account creation would fail. Tests: 17 node suites + smoke, lab-smoke, tickets-smoke, assembly-smoke all green, 0 console errors.

## Question ↔ lesson consistency audit, 27 October 2026

T.Chris asked for every question to be checked against what has been taught. Rule: a question may test only what its lesson, an earlier lesson (same or earlier module) or a module podcast (`docs/podcasts/`) introduces. Each lesson is read at all five levels (C1 = topic file, A1–B2 = lesson-levels.js / companion-levels.js), because the student picks one. Six parallel audits; full reports in `docs/QUESTION-LESSON-AUDIT-2026-10-27.md`.

- **526 items checked** (435 core + 91 Grammar Wing): 476 already consistent, 50 fixed (in the item, or by closing a gap in its lesson). Only two new ids: **m11s1q7 → m11s1q7b** and **m15s3q4 → m15s3q9** (plus m00s1q6 → m00s1q6b on 26 Oct); no other file referenced the old ids.
- **Lesson gaps closed in the lesson, not the question:** 11 C1 bodies gained one sentence for a rule only the A1–B2 levels taught (m00s3, m02s2, m03s3, m05s2, m07s3, m08s3, m10s3, m11s1, m12s3, m13s2, m16s3); 15 A1–B2 patches (12 Grammar Wing, m02s1 B2, m13s1 B1/B2). Lesson audio rebuilt (`build-lesson-audio.py --prune`: 24 new Sonia clips, 24 pruned, 270 clips, 0 failed).
- **One rule made consistent app-wide:** m07s1 (all levels) teaches that a trend verb across categories with no time ("gaming fell with age") is an error. Items in m00, m03, m05, m11, m13 that treated it as correct were reworded to COMPARE language, and so were the Duelling Hall key features of p-bar-screentime and p-bar-homework (`prompts.js`), the m-bar-screentime model overview and one detail sentence (`models.js`, words 173), and m13s1 B1/B2. The canonical skill's examples.md allows "fell sharply with age"; the stricter app rule is correct under both.
- Other fixes: hints sending students to "this lesson" / "the flight plan" for material from elsewhere; descriptor wording (Band 6 "to good effect" vs Band 7 "flexibly"); "1%" → "one percentage point"; the m02s1 B2 "Band 5 signature" overstatement; m15s1q6 Thailand "one of the biggest rice producers" on a table where it is the smallest → India; m17s3q2 detached from the closed museums chart.
- `?v=20261027c` on every changed script. Full test line green; smoke.py, lab-smoke, tickets-smoke, assembly-smoke 0 console errors.
- Left for T.Chris: boys' names in Grammar Wing items (Ben, Jun, Sim, Kan, Ton); `example-levels.js` homework examples still say "rises with age" / "grows with age" (Show-an-example lines, not questions); C1 bodies that lack points the A1–B2 levels teach when no item depends on them (list in the audit doc).

## Module 00 · The facts, question 6 replaced, 26 October 2026

T.Chris reported that m00s1q6 ("Put the five phases of the 20-minute plan in order") tested the time-split plan, which neither the lesson text of m00s1 nor the module 00 podcast teaches (the split only appears in the Duelling Hall's time step and the Scriptorium timer). Replaced with **m00s1q6b** (choose, B1, `kn-test-facts`): "What is a safe target for the length and shape of a Task 1 report?" — answer "160–190 words in four paragraphs", taken from the lesson's last body paragraph. Correct option first (the other choose items in the lesson answer 1, 2, 3) and not the longest; the hint does not give the figure. New id so stale stats and Mending Room entries from the old order item do not attach to the new question. `topic-00.js?v=20261026a` in index.html and teacher.html. Full test line green; smoke.py 0 console errors.

## Phase-1 integration, 23 October 2026 (Claude Fable 5.1, WS-I) — Variety of Writing 2: WS-G → WS-J → WS-C → WS-B merged on branch WS-I

Merged in that order onto main 49ddfcf. Conflicts were only `?v=` strings and QA-REPORT sections in `index.html`, `teacher.html`, `QA-REPORT.md`; resolved by taking the union of script tags (order as each workstream's contract: `vw2-prompts.js` after `prompts-3.js`, `companion-engine.js` after `engine.js`, `tickets-*` then `assembly-*` before `student.js` / `teacher.js`) and setting **one version `?v=20261027a` on every changed tag** in `index.html`, `teacher.html` and `podcasts.html` (`media.js`, WS-J open issue 5).

Contracts reconciled (details in `docs/cross-group/WS-I.md`):
- **Code.gs** (additive, redeploy needed): TICKETS-HOOK and ASM-HOOK lines after the LAB-HOOK in `doPost`; `houses()` adds `ASM_houseTotals` inside try/catch. `Tickets.gs` and `Assembly.gs` are new script files.
- **Teams sheet**: WS-C's ledger expected `kind member|points` team-level rows; `Assembly.gs` writes `ts · round · game · lesson · team · studentId · points · by` (one row per student per posted round, no `kind`). The reader in `tickets.js` (`teamOf`, the points loop) now reads both: a row without `kind` names the student's team and adds to her own total, so her team-mission share is her own sum (the best in the cohort = 5). `tools/tickets-test.js` covers both shapes.
- **Team ids**: `tools/assembly-sync.js` mapped Airin → `m41-airin` and Donut → `tut-donut`; WS-G's roster keeps Airin on `m41-ai` and adds `m41-donut`. ALIAS fixed (`airin: m41-ai, lilil: m41-lillil, donut: m41-donut`), `assembly-content.js` regenerated; all 30 team ids exist in `roster.js`. The student's own team is preselected in the Assembly join card (`assembly.js`).
- **Grammar Wing and ranks** (coordinator's decision): `engine.js` keeps `CORE_LEVELS` (topics without `wing: 'grammar'`); `Progress.checksCleared` counts the 15 core gates (RANKS, the Graduate badge, every "n/15 classes" figure in student.js and teacher.js use `Bank.coreLevels()`); `checksClearedAll` counts every gate and feeds house points. Graduate badge text back to "all 15 examiners' gates (the Grammar Wing is extra)".
- **Story**: `Story.missions(pr, ch, withOptional)` — the chapter ring, the map card and "next mission" skip `optional` rows; the chapter page lists them as "Grammar Wing, optional". `tools/story-validate.js` checks both lists.
- **Launch quizzes** do not enter the 15 participation points (`ticketsSet` keeps `kind === 'E'` only) — confirmed, no change.

Tests, all green on the merged tree: validate · fairness · story-validate · gs-test · lab-gs-test · lab-check-test · lab-validate · template-test · models-check · examples-check · writer-test · save-order-test · ws-g-test · companion-test · tickets-test · assembly-test · assembly-gs-test; `smoke.py`, `lab-smoke.py`, `tickets-smoke.py`, `assembly-smoke.py` (chromium-1243, 0 console errors, 0 local 404s). L1 dry run on the demo backend (Airin m41-ai: Fast Access → E01 with a hint on a wrong first try → 5/5 → ledger row Team 2 · Mode Sort round joined at 390 px and a card answered, points posted for the five Team 2 ids → Module 16 `m16s1q1` marked Correct, attempt row topic m16 / tag gra-tense): passed. Review checklist (acorn ES5 parse of 57 browser files and every inline script, no duplicate script tags, the 47 harness selectors and every `cc.*` key and action in `tools/walkthrough/UPGRADE-BRIEF.md` present, Code.gs diff additive, no secrets): clean.

The four workstream sections follow.

### WS-G hardening + roster, 23 October 2026 (Claude Fable 5.1, branch WS-G from 49ddfcf) — Variety of Writing 2 phase 1

Scope: docs/HANDOVER-2026-10-21.md items 1–8 verified and their acceptance checks completed; the M4.1 roster aligned to the class register for L1 (Fri 30 Oct); a teacher "Reset password". **Code.gs changed (new action `resetPassword`, reset state in `login`) — T.Chris: Deploy → Manage deployments → pencil → New version** (the 21 Oct version he deployed on 23 Oct does not have it; until then the Reset button answers "Unknown action"). Then run `dedupeAttempts` once from the editor and archive the test accounts.

#### Reset password (Code.gs, api.js, teacher.js) — a forgotten password
| What | Before | After |
|---|---|---|
| A student forgets her password | no way back except editing the Sheet | Staff Room student panel → "Reset password" (beside "Archive this student"), confirm → toast "Reset. Next time she signs in, the password she types becomes her new one." |
| Server | — | `resetPassword` (teacher token) sets `pw` to `''`, retires the token (no device stays signed in), clears the 5-wrong-passwords lock, logs it. `login()` in that reset state takes any password of 4+ characters (the register rule), stores its v2 hash and signs her in; the old password is then rejected. Progress untouched |
| Tests | — | gs-test: token needed · unknown id · locked-out student reset → lock cleared · pw empty + token retired · old token cannot save · 3-character password refused · new password ok and stored as v2 · old password rejected · second login needs the new one · progress kept. smoke.py: button beside Archive, toast, offline local store emptied, Aeh signs back in with a new password, old password "Wrong password". ws-g-test: the three files wired |

#### Handover items 1–8: state at 49ddfcf, re-verified on this build
| Item | Acceptance check | Result |
|---|---|---|
| 1 outbox kept on a refused/lost beacon, retry after 15 s | save-order-test cases 5–8 | green (8 cases) |
| 2 write-once Attempts rows, `dedupeAttempts` | gs-test write-once / cache-miss / dedupe cases | green |
| 3 COMPARE claim words and category reach | lab-check-test (C1's three lines come out ≈), lab-validate §7, template-test `capped` | green (1044 / 35 cases) |
| 4 tablet width 780 × 1024 | smoke.py and lab-smoke.py: `scrollWidth <= innerWidth` on every tab (map, lab, writer, bootcamp, story, lesson, duel, archive), tab strip not scrolling, charts in their boxes | green |
| 5 readiness split + Archive | smoke.py: "Mean class readiness" / "Mean examiners' verdict" stats, Class work + Examiners' verdict columns, archive → row gone, Show archived, restore; **CSV export check added** (header has "Archived", archived row still exported) | green |
| 6 Report Card first paint | smoke.py: 46 ms with the API held 5 s (limit 300) | green |
| 7 owl wording after a send | writer-test item 7; **smoke.py assertion added**: the result card after Send never says "before you submit" | green |
| 8 copy nits | smoke.py: 70 % / 50 % hall line, 120-word track wording on the chapter-8 gate, AI-off badge, map place lines | green |

#### Roster (roster.js, student.js) — for L1
- 4.1 Fast Access = the **30** nicknames of `M4-1-Roster.xlsx`, in register (class-number) order: Donut, Lookchin, Baiplu, Sun, Mint, Proud, Airin, Oly, Noyny, Ob-oon, Pasta, Premier, Nicha, Nene, Punnee, Vernier, Rak, Min, Panghom, Carrot, Chicha, Wongree, Moquette, Pin, Lilil, Thinn, Ren, Khaofang, Gam, Mon.
- Added `m41-donut`; `tut-donut` kept (Donut is also a tutee: two accounts, two programmes). Display names `Ai` → `Airin`, `Lillil` → `Lilil`; ids `m41-ai`, `m41-lillil` unchanged so any account already created still matches.
- `fillRoster` no longer sorts alphabetically (a student finds herself by class number); duplicate-name disambiguation unchanged.
- Code.gs needs no roster action (accounts are made on first sign-in; cohort stamped from the Fast Access group).

#### Band 8 example on the screen-time chart (example-real.js)
The p-bar-screentime paragraphs (COMPARE, no time axis) used trend verbs: "fell steeply with age", "fell to 11 hours", "declined even more sharply". Reworded to comparison language with the same figures: "the young spent far more time on social media and gaming than the older groups"; "it was far lower among the older groups, at 11 hours for those aged 30–49 and only 6 hours for the over-50s. The contrast in gaming was even sharper: 12 hours a week for teenagers against just 1 hour for the oldest group." Figures re-verified against prompts.js (21/18/11/6 and 12/8/3/1). examples-check.js green (51 examples, 256 showings never on their own chart).

#### Tests
- New `tools/ws-g-test.js`: the 30 names in order, unique ids, Donut in both groups, the two kept ids, no trend verb in the screen-time COMPARE example and its figures present.
- `tools/smoke.py`: Fast Access list asserted (30 names, order; Donut also in the tutees tab); owl wording after Send; CSV export after Archive. `tools/smoke.py` and `tools/lab-smoke.py` locate chromium by glob under `/opt/pw-browsers` (chromium-1243 now).
- Full line green: validate · fairness · story-validate · gs-test · lab-gs-test · lab-check-test · lab-validate · template-test · models-check · examples-check · writer-test · save-order-test · ws-g-test; smoke.py (0 local 404s, 0 console errors) and lab-smoke.py passed.

Cache version: `roster.js`, `api.js` `?v=20261027a` (index.html, teacher.html); `student.js`, `example-real.js` `?v=20261027a` (index.html); `teacher.js?v=20261027a` (teacher.html). Contracts for WS-I: docs/cross-group/WS-G.md.

### WS-J, 23 October 2026 (Claude Fable 5.1) — The Grammar Wing: three companion classes imported from the grammar apps

Source: the Variety of Writing 2 phase-1 brief (WS-J). T.Chris's Departure Board (comparatives), Postcards & Plans (tenses) and Voice Control (passive) now live inside the Observatory as Modules 15–17 instead of external links. No Code.gs change (no new tag ids).

- **New files:** `topic-15.js` Comparing (30 items from Departure Board Gates 2–4 + one Gate 8.3 item), `topic-16.js` Tense by the Dates (31 items from Postcards & Plans Legs 2.1, 3.1–3.2, 7.2–7.3, 1.2 and one from 4.1; two new Task-1 judge items marked `src:'ws-j:new'`), `topic-17.js` Active or Passive (30 items from Voice Control Stages 1, 2, 3 and 4.2); `companion-engine.js` (wraps `Engine.mount` for the renderers the Observatory lacked: `pick`, the typed `gap`, `spot` with `also`; adds TYPE_LABEL entries; `window.Companion` registry); `companion-levels.js` (A1/A2/B1/B2 for the nine lessons, merged into `QM_LESSON_LEVELS`); `companion.css`; `tools/companion-test.js`.
- **Marked `/* WS-J */` blocks:** content.js (header, MODULE_GATES m15–m17, Graduate badge wording "every examiner's gate"), media.js (m15–m17 rows, empty podcast/video), story-content.js (nine `optional: true, wing: true` sub missions: ch 4 m16s1 m16s2 m17s2 · ch 5 m15s1–s3 · ch 6 m16s3 m17s1 m17s3; no gate line changed, so every keepsake is earned exactly as before), student.js (wing header on the Classes screen before Module 15, a "Companion classes" card in the Map Room after the examiners' gate list, and the Voice Control lesson tabs ภาษาไทย · the exam trap · an analogy on Module 17 lessons), index.html/teacher.html (script and style tags, `?v=20261027a` on changed tags). teacher.js counts modules from C.TOPICS, so "Classes passed" reads n/18 and the heat map gains the new columns without a change.
- **Lesson levels:** Simple English → A2 (and, expanded, B1); Explain → B2 (and C1 = the topic file). The Thai tab is kept (collapsible on the lesson page; not read aloud and not levelled). Mind map, Story, Chant and Moves tabs were not ported (listed in out/WS-J/REPORT.md).
- **Audio:** 45 Sonia clips recorded for the nine lessons × five levels (`tools/build-lesson-audio.py`, now loads every topic file and companion-levels.js); manifest `audio/lessons/index.js` rebuilt (265 files, 270 texts — five identical B2/C1 texts share a clip).
- **Tools:** validate.js, fairness.js, writer-test.js, examples-check.js and build-lesson-audio.py load every `topic-NN.js` instead of a hard-coded 15; validate.js expects one module per topic file (≥ 15). smoke.py gains a Grammar Wing pass at 390 px (header, Module 17 open, a lesson with the three tabs, a companion run, a pick card and a typed gap mounted through the wrapped engine, the Map Room card directly after `.examiners`).
- **Results:** validate OK (18 modules · 526 items · 43 tags) · fairness OK (0 errors; 23 word-count warnings, all on the shorter A1/A2 bodies) · story-validate OK · gs-test, lab-gs-test, lab-check-test, lab-validate, template-test, models-check, writer-test, save-order-test, examples-check all green · companion-test OK (91 items rendered and keyed in Chromium) · smoke.py 0 errors, 0 local 404s · lab-smoke passed.


### WS-C, 23 October 2026 (Claude Fable 5.1) — Tickets module and the Participation ledger (Variety of Writing 2, phase 1)

Source: `/home/claude/vw2/BRIEF.md` §2 (WS-C) and the lesson-plan workbook tabs A01 Launch Quiz, A02 Exit Ticket, Homework & app map (Participation evidence row), Overview (Assessment row). Content: WS-D's final `vw2-items.json` (44 items: Q02–Q04 × 8, E01–E04 × 5). Branch `WS-C`; nothing pushed.
**Tickets.gs is new and Code.gs needs ONE hook line (docs/cross-group/WS-C.md §1a) — T.Chris: Deploy → Manage deployments → pencil → New version.** Until then tickets run un-gated and the Staff panel shows local state only; ticket answers still reach the Attempts sheet through the ordinary save.

| What | Where | Result |
|---|---|---|
| Tickets room (student): enter the code on the slide → timed set (Qnn 8 items / 4:00, Enn 5 items / 3:00) rendered by the existing `Engine.mount` item types; wrong first answer → hint + one more try; verdict + why; result card with score, rules missed, time-out handling | `tickets.js`, `index.html` tab + section, `student.js` marked blocks | smoke: E01 end to end (4/5 with two hints), Q02 time-out (1/8, seven "(time out)" rows), closed / unknown / repeated code refused |
| Every answer = one Attempts row `mode 'ticket'`, `topic = code`, `level = lesson`, `itemId vw2-…`, `given` keeps both tries; `stats.byTag` updated (ticket misses feed the Staff Room heat maps); vw2 ids kept out of the Mending Room; `p.tickets[code]` recorded; result posted to `TicketResults` | `tickets.js` `settle()` / `finish()` | smoke asserts rows, tags, review keys |
| Content: `tickets-content.js` generated from WS-D by `tools/tickets-build.js` (sets, 44 items, 3 WS-D charts pushed onto `CONTENT.PROMPTS` only if missing, six fixed teams) | `tickets-content.js`, `tools/tickets-build.js` | `tickets-test.js`: 7 sets, counts 8/5, 0 missing ids, tags in REMEDIATION, charts resolve, hints never contain the key, a judge item in every exit ticket |
| Staff Room → Tickets · Participation: set table (lesson, code, items, open / closed, done n/N, mean), Open / Close buttons, live grid students × items (✓ ✓h ✕ ·, polling every 6 s while open), "Most missed" with the stem (for the two-minute debrief), heat map by tag for the set | `tickets.js` `staff`, `teacher.html` tab + section, `teacher.js` marked blocks | smoke screenshots tk-08, tk-11 (390), tk-14 (780) |
| Participation ledger per cohort / per student: module mastery (gates passed of modules set to date → 5), exit tickets (completed of those set → 5), team missions (equal share of the team's Teams-sheet points, best share = 5; 0 + note until WS-B's sheet exists), total /15, halves H1 (to 18 Dec) / H2 (to 12 Feb), per-student detail row, CSV with the ticket results appended | `Tickets.ledger` (pure), panel in `tickets.js` | `tickets-test.js` 13 cases (dates, overrides, a 16th module, opened-early codes, results rows, team share, H2, before-L1 zero case); smoke: override tick / untick, half switch, CSV download |
| Module list dynamic (WS-J's m15–m17 appear automatically); "set to date" = Homework-map week reached OR ticked by T.Chris, per half, saved server-side (`_LEDGER` row) and cached locally | `tickets.js` `modulesSet()`, panel checkboxes | test + smoke |
| Owl post: new additive assignment kind **template** = Spellbook page (mode) + one report, due date; Staff Room Kind select; student opens the Workshop on the mode until the page is designed, then the Scriptorium in spellbook mode | `teacher.js` `paintAssign` block, `student.js` `startAssignment` block | smoke: letter → Workshop on TREND; Assignments list shows "Spellbook page (COMPARE) + report" |
| Backend `Tickets.gs` (additive): `TicketSets`, `TicketResults`; actions `tickets.status/open/close/done/results/live/config/teams`; student-token and teacher-token rules as Lab.gs; writes under a short lock, reads outside the global lock | `Tickets.gs` | `tickets-test.js` 24 cases in a vm with Code.gs + Lab.gs |
| Offline / smoke: the same actions answered from `cc.tickets.v1`; a server without Tickets.gs = no gate | `tickets.js` `localAnswer()` | smoke |

Tests run green on this branch: the full §1 line (`validate … save-order-test`, plus `examples-check`) · `node tools/tickets-test.js` · `python3 tools/smoke.py` · `python3 tools/lab-smoke.py` · `python3 tools/tickets-smoke.py` (0 console/page errors, 0 local 404s, no sideways overflow at 390 / 780). Cache version `?v=20261027a` on `tickets.js`, `tickets-content.js`, `student.js`, `teacher.js`.

Open: WS-B's Teams sheet columns (expected shape in docs/cross-group/WS-C.md §4; WS-I reconciles); phase-2 sets Q05–Q10 / E05–E10 (WS-D, regenerate with `tools/tickets-build.js`); `p.tickets` is not merged by Code.gs `keepRecords` on a stale-save conflict (the `TicketResults` row still counts the ticket as completed, so the ledger is unaffected); the ledger shows the current state — export the CSV on the cut-off days.

### WS-B Assembly v2, 23 October 2026 (Claude Fable 5.1) — auto-scored in-class team games for Variety of Writing 2

Source: `/home/claude/vw2/BRIEF.md` and the lesson-plan workbook tabs A00, A04, A05, A06, A08, A10, A11; content from WS-D (`vw2-games.json` version 2026-10-23, `vw2-prompts.js`). **Assembly.gs is new and needs the one-line ASM-HOOK in Code.gs (docs/cross-group/WS-B.md §1) — T.Chris: Deploy → Manage deployments → pencil → New version.** Rounds, posts and auto-marks run on the existing `projector` action and work before that; only "Post points → House Cup" waits for the hook.

- **Round engine** (`assembly.js`, ES5, both consoles): `choice` (timed cards, first answer per team per card, +2 mode / +1 unit / −1 after the flash; the five-label judge is the same type), `post` (teacher-judged +1 pattern / −1 wrong figure; Paraphrase Relay adds the 8-word copied-run check and the five P1 elements: +2 complete and clean, −1 copied), `datapost` (every figure and year of every sentence checked against the chart with `Template.Data.check` — ✓ exact or approximated within half a gridline, ≈ close, ✗ wrong; +1 per all-green sentence, −1 per ✗), `bid` (wager 1–3, one sentence, pattern ticked by the teacher at the reveal: all green + pattern → +bid, else −bid), `checklist` (10 ticks vs the key, +1 per match above 7). Types sit in `Assembly.TYPES` for the phase-2 chain / variables / tournament / relay rounds.
- **Games wired:** Mode Sort (L1: 12 cards × 5 s flash + 10 s answer, card 3 accepts TREND or COMPARE, reveal names the two traps and the tense), Paraphrase Relay (3 × 3 min), Overview or Not (12 cards × 20 s, six borderline cards revealed), Number Hunt (4 min) + Group Them! (3 min, key on reveal), Twice As Much (S5, S6 bid rounds with model sentences on reveal) + Slice It / Table Detective (2 min, keys on reveal), Examiner's Chair (Script A Band 5 shape, Script B Band 7 shape; key, ceiling and next gate on reveal). Legacy free post / data-checked / Fix the Band 6 rounds stay available on any chart.
- **Staff Room → Projector:** game → round → chart (chart locked for choice rounds), minutes, flash/answer seconds; code, clock, phase (lobby → Start → run → Reveal → Close round → Post points), live posts with auto-marks, +1 pattern / −1 / who?, team × card matrix for choice rounds, per-team adjust buttons, scoreboard "this round · session" (a session = one game; "Next round" keeps the board). Points go to the Teams sheet for every member of the team (Groups tab) plus anyone who posted for it, and show under the House Cup per house (`#asm-cup`).
- **Student #live (390 / 780 px):** join by code + team (Team 1–6 from the Groups tab, or another name), the chart, the round UI per type (big tap targets for the flash cards, bid buttons, ten tick boxes with the script), own posts with their marks, the team's running total, "Your team-mission points this term" from `asm.tally`. One device per team is enough; polling is 4 s in the lobby, 8 s in a round, so 30 devices stay well inside Apps Script limits.
- **Data check on free sentences** (new in `Assembly.checkSentence`): clause segmentation as the Workshop's; a figure takes the labels of its clause (plus the compared clause after "than"), a table's column heads never narrow the pool, a label-less clause falls back to the sentence subject (one figure) or every label in the sentence (several figures, "at 24 and 6 respectively"); the year is the first after the figure in its clause, else the last before it; a difference ("rose by 70") is not pinned to a year, a gap ("10 more than") is. 123 unit cases incl. every WS-D sample and model sentence.
- **Tests:** `node tools/assembly-test.js` (123/123), `node tools/assembly-gs-test.js` (16/16: access rules, idempotent points, tally, house totals), `python3 tools/assembly-smoke.py` (teacher + student side by side through the six games; no console errors, no 404s, no sideways overflow at 390 / 780 on #live and 390 / 780 / 1100 on the projector). Full HANDOVER §1 line, `tools/smoke.py` and `tools/lab-smoke.py` green (chromium-1243; run on free ports because 8766/8777 were held by a sibling worktree).
- **Content note:** the Groups tab's Airin has no `roster.js` row (Ai?); mapped to `m41-airin` in `tools/assembly-sync.js` until WS-G decides.

Cache version: assembly.css, vw2-prompts.js, assembly-content.js, assembly.js, student.js, teacher.js `?v=20261027a`.

## Handover item 9, 21 October 2026 (Claude Opus 5.5) — a Band 8 student's examples in the app

Source: docs/HANDOVER-2026-10-21.md item 9; material: tools/walkthrough/live/good-examples-for-app.json (C1-Student's writing from the 20 Oct walkthrough, every figure verified). No Code.gs change.

- **example-real.js** (new, ES5): 20 Scriptorium paragraph boxes (intro, overview, detail A, detail B on five charts) and 31 Workshop design lines (her frame + the frame filled in on her chart). The three COMPARE lines whose claim words were false when cast (c-ov-ext, c-a, c-b) are not included.
- **Scriptorium** (writer.js): the four paragraph boxes' "Show an example" gain a level button **Band 8** next to A2–C1, labelled "From a Band 8 student, another chart"; an example written on the chart the student is writing about is never shown.
- **Workshop** (lab.js): at level C1, "Show an example" on a design line shows her page line and the same line cast on her chart, with a "Take care" tip where the walkthrough note asked for one; never on the chart in the Test Drive. Her lines also count in the "too close to an example" check, so a student cannot copy one as her own page.
- **Care applied from the notes:** glass detail A/B — the crushing stage moved to the second phase, as her overview groups it; phones t-b-end "a near-identical margin" → "a similar margin" (the fall of 75 points is smaller than the rise of 85) plus a tip that "It" fits one group only; glass s-ov-ends "refilled bottles" → "new bottles"; s-1 "by the public" dropped (not on the diagram); Thai town m-ov-same now names the river as well as the temple; m-conv recast on the wet market so the "which" clause is true; t-ov-a tip to use a subject that can rise.
- **Found by the new check:** her phones detail B paragraph failed the Scriptorium's own detail check (a first sentence with no figure, no comparison word), so a student copying its shape would be marked down; rewritten with her figures ("… half its starting level … whereas 95% owned a smartphone").
- **tools/examples-check.js** (new): every source chart exists and matches the mode; every figure is on that chart (an approximation like "just over 400 thousand" within 10 %); overviews start "Overall," and pass checkOverview, details pass checkPara, intros do not copy the rubric; across all 48 prompts × 4 boxes (256 showings) no example appears on its own chart; the Workshop picker filters its own chart; the three excluded lines stay out. Her two COMPARE lines with claim words (c-top "by some distance", c-bottom "only") are already cast in lab-check-test.js.
- Smoke: the Band 8 button on the overview box, not showing the museum chart's own example; lab-smoke: the C1 sample is hers and is withheld on its own chart.

Cache version: example-real.js, writer.js, lab.js, lab.css `?v=20261021h`.

## Handover items 5–8, 21 October 2026 (Claude Opus 5.5) — Staff Room readiness and Archive; Report Card first paint; owl wording; copy nits

Source: docs/HANDOVER-2026-10-21.md items 5–8. **Code.gs changed (new action `archiveStudent`, new Students column `archived`) — T.Chris: Deploy → Manage deployments → pencil → New version.** Until then the Archive button answers "Unknown action"; everything else works with the current backend.

### Item 5 — roster readiness split and Archive (teacher.js, engine.js, Code.gs, api.js, teacher.html)
| What | Before | After |
|---|---|---|
| Header stat | "Mean gate readiness": one blended figure over every account, ~50 % with the four test accounts | "Mean class readiness" (class work only, over students who have passed at least one class) and "Mean examiners' verdict" (marked reports only; — until a mark exists) side by side |
| Roster | one "TA · CC · LR · GRA" column (blended) | "Class work · TA CC LR GRA" (bars + %) and "Examiners' verdict" (% from the last three marked reports, per-criterion tooltip; "no marks yet") |
| Test accounts | in every mean and the House Cup | "Archive this student" on the student panel: the account leaves the roster, the means, the heat maps and the House Cup (Staff Room and the student-facing `houses` action); nothing is deleted; "Show N archived" lists them again with "Restore to the roster" |
| CSV | blended TA/CC/LR/GRA only | adds Class readiness %, Examiners' verdict %, Archived; cells starting = + - @ are prefixed with ' (formula injection) |

`Engine.Progress.classReadiness` / `verdictReadiness` are the two halves of `gateReadiness`, which is unchanged (the student header still uses it). With the five walkthrough accounts the class-readiness mean is their header figures' mean (83–95 %, about 88 %); the four test accounts can now be archived.

### Item 6 — Report Card first paint (student.js, api.js)
The list paints at once from this device's copy (report summaries on the progress object plus anything still in `cc.repbox.v1`, marked "waiting to send"), with a small "Checking for marks…" line; the server's list replaces it when it arrives. Smoke: 23–30 ms first paint with the API held for 5 s.

### Item 7 — owl wording after a send (writer.js, student.js)
`Writer.preflight(text, p, {sent:true})` and a new `sentSummary`: "N red rows to fix next time." The owl's result (always after a send) uses it; the Wards before sending still say "to fix before you submit".

### Item 8 — copy and guidance
- Workshop Design screen: "AI coach off — quick checks only" badge when the AI is switched off in Your Trunk (`#lab-aioff`).
- Already in place, now under test: the Duelling Hall landing says "Win a duel at 70%; answering every question at 50% or more completes the chapter mission"; the chapter-8 gate, its writing mission and the tournament task say "120 words on your Band 6 track (the exam wants 150)" on the B1 track.
- Map Room: a long place line (chapter 1) wraps inside the map instead of running off its edge (found by the item 4 builder).

Also: the Staff Room's error tally counts a capped amber coverage row (item 3) as a missing category, and the flag is kept when the report is saved. `tools/smoke.py` ignores console messages logged inside third-party frames (the YouTube embeds in the Memory Basin log a browser policy message when the network lets them load).

Independent review (auth change): no blocking defects; four low points fixed — the verdict column now uses every released mark the Staff Room holds (the student's own copy lags until the next time the app is opened); the CSV guard also covers a payload starting with a minus sign, a tab or a return; the archived date is read back in the script's time zone; the module bars refresh after Archive / Restore.

Tests: gs-test archive cases (teacher token, header column, roster flag, House Cup, a save keeps the flag, restore); writer-test item-7 case; smoke: stats and column labels, archive/restore, first paint ≤ 300 ms, duel landing line, track wording, AI-off badge, map lines inside the map.

Cache version: api.js, engine.js, lab.js, story.js, student.js, teacher.js, writer.js `?v=20261021g`.

## Handover items 3–4, 21 October 2026 (Claude Opus 5.5, two builders in parallel worktrees + independent review) — COMPARE pages that tell the truth; tablet width

Source: docs/HANDOVER-2026-10-21.md items 3 and 4. No Code.gs / Lab.gs change.

### Item 3 — COMPARE frames (template.js, lab.js, writer.js, lab-content.js)

| What | Before | After |
|---|---|---|
| Claim words built into a frame | not checked: C1-Student's approved lines "by far the most prominent" (56 h v 54 h), "followed closely behind" (12 h v 21 h), "similarly modest" (streaming, the leading activity for 30+) all cast as ✓ | the cast data check reads the claim word against the filled figures and marks the line ≈ with "The frame's claim word does not fit these figures — reword or drop it" |
| Thresholds (template.js, next to APPROX) | — | "by far / by some distance" ≥ 1.5× the next; "by a clear margin" ≥ 1.2×; "closely / close behind / not far behind / similar(ly)" within 15 %; "barely / a mere" ≤ ½ of the leader; "only" (straight before a figure) and "far / well behind" ≤ ¾ of the leader. [Largest] is compared with the second category, [Smallest] with the next-smallest (the test is turned round for "by far the smallest"), [Group A] with [Largest], [Group B] with [Group A]. Grouped bars use sums unless the line's figure names one group; tables and mixed charts use the column or part the line's figure (or measure name) comes from; no verdict when that cannot be found |
| Words used in another sense | — | no verdict for "not only … but also", "the only exception", "only in 2020", "a similar pattern / trend", "barely varied", "so far", "far more" |
| A page that cannot name every category | Design approved it; the report's coverage ward then went red | Design warns "This page names at most N of the M categories — add a slot or a 'the remaining …' line" and lists them; [Largest] / [Smallest] are credited to the chart's real extremes, [Exception] counts one but names none |
| Coverage ward on a report from that page | red for a category the page had no slot for | amber (flagged `capped`) only for categories no slot — not even [Exception] — could hold; the note still says one missing category caps Task Achievement at 6. A category the page could name stays red. The Staff Room's error tally counts the capped amber row as a missing category |
| Shipped examples that the new check showed false on some charts | c-ov-ext C1 "ranked first by a clear margin"; c-a C1 "Not far behind were …", "Similarly high figures …"; c-bottom C1 "registered a mere"; c-b B2 "the figure was only" | reworded (e.g. "headed the ranking", "came last, at", "the figure came to"); two first replacements for c-a made a ranking claim of their own and were made rank-neutral ("Turning to {groupA}, the figure reached {figA}." / "{groupA}, meanwhile, stood at {figA}.") |

Independent review of the merged build found one high and four medium defects in the first version (extremes credited by label order, so the ward could go amber for a category the page could name; "only"/"similar"/"barely" read as size claims in other senses; lead words attaching to [Smallest]; tables judged on the first column). All fixed in a9ee1e2; the re-check closed all of them and found one new false positive (a "by far" on [Largest] turned round by a later "lowest" in the next clause), fixed and under test.

Tests: `lab-check-test.js` 125 → 1044 cases (C1's three lines come out ≈; c-top "by some distance" and c-bottom "only" stay ✓; every reviewer sentence; a sweep of every shipped COMPARE example on every COMPARE prompt); `template-test.js` 23 → 35 (reach on pie, grouped bar, table and mixed; the `capped` flag); `lab-validate.js` §7 (Design warning; {top}/{bottom}-only pages on seven charts).

Judgement calls for T.Chris: "only" / "far behind" use ¾ of the leader rather than the brief's ½, because the [Bottom Figure] tip teaches "only 4%"; LabSamples B1 "by far" and Fah's "lagged well behind" are true on their own charts and are only shown with them, so they were left.

### Item 4 — tablet width (theme.css, charts.js)

- Tab strip: wraps onto two rows above 640 px (13 tabs need ~1,460 px, so it overflowed even on a laptop); tabs ≥ 44 px; the phone bottom bar with More (≤ 640 px) unchanged.
- Charts: line and bar charts are drawn at their box width (300–640 px) and redrawn on a debounced resize / orientationchange; a chart in a closed `<details>` fits when opened; the picked value and its highlight survive the redraw. Drawing fixes: end-of-line values no longer clipped ("760" showed as "76"), crowded x labels thin out, long bar names wrap, and the bar chart no longer inherits the sticky header `.bar` style (an old bug).
- `tools/smoke.py` and `tools/lab-smoke.py`: a 780 × 1024 pass on every tab, story, lesson, Scriptorium (chart width = box), Duelling Hall and the Workshop cast chart; resize redraws and keeps the pick.
- Left: the Staff Room roster scrolls 12 px inside its own box at 780 px (table `min-width:700px`), no page overflow.

Cache version: template.js `?v=20261021f`; lab.js, writer.js, lab-content.js, charts.js `?v=20261021e`; theme.css `?v=20261021b`.

## Handover items 1–2, 21 October 2026 (Claude Opus 5.5) — saves that cannot drop answers

Source: docs/HANDOVER-2026-10-21.md items 1 and 2. **Code.gs changed — T.Chris: Deploy → Manage deployments → pencil → New version.**

| What | Before | After |
|---|---|---|
| A save that times out or finds no network (class server set) | `call()` fell back to `localSave`, which answered ok, so `sendSave` removed the rows from `cc.outbox.v1`; the answers reached only this device's local copy and never the Sheet | the fallback keeps the progress on the device but answers `{ok:false, offline:true}`; the rows stay queued and one retry runs 15 s later (up to 3 in a row; the 15-second loop in student.js keeps trying while rows wait) |
| `flushBeacon` on page hide / close | emptied the outbox as soon as the browser queued the beacon, though the server could still refuse it (stale rev, expired sign-in, lock timeout) | the rows stay in the outbox marked `beaconed:<ts>`; the next save sends them again |
| A row reaching Code.gs twice | written twice (the duplicate rows from B2's m08s2 and A1/A2 gates) | `saveAttempts` writes each row once per ts (to the second) + studentId + itemId + given; the ts and given cells are written as plain text so a key rebuilt from the sheet equals a resent row's key ("True" is not turned into TRUE, "25%" not into 0.25, the timestamp not into a local date); recent keys kept as 12-character hashes in CacheService (6 h); after a cache miss one scan of four columns of the last 3000 rows refills the cache for every student in it (thirty cold sign-ins cost one read); `save` now answers `{ok:true, added:n}` |
| A scheduled retry's reply | — | goes through student.js `sync()` (`api.onRetry`), so a stale reply is merged and an expired sign-in opens the password box |
| Sign-in refusals ("Not signed in.") | — | never retried automatically (the re-sign-in modal handles them); the rows wait |

**Clean-up of the existing duplicates (T.Chris's call):** after the New version, open the Apps Script editor, choose `dedupeAttempts` in the function list and press Run. It takes the script lock, first copies the sheet to a tab "Attempts backup <date>", keeps the first copy of each row in place, removes the repeats, and writes one line to the Log sheet ("Attempts: N rows checked, M duplicates removed."). Running it twice is safe.

Independent review (a subagent that had not seen the change) found six points — typed cells breaking the sheet-rebuilt keys, a failed cache write leaving an older list, a 3000×15 read under the script lock on every cold save, the retry bypassing `authCheck`, a non-atomic clean-up, and the retry counter not resetting on a stale reply; all six are fixed above and covered by tests.

New checks: `tools/save-order-test.js` cases 5–8 (beacon accepted by the browser but never taken by the server → rows still queued and sent by the next save; beacon taken + the same outbox saved twice → each row once; offline save → rows kept and sent by the scheduled retry with no user action; a "Not signed in" refusal is not retried). `tools/gs-test.js`: write-once rows, a repeat found on the sheet after the cache is cleared, another student's identical row still written, `dedupeAttempts` keeps a backup tab, removes planted duplicates and is idempotent; a resent "True" matches the boolean a sheet stored with a cold cache; ts/given written as text; cache holds hashes. save-order case 7 also checks that the retry runs through the page's sync. The new save-order cases fail on the previous api.js.

Cache version: `api.js?v=20261021a` (index.html, teacher.html), `student.js?v=20261021a` (index.html).

## Five-student walkthrough, 20 October 2026 (Claude Fable 5.1, with Opus 5.5 for P1 and the example bank)

Five persona bots (tools/walkthrough) completed every room on the live site in the built-in browser, writing to the live Sheet through the real UI only. Full report: the "Five students through the Observatory" doc (Claude Docs, shared with T.Chris). Per-student logs: tools/walkthrough/live/*-summary.json; C1 screenshots: tools/walkthrough/live/shots; good/weak pairs: tools/walkthrough/live/example-bank.json.

| Student | Build | Sim. hours / days | Keepsakes | Duels won | Notes |
|---|---|---|---|---|---|
| A1 | 55b0371 (before upgrades) | 56.4 / 39 | 3 of 7 | 0 | stuck at the chapter-4 150-word gate; 3–5 tries per examiner's gate |
| A2 | upgraded | 41.4 / 32 | 7 | — | 50 % completes the first-duel mission (WP14); 120-word track gate (WP24) |
| B1 | upgraded | 25.8 / 25 | 7 | 5 | Workshop AI on: 107 calls, 5 casts |
| B2 | upgraded | 18.4 / 19 | 7 | — | lost lesson m08s2 to the save race (P1, fixed 4022e95), retook it |
| C1 | upgraded | 14.0 / 15 | 7 | all | every gate and duel first time; 29 screenshots |

Shipped on main between A1 and C1: WP1–25, WP27–30 (see docs/cross-group and UPGRADE-BRIEF.md in tools/walkthrough), P1 serialised saves with `progress.rev` and a server rev guard (api.js, Code.gs — **Code.gs needs redeploying**). Dropped: WP26 (the "returning" flag was WT2 progress on the same device). Staff Room check at the end: five rows 15/15, readiness 83–95 %, candles = simulated days, heatmap A1 dark → C1 white; 45 reports unmarked until the redeploy; cohort means diluted by four test accounts.

Open: outbox retry on timeout; COMPARE frame coverage; roster readiness split; Report Card first paint; owl wording after exam send; ~780 px overflow; four placeholder images.

## Audit, 20 October 2026 (Claude Opus 5.5)

Brief from T.Chris: the correct answer is the longest option only ~25% of the time and the answer positions are even; hints never give the answer away and belong to their own question; A1–C1 lesson explanations and Sonia read-aloud, as in IELTS-WT2.

### Headline

| Area | Before | After |
|---|---|---|
| Choose items: key is the longest option (ties counted) | 56 / 178 (31%); m05 3/6, m02 5/12, m12 6/14 | 30 / 178 (17%); every module ≤ 25% |
| Choose items: key position A / B / C / D | 41 / 46 / 47 / 43 | unchanged (already even) |
| True/False keys | 29 True / 53 False | 44 True / 39 False |
| Items with their own hint | 0 of 435 (the Hint button showed the tag's general principle, usually about something else) | 435 of 435, each about its own question |
| Duelling Hall: key is the longest option | 49% (split, select, ovwhere, compare, prep, ck3, ck4 always longest) | 13% overall, ≤ 22% in every duel |
| Duelling Hall: answer slot | the same slot on every chart (time always C, split always B, detail always A …) | rotates through each duel; A 21%, B 24%, C 23%, D 23%, E 9% (five-option questions) |
| Duelling Hall hints that gave the answer | 17 of 24 | 0 |
| Lesson explanations | C1 + an old "simpler" version | A1, A2, B1, B2, C1 for all 45 lessons (picker on every lesson page and in Your Trunk) |
| Read-aloud | Sonia, 2 versions per lesson | Sonia (en-GB-SoniaNeural, −8%), 5 levels × 45 lessons; Sonia-first browser fallback |
| Lesson text giving away item answers | ~60 places (examples were item sentences with their fixes; bodies quoted judge statements with verdicts and build solutions) | 131 example sentences rewritten on fresh mini-charts, 99 text edits; rescan clean |

### Fairness fixes (P1)
- **bootcamp.js** — `q()` placed the answer by a seed that depended only on the question id, so every duel used the same slot per question. The slot now rotates through the duel from a start taken from the prompt id. When a distractor pool is trimmed, a distractor at least as long as the key is kept. Option sets vary by chart so that "never the longest" is not a clue either. Counts are words ("Five"), not digits, so length means nothing.
- **26 choose items** rewritten so the key is not the longest (mostly a longer near-miss distractor): m00s2q4, m01s3q2, m02s1q6, m02s2q3, m02ckq8, m03s2q7, m04s2q1, m04s2q7, m04s3q1, m05s1q4, m05s3q4, m05ckq6, m06ckq4, m07s3q1, m07ckq3, m08s2q3, m08s3q4, m09s1q1, m10s1q1, m10s2q3, m12s1q2, m12s2q3, m12s2q4, m12s2q6, m13ckq8, m14s1q3.
- **13 True/False items** reframed so the statement is true, testing the same point: m00s1q3, m00s1q7, m01s1q4, m02s1q4, m04s1q1, m08s2q7, m12s2q5, m13s1q2, m13s1q3, m13s1q4, m14s1q4, m14s2q1, m14s2q2.

### Hints (P2)
- Every item now has `hint`. Written per item, then read by two independent reviewers who replaced 200 of 435 (they stated the deciding rule, ruled out all options but one, leaned to True/False, named the faulty chunk or a chip's box, or gave the build order).
- Duelling Hall: 17 hints rewritten (e.g. prep "from = start point, to = end point …" → "One gap needs the starting value and the other needs the end value. Which pair of small words marks a start and an end?").

### Item fixes (P1/P2)
| Item | Problem | Fix |
|---|---|---|
| m03ckq5 | fix/why said Maths and Science had the most homework in every year group; Science only ties English in M3/M4 | "Maths had the most and Thai the least" |
| m00s2q1 | "a strong rise" offered as a bad collocation (it is acceptable) | "a high rise" |
| m09s2q4 | stem said the park is "much larger"; on the map it is ~10% bigger | "so it now stretches further east" |
| m07ckq7 | chip "respectively" fits TREND too | "the highest of the four" |
| m13s2q7 | stem said two options are false; only one is | stem reworded; Osaka "until the late 2020s" |
| m08s2q6 | natural-cycle sentence in the passive, against the lesson's rule | "the adult frog lays its eggs" |
| m04ckq1, m04s1q3 | decision: a sentence with a figure, a date or a label meets the requirement | keyed True; m04s1q3 is now a judge item |
| m04s3q1, m07s2q1, m07s2q3, m07s2q4, m13ckq3, m14s2q7 | decision: 38% is quoted exactly, never as a fraction | fraction items moved to 22% / 30% / 35%; 38% quoted |
| m05s2q6, m07s3q6, m12s1q7, m12ckq6, m14s3q1, m14s3q3 | explanations overclaimed, unfinished or unsourced | corrected |

### Lesson text (C1) corrections
- m04s3: "21 cups against 5 is just over four times" was the answer to m04ckq5 → 16 against 5.
- m02s1: word budget now points at 160–190 (skill target).
- m07s1: S6 names both forms (multiple and share), as in the skill.
- m12s3: "one per paragraph"; these structures lift a Band 7 report towards 8 (was "the 6→7 gate").
- m00s3 + m00ckq6: the unsourced quote "No Conclusion is needed for Task 1." replaced by IDP's "A conclusion is not necessary for Academic Task 1"; notes the official ielts.org Band 6 sample whose final summary paragraph was counted as the overview.
- m04s1: "a figure, a date or a label from the chart" stated as the requirement; "names and years help, but the number is the proof" at every level.
- The level writers listed many rules the items test that the C1 bodies never teach (e.g. four criteria at 25% each, compass directions on maps, *extended / relocated / pedestrianised*, "a twenty-year period"). Every A1–B2 version teaches them; the C1 text is unchanged apart from the corrections above.

### Independent reviews
- Hints: two reviewers who had not written them replaced 200 of 435.
- Level texts: two reviewers read every A1–B2 version against its lesson's items, the C1 text and the skill, and fixed 43 problems (8 items not answerable at a level, 10 false or misquoted statements — e.g. "a rise by 10 percentage points", GRA Band 7 quoted as "frequent error-free sentences" (also in the C1 m11s1 text; the descriptor says "error-free sentences are frequent"), "Band 5" stated as a band rather than a TA ceiling — and 25 sentences or keys above the level's length).
- Rendering: level example notes containing <em>/<strong> showed the tags as text; they now render (only those two tags are allowed).

### New checks
- `tools/fairness.js`: key-longest ≤ 25% per module and per duel; key slots; True/False balance; a hint on every item that does not contain the key, the fix or a correct pick, and does not say True/False; duel hints; lesson levels complete (example notes match); every lesson × level has a Sonia clip that is not cut off.
- `tools/smoke.py`: clicks A1→C1 on a lesson page and checks the level is shown and saved.
- `tools/build-lesson-audio.py`: records A1–C1 for every lesson; size floor and speaking-speed check; failed clips are left out of the manifest (browser fallback).

### Judgement calls for T.Chris
- m12s3 house rule now says one add-on per paragraph (your decision; matches the skill's language bank).
- The Duelling Hall's rotating answer slots change which letter is right on a replay; saved duel scores are unaffected.

### For T.Chris to do
- Nothing on the backend: Code.gs and Lab.gs are unchanged, so no Apps Script redeploy is needed.
- Note: m04s1's A1 and A2 texts are slightly above the word guide (178 and 231 words) because they now carry the figure/date/label requirement; fairness.js shows this as a warning.

---

## Earlier review — October 2026
See `docs/QA-T1.md`.
