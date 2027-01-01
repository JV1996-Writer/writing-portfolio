---
title: "Limitations"
description: "What Stale Step Finder cannot detect, known constraints, and when to use a different approach."
keywords: [stale step finder limitations, video documentation, caption checker, auto-generated captions, github rate limit, wayback machine]
tags: [Tools, Documentation Engineering]
sidebar_position: 5
custom_edit_url: null
---

**Stale Step Finder matches text. It cannot see the screen, hear tone, or judge meaning. Every finding is a candidate for human review, not a confirmed defect.**

---

## What the tool cannot detect

**Visual-only changes.** If a button moved, a screen redesigned, or an icon changed, but the narrator never said the old name aloud, the tool will not find it. It reads captions text only.

**Same name, different meaning.** If a feature was renamed in concept but the old label persisted in the product, or if the meaning of a step changed but the doc kept the same wording, the tool will not catch it.

**Audio-only information.** The tool does not transcribe audio. If captions are missing or incomplete, it can only work with what is there.

**Step order changes.** If steps 3 and 4 were swapped in the docs, the tool will not detect that unless the step names themselves changed.

**Implied steps.** If the video shows the user doing something without narration, the tool has no signal to match against.

---

## YouTube captions

**Auto-generated captions are not accessible server-side.** YouTube deliberately restricts server-side fetching of ASR (auto-generated) captions. Even with valid session cookies, the caption file returns empty. This is a YouTube restriction. The tool works for videos with manually uploaded captions only.

If auto-fetch fails:
1. On the YouTube video page, click **"…"** and then **"Show transcript"**.
2. Copy the full transcript text.
3. Switch to the **Manual** tab and paste it in.

---

## GitHub mode

**Rate limit.** The tool uses the unauthenticated GitHub API, which allows 60 requests per hour per IP. A repo with many changed docs can exhaust this quota. The tool caps at 300 changed files. If the limit is hit, wait an hour and try again, or use the Paste mode with specific docs.

**Large repos.** GitHub's tree API truncates results for very large repos. The tool shows a warning if truncation occurred.

**Private repos.** The tool uses only public GitHub APIs. Private repos are not supported. Use the Paste mode for private content.

**File moves.** If a doc was renamed or moved, the old path appears as deleted and the new path as added. The tool will flag all names from the old doc as potentially stale, which may produce false positives if the same content survived under a new path.

---

## Public URL mode

**Wayback Machine availability.** The Wayback Machine may not have a snapshot close to the recording date for newer or low-traffic sites. If no snapshot is found, the tool notes this and skips the archived comparison for that URL.

**Sites that block automated requests.** The Cloudflare Worker sends a `User-Agent` string identifying the tool, but some sites block any non-browser user agent. These will fail. Use the Paste mode for those docs.

**Docs behind authentication.** The tool cannot log into a docs site. Authenticated content cannot be fetched. Use the Paste mode.

**2 MB size cap.** The Worker aborts responses larger than 2 MB. For large single-page docs, use the GitHub mode or paste the relevant section.

---

## Confidence ratings

The confidence rating is a heuristic, not a probability. A "High" finding still needs a human to confirm it:

- **High** does not mean the video definitely needs re-recording. The term might be in the captions as a historical reference, a comparison, or spoken by someone quoting old documentation.
- **Low** does not mean the finding is wrong. Single-word names with no context overlap can still be genuine stale steps.

All findings should be reviewed by someone who knows the product.

---

## FAQ

**What does the tool miss most often?**
Visual changes. When a UI redesign moves or relabels elements that are shown on screen but never named in the narration, the tool has no signal. This is the most common class of stale tutorial content that Stale Step Finder cannot surface.

**Can the GitHub rate limit be avoided?**
Yes. Add a GitHub personal access token to the request headers. The tool does not currently support tokens (to avoid handling credentials in client-side code), but this is a possible future addition. For now, using the Paste mode with specific docs is the workaround.

**How accurate are the confidence ratings?**
In testing on docs with clear bold and code name formatting, High confidence findings are correct about 80–90% of the time. Medium findings are correct about 50–60% of the time. Low findings are often single-word terms that appear in many contexts and should be treated with scepticism unless the surrounding caption text is clearly about that feature.
