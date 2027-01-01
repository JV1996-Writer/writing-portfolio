---
title: "Stale Step Finder"
description: "A free browser tool that flags timestamps in video captions that mention names your docs no longer use. v2 adds YouTube auto-fetch, public URL support via Wayback Machine, and auto-discovery of relevant docs from a GitHub repo."
keywords: [stale step finder, video documentation, tutorial drift, caption checker, documentation tool, technical writing, cloudflare worker]
tags: [Tools, Documentation Engineering, Video Docs]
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
              "text": "No. The current version matches text only using TF-IDF scoring for doc relevance and term-overlap for confidence. It does not use an AI API. A person should check every finding."
            }
          },
          {
            "@type": "Question",
            "name": "What caption formats does Stale Step Finder accept?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Stale Step Finder accepts .srt and .vtt caption files, or paste captions directly. v2 also fetches captions automatically from a YouTube URL using a Cloudflare Worker proxy."
            }
          },
          {
            "@type": "Question",
            "name": "Can Stale Step Finder read my GitHub docs folder?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Paste a public GitHub repo or docs folder link and the recording date. The tool fetches the file tree, identifies which docs are relevant to the video using TF-IDF scoring, and checks only those docs."
            }
          },
          {
            "@type": "Question",
            "name": "Does Stale Step Finder require a Cloudflare Worker?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "A Cloudflare Worker is only required for the YouTube auto-fetch and Public URL features. The GitHub and Paste modes work entirely without it. The Worker runs on Cloudflare's free tier at 100,000 requests per day."
            }
          },
          {
            "@type": "Question",
            "name": "What is the cost to run Stale Step Finder?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Zero ongoing cost. The tool runs in the browser with no server. The optional Cloudflare Worker uses the free tier (100k requests/day). No AI API is called, so there are no per-run charges."
            }
          }
        ]
      }
---

**Stale Step Finder flags the timestamps in a tutorial video that mention names your docs no longer use.** It is free, runs in your browser, and has no ongoing cost.

:::tip Try it in under a minute

Paste your captions and docs, select **Run check**, and get a timestamped list of every outdated step. No sign-up, no server.

<a href="/writing-portfolio/tools/video-doc-checker.html">Open Stale Step Finder →</a>

:::

## The problem

Docs are easy to edit when a product changes. Videos are not, so an outdated step can stay in a video long after the doc is fixed.

## What it does

**v2 capabilities:**

- Fetches captions directly from a YouTube URL (requires Cloudflare Worker)
- Compares video captions with old and new docs
- Reads a public GitHub repo and auto-discovers which docs relate to the video using TF-IDF scoring
- Fetches a public doc page URL and uses the Wayback Machine to retrieve the version from around the recording date (requires Cloudflare Worker)
- Suggests a replacement name, such as "Add New" for "Create Report"
- Shows an "Identified docs" panel listing every doc that was matched and how many terms it shared with the captions
- Links each finding to that exact moment in a YouTube video
- Lets you mark findings and download a CSV or Markdown report

## How to use it

1. Choose a captions source: paste a **YouTube URL** (auto-fetch) or upload a `.srt` / `.vtt` file.
2. Choose a docs source: **GitHub** repo URL, a **public URL**, or **Paste** old and new docs manually.
3. For GitHub and public URL, add the date the video was recorded.
4. Select **Run check**.
5. Review each finding, then download the report.

## How it was built

The build started from the documentation problem and worked outward to what the tool should do. Claude, an AI assistant, wrote the code based on that specification. The result is a single HTML page with JavaScript, plus an optional Cloudflare Worker for CORS proxying. No server, no paid API.

The tool collects names written in **bold** or `code`, finds those removed since the recording date, and searches the captions for them. The GitHub option uses the repository's commit history to retrieve the older docs and TF-IDF scoring to rank relevance.

## Setting up the Cloudflare Worker

The YouTube and Public URL features require a Cloudflare Worker to bypass browser CORS restrictions. The Worker is free to deploy and runs on Cloudflare's free tier (100,000 requests per day).

### What the Worker does

- `?action=transcript&videoId=XXXXXXXXXXX` — fetches YouTube captions via the InnerTube API
- `?action=proxy&url=https://...` — proxies public URLs with SSRF protection and a 2 MB size cap

