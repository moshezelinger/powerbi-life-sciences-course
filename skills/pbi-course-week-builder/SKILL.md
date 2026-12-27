---
name: "pbi-course-week-builder"
description: "Use when building, revising or checking a week of Moshe's high-school Power BI course: student learning-report app, teacher prep app, slide outline, teacher guide or print checklist."
---

# Building a week of the Power BI course

This skill runs the method that produced week 1, version 4 of Moshe's course (claude.ai project "קורס Power BI"). The detailed template, style rules and pedagogy live in the project, not here. This file is the procedure and the short list of rules that must hold even if the project file cannot be read.

All deliverables are in Hebrew. Follow Moshe's writing preferences: native Hebrew, verbs over nouns, one idea per sentence, no em or en dashes, no middle dot.

## Coordinating the teaching skills

For a student learning report, use the neuropedagogy planner for the learning sequence and readable teacher-facing presentation. Consult `skills/powerbi-teaching/references/powerbi-didactics.md` only for the relevant Power BI concept, misconceptions and scaffolding. Read other sections of `skills/powerbi-teaching/SKILL.md` or its references only if they address a specific unresolved need. Its `references/pedagogy.md` contains optional teaching methods and data-visualization guidance; read only what the task needs. Do not run both complete workflows, duplicate questions, or require numbered principle labels in reports. Integrate useful guidance once; the teacher's current request and development guide take priority.

## Learning report pedagogy

When building or revising a student learning report, read `skills/neuropedagogy-lesson-planner/SKILL.md`, especially its learning-report adaptation, alongside the development guide. Apply relevant principles to the lesson goal, prior knowledge and teaching sequence. Use the skill as a planning reference; do not automatically run its full lesson-planning workflow or add principle tags to the student report. The teacher has requested this integration.

## Sources of truth (read before writing anything)

Read the current branch's repository files using available repository or filesystem tools. The historical `claude/` paths below correspond to `project/claude/` in this repository; use the current branch's actual paths. If working inside a Claude Project instead, its project tools may also provide the sources:

1. `claude/מערכת/מדריך פיתוח שבוע חדש.md`: the authoritative guide. Template anatomy of both apps and the three docs, the fixed glossary, before/after examples, pedagogy, process, pre-delivery checklist, decision log. If it conflicts with this skill, the guide wins. If Moshe says something different in the chat, Moshe wins.
2. `claude/מערכת/check_week.py`: the style and structure checker.
3. The latest `claude/סיכום שיחה - ...` file and `claude/סל המאגרים לקורס Power BI.md`: status, decisions, what was checked in the data.
4. `claude/שבוע 1/אפליקציות/*.html`: the app code that serves as the template for a new week.
5. `claude/נתונים/`: the class data files. Every number comes from these.

If a required source cannot be accessed through the available repository, filesystem or project tools, identify the missing source and ask for it only if needed. Do not claim a source was read when it was not.

The teacher has authorized use of the neuropedagogy planner for learning reports. Follow current user instructions for any additional skills.

## Procedure for a new week

1. **Status snapshot.** In three to five lines: where the course stands, what was taught (only what Moshe reported), what is open. Do not assume planned lessons were taught.
2. **Week map.** One row per lesson: title (context plus principle), subtitle, dataset, principle, opening question, times. Get Moshe's approval before writing materials.
3. **Data check in code.** Load the class files, compute every number the week will show (expected values, checkpoints, answers, slide numbers). Save the script. New findings go into the dataset basket file.
4. **Write content as data first.** LESSONS (student app), STATIONS (teacher app), LOC (button locations), PASTE, glossary. Then the docs. Design comes last.
5. **Approval file.** An RTL Markdown file with 10 to 15 checkboxes, each with the full proposed text. Never a 100-item file: Moshe found that too much to follow.
6. **Build and check.**
   - Run `python3 check_week.py <files>` on every app and doc. Zero errors. Read every warning and either fix it or state why it stays.
   - For every multiple-choice submission question, compare all options, including the correct one, against the guide's section 7.4 length and wording check. Revise and recheck after any edit; `check_week.py` does not currently enforce this rule.
   - Browser test with Playwright: desktop 1366 px; phone 390 px with text size "גדול מאוד" (localStorage `pbi-view-v1` = `{"size":"xl","layout":"auto"}`, then reload) in dark mode. No page errors, no horizontal scroll, the tour reaches every stop, clicking a [[button]] chip shows its location.
