---
title: "How it was built"
description: "The build process behind Stale Step Finder: problem framing, tool choices, backend services, and the decisions made along the way."
keywords: [stale step finder build, cloudflare worker, youtube captions, innertube api, tfidf javascript, wayback machine api, github api docs]
tags: [Tools, Documentation Engineering]
sidebar_position: 4
custom_edit_url: null
---

**Stale Step Finder started from the problem — not the technology. The tooling followed from what the problem required.**

---

## The starting point

Tutorial videos become stale the moment a product changes. A renamed button, a restructured navigation menu, or a reworded step in the docs means a developer watching the video is following instructions for a product that no longer exists. Finding these gaps manually means watching every video and checking it against the current docs. That scales to zero.

The design question was: what is the minimum reliable signal that tells you a video is stale without watching it? The answer: names. Docs record names in bold and code formatting. If a name is removed from the docs after a video was recorded, and that name appears in the captions, the video is stale at that timestamp.

This led directly to the tool's architecture: extract names from docs, compare two versions, search the captions for removed names.

---

## What was built

**v1 (Paste mode only):**
- Single HTML file, no build step, no dependencies
- Extracted bold and code names from pasted Markdown
- Parsed `.srt` and `.vtt` captions
- Matched removed names against caption text using word-boundary regex
- Confidence scoring based on term length and context-word overlap
- CSV and Markdown export

**v2 additions:**
- Cloudflare Worker for YouTube caption fetch and CORS proxy
- GitHub mode with commit history and TF-IDF doc relevance scoring
- Public URL mode with Wayback Machine integration and multi-URL support
- Recording date made optional (defaults to last 12 months for GitHub, most recent snapshot for Public URL)
- Identified docs panel showing which docs were matched and by how many terms
- Live streaming of results as GitHub docs are fetched in batches

---

## Backend services used

### GitHub API (unauthenticated)

GitHub's REST API provides all the data the tool needs without an API key:

- `GET /repos/{owner}/{repo}/commits?sha={branch}&until={date}&per_page=1` — find the commit SHA closest to the recording date
- `GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1` — get the full file tree at a given commit
- `GET raw.githubusercontent.com/{owner}/{repo}/{ref}/{path}` — download raw file content

The unauthenticated rate limit is 60 requests per hour per IP. For large repos with hundreds of changed files, this can be reached. The tool caps at 300 files and batches requests 10 at a time to reduce the likelihood of hitting the limit.

### Wayback Machine API

The Internet Archive provides a simple JSON endpoint:

```
GET https://archive.org/wayback/available?url={url}&timestamp={YYYYMMDD}
```

If a snapshot exists near the requested date, the response returns the archived URL. If `timestamp` is omitted, it returns the most recent snapshot. The tool then proxies the archived URL through the Cloudflare Worker to retrieve the page text.

### YouTube (via Cloudflare Worker)

YouTube does not provide a public caption API for unauthenticated use. The InnerTube API (YouTube's internal client API) returns `LOGIN_REQUIRED` or `UNPLAYABLE` for most videos when called from a server context. The approach used here:

1. Fetch the YouTube watch page with a browser-like `User-Agent` header
2. Parse the embedded `ytInitialPlayerResponse` JSON using balanced-brace extraction (not a full JSON parser — the response is too large)
3. Extract `captionTracks[].baseUrl` from the parsed data
4. Fetch the VTT caption file using the same session cookies returned by the watch page

This approach works for videos with manually uploaded captions. YouTube deliberately blocks server-side fetching of auto-generated (ASR) captions, returning an empty file even with valid session cookies. This is a YouTube restriction, not a bug in the tool.

---

## Key technical decisions

### Why word-boundary matching instead of substring matching

`Create Report` should not match `Create Reports`. The tool uses a Unicode-aware regex with lookaheads and lookbehinds for Unicode letter and number characters (`\p{L}`, `\p{N}`). This prevents partial-word false positives while still handling multi-word names where spacing might vary slightly in captions.

### Why TF-IDF for doc selection in GitHub mode

A repo can have hundreds of changed docs over 12 months. Checking all of them against a 5-minute video would be slow and produce noise. TF-IDF scoring ranks each doc by how well its vocabulary overlaps with the captions. A doc about payment processing scores higher against a payments tutorial than a doc about user management would. The tool skips docs below a threshold (score < 0.0008 and fewer than 2 term hits), which filters out incidental mentions.

### Why streaming results during GitHub fetch

GitHub mode fetches docs in batches of 10. Rather than waiting for all batches to complete before showing results, the tool calls `renderResults()` after each batch. This gives immediate feedback on a long operation and lets the reviewer start triaging findings while later batches are still loading.

### Why the Cloudflare Worker uses balanced-brace parsing

The `ytInitialPlayerResponse` object embedded in the YouTube page source is a large, deeply nested JSON blob. Using `JSON.parse` on the full page HTML would fail. Instead, the Worker finds the start of the object by searching for `ytInitialPlayerResponse = {`, then walks character by character tracking brace depth until it finds the matching closing brace. This extracts exactly the JSON object without loading the full page into a parse tree.

### Why the recording date is optional

Requiring an exact date created friction for the most common case: "I have a video that might be stale, I'm not sure when it was recorded." Without a date, the tool defaults to the last 12 months for GitHub and the most recent Wayback snapshot for Public URL. Both defaults produce useful results for most cases while keeping the exact date available for precision analysis.

### Why a single HTML file

A single file can be checked into a GitHub Pages repo and served immediately with no build pipeline. There are no npm dependencies to update, no bundle to generate, and no CI configuration to maintain. The tool runs as a file URL in development and as a static page in production. For a tool that runs infrequently and needs no server, this is the lowest-maintenance architecture available.

---

## What was not built

**AI-based meaning detection.** The tool matches text, not meaning. A renamed button discovered by looking at the screenshot would not be caught. A step that changed meaning while keeping the same name would not be caught. Adding a local AI model for semantic comparison is the logical next step.

**Authentication for private repos or docs.** The tool uses only public APIs and client-side storage. Adding OAuth would introduce a server and ongoing security maintenance. For now, private docs can be pasted directly using the Paste mode.

**Automated re-recording suggestions.** The tool flags problems. What to do about them (re-record, add an annotation, update the doc to match) is a human decision.

---

## FAQ

**Why Claude wrote the code and not a framework or template?**
The tool had specific requirements: no build step, no dependencies, a single deployable file, and a UI that matched a specific design. Describing the specification in detail and having Claude generate the code from it produced a working tool faster than finding and adapting an existing framework. The human work was in defining what the tool needed to do — the documentation problem, the confidence model, the UX for triaging findings.

**How long did it take to build?**
The Paste mode (v1) took about two sessions to specify and refine. The v2 additions (Worker, GitHub mode, Public URL, TF-IDF) were built iteratively across multiple sessions, with each feature added after the previous one was working and tested.

**What would you change?**
The TF-IDF threshold is a heuristic. It works well for docs with a mix of bold and code names, but it can miss docs that use natural language descriptions rather than formatted names. A better approach might be to check all changed docs for term hits first and use TF-IDF only to rank, not filter.
