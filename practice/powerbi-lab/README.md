# לפני הקליק · Data thinking lab

A Hebrew learning module inspired by Power BI, built from the shared conversation at https://chatgpt.com/share/6b0d7c59-5cbc-83ed-a461-4e25fcf857b5.

The default page is a guided route for course lessons 1–6. It presents one decision per card, with a hint and immediate feedback. Six missions grant ten local progress points each. An independent general Power BI quiz has two 20-question versions with seven conceptual, seven procedural and six epistemic items. It opens directly via `?quiz=1`, uses its own versioned storage, and reports total and per-domain scores only after all answers are submitted. Responses can be revised before submission. The final report preserves each choice, correct answers and explanations, supports printing, and offers a fresh attempt and comparison with the previous attempt of that version. Version 3 keeps its own storage key so earlier records remain intact. Prior dataset-quiz records are retained in the original course storage. Pairing works by dragging, clicking or keyboard. The optional workspace opens via `?lab=1` and retains the original workspace records under its existing storage key.

The guided route uses `course-content.js` for application mission IDs, lesson references, examples and answer keys. General quiz content lives in `knowledge-quiz.js` and does not reference the course datasets. Portal illustrations with invented rows are labeled as teaching examples. Course figures are taken from the student learning report, and the BRFSS missing-record example reads from the repository snapshot. Guided cards model selected effects of Power Query commands on small examples. Full Desktop workflows are linked at the end of each mission.

## Extended workspace

The workspace presents three distinct tasks: build a comparison with distinct counts, apply intersecting report filters to a prepared metric, and independently isolate and interpret a survey estimate. The guided route introduces the concepts, and the workspace checks the result of building or filtering. Legacy task links and saved work remain readable. Every displayed value and hands-on check uses the same source rows.

## Run and verify

The app is buildless. Serve `./` through any static HTTP server. It requires HTTP for ES modules and local JSON fetches. Run `npm test` for the calculation and task integrity checks. Managed preview: `sites-preview start /workspace/sites/data-thinking-lab`.

## Files

- `data/portal.json`: 197 authentic capture records, 87 distinct animal IDs, selected from the course's Portal CSV.
- `data/brfss.json`: 18 authentic published BRFSS estimates, selected from the course CSV snapshot.
- `data/sources.json`: source references, original-file SHA-256 digests and deterministic subset rules.
- `data/lessons.json`: independent lesson content, four options and four rationales per item, progressive hints, transfer tasks and Desktop bridges.
- `engine.js`: shared filter, aggregation, grouping and task validation functions.
- `app.js`: application state, learning flow, workspace, report export and local persistence.
- `styles.css`: responsive design system and print styles.
- `test/engine.test.mjs`: numerical and task validation fixtures.

## State and privacy

Progress is stored only in localStorage on the current origin/browser. No account, student name, server grade collection or cross-device sync is implemented. A downloadable JSON report preserves first answers, all attempts, hint counts, hands-on failures, completion-time workspaces and source provenance. Printing renders the current learning report.

## Simulation contract (revision 2)

The purpose is transfer to Power BI Desktop. Students assign a source field to X-axis and Y-axis, choose a summarization and add report Slicers. The data provide context for the operation. Each lesson includes Desktop steps and a download of the complete practice subset, so results can be reproduced with the same rows. Desktop completion is self-reported and not verified by the simulation.

The supported calculation subset includes Count of nonblank values, Count (Distinct) including a blank value, Sum, Average, Minimum and Maximum. Empty aggregate contexts return blank rather than zero. Type-appropriate options are exposed; there is no general DAX engine. Numeric IDs are not quantities and summing them triggers a warning.

Slicers combine with AND across fields and OR within a field; deleting a Slicer removes its filter. Source Table view is not filtered by report Slicers. Clicking an animal ID in that view is an explicitly labeled educational focus tool, not a claimed Desktop interaction. Model view is a read-only dictionary. Slicer construction uses a shortened teaching flow, not a complete visual editor; cross-filtering the displayed Slicer option lists and visual interaction settings are not simulated.

Survey calculations display the actual requested aggregate, with a warning when multiple population estimates are mixed. Maximum is only used to read a specified estimate after filters isolate one source row. Missing source values retain their category and source footnote while valid comparisons remain visible. No missing percentage is replaced with zero. Source percentages use a 0–100 scale and must not be given ordinary Percentage formatting without a scale adjustment.

The extended workspace does not simulate Power Query, relationship editing, star-schema modeler, statistical testing, survey pooling or live refresh. Dataset slices are snapshots, not the whole studies. Distinct counts across plots are nonadditive: subgroup counts total 91, while the full distinct count is 87. The source IDs are inherited from the course file. BRFSS Total overlaps Female and Male; sample_size is not a population denominator.

Revision 2 preserves previous attempts and archives old completion snapshots. Changed practical tasks must be validated again. New guidance tracking includes opened hints, Desktop instructions and failed-check coaching. Historical unmeasured assistance is not classified as independent performance. The report does not certify Desktop proficiency.

## Validation

Calculation tests cover field summarization, blanks vs zero, missing Florida values with valid California/Texas comparisons, nonadditive distinct totals, validation gates and assistance tracking. Browser QA covers all six practical tasks, report vs source table filtering, Count vs Count (Distinct), missing-data rendering and coaching records. Actual Power BI Desktop execution on school computers remains a teacher check; the website does not claim that validation.


## Metacognitive checkpoints (2026-11-30)

The aggregation, combined-Slicer and independent-transfer missions offer optional process notes: a plan before opening the detailed instructions, monitoring after interacting with the workspace, and a reflection if an incorrect conceptual or practical attempt was corrected. The final task gives less sentence scaffolding. Other missions keep the original flow.

Texts are locally autosaved; explicitly saved plans preserve their first version and subsequent revisions. Monitoring records contain the actual workspace configuration and must be updated if that configuration, the transfer response or the plan changes. A successful technical check completes the mission. A reflection can be added separately. Blank text is rejected; no automated judgment of the quality or correctness of the prose is made.

The learning report displays the first and latest plan, the latest check and the correction reflection, separately from first-attempt accuracy and hint usage. JSON retains all saved versions, timestamps and workspace snapshots. A recorded process is not a metacognition score, proof of learning gains or verification of Desktop performance. Existing completions, storage keys, task IDs and scoring records are preserved; older work without this evidence is marked unrecorded.

Both the guided experience and extended workspace consume the shared `design-system/components/bundle.css` with light-theme variables from `design-system/tokens.json`. The report uses BrandBar, KpiCard, Bars, StatusChip and Callout patterns with text labels, keyboard focus and print rules.
