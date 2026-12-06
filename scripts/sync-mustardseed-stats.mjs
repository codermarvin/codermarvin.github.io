import { createPrivateKey, sign } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const APPLE_APP_ID = (process.env.MUSTARDSEED_APPLE_APP_ID || '').trim();
const GOOGLE_PACKAGE_ID = 'com.marvinaquino.mustardseed.app';
const ENV_PATH = fileURLToPath(new URL('../.env', import.meta.url));
const OUTPUT_PATH = fileURLToPath(
  new URL('../public/mustardseed/data/stats.json', import.meta.url)
);

const MAX_JSON_BYTES = 1 * 1024 * 1024;
const MAX_HTML_BYTES = 5 * 1024 * 1024;
const MAX_GZIP_BYTES = 5 * 1024 * 1024;
const MAX_DECOMPRESSED_BYTES = 20 * 1024 * 1024;
const MAX_DOWNLOADS = 1_000_000_000;
const MAX_RATING_COUNT = 100_000_000;
const DEFAULT_ASC_START_YEAR = 2026;
const ASC_FIRST_TIME_TYPES = new Set(['1', '1F', '1T', '1-B', 'F1']);
const ASC_REDOWNLOAD_TYPES = new Set(['3', '3F', '3T']);

const STOREFRONTS = [
  'us', 'ph', 'ca', 'gb', 'au', 'nz', 'sg', 'ie', 'za', 'my',
  'ng', 'gh', 'ke', 'jm', 'tt', 'in', 'hk', 'mx', 'br', 'es',
  'it', 'de', 'fr', 'nl', 'se', 'jp', 'kr', 'ae', 'id', 'th',
  'tw', 'ro', 'pl', 'pt', 'co', 'cl', 'ar', 'pe', 'be', 'ch',
];

function parseValidInt(value, min = 0, max = MAX_DOWNLOADS) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(parsed) && parsed >= min && parsed <= max
      ? parsed
      : null;
  }
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= min && value <= max
      ? value
      : null;
  }
  return null;
}

function parseValidRating(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num < 1.0 || num > 5.0) return null;
  return num;
}

async function readBoundedText(response, maxBytes) {
  const contentLength = response.headers.get('content-length');
  if (contentLength) {
    const declared = Number.parseInt(contentLength, 10);
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new Error(`Response exceeded max size of ${maxBytes} bytes`);
    }
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > maxBytes) {
    throw new Error(`Response body exceeded max size of ${maxBytes} bytes`);
  }

  return new TextDecoder('utf-8').decode(buffer);
}

async function loadLocalEnv() {
  try {
    const raw = await readFile(ENV_PATH, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex <= 0) continue;

      const key = trimmed.slice(0, eqIndex).trim();
      if (!/^[A-Z0-9_]+$/.test(key) || process.env[key] !== undefined) {
        continue;
      }

      let value = trimmed.slice(eqIndex + 1).trim();
      if (
        value.length >= 2 &&
        ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'")))
      ) {
        const quote = value[0];
        value = value.slice(1, -1);
        if (quote === '"') {
          value = value.replace(/\\n/g, '\n');
        }
      }
      process.env[key] = value;
    }
  } catch {
    // No local .env file present
  }
}

