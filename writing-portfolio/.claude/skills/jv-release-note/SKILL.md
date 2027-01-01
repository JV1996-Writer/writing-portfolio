---
name: jv-release-note
description: Create a new ShopFlow release note
disable-model-invocation: true
---

Collect the following details before drafting anything. Ask all questions in a single message:

1. Feature name (e.g. "Metrics Transformation Rules")
2. Product category (e.g. "Metrics", "Security", "Log Management")
3. Release note type: new feature, enhancement, or deprecation
4. Release date (YYYY-MM-DD)
5. What changed and the primary benefit to the user (one or more sentences)
6. Learn more link (URL to the feature documentation page)

---

Once you have all six answers, draft the release note by following every rule in `.claude/skills/release-notes.md` exactly. Apply the correct template for the release note type. Do not add content the skill does not permit.

Save the finished draft to:

```
release-notes/YYYY-MM-DD-[kebab-case-feature-name].md
```

Replace `YYYY-MM-DD` with the release date provided and convert the feature name to lowercase kebab-case (e.g. "Metrics Transformation Rules" → `metrics-transformation-rules`).

---

After saving, run Vale on the file:

```bash
vale release-notes/YYYY-MM-DD-[name].md
```

Fix every issue Vale reports automatically — do not ask for approval for individual Vale fixes. Run Vale again after fixing to confirm zero issues remain.

---

Finally, ask: "Would you like me to create a GitHub PR for this release note?"

If yes, push the file to a new branch named `release-note/YYYY-MM-DD-[name]` and open a pull request with:
- Title: `Release note: Feature Name (Product Category)`
- Body: a one-sentence summary of what changed
