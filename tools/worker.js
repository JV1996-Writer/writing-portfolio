/**
 * Stale Step Finder — Cloudflare Worker
 *
 * Handles two actions:
 *   ?action=transcript&videoId=XXXXXXXXXXX  — fetch YouTube captions via InnerTube API
 *   ?action=proxy&url=https://...           — CORS proxy for public URLs (max 2 MB)
 *
 * Deploy:
 *   1. Install Wrangler: npm install -g wrangler
 *   2. wrangler login
 *   3. wrangler deploy worker.js --name stale-step-finder
 *
 * Free tier: 100,000 requests / day — enough for personal portfolio use.
 *
 * Security:
 *   Requests are restricted to origins in ALLOWED_ORIGINS below.
 *   This prevents casual abuse of the proxy by third parties who find
 *   the Worker URL in the tool's source code. The Referer header can be
 *   spoofed in server-to-server calls, so this is not a hard security
 *   boundary — it raises the bar for casual/automated misuse rather than
 *   blocking a determined attacker. The SSRF protection in handleProxy
 *   is the actual hard limit on what the proxy can reach.
 */

const ALLOWED_ORIGINS = [
  'https://jv1996-writer.github.io',
  'http://localhost:3000',
  'http://localhost:3001',
];

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    const referer = request.headers.get('Referer') || '';

    // Allow preflight from any origin so the browser CORS handshake works,
    // then validate the actual request below.
    if (request.method === 'OPTIONS') {
      return corsOk('', 204);
    }

    // Check that the request comes from the portfolio domain or localhost.
    // We check both Origin (set by browsers on cross-origin XHR/fetch) and
    // Referer (fallback for environments that don't send Origin).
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
      return corsJson({ error: 'Unknown action. Use ?action=transcript or ?action=proxy.' }, 400);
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

  // Fetch the video page directly — more reliable than the InnerTube API
  // which blocks unauthenticated requests for many videos.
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

  // Carry cookies from the page response into the caption fetch —
  // YouTube session cookies (YSC, VISITOR_INFO1_LIVE) are required.
  const setCookies = pageRes.headers.getSetCookie?.() ?? [];
  const cookieHeader = setCookies
    .map(c => c.split(';')[0])   // keep only name=value, drop Secure/SameSite etc.
    .join('; ');

  // Extract ytInitialPlayerResponse using balanced-brace parsing
  const marker = 'ytInitialPlayerResponse = ';
  const markerIdx = html.indexOf(marker);
  if (markerIdx === -1) {
    throw new Error('Could not parse the YouTube page. Try again or upload a .srt file instead.');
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

  // Prefer English, fall back to first available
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

  return corsJson({
    vtt,
    lang: track.languageCode,
    name: track.name?.simpleText || track.languageCode
  }, 200);
}

/* ── CORS proxy ──────────────────────────────────────────── */
async function handleProxy(targetUrl) {
  if (!targetUrl) return corsJson({ error: 'No URL provided.' }, 400);

  let parsed;
  try { parsed = new URL(targetUrl); }
  catch { return corsJson({ error: 'Invalid URL.' }, 400); }

  // Only allow http/https
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return corsJson({ error: 'Only http and https URLs are allowed.' }, 403);
  }

  // SSRF protection — block private / loopback addresses
  const host = parsed.hostname.toLowerCase();
  const blocked = ['localhost', '127.0.0.1', '0.0.0.0', '::1', '169.254.169.254', 'metadata.google.internal'];
  const privateRange = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fd[0-9a-f]{2}:)/;
  if (blocked.includes(host) || privateRange.test(host)) {
    return corsJson({ error: 'Private or loopback addresses are not allowed.' }, 403);
  }

  const upstream = await fetch(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; StaleStepFinder/1.0; +https://jv1996-writer.github.io/writing-portfolio/)',
      'Accept': 'text/html,text/plain,text/markdown,*/*',
      'Accept-Language': 'en-US,en;q=0.9'
    },
    redirect: 'follow',
    cf: { cacheTtl: 300 } // 5-minute Cloudflare edge cache
  });

  // Stream with a 2 MB hard cap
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

/* ── Shared helpers ──────────────────────────────────────── */
function corsJson(obj, status) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}

function corsOk(body, status) {
  return new Response(body, {
    status,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}