function getAppleAppId() {
  const id = (process.env.MUSTARDSEED_APPLE_APP_ID || APPLE_APP_ID || '').trim();
  return /^\d{6,14}$/.test(id) ? id : '';
}

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input, 'utf8');
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function loadAscConfig() {
  const issuerId = (process.env.ASC_ISSUER_ID || '').trim();
  const keyId = (process.env.ASC_KEY_ID || '').trim();
  const vendorNumber = (process.env.ASC_VENDOR_NUMBER || '').trim();
  const keyPath = (process.env.ASC_PRIVATE_KEY_PATH || '').trim();
  const inlineKey = (process.env.ASC_PRIVATE_KEY || '').trim();

  const hasAny = Boolean(
    issuerId || keyId || vendorNumber || keyPath || inlineKey
  );
  if (!hasAny) return null;

  if (!/^[0-9a-f-]{36}$/i.test(issuerId)) {
    console.warn('Skipping App Store Connect API: invalid ASC_ISSUER_ID format.');
    return null;
  }
  if (!/^[A-Z0-9]{8,16}$/i.test(keyId)) {
    console.warn('Skipping App Store Connect API: invalid ASC_KEY_ID format.');
    return null;
  }
  if (!/^\d{6,12}$/.test(vendorNumber)) {
    console.warn(
      'Skipping App Store Connect API: invalid ASC_VENDOR_NUMBER format.'
    );
    return null;
  }

  let pem = '';
  if (inlineKey) {
    pem = inlineKey.replace(/\\n/g, '\n');
  } else if (keyPath) {
    try {
      pem = await readFile(keyPath, 'utf8');
    } catch (err) {
      console.warn(
        `Skipping App Store Connect API: failed to read ASC_PRIVATE_KEY_PATH (${err.message}).`
      );
      return null;
    }
  } else {
    console.warn(
      'Skipping App Store Connect API: missing ASC_PRIVATE_KEY or ASC_PRIVATE_KEY_PATH.'
    );
    return null;
  }

  try {
    createPrivateKey({ key: pem, format: 'pem' });
  } catch (err) {
    console.warn(
      `Skipping App Store Connect API: invalid private key (${err.message}).`
    );
    return null;
  }

  const parsedStartYear = parseValidInt(
    process.env.MUSTARDSEED_ASC_START_YEAR || process.env.ASC_START_YEAR,
    2008,
    new Date().getUTCFullYear()
  );
  const startYear = parsedStartYear ?? DEFAULT_ASC_START_YEAR;
  const includeRedownloads =
    (process.env.ASC_INCLUDE_REDOWNLOADS || '').trim().toLowerCase() === 'true';

  return {
    issuerId,
    keyId,
    vendorNumber,
    pem,
    startYear,
    includeRedownloads,
  };
}

function createAscJwt(config) {
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: 'ES256',
    kid: config.keyId,
    typ: 'JWT',
  };
  const payload = {
    iss: config.issuerId,
    iat: now,
    exp: now + 15 * 60,
    aud: 'appstoreconnect-v1',
  };

  const signingInput = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(payload)
  )}`;
  const signature = sign('sha256', Buffer.from(signingInput), {
    key: config.pem,
    dsaEncoding: 'ieee-p1363',
  });

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

function parseAscSalesReportTsv(tsvText, appleAppId, includeRedownloads) {
  const lines = tsvText.split(/\r?\n/);
  if (lines.length < 2) return 0;

  const headers = lines[0].split('\t').map((h) => h.trim());
  const appleIdIdx = headers.indexOf('Apple Identifier');
  const productTypeIdx = headers.indexOf('Product Type Identifier');
  const unitsIdx = headers.indexOf('Units');
  if (appleIdIdx === -1 || productTypeIdx === -1 || unitsIdx === -1) {
    return 0;
  }

  let total = 0;
  for (let i = 1; i < lines.length; i += 1) {
    if (!lines[i]) continue;
    const cols = lines[i].split('\t');
    if ((cols[appleIdIdx] || '').trim() !== appleAppId) continue;

    const productType = (cols[productTypeIdx] || '').trim();
    const isDownload =
      ASC_FIRST_TIME_TYPES.has(productType) ||
      (includeRedownloads && ASC_REDOWNLOAD_TYPES.has(productType));
    if (!isDownload) continue;

    const units = parseValidInt(cols[unitsIdx], 0, MAX_DOWNLOADS);
    if (units !== null) {
      total += units;
    }
  }

  return total;
}

async function fetchAscSalesReport(config, token, appleAppId, frequency, reportDate) {
  const params = new URLSearchParams({
    'filter[frequency]': frequency,
    'filter[reportDate]': reportDate,
    'filter[reportSubType]': 'SUMMARY',
    'filter[reportType]': 'SALES',
    'filter[vendorNumber]': config.vendorNumber,
    'filter[version]': '1_0',
  });
  const url = `https://api.appstoreconnect.apple.com/v1/salesReports?${params.toString()}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/a-gzip',
    },
    signal: AbortSignal.timeout(30000),
  });

  if (response.status === 404) {
    return { found: false, units: 0 };
  }
  if (response.status === 401 || response.status === 403) {
    throw new Error(
      `App Store Connect API authentication failed (HTTP ${response.status})`
    );
  }
  if (!response.ok) {
    return { found: false, units: 0 };
  }

  const contentLength = response.headers.get('content-length');
  if (contentLength) {
    const declared = Number.parseInt(contentLength, 10);
    if (Number.isFinite(declared) && declared > MAX_GZIP_BYTES) {
      throw new Error('App Store Connect report exceeded max gzip size');
    }
  }

  const rawBuffer = Buffer.from(await response.arrayBuffer());
  if (rawBuffer.byteLength > MAX_GZIP_BYTES) {
    throw new Error('App Store Connect report body exceeded max gzip size');
  }

  const decompressed = gunzipSync(rawBuffer, {
    maxOutputLength: MAX_DECOMPRESSED_BYTES,
  }).toString('utf8');

  return {
    found: true,
    units: parseAscSalesReportTsv(
      decompressed,
      appleAppId,
      config.includeRedownloads
    ),
  };
}

