# Pedagogy: Bloom, teaching methods, gamification, neuropedagogy

The general pedagogy layer for Power BI lessons. Use it together with powerbi-didactics.md (the tool-specific teaching knowledge). This file covers: choosing a representation for a dashboard, the "demands interpretation" principle, age calibration, Bloom's taxonomy for graded questioning, a teaching-method menu, a gamification menu,; consult the dedicated neuropedagogy planner for the general principles.

Choosing how to show data and how to question students are pedagogical decisions. This file covers: matching the representation to the goal, the "demands interpretation" principle, age calibration, Bloom's taxonomy for graded questioning, a teaching-method menu for variety, a gamification menu,; consult the dedicated neuropedagogy planner for the general principles.

## Match the representation to the goal

Pick the encoding that makes the target idea visible and arguable.
- Compare amounts across categories: bars or a dot plot.
- Change over time: a line.
- Relationship between two variables: a scatter (where "correlation is not causation" lives).
- Part of a whole, only for a few large parts: one stacked bar beats a pie.
- Distribution and spread (to fight "the average tells the whole story"): a histogram or strip plot, not just the mean. Central to the EDA unit.
- A data model or table relationships: an ERD-style diagram (units 1 and 7).
- Spatial pattern: a simple map or a region-by-measure heatmap.

If two encodings fit, prefer the one that forces interpretation over the one that hands it over.

## The "demands interpretation" principle

A representation that pre-chews the insight teaches nothing. If the chart shouts its conclusion, students read the title and stop thinking. Sometimes a messier view (a raw scatter instead of a fitted line, unsorted bars) teaches more because students must do the reasoning. Leave the argument for them.

## Age calibration

- **Grade 11 (יא):** one or two variables at a time; prefer aggregated or already-reduced data; short concrete tasks; simple interactivity (one filter). In ETL and SQL, small messy relational data is ideal because manipulating it is the skill.
- **Grade 12 (יב):** two or three variables and the relationships between them; raw messy data becomes teachable; questions can ask for a claim with evidence or a critique of the data; richer interactivity (filter plus cross-highlight) when exploration is the objective, as in the BI and dashboard units.

Density, variable count, and interactivity are the dials. Down for younger, up for older.

## Bloom's taxonomy: graded questioning

Build student prompts that climb, and tag each so the teacher sees the cognitive demand. Use verbs at each level:

- **Remember**: identify, list, name. "Name the two tables this JOIN combines."
- **Understand**: explain, summarize, classify. "Explain in your words why these rows dropped."
- **Apply**: use, compute, run. "Write a query that returns average sales per city."
- **Analyze**: compare, differentiate, break down. "Compare the INNER and LEFT results. What differs and why?"
- **Evaluate**: judge, critique, justify. "Which chart tells the truth more honestly here? Defend it."
- **Create**: design, build, compose. "Design a dashboard view that answers the client's question."

A good activity spans several levels so weaker and stronger students each find a rung. Match the top level to the teacher's B2 choice: a recall/understand lesson need not reach Create; a final-project lesson should.

## Teaching-method menu (for variety)

Vary the format so lessons do not blur together. Pick per the teacher's B3 choice or the goal:
- **Notice and wonder**: open with "what do you notice / what do you wonder" before any interpretation. Everyone can enter.
- **Think-pair-share**: individual guess, then pairs, then class. Good for prediction before revealing data.
- **Claim-evidence-reasoning (CER)**: a claim, backed by a specific data point, with explicit reasoning. The core analytical-report move; rehearse it often in this track.
- **Prediction before reveal**: students predict the result of a query or the shape of a distribution, then check. The gap is where learning happens.
- **Jigsaw**: groups each analyze a slice, then teach each other. Good for a multi-part dataset.
- **Live build / worked example then fade**: demonstrate a Power Query or DAX step, then have students do the next one with less help.

## Gamification menu (optional, only if it fits)

- **Query/insight challenge**: fastest or most elegant correct query; most surprising true insight from a dataset.
- **Points and badges**: light framing for a sequence of tasks (a "clean the data" badge, a "found the outlier" badge).
- **Escape-room framing**: each correct step unlocks the next clue in the dataset.
- **Dashboard critique gallery**: students score each other's dashboards against the unit-8 design principles.
Keep it in service of the goal; drop it if it adds noise.

## General neuropedagogy

For general learning principles and lesson design, read the relevant sections of [`neuropedagogy-lesson-planner/SKILL.md`](../../neuropedagogy-lesson-planner/SKILL.md). Use `powerbi-didactics.md` for topic-specific instruction and misconceptions. Avoid repeating principle lists or requiring numerical labels in teacher or student materials.
