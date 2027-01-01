---
title: "Stale Step Finder"
description: "Stale Step Finder cross-references video captions against your docs and flags every timestamp where a step no longer matches. Free, browser-only, no sign-up."
keywords: [stale step finder, video documentation, tutorial drift, caption checker, documentation tool, technical writing, cloudflare worker]
tags: [Tools, Documentation Engineering, Video Docs]
sidebar_position: 1
custom_edit_url: null
head:
  - tagName: script
    attributes:
      type: application/ld+json
    innerHTML: |
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "What does Stale Step Finder do?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Stale Step Finder compares video captions with old and new documentation to flag timestamps where the captions mention names your docs no longer use. It suggests replacement names and links each finding to the exact moment in a YouTube video."
            }
          },
          {
            "@type": "Question",
            "name": "Does Stale Step Finder use AI?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. It matches text using TF-IDF scoring for doc relevance and term-overlap for confidence. No AI API is called. A person should verify every finding."
            }
          },
          {
            "@type": "Question",
            "name": "What caption formats does Stale Step Finder accept?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Stale Step Finder accepts .srt and .vtt files, or paste captions directly. It also fetches captions from a YouTube URL automatically using a Cloudflare Worker proxy."
            }
          },
          {
            "@type": "Question",
            "name": "Does Stale Step Finder require a Cloudflare Worker?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "A Cloudflare Worker is only required for the YouTube auto-fetch and Public URL features. The GitHub and Paste modes work entirely without it."
            }
          }
        ]
      }
---

**Stale Step Finder flags the timestamps in a tutorial video where a step no longer matches your current documentation.** It is free, runs in your browser, and has no ongoing cost.

:::tip Try it now

Paste captions and docs, select **Run check**, and get a timestamped list of every outdated step. No sign-up, no server.

<a href="/writing-portfolio/tools/video-doc-checker.html">Open Stale Step Finder →</a>

:::

## The problem

Docs are easy to update when a product changes. Tutorial videos are not. An outdated step name can stay in a video long after the doc is corrected. Developers following the video in good faith hit a step that no longer exists, and assume the product is broken. The bug is invisible in the docs. Only the video is stale.

## What it does

Stale Step Finder compares the text in your video captions against two versions of a doc: the version at the time of recording and the current version. It looks for names written in **bold** or `code` that were removed between those two versions and searches the captions for any match. Each match becomes a finding with a timestamp link, a suggested replacement, and a confidence rating.

**Captions source (choose one):**
- **YouTube URL** — auto-fetches captions via a Cloudflare Worker (works for videos with manually uploaded captions)
- **Manual** — upload a `.srt` or `.vtt` file, or paste captions directly

**Docs source (choose one):**
- **GitHub** — paste a public repo URL; the tool fetches the commit history, auto-discovers relevant docs using TF-IDF scoring, and checks only those docs
- **Public URL** — paste one or more doc page URLs; the tool fetches each page and uses the Wayback Machine to retrieve the version from around the recording date
- **Paste** — paste old and new doc text directly

**Output:**
- Dashboard showing total findings by confidence (High, Medium, Low)
- Identified docs panel listing every doc matched and how many terms it shared with the captions
- Per-finding diff view: removed name, suggested replacement, caption excerpt with the term highlighted
- Status selector per finding (To review, Needs re-recording, False alarm)
- CSV and Markdown export

## Real-life example

A payments team recorded a tutorial in January. By March, **Create Payment** became **New Payment** and the **Confirm** button became **Authorize**.

The tool output:

| Timestamp | Caption | Removed name | Suggested replacement | Confidence |
|---|---|---|---|---|
| 00:02:15 | Click Create Payment to start… | Create Payment | New Payment | High |
| 00:03:44 | …hit the Confirm button… | Confirm | Authorize | High |

The reviewer marks the first finding as **Needs re-recording** and the second as a **False alarm** (the video already shows the Authorize button visually). The CSV becomes a ready-made ticket description.

## FAQ

**What does Stale Step Finder do?**
It compares video captions with old and new documentation to flag timestamps where the captions mention names your docs no longer use. It suggests replacement names and links each finding to the exact moment in a YouTube video.

**Does it use AI?**
No. It matches text using TF-IDF scoring and term overlap. No AI API is called. A person should verify every finding.

**What caption formats does it accept?**
`.srt` and `.vtt` files, or paste directly. It also auto-fetches captions from a YouTube URL via a Cloudflare Worker.

**Can it read my GitHub docs folder?**
Yes. Paste a public GitHub repo URL. The tool fetches the file tree and uses TF-IDF scoring to identify which docs are relevant to the video, then checks only those.

**Does it require a Cloudflare Worker?**
Only for the YouTube auto-fetch and Public URL features. The GitHub and Paste modes work in the browser without it.

**Is there a cost?**
No ongoing cost. The Cloudflare Worker runs on the free tier (100k requests/day). No AI API is used.

**Can it detect visual or screen changes?**
No. It reads captions text only. It cannot see the screen or detect changes that were never narrated.
