---
title: "Architecture"
description: "How Stale Step Finder is built: a single-page browser app with an optional Cloudflare Worker for CORS proxying. Covers the data flow, TF-IDF scoring, and Wayback Machine integration."
keywords: [stale step finder architecture, cloudflare worker, tfidf, wayback machine, youtube captions, github api, browser tool]
tags: [Tools, Documentation Engineering]
sidebar_position: 3
custom_edit_url: null
---

**Stale Step Finder is a single HTML file with JavaScript running entirely in the browser. An optional Cloudflare Worker handles two tasks that require a server: fetching YouTube captions and proxying public URLs past CORS restrictions.**

---

## System diagram

```mermaid
flowchart TD
    subgraph Browser["Browser (video-doc-checker.html)"]
        UI["Input panel\n(captions + docs source)"]
        Engine["Check engine\nterms() · check() · confidence()"]
        TF["TF-IDF scoring\nDoc relevance ranking"]
        Output["Results panel\nFindings · Dashboard · Export"]
    end

    subgraph Worker["Cloudflare Worker (optional)"]
        TXN["?action=transcript\nYouTube page scrape\n+ caption fetch"]
        PROXY["?action=proxy\nCORS proxy\nSSRF-protected · 2 MB cap"]
    end

    subgraph External["External services"]
        YT["YouTube\nyoutu.be"]
        GH["GitHub API\napi.github.com · raw.githubusercontent.com"]
        WB["Wayback Machine\narchive.org/wayback"]
        DocSite["Public doc site\nany https URL"]
    end

    UI -->|"YouTube URL tab"| Worker
    UI -->|"GitHub tab"| GH
    UI -->|"Public URL tab"| Worker

    Worker --> TXN --> YT
    Worker --> PROXY --> DocSite
    PROXY -->|"Wayback snapshot URL"| WB

    GH -->|"commit history + file trees"| TF
    TF -->|"relevant docs only"| Engine
    Engine --> Output
```

---

## Components

### Browser app (video-doc-checker.html)

A single static HTML file with no build step and no external dependencies beyond what the browser provides. All logic runs client-side.

| Function | What it does |
|---|---|
| `cues(s)` | Parses `.srt` / `.vtt` text into an array of `{at, text}` cue objects |
| `terms(d)` | Extracts names written in `**bold**` or `` `code` `` from a Markdown doc |
| `tfidf(docText, queryText)` | Scores a doc against caption text to rank relevance |
| `check(cues, docs)` | Finds removed names that appear in the captions, returns findings sorted by confidence |
| `confidence(term, captionText, oldDoc)` | Rates each finding High, Medium, or Low using term length and context-word overlap |
| `suggest(term, oldDoc, newDoc, added)` | Picks the most likely replacement name from the new doc using Jaccard similarity |
| `fromRepo(url, date, cues)` | GitHub mode: fetches commit history, builds two file trees, scores each changed doc, fetches and checks only relevant ones |
| `fromPublicUrl(urls, date)` | Public URL mode: fetches current page and Wayback snapshot for each URL in parallel |
| `fetchTranscript(videoUrl)` | YouTube mode: calls the Worker transcript endpoint |

### Cloudflare Worker (worker.js)

A lightweight proxy deployed on Cloudflare's free tier (100,000 requests per day). It handles two browser restrictions:

- **CORS** — browsers block cross-origin requests to YouTube and arbitrary doc sites
- **YouTube server-side access** — fetching captions from `youtube.com` requires browser-like headers and session cookies, which the Worker can send

The Worker is not required for GitHub or Paste modes. Those use public APIs and text respectively, and both work without any proxy.

**Endpoints:**

| Endpoint | Purpose |
|---|---|
| `?action=transcript&videoId=XXXXXXXXXXX` | Fetches the YouTube watch page, parses `ytInitialPlayerResponse` to find caption track URLs, then downloads the VTT caption file with session cookies |
| `?action=proxy&url=https://...` | Proxies any public HTTPS URL with a 2 MB size cap and a 5-minute Cloudflare edge cache |

**Security measures in the Worker:**

- **Origin check** — requests are rejected unless `Origin` or `Referer` matches the portfolio domain or localhost
- **SSRF protection** — `localhost`, `127.0.0.1`, private IP ranges (`10.x`, `192.168.x`, `172.16–31.x`), and cloud metadata endpoints (`169.254.169.254`) are blocked
- **Protocol check** — only `http:` and `https:` are accepted; `file://`, `ftp://`, and internal schemes are rejected
- **Size cap** — responses larger than 2 MB are aborted

