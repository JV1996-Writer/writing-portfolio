---
name: jv-audit-doc
description: Audit a doc against style and GEO rules
disable-model-invocation: true
---

Ask: "Which file do you want to audit? Provide the path relative to the repo root."

Read the file the user specifies before running any checks.

---

## Style audit (CLAUDE.md rules)

Check every item below and record each violation with the line number and a short description.

| Rule | What to check |
|---|---|
| Sentence case headings | All `##` and `###` headings must be sentence case. Proper nouns are the only exception. |
| Active voice | Flag every passive construction. |
| Banned words | `utilize`, `excellent`, `clearly`, `significantly` — flag every occurrence. |
| Frontmatter | File must open with `title`, `description`, and `keywords`. Missing fields are violations. |
| BLUF | The first sentence of the doc and each major section must lead with the conclusion or key takeaway. |
| FAQ section | The file must end with a FAQ section containing at least two questions. |
| First-person pronouns | Flag every use of `I`, `we`, `my`, `our`. |
| Em dashes | Flag every em dash used as an aside. Commas are required instead. |

Score this category out of 10. Deduct 1 point per violation, minimum 0.

---

## GEO audit

Check every item below and record each gap with the line number and a short description.

| Principle | What to check |
|---|---|
| Question headings | Major section headings should be phrased as questions where appropriate. |
| Self-contained answers | Each FAQ answer must be complete on its own — no "see above" or cross-references. |
| Meta description length | The `description` frontmatter field must be 160 characters or fewer. |
| FAQ schema | The file should include a JSON-LD FAQ schema block (either inline or referenced). |
| AI-readable structure | Content should be scannable in isolation: short paragraphs, no nested jargon chains. |

Score this category out of 10. Deduct 2 points per gap, minimum 0.

---

## Vale report

Run Vale on the file:

```bash
vale [file-path]
```

List every Vale warning and error with its line number, rule name, and message. Do not suppress or filter any output.

---

## Summary

Present results in this format:

```
Style score:   X/10
GEO score:     X/10

Vale issues:   N warnings, N errors

Top 3 priority improvements:
1. [Most impactful fix — one sentence]
2. [Second most impactful fix — one sentence]
3. [Third most impactful fix — one sentence]
```

Rank the top 3 by impact: issues that affect the most readers or break the most rules come first.

---

Finally, ask: "Would you like me to apply all fixes automatically?"

If yes: fix every style violation, GEO gap, and Vale issue found in the audit. Run Vale again after fixing to confirm zero issues remain. Do not ask for approval between individual fixes.
