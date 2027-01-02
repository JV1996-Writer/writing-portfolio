/**
 * Stale Step Finder — Cloudflare Worker v2
 *
 * Actions:
 *   GET  ?action=transcript&videoId=XXXXXXXXXXX  — fetch YouTube captions via InnerTube
 *   GET  ?action=proxy&url=https://...           — CORS proxy for public URLs (max 2 MB)
 *   POST ?action=transcribe                      — Whisper AI transcription (audio/video file, max 25 MB)
 *   POST ?action=ai-check                        — Llama 3 semantic doc-vs-captions comparison
 *
 * Deploy:
 *   wrangler deploy   (reads wrangler.toml at repo root)
 *
 * Bindings required:
 *   AI — Workers AI binding (configured in wrangler.toml via [ai])
 *
 * Free tier:
 *   100,000 requests / day (Workers)
 *   10,000 neurons / day  (Workers AI — ~2–5 full AI checks)
 *
 * Security:
 *   Requests are restricted to origins in ALLOWED_ORIGINS.
 *   SSRF protection blocks private IPs and cloud metadata endpoints.
 *   The AI binding key never leaves Cloudflare infrastructure.
 */

const ALLOWED_ORIGINS = [
  'https://jv1996-writer.github.io',
  'http://localhost:3000',
  'http://localhost:3001',
];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const referer = request.headers.get('Referer') || '';

    if (request.method === 'OPTIONS') {
      return corsOk('', 204);
    }

    const allowed = ALLOWED_ORIGINS.some(o => origin.startsWith(o) || referer.startsWith(o));
    if (!allowed) {
      return corsJson({ error: 'Requests are only accepted from the Stale Step Finder portfolio tool.' }, 403);
    }

    const url = new URL(request.url);
    const action = url.searchParams.get('action');

    try {
      if (action === 'transcript') {
        return await handleTranscript(url.searchParams.get('videoId') || '');
      }
      if (action === 'proxy') {
        return await handleProxy(url.searchParams.get('url') || '');
      }
      if (action === 'transcribe') {
        return await handleTranscribe(request, env);
      }
      if (action === 'ai-check') {
        return await handleAiCheck(request, env);
      }
      return corsJson({ error: 'Unknown action. Use transcript, proxy, transcribe, or ai-check.' }, 400);
    } catch (e) {
      return corsJson({ error: e.message }, 500);
    }
  }
};

/* ── YouTube transcript ──────────────────────────────────── */
async function handleTranscript(videoId) {
  if (!videoId || !/^[\w-]{11}$/.test(videoId)) {
    return corsJson({ error: 'Invalid video ID.' }, 400);
  }

  const pageRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
  });

  if (!pageRes.ok) {
    throw new Error(`YouTube returned ${pageRes.status}. The video may be private or unavailable.`);
  }

  const html = await pageRes.text();

  const setCookies = pageRes.headers.getSetCookie?.() ?? [];
  const cookieHeader = setCookies.map(c => c.split(';')[0]).join('; ');

  const marker = 'ytInitialPlayerResponse = ';
  const markerIdx = html.indexOf(marker);
  if (markerIdx === -1) {
    throw new Error('Could not parse the YouTube page. Try again or upload a caption file instead.');
  }

  const start = html.indexOf('{', markerIdx);
  let depth = 0, end = start;
  for (; end < html.length; end++) {
    if (html[end] === '{') depth++;
    else if (html[end] === '}') { depth--; if (depth === 0) break; }
  }

  let playerResponse;
  try {
    playerResponse = JSON.parse(html.slice(start, end + 1));
  } catch {
    throw new Error('Could not parse YouTube player data. Try again.');
  }

  const tracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  if (!tracks?.length) {
    throw new Error('No captions found for this video. The video may not have captions enabled.');
  }

  const track = tracks.find(t => t.languageCode === 'en') ||
                tracks.find(t => t.languageCode?.startsWith('en')) ||
                tracks[0];

  const captionUrl = track.baseUrl + '&fmt=vtt';
  const capHeaders = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': `https://www.youtube.com/watch?v=${videoId}`,
  };
  if (cookieHeader) capHeaders['Cookie'] = cookieHeader;

  const capRes = await fetch(captionUrl, { headers: capHeaders });
  if (!capRes.ok) throw new Error('Could not download captions from YouTube.');

  const vtt = await capRes.text();
  if (!vtt.trim()) {
    throw new Error('This video\'s captions are not accessible server-side. YouTube restricts auto-generated captions to browser clients. Use the Manual tab: on the YouTube video page, click "…" → "Show transcript", copy the text, and paste it in.');
  }

  return corsJson({ vtt, lang: track.languageCode, name: track.name?.simpleText || track.languageCode }, 200);
}