### Deployment steps

1. Install Wrangler: `npm install -g wrangler`
2. Log in: `wrangler login`
3. Copy `worker.js` from the `static/tools/` folder of this repo
4. Deploy: `wrangler deploy worker.js --name stale-step-finder`
5. Copy the deployed worker URL (e.g. `https://stale-step-finder.your-username.workers.dev`)
6. Paste the URL into the `WORKER_URL` constant at the top of `video-doc-checker.html`

The GitHub and Paste modes work without the Worker.

## Limits

- The tool matches text. It does not use AI to check content meaning.
- It cannot see the screen or hear the audio. Visual-only changes (button moved, UI redesigned) are not detected.
- It can miss changed steps that use the same names.
- Large repos can be slow or reach GitHub's unauthenticated rate limit (60 requests/hour).
- Public URL fetching requires the Worker. Sites that block automated requests will fail.
- Docs behind authentication cannot be fetched. Use the Paste mode for those.
- The Wayback Machine may not have a snapshot close to the recording date for newer or low-traffic sites.

A person should check every finding.

## Real-life example

### The scenario

A payments product team recorded a tutorial video in January. The docs at the time used **Create Payment** and the **Confirm** button. By March, both names had changed: **Create Payment** became **New Payment**, and **Confirm** became **Authorize**.

The video caption file contains:

```
1
00:02:15,000 --> 00:02:21,000
Click Create Payment to start, then fill in the amount and currency.

2
00:03:44,000 --> 00:03:49,000
When you are ready, hit the Confirm button to process the transaction.
```

The docs at recording time contained:

```
1. Open **Payments**.
2. Click **Create Payment** and fill in the amount and currency.
3. Review the details, then click **Confirm** to process the transaction.
```

The current docs contain:

```
1. Open **Payments**.
2. Click **New Payment** and fill in the amount and currency.
3. Review the details, then click **Authorize** to process the transaction.
```

### What the tool outputs

| Timestamp | Caption | Removed name | Suggested replacement | Confidence |
|---|---|---|---|---|
| 00:02:15 | Click Create Payment to start… | Create Payment | New Payment | High |
| 00:03:44 | …hit the Confirm button… | Confirm | Authorize | High |

Both findings are high confidence because the names are multi-word and the surrounding context words (Payments, amount, currency) overlap between the old doc and the caption.

The reviewer marks the first finding as **Needs re-recording** and the second as a **False alarm** (the transcript says "hit the Confirm button" but the button visually shown in the video already says Authorize). The dashboard updates immediately. Downloading the CSV gives the team a ready-made ticket description.

### Why this matters

A developer watching that video in April would follow the wrong step name and assume the product is broken. The bug is invisible in the docs. Only the video is stale, and Stale Step Finder surfaces these gaps before viewers find them.

## What is next

The next step is to gather feedback from real usage, then explore a local AI model that can catch changes in meaning rather than just name changes.

---

## FAQ

**What does Stale Step Finder do?**
Stale Step Finder compares video captions with old and new documentation to flag timestamps where the captions mention names your docs no longer use. It suggests replacement names and links each finding to the exact moment in a YouTube video.

**Does it use AI?**
No. The current version matches text only using TF-IDF scoring and term overlap. No AI API is called. A person should check every finding.

**What caption formats does it accept?**
`.srt` and `.vtt` files, or paste directly. v2 also auto-fetches captions from a YouTube URL via a Cloudflare Worker.

**Can it read my GitHub docs folder?**
Yes. Paste a public GitHub repo URL and the recording date. The tool fetches the file tree and uses TF-IDF scoring to identify which docs are relevant to the video, then checks only those.

**Does it require a Cloudflare Worker?**
Only for the YouTube auto-fetch and Public URL features. The GitHub and Paste modes work entirely in the browser without it.

**Is there a cost?**
No ongoing cost. The browser tool has no server. The Cloudflare Worker runs on the free tier (100k requests/day). No AI API is used, so there are no per-run charges.

**Can it detect visual or screen changes?**
No. The tool only reads captions text. It cannot see the screen, read UI screenshots, or detect changes that were never narrated.
