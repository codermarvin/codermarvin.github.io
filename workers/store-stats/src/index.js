const ALLOWED_APPS = new Set(['mustardseed', 'byebyesoda', 'fsr']);
const ALLOWED_OS = new Set(['iOS', 'iPadOS', 'Android', 'macOS', 'Windows', 'Linux', 'Other']);
const ALLOWED_DEVICES = new Set(['Mobile', 'Tablet', 'Desktop', 'Other']);
const ALLOWED_SOURCES = new Set([
  'Facebook',
  'Instagram',
  'Reddit',
  'TikTok',
  'X',
  'YouTube',
  'Threads',
  'LinkedIn',
  'Google',
  'Discord',
  'WhatsApp',
  'Telegram',
  'Pinterest',
  'Website',
  'Direct',
  'Other',
  'Unknown'
]);

const PROD_ORIGIN = 'https://codermarvin.github.io';
const DEV_ORIGINS = new Set(['http://localhost:5173', 'http://127.0.0.1:5173']);

const MAX_BODY_BYTES = 512;
const RATE_LIMIT_WINDOW_SECONDS = 60;
const RATE_LIMIT_MAX_HITS = 10;

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|discordbot|twitterbot|linkedinbot|preview|headless|lighthouse|pingdom|uptimerobot|curl|wget|python-requests|go-http-client|axios|node-fetch/i;

function resolveAllowedOrigin(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return null;
  if (origin === PROD_ORIGIN) return origin;
  if (env?.ENVIRONMENT === 'dev' && DEV_ORIGINS.has(origin)) return origin;
  return null;
}

function hasAllowedSource(request, env) {
  const origin = request.headers.get('Origin');
  if (origin) {
    return resolveAllowedOrigin(request, env) !== null;
  }

  const referer = request.headers.get('Referer');
  if (!referer) return false;

  try {
    const refererOrigin = new URL(referer).origin;
    if (refererOrigin === PROD_ORIGIN) return true;
    if (env?.ENVIRONMENT === 'dev' && DEV_ORIGINS.has(refererOrigin)) return true;
    return false;
  } catch {
    return false;
  }
}

function buildSecurityHeaders(allowedOrigin, extraHeaders = {}) {
  const headers = new Headers({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...extraHeaders
  });

  if (allowedOrigin) {
    headers.set('Access-Control-Allow-Origin', allowedOrigin);
    headers.set('Vary', 'Origin');
  }

  return headers;
}

function jsonResponse(body, status, allowedOrigin, extraHeaders = {}) {
  const headers = buildSecurityHeaders(allowedOrigin, {
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders
  });
  return new Response(JSON.stringify(body), { status, headers });
}

async function readBoundedText(request, maxBytes) {
  const contentLength = request.headers.get('Content-Length');
  if (contentLength !== null) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return { tooLarge: true, text: '' };
    }
  }

  if (!request.body) {
    return { tooLarge: false, text: '' };
  }

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { tooLarge: true, text: '' };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { tooLarge: false, text: new TextDecoder().decode(merged) };
}

async function isRateLimited(request) {
  if (typeof caches === 'undefined' || !caches.default) {
    return false;
  }

  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return false;

  try {
    const bucket = Math.floor(Date.now() / (RATE_LIMIT_WINDOW_SECONDS * 1000));
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`${ip}:${bucket}`)
    );
    const hashHex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const cacheKey = new Request(`https://rate-limit.internal/${hashHex}`);
    const existing = await caches.default.match(cacheKey);
    const currentCount = existing ? Number(await existing.text()) : 0;

    if (Number.isFinite(currentCount) && currentCount >= RATE_LIMIT_MAX_HITS) {
      return true;
    }

    const nextCount = Number.isFinite(currentCount) ? currentCount + 1 : 1;
    await caches.default.put(
      cacheKey,
      new Response(String(nextCount), {
        headers: {
          'Cache-Control': `public, max-age=${RATE_LIMIT_WINDOW_SECONDS}`
        }
      })
    );
    return false;
  } catch {
    return false;
  }
}