function buildAscReportSchedule(startYear) {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;
  const currentDay = now.getUTCDate();
  const schedule = [];

  for (let year = startYear; year < currentYear; year += 1) {
    schedule.push({ frequency: 'YEARLY', reportDate: String(year) });
  }

  for (let month = 1; month < currentMonth; month += 1) {
    schedule.push({
      frequency: 'MONTHLY',
      reportDate: `${currentYear}-${String(month).padStart(2, '0')}`,
    });
  }

  for (let day = 1; day < currentDay; day += 1) {
    schedule.push({
      frequency: 'DAILY',
      reportDate: `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    });
  }

  return schedule;
}

async function fetchAppleConnectDownloads(appleAppId) {
  if (!appleAppId) return null;

  const config = await loadAscConfig();
  if (!config) return null;

  const token = createAscJwt(config);
  const schedule = buildAscReportSchedule(config.startYear);
  const concurrency = 4;
  let totalUnits = 0;
  let reportsFound = 0;
  let cursor = 0;

  try {
    const worker = async () => {
      while (cursor < schedule.length) {
        const current = schedule[cursor];
        cursor += 1;
        const result = await fetchAscSalesReport(
          config,
          token,
          appleAppId,
          current.frequency,
          current.reportDate
        );
        if (result.found) {
          reportsFound += 1;
          totalUnits += result.units;
        }
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(concurrency, schedule.length) }, worker)
    );
  } catch (err) {
    console.warn(`App Store Connect download sync skipped: ${err.message}`);
    return null;
  }

  if (reportsFound === 0) {
    console.warn(
      'App Store Connect returned no sales reports for the configured date range.'
    );
    return null;
  }

  return parseValidInt(totalUnits, 0, MAX_DOWNLOADS);
}

async function readExistingData() {
  try {
    const raw = await readFile(OUTPUT_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function fetchAppleStorefrontStats(appleAppId, country) {
  const url = `https://itunes.apple.com/lookup?id=${appleAppId}&country=${country}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const raw = await readBoundedText(response, MAX_JSON_BYTES);
    const data = JSON.parse(raw);
    const app = Array.isArray(data?.results) ? data.results[0] : null;
    if (!app) return null;

    const ratingCount = parseValidInt(app.userRatingCount, 0, MAX_RATING_COUNT);
    const averageRating = parseValidRating(app.averageUserRating);
    if (ratingCount === null || ratingCount === 0 || averageRating === null) {
      return null;
    }

    return { ratingCount, averageRating };
  } catch {
    return null;
  }
}

async function fetchAppleStats(appleAppId) {
  if (!appleAppId) return null;

  const results = await Promise.all(
    STOREFRONTS.map((country) => fetchAppleStorefrontStats(appleAppId, country))
  );
  let totalCount = 0;
  let weightedSum = 0;

  for (const item of results) {
    if (!item) continue;
    totalCount += item.ratingCount;
    weightedSum += item.ratingCount * item.averageRating;
  }

  if (totalCount === 0) return null;

  return {
    ratingCount: totalCount,
    averageRating: Number((weightedSum / totalCount).toFixed(2)),
  };
}

function extractJsonLdObjects(html) {
  const objects = [];
  const regex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const raw = match[1].trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        objects.push(...parsed);
      } else if (parsed && typeof parsed === 'object') {
        objects.push(parsed);
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }
  return objects;
}

function extractPlayCallbackData(html, keyName) {
  const marker = `AF_initDataCallback({key: '${keyName}'`;
  const start = html.indexOf(marker);
  if (start === -1) return null;

  const dataMarker = 'data:';
  const dataStart = html.indexOf(dataMarker, start);
  if (dataStart === -1) return null;

  const sideChannelIdx = html.indexOf(', sideChannel:', dataStart);
  const endScriptIdx = html.indexOf('</script>', dataStart);
  const endIdx =
    sideChannelIdx !== -1 && sideChannelIdx < endScriptIdx
      ? sideChannelIdx
      : endScriptIdx;
  if (endIdx === -1) return null;

  const jsonSlice = html.slice(dataStart + dataMarker.length, endIdx).trim();
  try {
    return JSON.parse(jsonSlice);
  } catch {
    return null;
  }
}

function findInstallTuple(node, depth = 0) {
  if (!Array.isArray(node) || depth > 8) return null;

  if (
    node.length >= 3 &&
    typeof node[0] === 'string' &&
    typeof node[1] === 'number' &&
    typeof node[2] === 'number' &&
    node[0].includes('+') &&
    node[1] >= 1 &&
    node[2] >= node[1]
  ) {
    return { label: node[0], min: node[1], exact: node[2] };
  }

  for (const child of node) {
    const found = findInstallTuple(child, depth + 1);
    if (found) return found;
  }
  return null;
}

async function fetchGooglePlayStats() {
  const url = `https://play.google.com/store/apps/details?id=${GOOGLE_PACKAGE_ID}&hl=en&gl=US`;
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;

    const html = await readBoundedText(response, MAX_HTML_BYTES);
    const jsonLdObjects = extractJsonLdObjects(html);

    let averageRating = null;
    let ratingCount = null;

    for (const obj of jsonLdObjects) {
      const agg = obj?.aggregateRating;
      if (!agg || typeof agg !== 'object') continue;

      const parsedRating = parseValidRating(agg.ratingValue);
      const parsedCount = parseValidInt(agg.ratingCount, 0, MAX_RATING_COUNT);
      if (parsedRating !== null) averageRating = parsedRating;
      if (parsedCount !== null) ratingCount = parsedCount;
    }

    const ds5 = extractPlayCallbackData(html, 'ds:5');
    const installTuple = ds5 ? findInstallTuple(ds5) : null;
    const downloads = parseValidInt(installTuple?.exact, 0, MAX_DOWNLOADS);

    return {
      downloads,
      ratingCount,
      averageRating:
        averageRating !== null ? Number(averageRating.toFixed(2)) : null,
    };
  } catch {
    return null;
  }
}

