---
title: "Stale Step Finder: checking tutorial videos against docs"
description: A free browser tool that flags timestamps in video captions that mention names your docs no longer use. What it does, how it was built, and its limits.
keywords: [stale step finder, video documentation, tutorial drift, caption checker, documentation tool, technical writing]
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
              "text": "No. The current version matches text only. It collects names written in bold or code, finds those removed since the recording date, and searches the captions for them. A person should check every finding."
            }
          },
          {
            "@type": "Question",
            "name": "What caption formats does Stale Step Finder accept?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Stale Step Finder accepts .srt and .vtt caption files."
            }
          },
          {
            "@type": "Question",
            "name": "Can Stale Step Finder read my GitHub docs folder?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Paste a public GitHub docs folder link and the recording date, and the tool uses the repository's commit history to retrieve the older version of your docs automatically."
            }
          }
        ]
      }
---

**Stale Step Finder flags the timestamps in a tutorial video that mention names your docs no longer use.** It is free, runs in your browser, and is an early version.

[Try the tool](/tools/video-doc-checker.html)

## The problem

Docs are easy to edit when a product changes. Videos are not, so an outdated step can stay in a video long after the doc is fixed.

## What it does

- Compares video captions with old and new docs
- Reads a public GitHub docs folder and picks the changed docs the video seems to cover
- Suggests a replacement name, such as "Add New" for "Create Report"
- Links each finding to that moment in a YouTube video
- Lets you mark findings and download a CSV report

## How to use it

1. Add your captions (`.srt` or `.vtt`).
2. Paste a GitHub docs folder link and the recording date, or add the old and new docs manually.
3. Select **Run check**.
4. Review each finding, then download the report.

## How it was built

The build started from the documentation problem and worked outward to what the tool should do. Claude, an AI assistant, wrote the code based on that specification. The result is a single HTML page with JavaScript, with no server and no paid service.

The tool collects names written in **bold** or `code`, finds those removed since the recording date, and searches the captions for them. The GitHub option uses the repository's commit history to retrieve the older docs.

## Limits

- The tool matches text. It does not use AI to check content meaning.
- It cannot see the screen or hear the audio.
- It can miss changed steps that use the same names.
- Large folders can be slow or reach GitHub's request limit.

A person should check every finding.

## What is next

The next step is to gather feedback, then explore a local AI model that can catch changes in meaning rather than just name changes.

---

## FAQ

**What does Stale Step Finder do?**
Stale Step Finder compares video captions with old and new documentation to flag timestamps where the captions mention names your docs no longer use. It suggests replacement names and links each finding to the exact moment in a YouTube video.

**Does it use AI?**
No. The current version matches text only. A person should check every finding.

**What caption formats does it accept?**
`.srt` and `.vtt` files.

**Can it read my GitHub docs folder?**
Yes. Paste a public GitHub docs folder link and the recording date, and the tool uses the repository's commit history to retrieve the older version of your docs automatically.

**Is there a cost?**
No. The tool runs entirely in your browser with no server and no paid service.