/* ── CORS proxy ──────────────────────────────────────────── */
async function handleProxy(targetUrl) {
  if (!targetUrl) return corsJson({ error: 'No URL provided.' }, 400);

  let parsed;
  try { parsed = new URL(targetUrl); }
  catch { return corsJson({ error: 'Invalid URL.' }, 400); }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return corsJson({ error: 'Only http and https URLs are allowed.' }, 403);
  }

  const host = parsed.hostname.toLowerCase();
  const blocked = ['localhost', '127.0.0.1', '0.0.0.0', '::1', '169.254.169.254', 'metadata.google.internal'];
  const privateRange = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fd[0-9a-f]{2}:)/;
  if (blocked.includes(host) || privateRange.test(host)) {
    return corsJson({ error: 'Private or loopback addresses are not allowed.' }, 403);
  }

  const upstream = await fetch(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; StaleStepFinder/2.0; +https://jv1996-writer.github.io/writing-portfolio/)',
      'Accept': 'text/html,text/plain,text/markdown,*/*',
      'Accept-Language': 'en-US,en;q=0.9'
    },
    redirect: 'follow',
    cf: { cacheTtl: 300 }
  });

  if (!upstream.ok) {
    throw new Error(`Could not fetch that URL — the server returned ${upstream.status}. Check that the URL is correct and publicly accessible.`);
  }

  const MAX_BYTES = 2 * 1024 * 1024;
  const reader = upstream.body.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      throw new Error('Response too large (>2 MB). Use the GitHub option for large doc repos.');
    }
    chunks.push(value);
  }

  const body = new Uint8Array(total);
  let pos = 0;
  for (const c of chunks) { body.set(c, pos); pos += c.byteLength; }

  const ct = upstream.headers.get('content-type') || 'text/plain';
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': ct,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=300'
    }
  });
}

/* ── Whisper transcription ───────────────────────────────── */
async function handleTranscribe(request, env) {
  if (!env?.AI) return corsJson({ error: 'AI binding not configured on this Worker.' }, 500);

  let file;
  try {
    const form = await request.formData();
    file = form.get('file');
  } catch {
    return corsJson({ error: 'Expected multipart/form-data with a "file" field.' }, 400);
  }

  if (!file) return corsJson({ error: 'No file provided.' }, 400);

  const MAX = 25 * 1024 * 1024;
  if (file.size > MAX) {
    return corsJson({ error: `File is ${(file.size / 1024 / 1024).toFixed(1)} MB. Maximum is 25 MB. Use the "Record from tab" option for longer recordings.` }, 413);
  }

  const buffer = await file.arrayBuffer();

  const result = await env.AI.run('@cf/openai/whisper', {
    audio: [...new Uint8Array(buffer)],
  });

  return corsJson({
    text: result.text || '',
    segments: result.segments || [],
  }, 200);
}

/* ── AI semantic check (Llama 3) ─────────────────────────── */
async function handleAiCheck(request, env) {
  if (!env?.AI) return corsJson({ error: 'AI binding not configured on this Worker.' }, 500);

  let body;
  try { body = await request.json(); }
  catch { return corsJson({ error: 'Expected a JSON body.' }, 400); }

  const { captions, docText, docName } = body;
  if (!captions || !docText) {
    return corsJson({ error: 'Both captions and docText are required.' }, 400);
  }

  // Truncate to stay within the context window
  const cap = captions.slice(0, 4000);
  const doc = docText.slice(0, 3000);

  const userPrompt = `You are an eLearning content auditor. Find every timestamp in the video transcript where the narrator describes a step, feature name, button label, or navigation path that no longer matches the current documentation.

CURRENT DOCUMENTATION (${docName || 'doc'}):
---
${doc}
---

VIDEO TRANSCRIPT (timestamped lines):
---
${cap}
---

Identify timestamps where what the narrator says conflicts with, is missing from, or has been renamed in the current documentation. Look for:
- Feature names or button labels that changed
- Navigation paths or menu structures that changed
- Steps that were removed, reordered, or renamed
- Any instruction that would lead a user to the wrong place today

Return a JSON array. Each item must have exactly these keys:
- "timestamp" — string, e.g. "00:02:15" (use the timestamp from the transcript line, or "unknown" if not available)
- "caption_text" — string, the exact caption line containing the issue
- "stale_element" — string, the outdated name, label, or instruction
- "current_equivalent" — string, what the current docs say instead, or "removed" if no equivalent exists
- "explanation" — string, one sentence explaining why this step is stale
- "confidence" — string, one of: "high", "medium", "low"

Return ONLY the JSON array with no other text, no markdown fences, no explanation. If nothing is stale, return [].`;

  const result = await env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
    messages: [
      { role: 'system', content: 'You are a precise documentation auditor. Return only valid JSON arrays with no markdown and no surrounding text.' },
      { role: 'user', content: userPrompt }
    ],
    max_tokens: 2048,
    temperature: 0.1,
  });

  let findings = [];
  try {
    const raw = (result.response || '').trim();
    const match = raw.match(/\[[\s\S]*\]/);
    findings = JSON.parse(match ? match[0] : raw);
    if (!Array.isArray(findings)) findings = [];
  } catch {
    findings = [];
  }

  return corsJson({ findings, docName: docName || '' }, 200);
}

/* ── Shared helpers ──────────────────────────────────────── */
function corsJson(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}

function corsOk(body, status) {
  return new Response(body, {
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}