function buildCombinedStats(
  liveApple,
  liveGoogle,
  liveAppleDownloads,
  existingStats
) {
  const envAppleDownloads = parseValidInt(
    process.env.MUSTARDSEED_APPLE_DOWNLOADS,
    0,
    MAX_DOWNLOADS
  );
  const envGoogleDownloads = parseValidInt(
    process.env.MUSTARDSEED_GOOGLE_DOWNLOADS,
    0,
    MAX_DOWNLOADS
  );

  const prevApple = existingStats?.apple || {};
  const prevGoogle = existingStats?.google || {};

  const appleDownloads =
    envAppleDownloads ??
    parseValidInt(liveAppleDownloads, 0, MAX_DOWNLOADS) ??
    parseValidInt(prevApple.downloads, 0, MAX_DOWNLOADS) ??
    0;

  const googleDownloads =
    envGoogleDownloads ??
    parseValidInt(liveGoogle?.downloads, 0, MAX_DOWNLOADS) ??
    parseValidInt(prevGoogle.downloads, 0, MAX_DOWNLOADS) ??
    0;

  const appleRatingCount =
    parseValidInt(liveApple?.ratingCount, 0, MAX_RATING_COUNT) ??
    parseValidInt(prevApple.ratingCount, 0, MAX_RATING_COUNT) ??
    0;

  const appleAverageRating =
    parseValidRating(liveApple?.averageRating) ??
    parseValidRating(prevApple.averageRating) ??
    0;

  const googleRatingCount =
    parseValidInt(liveGoogle?.ratingCount, 0, MAX_RATING_COUNT) ??
    parseValidInt(prevGoogle.ratingCount, 0, MAX_RATING_COUNT) ??
    0;

  const googleAverageRating =
    parseValidRating(liveGoogle?.averageRating) ??
    parseValidRating(prevGoogle.averageRating) ??
    0;

  const combinedDownloads = appleDownloads + googleDownloads;
  const combinedRatingCount = appleRatingCount + googleRatingCount;

  let weightedSum = 0;
  let weightedCount = 0;
  if (appleRatingCount > 0 && appleAverageRating >= 1.0) {
    weightedSum += appleRatingCount * appleAverageRating;
    weightedCount += appleRatingCount;
  }
  if (googleRatingCount > 0 && googleAverageRating >= 1.0) {
    weightedSum += googleRatingCount * googleAverageRating;
    weightedCount += googleRatingCount;
  }

  const combinedAverageRating =
    weightedCount > 0 ? Number((weightedSum / weightedCount).toFixed(1)) : 0;

  return {
    combined: {
      downloads: combinedDownloads,
      ratingCount: combinedRatingCount,
      averageRating: combinedAverageRating,
    },
    apple: {
      downloads: appleDownloads,
      ratingCount: appleRatingCount,
      averageRating: appleAverageRating,
    },
    google: {
      downloads: googleDownloads,
      ratingCount: googleRatingCount,
      averageRating: googleAverageRating,
    },
  };
}