---

## Data flows by mode

### GitHub mode

```
1. Browser → GitHub API: GET /repos/{owner}/{repo}/commits?until={date}&per_page=1
   → returns the last commit SHA before the recording date

2. Browser → GitHub API: GET /git/trees/{oldSha}?recursive=1
                          GET /git/trees/HEAD?recursive=1
   → returns two full file trees (old snapshot and current)

3. For each changed .md/.mdx file:
   Browser → raw.githubusercontent.com: GET /{owner}/{repo}/{oldSha}/{path}
   → downloads the old version

4. TF-IDF scores each doc against the joined caption text
   Docs below threshold (score < 0.0008 and < 2 term hits) are skipped

5. For relevant docs: Browser → raw.githubusercontent.com: GET /{path} (current)

6. check() runs against each relevant doc batch, results stream to the output panel
```

### Public URL mode

```
1. Browser → Worker proxy: GET ?action=proxy&url={currentUrl}
   → returns current page text

2. Browser → Wayback Machine: GET /wayback/available?url={url}&timestamp={YYYYMMDD}
   → returns closest archived snapshot URL

3. Browser → Worker proxy: GET ?action=proxy&url={snapUrl}
   → returns archived page text

4. check() runs on the doc pair (old = archived, now = current)

Steps 1–3 run in parallel for all URLs entered in the Public URL tab.
```

### YouTube transcript mode

```
1. Browser → Worker: GET ?action=transcript&videoId={id}

2. Worker → youtube.com: GET /watch?v={id}  (with browser-like User-Agent)
   → parses ytInitialPlayerResponse JSON using balanced-brace extraction
   → finds captionTracks[].baseUrl for the English track

3. Worker → YouTube caption CDN: GET {baseUrl}&fmt=vtt  (with session cookies)
   → returns VTT text

4. Worker → Browser: { vtt, lang, name }

5. Browser: cues() parses VTT into timestamped cue objects
```

---

## Name extraction and matching

The check engine extracts names using a single regular expression:

```js
const terms = d => new Map(
  [...d.matchAll(/\*\*([^*\n]+)\*\*|`([^`\n]+)`/g)]
    .map(m => (m[1] || m[2]).trim().replace(/[.:,]$/, ''))
    .filter(t => t.length > 1)
    .map(t => [t.toLowerCase(), t])
);
```

It builds two term maps: one for the old doc and one for the current doc. Any term in the old map that is absent from the current map is a candidate for a stale mention.

Matching in the captions uses a Unicode-aware word-boundary regex:

```js
const rx = t => new RegExp(
  '(?<![\\p{L}\\p{N}])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ +/g, '\\s+') + '(?![\\p{L}\\p{N}])',
  'iu'
);
```

This prevents partial-word false positives while handling multi-word names and minor whitespace differences.

---

## Confidence rating

Each finding is rated using two signals:

| Signal | Weight |
|---|---|
| Term length (number of words) | 50% |
| Context-word overlap between doc line and caption | 50% |

A two-word term with strong context overlap scores High. A single-word term with no overlapping context words scores Low.

Ratings map to raw scores as:
- **High** — raw score ≥ 0.55, or the term is two or more words
- **Medium** — raw score 0.25–0.54
- **Low** — raw score below 0.25

---

## FAQ

**Why a single HTML file instead of a React app?**
A single file can be served from a GitHub Pages `static/` folder without a build step. It deploys instantly, has no npm dependencies to maintain, and loads faster for a tool that runs infrequently.

**Why Cloudflare Workers instead of a Node.js server?**
The free tier handles 100,000 requests per day with no cold start penalty. There is no server to provision, no SSL certificate to manage, and no infrastructure cost. For a personal portfolio tool, this is the right tier.

**Why TF-IDF for doc relevance instead of keyword matching?**
Keyword matching treats all words equally. TF-IDF down-weights common words (like "the", "click", "open") and up-weights words that appear frequently in the doc but rarely in general. This surfaces docs that specifically cover the product area the video is about.

**Why Wayback Machine for Public URL mode instead of just the current page?**
Comparing the current doc against itself finds nothing. The check needs two versions: the doc as it was when the video was recorded, and the doc as it is now. The Wayback Machine is the only publicly available archive that covers arbitrary doc URLs.