async function handleStoreHit(request, env, allowedOrigin) {
  if (!hasAllowedSource(request, env)) {
    return jsonResponse({ error: 'Forbidden origin' }, 403, allowedOrigin, {
      'Cache-Control': 'no-store'
    });
  }

  const ua = request.headers.get('User-Agent') || '';
  if (!ua || BOT_UA_PATTERN.test(ua)) {
    return new Response(null, {
      status: 204,
      headers: buildSecurityHeaders(allowedOrigin, { 'Cache-Control': 'no-store' })
    });
  }

  if (await isRateLimited(request)) {
    return jsonResponse({ error: 'Too many requests' }, 429, allowedOrigin, {
      'Cache-Control': 'no-store'
    });
  }

  const { tooLarge, text } = await readBoundedText(request, MAX_BODY_BYTES);
  if (tooLarge) {
    return jsonResponse({ error: 'Payload too large' }, 413, allowedOrigin, {
      'Cache-Control': 'no-store'
    });
  }

  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400, allowedOrigin, {
      'Cache-Control': 'no-store'
    });
  }

  const app = typeof payload?.app === 'string' ? payload.app.trim().toLowerCase() : '';
  const os = typeof payload?.os === 'string' ? payload.os.trim() : '';
  const device = typeof payload?.device === 'string' ? payload.device.trim() : '';
  const hasSource =
    payload &&
    Object.prototype.hasOwnProperty.call(payload, 'source') &&
    payload.source !== undefined &&
    payload.source !== null;
  const source = hasSource
    ? typeof payload.source === 'string'
      ? payload.source.trim()
      : ''
    : 'Unknown';

  if (
    !ALLOWED_APPS.has(app) ||
    !ALLOWED_OS.has(os) ||
    !ALLOWED_DEVICES.has(device) ||
    !ALLOWED_SOURCES.has(source)
  ) {
    return jsonResponse({ error: 'Invalid event fields' }, 400, allowedOrigin, {
      'Cache-Control': 'no-store'
    });
  }

  const rawCountry =
    request.cf && typeof request.cf.country === 'string'
      ? request.cf.country.trim().toUpperCase()
      : '';
  const country = /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : 'ZZ';
  const updatedAt = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO store_hits (app, country, os, device, source, count, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6)
     ON CONFLICT (app, country, os, device, source)
     DO UPDATE SET count = count + 1, updated_at = excluded.updated_at`
  )
    .bind(app, country, os, device, source, updatedAt)
    .run();

  return new Response(null, {
    status: 204,
    headers: buildSecurityHeaders(allowedOrigin, { 'Cache-Control': 'no-store' })
  });
}

async function handleStoreStats(request, env, allowedOrigin) {
  const url = new URL(request.url);
  const rawApp = (url.searchParams.get('app') || 'all').trim().toLowerCase();
  if (rawApp !== 'all' && !ALLOWED_APPS.has(rawApp)) {
    return jsonResponse({ error: 'Invalid app parameter' }, 400, allowedOrigin, {
      'Cache-Control': 'no-store'
    });
  }

  const isAll = rawApp === 'all';
  const whereClause = isAll ? '' : 'WHERE app = ?1';

  const makeStmt = (sql) => (isAll ? env.DB.prepare(sql) : env.DB.prepare(sql).bind(rawApp));

  const [summaryRes, sourceRes, countryRes, osRes, deviceRes] = await env.DB.batch([
    makeStmt(
      `SELECT COALESCE(SUM(count), 0) AS total, MAX(updated_at) AS updated_at
       FROM store_hits ${whereClause}`
    ),
    makeStmt(
      `SELECT source AS label, SUM(count) AS count
       FROM store_hits ${whereClause}
       GROUP BY source
       ORDER BY count DESC, source ASC`
    ),
    makeStmt(
      `SELECT country AS code, SUM(count) AS count
       FROM store_hits ${whereClause}
       GROUP BY country
       ORDER BY count DESC, country ASC`
    ),
    makeStmt(
      `SELECT os AS label, SUM(count) AS count
       FROM store_hits ${whereClause}
       GROUP BY os
       ORDER BY count DESC, os ASC`
    ),
    makeStmt(
      `SELECT device AS label, SUM(count) AS count
       FROM store_hits ${whereClause}
       GROUP BY device
       ORDER BY count DESC, device ASC`
    )
  ]);

  const summary = summaryRes.results?.[0] || { total: 0, updated_at: null };

  return jsonResponse(
    {
      app: rawApp,
      total: Number(summary.total) || 0,
      updatedAt: summary.updated_at || null,
      bySource: (sourceRes.results || []).map((row) => ({
        label: String(row.label),
        count: Number(row.count) || 0
      })),
      byCountry: (countryRes.results || []).map((row) => ({
        code: String(row.code),
        count: Number(row.count) || 0
      })),
      byOs: (osRes.results || []).map((row) => ({
        label: String(row.label),
        count: Number(row.count) || 0
      })),
      byDevice: (deviceRes.results || []).map((row) => ({
        label: String(row.label),
        count: Number(row.count) || 0
      }))
    },
    200,
    allowedOrigin,
    { 'Cache-Control': 'public, max-age=30' }
  );
}

export default {
  async fetch(request, env) {
    const allowedOrigin = resolveAllowedOrigin(request, env);
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      if (!allowedOrigin) {
        return new Response(null, { status: 403, headers: buildSecurityHeaders(null) });
      }
      return new Response(null, {
        status: 204,
        headers: buildSecurityHeaders(allowedOrigin, {
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400'
        })
      });
    }

    try {
      if (url.pathname === '/api/store-hit') {
        if (request.method !== 'POST') {
          return jsonResponse({ error: 'Method not allowed' }, 405, allowedOrigin, {
            Allow: 'POST, OPTIONS',
            'Cache-Control': 'no-store'
          });
        }
        return await handleStoreHit(request, env, allowedOrigin);
      }

      if (url.pathname === '/api/store-stats') {
        if (request.method !== 'GET') {
          return jsonResponse({ error: 'Method not allowed' }, 405, allowedOrigin, {
            Allow: 'GET, OPTIONS',
            'Cache-Control': 'no-store'
          });
        }
        return await handleStoreStats(request, env, allowedOrigin);
      }

      return jsonResponse({ error: 'Not found' }, 404, allowedOrigin, {
        'Cache-Control': 'no-store'
      });
    } catch (error) {
      console.error(
        JSON.stringify({
          level: 'error',
          message: 'Worker request failed',
          path: url.pathname,
          method: request.method,
          errorName: error instanceof Error ? error.name : typeof error
        })
      );
      return jsonResponse({ error: 'Internal server error' }, 500, allowedOrigin, {
        'Cache-Control': 'no-store'
      });
    }
  }
};