7. **Publish.** Republish to the same artifact URL. Never change step, question or task ids, storage keys or capabilities. On a redeploy omit `capabilities` and `files`, so the stored ones are kept.
8. **Docs and copies.** Update the slide outline, the short teacher guide (guide section 4) and print checklist (Claude Docs, find-and-replace edits, then export and scan). Replace the copies in the project and update the conversation summary.
9. **After a class.** Collect only the missing facts with a short form: what they finished, where they got stuck, what they understood and the evidence, what to change. Keep observation, interpretation and decision separate, then update the next lesson.

## Editorial review for student clarity

Before delivery or publication, review the complete student-facing sequence as a student: remove repeated instructions or explanations only when they add no useful function; group related actions; clarify the purpose, scope and expected result where needed. Keep essential explanations, examples, hints and professional terms; define terms naturally and use accessible, correct Hebrew without slang, formulaic filler or forced brevity. Check whether optional help remains easy to find. Review a representative report or changed sections in context and distinguish issues found from general recommendations. Do not silently change previously approved content or released assessment requirements.

## Concept and action questions inside the report

After a short shared introduction or demonstration when appropriate, invite a bounded independent attempt based on what students know; make technical instructions, hints and a way to check the result available when needed. In the relevant instructions, place a small number of concise multiple-choice questions after meaningful attempts or actions. Select questions that reveal understanding of the Power BI concept, the effect of an action, or the reason for choosing a button, field or operation. Tie each question to what students actually did; use plausible misconceptions as distractors and provide brief informative feedback when the report supports it. Avoid a question after every click or revealing discoveries prematurely. Adapt to the lesson, prior knowledge and time; follow the guide's answer-option quality requirements.

## Gated practice model (lesson 8)

For a guided or partial practice lesson, offer the model described in the guide's section 7.11 and built in lesson 8 of week 1. Students should not fear a wrong answer, yet cannot finish without thinking: pairs of action and justification questions after every two or three steps, unlimited retries, and the submission area opens only when every required question is correct. Answers are sentences with two or three missing parts, completed from a small bank by drag, click or keyboard. Each completed section earns 10 practice points and a general Power BI insight; insights accumulate and reappear at the end. A simulated dashboard grows inside a report frame: each completed section unlocks a piece showing the expected Power BI window with values computed from the class files, and students drag the piece into the frame whenever they choose. Four rules from the teacher's review of lesson 8 (27.12.2026, sections 7.8 and 7.11) apply here: write each operating instruction once per lesson; keep feedback to one or two sentences specific to the chosen answer; offer an explanation window after every completed task that demonstrates the expected result, interactive where useful; in sentence building, fix the connecting words in place by default, and in another question reverse it so students choose the connector. Keep it easy: nothing is marked until the student presses the check button; then right pieces lock with a colour and check mark and wrong ones return with their own tip. The explanation window never opens by itself: the student sees what was right, clicks to open it, reads, and clicks to continue, which opens the next section. Use at most two distractors, and every sentence (with each distractor in place) must read as natural Hebrew. This replaces word-by-word assembly. Reuse `frame`/`extra` and renderFrame from lesson 8.

The questions check choices on the page, not the PBIX file. The full screenshots and personal file name remain the evidence of execution, so grades depend on the Power BI product. The model exposes the correct answers in the page, so it suits practice; for a graded question set, the 3.11.2026 rule (no keys or feedback in the student file) holds unless Moshe decides otherwise. Rubric weights are set per assignment and never added after submission.

## Fields built for automatic checking

While preparing a lesson's learning report, and again when revising it, offer Moshe once, briefly and as an option (never as the default), to make answer fields checkable by code. Offer it per question, with the reason ("this answer is one number, so a script can check it"). Suggest the field type that fits: fill (a number or short text), click (choice, checkbox) or drag (ordering, matching).

