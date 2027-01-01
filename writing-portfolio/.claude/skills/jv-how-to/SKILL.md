---
name: jv-how-to
description: Create a new ShopFlow how-to guide
disable-model-invocation: true
---

Collect the following details before drafting anything. Ask all questions in a single message:

1. Task name (e.g. "create an order", "authenticate a user") — this becomes the filename and title
2. Endpoints involved (e.g. `POST /orders`, `GET /customers/{id}`)
3. Audience (e.g. "backend developers", "e-commerce integrators")
4. Known edge cases or error scenarios to cover

---

Before drafting, read `static/shopflow.yaml` and verify every endpoint listed in answer 2 exists in the spec. If an endpoint is missing or the method/path does not match, flag the discrepancy to the user and ask how to proceed before continuing.

---

Draft the how-to guide in this exact structure:

### 1. Frontmatter

```yaml
---
title: How to [task name]
description: One sentence — what the task accomplishes and who it helps.
keywords: [keyword1, keyword2, keyword3]
---
```

### 2. BLUF opening

One sentence stating what this guide covers and what the reader achieves by the end. Lead with the outcome, not the background.

### 3. Prerequisites

A short bulleted list of what the reader needs before starting (authentication token, customer ID, etc.).

### 4. Steps

Numbered steps. Each step contains:
- A short imperative heading (sentence case)
- One sentence of context if needed
- A curl example
- A JavaScript example

Use realistic placeholder values throughout. Match the method, path, headers, and body to the spec exactly.

### 5. Error table

| Status code | Error code | Meaning | How to fix |
|---|---|---|---|

List only errors relevant to the endpoints covered. Pull error definitions from `static/shopflow.yaml` where available.

### 6. FAQ section (required)

Minimum three questions a developer would actually ask about this task. Answers must be self-contained — one question, one complete answer, no cross-references to other FAQ items.

---

Apply all CLAUDE.md style rules:
- Sentence case headings
- Active voice throughout
- No banned words: `utilize`, `excellent`, `clearly`, `significantly`
- No first-person pronouns
- No em dashes — use commas instead
- BLUF first in every major section

---

Save the finished draft to:

```
docs/how-to-[kebab-case-task-name].md
```

Convert the task name to lowercase kebab-case (e.g. "create an order" → `how-to-create-an-order`).

---

After saving, run Vale on the file:

```bash
vale docs/how-to-[task-name].md
```

Fix every issue Vale reports automatically — do not ask for approval for individual Vale fixes. Run Vale again after fixing to confirm zero issues remain.

---

Finally, ask: "Would you like me to create a GitHub PR for this how-to guide?"

If yes, push the file to a new branch named `how-to/[task-name]` and open a pull request with:
- Title: `How-to: [Task name]`
- Body: a one-sentence summary of what the guide covers and who it helps
