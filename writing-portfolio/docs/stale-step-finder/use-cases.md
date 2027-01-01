---
title: "Use cases"
description: "Real-world scenarios where Stale Step Finder surfaces tutorial drift: product renames, navigation changes, API endpoint updates, and release audit workflows."
keywords: [stale step finder use cases, tutorial drift, video documentation, product rename, release audit, api documentation, technical writing]
tags: [Tools, Documentation Engineering]
sidebar_position: 6
custom_edit_url: null
---

**Stale Step Finder is most useful at the point where your docs and your videos diverge. Here are the scenarios where it catches what manual review misses.**

---

## Product rename after a rebrand

**Situation:** A company rebrands a product line. "Reporting Suite" becomes "Analytics Hub", "Export" becomes "Download", and "Create Report" becomes "Add Report". The docs are updated in a week. The six tutorial videos recorded over the past year are not.

**How Stale Step Finder helps:** Paste the old and current docs in the Paste tab. Upload each `.vtt` file and run the check. Every timestamp where a narrator says "Create Report", "Export", or "Reporting Suite" surfaces as a High confidence finding with the suggested replacement.

**Result:** A prioritised list of six videos ranked by the number of stale references. The team re-records three (the ones with the most outdated narration) and adds screen annotations to the other three while the re-recording is scheduled.

---

## Navigation restructure in a docs site

**Situation:** A SaaS company restructures its docs. "Settings > Integrations > Connect app" becomes "Workspace > Apps > Add app". The navigation path appears in several onboarding videos by name.

**How Stale Step Finder helps:** Use GitHub mode with the docs repo URL and the date each video was recorded. TF-IDF scoring identifies the three docs that describe the integration flow. The tool finds every caption timestamp where the old path names are used and shows the new names as suggested replacements.

**Result:** The support team finds that three videos are pointing users to a settings path that no longer exists, which explains a recurring support ticket category. The videos are queued for re-recording with specific timestamps.

---

## API documentation drift

**Situation:** A developer relations team maintains a series of "Getting Started" videos for an API. Over 18 months, several endpoint names and field names changed. The videos are still ranking in search.

**How Stale Step Finder helps:** Use GitHub mode pointing at the API docs folder. The recording dates are known from video metadata. For each video, the tool fetches the API reference files as they were at the recording date and as they are now. It finds deprecated endpoint names and removed field names in the captions and links each one to the exact timestamp.

**Result:** Findings like `POST /v1/charges` → `POST /v2/payments` at specific timestamps let the team create accurate GitHub issues with timestamps and context. Three videos are flagged for re-recording; two are given video annotations linking to the migration guide.

---

## Pre-release audit

**Situation:** A team is about to ship a major release that renames a core feature. Before launch, they want to know how many tutorial assets will be stale on day one.

**How Stale Step Finder helps:** Use the Paste tab. Paste the current docs (which use the old names) as the "docs at recording time" and the draft release docs (which use the new names) as "current docs". Upload all caption files. Run the check before the release lands.

**Result:** The team knows the exact video count and timestamp list before launch. Some re-recordings are scheduled in advance. Others get video annotations queued in the CMS ready to publish on release day.

---

## Content audit for a new technical writer

**Situation:** A technical writer joins a team that has two years of tutorial videos and docs. They need to assess the health of the video library without watching every video.

**How Stale Step Finder helps:** Use GitHub mode with a broad date range (leave the recording date blank for "last 12 months"). Run the check on a representative set of videos. The identified docs panel shows which parts of the docs are in flux. High-confidence findings cluster around the product areas with the most churn.

**Result:** In two hours, the writer has a prioritised map of the video library's most stale areas without watching a single video in full. The data informs the Q1 video refresh plan.

---

## Ongoing doc-to-video drift monitoring

**Situation:** A team ships every two weeks. They want a low-effort way to check whether new releases introduce tutorial drift.

**How Stale Step Finder helps:** After each release, run the GitHub check with the release date. The tool surfaces any names removed in that release that appeared in the existing videos. This becomes part of the release checklist.

**Result:** Tutorial drift is caught at release time rather than six months later via a support ticket. The video backlog shrinks because problems are addressed while context is fresh.

---

## When Stale Step Finder is not the right tool

**The video is a demo, not a tutorial.** Demos narrate what is happening rather than instructing the viewer to do something. The terminology density is lower and the confidence of findings is lower. Manual review is faster.

**The docs use natural language rather than formatted names.** The tool extracts names from `**bold**` and `` `code` `` formatting. Docs that describe features in plain prose without consistent formatting will produce few or no terms to check.

**The product change was visual only.** A redesigned UI where nothing was renamed will not produce findings. The tool has no signal without a name change in the docs.

**The video has no captions.** Without captions, there is nothing to compare against. Adding captions first (YouTube's auto-generate or a transcription service) is the prerequisite.

---

## FAQ

**How many videos can I check in one session?**
There is no limit on the Paste and Manual tabs. For GitHub mode, the GitHub API rate limit (60 requests/hour unauthenticated) is the practical constraint for large repos. For Public URL mode, the Cloudflare Worker processes all URLs in parallel, so the constraint is the Worker's 30-second execution timeout for very large pages.

**Can I use this for non-English videos?**
Yes. The term extraction and matching are language-agnostic. The confidence scoring uses word-length heuristics that work better in English, but the tool will still produce findings in other languages. The YouTube transcript fetch prefers English tracks but falls back to any available language.

**Does this work for screen recording tutorials without narration?**
No. Screen recordings with no narration produce no captions, so there is nothing to match against. The tool requires caption text.