If he accepts, the report must meet the contract defined in the `rubric-feedback-docx` skill (section "מסלול דטרמיניסטי"): a stable id per field, a declared field type, and a JSON export of the answers. That skill owns the rubric format, the checking scripts and the Word comments. Do not restate its rules here.

Once the lesson's questions are approved, offer to hand off to `rubric-feedback-docx` to draft the rubric for those ids, with the correct answers already computed in step 3. Open questions (reasoning, interpretation) stay open and are marked "teacher judgment".

Before publishing a graded task, use the feedback skill's rubric/report coherence check: every full-credit requirement must appear as an explicit instruction in the student learning report and as a criterion in that assignment's rubric. For future dashboard tasks, state the required independent screen organization and design choices, full-screen evidence, personal work/file name and its required location. A renamed copy alone is not independent design. Keep the originality levels and point deductions in the assignment rubric; do not duplicate them here or add them retroactively to issued tasks.

## Exam writing rules: optional in a learning report

`claude/מערכת/כללים לבניית מבחן מעשי.md` holds the rules for a practical exam and the four-level guidance ladder (guided, partial, goal, exam). An exam is written at level 4 by those rules.

While revising a learning report, worksheet or practice page, offer once, briefly and as an option (never as the default), to apply the exam file's wording rules. Name the level of each part first. Apply only what section 11 of that file lists as transferable: cut repeats and paragraphs with no action, one action per main line with details as sub-items, add a missing scope, consistent terms. Never remove the expected result, the "למה עושים את זה?" box, graded hints, feedback, predictions or button locations to make a step shorter, and never lower a part's level. Show the proposed edits before making them.

## Rules that always hold

- Students: second person plural ("פתחו"). Teacher: infinitive, present plural or neutral wording ("לבדוק", "פותחים", "לרשותך"). No gendered address.
- The person acts, not the tool, in titles and instructions.
- A step says only what to do. Any explanation goes in the step's `w` field, shown as "למה עושים את זה?". Every step has `e` ("מה אמור להופיע").
- Questions split into parts א, ב, ג. The first is answered from the screen, the next asks for reasoning, and each says where the answer is found.
- When building multiple-choice submission questions, give the correct option and all distractors comparable length, parallel grammar and equal specificity. Each distractor must test a plausible misconception; never pad wording merely to hit the length target. Apply the measurable check in guide section 7.4 before publishing.
- No spoilers: intros ask, they do not answer. A finding appears only at the step where students discover it. This includes the glossary, the dataset cards and the slides. Teacher materials may give answers.
- Fixed glossary, with its definition the first time in each lesson: רשימת הצעדים (Applied Steps), ה"מתכון" של Power Query; מאמץ דגימה; נרמול; השוואה הוגנת; ממוצע לכידות בסבב. Extend the glossary in the guide before using a new term.
- "לחצו על X". Button names in English, as in the UI. Every [[button]] has a LOC entry: "בסרגל העליון, בלשונית Home".
- Slide text in short bullet points, up to 25 words per slide.
- Teacher prep tasks in 5-minute blocks; station totals and the running total are computed from the tasks.
- Teacher materials are minimalist. Preparation is mainly pedagogical thinking and the teacher's own trial run of the student report, which also validates it. The prep app and teacher guide point to the report instead of copying its steps, explanations or expected results, and each detail lives in one place only. Every station includes a trial-run task with what to watch for. Do not shorten existing materials without Moshe's approval.
- Semantic consistency: the research question, the meaning and grain of the source field, its cleaned name, the calculation, and the chart title, axes and units must say the same thing. Never show a Sum under an "average" title or change units without updating the display. Before publishing, check units, denominator, aggregation and filter context in every example and expected result.
- Never state a conclusion the data does not support. Mark any demo outside Power BI as a prototype. List what was not tested in Power BI.
- A change to something Moshe already approved is proposed, never made silently.

## Keeping the method current

When Moshe approves a new rule or reverses one, propose the exact edit to the guide: the relevant section plus one line in its decision log (section 12). If the checker should enforce it, propose the matching pattern for `check_week.py` too. The guide stays the single place where the rules live.