async function main() {
  await loadLocalEnv();
  const appleAppId = getAppleAppId();
  const existingData = await readExistingData();

  const [liveAppleStats, liveGoogleStats, liveAppleDownloads] =
    await Promise.all([
      fetchAppleStats(appleAppId),
      fetchGooglePlayStats(),
      fetchAppleConnectDownloads(appleAppId),
    ]);

  const stats = buildCombinedStats(
    liveAppleStats,
    liveGoogleStats,
    liveAppleDownloads,
    existingData?.stats
  );

  const hasChanged =
    !existingData ||
    existingData.appStoreId !== appleAppId ||
    existingData.googlePlayId !== GOOGLE_PACKAGE_ID ||
    JSON.stringify(existingData.stats) !== JSON.stringify(stats);

  if (!hasChanged) {
    console.log(
      `No changes to Mustard Seed stats (${stats.combined.downloads} downloads, ${stats.combined.ratingCount} ratings, ${stats.combined.averageRating} avg).`
    );
    return;
  }

  const output = {
    appStoreId: appleAppId,
    googlePlayId: GOOGLE_PACKAGE_ID,
    updatedAt: new Date().toISOString(),
    stats,
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');

  console.log(
    `Combined Mustard Seed stats: ${stats.combined.downloads} downloads, ${stats.combined.ratingCount} ratings, ${stats.combined.averageRating} avg (Apple: ${stats.apple.downloads} dl / ${stats.apple.ratingCount} ratings @ ${stats.apple.averageRating}, Google: ${stats.google.downloads} dl / ${stats.google.ratingCount} ratings @ ${stats.google.averageRating})`
  );
}

main().catch((err) => {
  console.error('Failed to sync Mustard Seed stats:', err);
  process.exit(1);
});
