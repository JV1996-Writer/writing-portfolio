---
title: "How to use Stale Step Finder"
description: "Step-by-step guide to running Stale Step Finder: choosing a captions source, choosing a docs source, reading the results, and exporting a report."
keywords: [stale step finder, how to use, caption checker, video documentation, tutorial, srt, vtt, github docs, wayback machine]
tags: [Tools, Documentation Engineering]
sidebar_position: 2
custom_edit_url: null
---

**Run Stale Step Finder in four steps: add captions, add a docs source, run the check, review the findings.**

<a href="/writing-portfolio/tools/video-doc-checker.html">Open Stale Step Finder →</a>

---

## Step 1: Add captions

Choose one of two captions sources.

### YouTube URL (auto-fetch)

1. Switch to the **YouTube URL** tab in Section 1.
2. Paste the full YouTube video URL, for example `https://www.youtube.com/watch?v=XXXXXXXXXXX`.
3. The tool fetches captions automatically via the Cloudflare Worker.

:::note When auto-fetch works

This only works for videos with manually uploaded captions. YouTube restricts server-side access to auto-generated (ASR) captions. If auto-fetch fails, download the transcript from YouTube ("…" > "Show transcript") and use the Manual tab instead.

:::

### Manual (.srt / .vtt)

1. Stay on the **Manual** tab (the default).
2. Upload a `.srt` or `.vtt` file, or paste the caption text directly.
3. Optionally expand **Add YouTube link for clickable timestamps** and paste the video URL. This makes every timestamp in the results a clickable link to that exact moment in the video.

**How to get a caption file from YouTube:**
- Open the video on YouTube.
- Click **"…"** below the video, then **"Show transcript"**.
- Copy the full transcript and paste it into the text area. (The tool accepts YouTube transcript text as well as standard `.srt`/`.vtt` format.)

---

## Step 2: Choose a docs source

### GitHub

Use this when your docs are in a public GitHub repo.

1. Switch to the **GitHub** tab.
2. Paste the repo URL or a subfolder URL, for example:
   - `https://github.com/owner/repo`
   - `https://github.com/owner/repo/tree/main/docs`
3. Add the recording date (optional). Without a date, the tool checks changes from the last 12 months.
4. The tool fetches the commit history, builds two snapshots (then and now), and uses TF-IDF scoring to identify which docs overlap with the video content. Only relevant docs are checked.

### Public URL

Use this when your docs are published at a public URL and your docs site has been indexed by the Wayback Machine.

1. Switch to the **Public URL** tab.
2. Paste one or more doc page URLs. Click **Add another URL** to add more rows.
3. Add the recording date (optional). Without a date, the tool uses the most recent Wayback Machine snapshot.
4. The tool fetches the current page and the archived snapshot for each URL in parallel.

:::note Wayback Machine dependency

The Public URL feature works best for docs that have been around for at least a few months and are indexed by the Wayback Machine. New or low-traffic sites may not have a usable snapshot. If no snapshot is found, the tool notes this in the results.

:::

### Paste

Use this when you have the doc text available and want the fastest path.

1. Switch to the **Paste** tab.
2. Paste the doc text **at the time of recording** in the first field.
3. Paste the **current doc text** in the second field.
4. Both fields accept Markdown. Names in `**bold**` and `` `code` `` are extracted.

---

## Step 3: Run the check

Click **Run check**. A progress indicator shows what the tool is doing. For large GitHub repos, this can take 20–60 seconds as the tool fetches files in batches of 10.

---

## Step 4: Review the results

The results panel shows:

- **Dashboard** — total findings, breakdown by confidence (High, Medium, Low), and counts by status.
- **Identified docs** (GitHub and Public URL modes) — a collapsible list of every doc matched and how many terms it shared with the captions.
- **Findings** — one card per stale timestamp, sorted by confidence then timestamp.

Each finding card shows:
- **Timestamp** — links to that exact moment in YouTube if a video URL was provided.
- **Confidence badge** — High, Medium, or Low.
- **Caption excerpt** — the caption text with the removed name highlighted.
- **Diff view** — the removed name on the left, suggested replacement (if found) on the right.
- **Status selector** — mark each finding as **To review**, **Needs re-recording**, or **False alarm**.

Change the status on any finding and the dashboard updates immediately.

---

## Step 5: Export the report

Use the **CSV** or **Markdown** buttons in the dashboard to download a report.

- **CSV** — one row per finding, ready to paste into a ticket or spreadsheet.
- **Markdown** — grouped by confidence level, formatted for a GitHub issue or Slack message.

The report includes timestamp, caption text, removed name, suggested replacement, doc link, confidence, and status.

---

## FAQ

**Do I need to provide a recording date?**
No. The recording date is optional in both GitHub and Public URL modes. Without one, GitHub defaults to the last 12 months and Public URL uses the most recent Wayback Machine snapshot. Adding a date narrows the comparison to the exact window between recording and now.

**The auto-fetch failed. What do I do?**
Switch to the Manual tab. On YouTube, click "…" > "Show transcript", copy the text, and paste it in. The transcript text format (with timestamps on separate lines) works directly.

**No findings were returned. Does that mean the video is fine?**
Not necessarily. The tool only detects names written in bold or code that were removed from the docs. It cannot detect steps that changed meaning while keeping the same name, or visual-only changes that were never narrated.

**Can I check a private GitHub repo?**
No. The tool uses the unauthenticated GitHub API. Only public repos are supported.
