---
name: jv-geo-check
description: Check and fix GEO optimisation on a doc
disable-model-invocation: true
---

Ask: "Which file do you want to check? Provide the path relative to the repo root."

Read the file the user specifies before running any checks.

---

## GEO audit — 5 principles

Evaluate each principle on a scale of 1 (poor) to 5 (excellent). Record your score, a one-sentence verdict, and specific line-level improvements needed.

### Principle 1 — Question headings

**What to check:** Are major section headings phrased as questions? Question headings match how users query AI systems and search engines.

**Score 5:** All major headings are questions.
**Score 3:** Some headings are questions; others are noun phrases.
**Score 1:** No headings are questions.

List every heading that should become a question and provide the rewritten version.

---

### Principle 2 — Self-contained answers

**What to check:** Can each FAQ answer (and each major section) be understood in isolation, without reading the surrounding content?

**Score 5:** Every answer stands alone. No "see above", no undefined acronyms, no cross-references required.
**Score 3:** Most answers are self-contained but one or two rely on context from earlier sections.
**Score 1:** Answers routinely reference other sections or assume prior knowledge not stated in the answer itself.

List every answer that needs expanding and describe what context is missing.

---

### Principle 3 — Meta description

**What to check:** Is the `description` frontmatter field present and 160 characters or fewer?

**Score 5:** Present, 160 chars or fewer, accurately summarises the page.
**Score 3:** Present but over 160 chars, or present and under 160 chars but vague.
**Score 1:** Missing entirely.

If the description is missing or over 160 characters, provide a rewritten version.

---

### Principle 4 — FAQ schema (JSON-LD)

**What to check:** Does the file include a JSON-LD FAQ schema block? AI crawlers and search engines use structured data to surface answers directly.

**Score 5:** JSON-LD schema is present, valid, and covers all FAQ questions.
**Score 3:** Schema is present but incomplete (missing some questions or malformed).
**Score 1:** No schema present.

If the schema is missing or incomplete, provide the corrected JSON-LD block.

---

### Principle 5 — AI-readable structure

**What to check:** Is the content scannable in isolation? Paragraphs under 4 sentences, no nested jargon chains, key terms defined on first use, no walls of text.

**Score 5:** Every paragraph is focused and short. Terms are defined. Structure is clear without surrounding context.
**Score 3:** Most content is scannable but 1-2 sections are dense or jargon-heavy.
**Score 1:** Content requires full sequential reading to understand.

List every section that needs restructuring and describe the specific problem.

---

## Score summary

```
Principle 1 — Question headings:      X/5
Principle 2 — Self-contained answers: X/5
Principle 3 — Meta description:       X/5
Principle 4 — FAQ schema:             X/5
Principle 5 — AI-readable structure:  X/5

GEO total: X/25
```

---

## Improvements

After the score summary, list every specific improvement identified above, grouped by principle. Include the line number where relevant and the exact rewritten text or addition needed.

---

Finally, ask: "Would you like me to apply all GEO improvements?"

If yes, apply every improvement identified in the audit:
1. Rewrite headings as questions where flagged
2. Expand FAQ answers that are not self-contained
3. Fix or add the meta description (160 chars or fewer)
4. Add or correct the JSON-LD FAQ schema
5. Restructure any dense sections flagged under Principle 5

After applying all changes, run Vale:

```bash
vale [file-path]
```

Fix every Vale issue found. Run Vale again to confirm zero issues remain.
