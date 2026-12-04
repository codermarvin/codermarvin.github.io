import { createPrivateKey, sign } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const APPLE_APP_ID = '1567406091';
const GOOGLE_PACKAGE_ID = 'com.marvinaquino.service_app';
const ENV_PATH = fileURLToPath(new URL('../.env', import.meta.url));
const OUTPUT_PATH = fileURLToPath(
  new URL('../public/fsr/data/reviews.json', import.meta.url)
);

const MAX_JSON_BYTES = 1 * 1024 * 1024;
const MAX_HTML_BYTES = 5 * 1024 * 1024;
const MAX_GZIP_BYTES = 5 * 1024 * 1024;
const MAX_DECOMPRESSED_BYTES = 20 * 1024 * 1024;
const MAX_DOWNLOADS = 1_000_000_000;
const MAX_RATING_COUNT = 100_000_000;
const DEFAULT_APPLE_DOWNLOADS = 0;
const DEFAULT_ASC_START_YEAR = 2021;
const ASC_FIRST_TIME_TYPES = new Set(['1', '1F', '1T', '1-B', 'F1']);
const ASC_REDOWNLOAD_TYPES = new Set(['3', '3F', '3T']);

const STOREFRONTS = [
  'us', 'ph', 'ca', 'gb', 'au', 'nz', 'sg', 'ie', 'za', 'my',
  'ng', 'gh', 'ke', 'jm', 'tt', 'in', 'hk', 'mx', 'br', 'es',
  'it', 'de', 'fr', 'nl', 'se', 'jp', 'kr', 'ae', 'id', 'th',
  'tw', 'ro', 'pl', 'pt', 'co', 'cl', 'ar', 'pe', 'be', 'ch',
];
const PLAY_COUNTRIES = ['US', 'PH', 'CA', 'GB', 'AU', 'NZ', 'SG', 'ZA'];
const EXCLUDE_PATTERN = /\b(delete|archive|refund|bug|crash|not working)\b/i;
const PLACEHOLDER_AUTHOR_PATTERN =
  /^(app store user|google play user|a google user|anonymous)$/i;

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
    } catch {
      console.warn(
        'Skipping App Store Connect API: unable to read ASC_PRIVATE_KEY_PATH.'
      );
      return null;
    }
  } else {
    console.warn(
      'Skipping App Store Connect API: set ASC_PRIVATE_KEY_PATH or ASC_PRIVATE_KEY.'
    );
    return null;
  }

  let privateKey;
  try {
    privateKey = createPrivateKey({ key: pem, format: 'pem' });
  } catch {
    console.warn(
      'Skipping App Store Connect API: invalid .p8 private key format.'
    );
    return null;
  }

  const currentYear = new Date().getUTCFullYear();
  const startYear =
    parseValidInt(process.env.ASC_START_YEAR, 2008, currentYear) ??
    DEFAULT_ASC_START_YEAR;
  const includeRedownloads =
    (process.env.ASC_INCLUDE_REDOWNLOADS || '').trim().toLowerCase() === 'true';

  return {
    issuerId,
    keyId,
    vendorNumber,
    privateKey,
    startYear,
    includeRedownloads,
  };
}

function createAscJwt(config) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(
    JSON.stringify({ alg: 'ES256', kid: config.keyId, typ: 'JWT' })
  );
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: config.issuerId,
      iat: now,
      exp: now + 300,
      aud: 'appstoreconnect-v1',
    })
  );
  const signingInput = `${header}.${payload}`;
  const signature = sign('sha256', Buffer.from(signingInput, 'utf8'), {
    key: config.privateKey,
    dsaEncoding: 'ieee-p1363',
  });
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

function parseAscSalesReportTsv(tsvText, includeRedownloads) {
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
    if ((cols[appleIdIdx] || '').trim() !== APPLE_APP_ID) continue;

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

async function fetchAscSalesReport(config, token, frequency, reportDate) {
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
    signal: AbortSignal.timeout(15000),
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
    units: parseAscSalesReportTsv(decompressed, config.includeRedownloads),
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

async function fetchAppleConnectDownloads() {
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
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

async function fetchAppleStorefront(country) {
  const url = `https://itunes.apple.com/${country}/rss/customerreviews/page=1/id=${APPLE_APP_ID}/sortby=mostrecent/json`;
  const results = [];

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return results;

    const text = await readBoundedText(response, MAX_JSON_BYTES);
    const data = JSON.parse(text);
    const rawEntries = data?.feed?.entry;
    const entries = Array.isArray(rawEntries)
      ? rawEntries
      : rawEntries
        ? [rawEntries]
        : [];

    for (const entry of entries) {
      if (!entry?.['im:rating']?.label) continue;
      results.push({
        id: `apple-${entry.id?.label || `${country}-${results.length}`}`,
        store: 'apple',
        storeLabel: 'App Store',
        author: (entry.author?.name?.label || '').trim(),
        rating: Number(entry['im:rating']?.label || 0),
        title: (entry.title?.label || '').trim(),
        text: (entry.content?.label || '').trim(),
        date: entry.updated?.label || new Date(0).toISOString(),
      });
    }
  } catch {
    // Ignore unreachable storefront
  }

  return results;
}

async function fetchAppleReviews() {
  const batches = await Promise.all(STOREFRONTS.map(fetchAppleStorefront));
  return batches.flat();
}

async function fetchAppleStorefrontStats(country) {
  const url = `https://itunes.apple.com/lookup?id=${APPLE_APP_ID}&country=${country}`;
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;

    const text = await readBoundedText(response, MAX_JSON_BYTES);
    const data = JSON.parse(text);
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

async function fetchAppleStats() {
  const results = await Promise.all(STOREFRONTS.map(fetchAppleStorefrontStats));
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
  const openTag = '<script type="application/ld+json"';
  let cursor = 0;

  while (cursor < html.length) {
    const start = html.indexOf(openTag, cursor);
    if (start === -1) break;
    const contentStart = html.indexOf('>', start);
    if (contentStart === -1) break;
    const end = html.indexOf('</script>', contentStart + 1);
    if (end === -1) break;

    const rawJson = html.slice(contentStart + 1, end).trim();
    try {
      objects.push(JSON.parse(rawJson));
    } catch {
      // Ignore malformed JSON-LD block
    }
    cursor = end + 9;
  }

  return objects;
}

function extractPlayCallbackData(html, keyName) {
  const marker = 'AF_initDataCallback(';
  const keyToken = `key: '${keyName}'`;
  let cursor = 0;

  while (cursor < html.length) {
    const start = html.indexOf(marker, cursor);
    if (start === -1) break;
    const end = html.indexOf('</script>', start);
    if (end === -1) break;

    const block = html.slice(start, end);
    if (block.includes(keyToken)) {
      const dataIndex = block.indexOf('data:');
      const sideChannelIndex = block.lastIndexOf(', sideChannel:');
      if (dataIndex !== -1 && sideChannelIndex > dataIndex) {
        const rawData = block.slice(dataIndex + 5, sideChannelIndex).trim();
        try {
          return JSON.parse(rawData);
        } catch {
          return null;
        }
      }
    }
    cursor = end + 9;
  }

  return null;
}

function findInstallTuple(node, depth = 0) {
  if (depth > 8 || !Array.isArray(node)) return null;

  if (
    node.length >= 3 &&
    typeof node[0] === 'string' &&
    /^[0-9,]+\+$/.test(node[0].trim()) &&
    typeof node[1] === 'number' &&
    typeof node[2] === 'number' &&
    node[1] >= 100 &&
    node[2] >= node[1]
  ) {
    return node;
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
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;

    const html = await readBoundedText(response, MAX_HTML_BYTES);

    let ratingCount = null;
    let averageRating = null;
    let downloads = null;

    const jsonLdBlocks = extractJsonLdObjects(html);
    for (const block of jsonLdBlocks) {
      const agg = block?.aggregateRating;
      if (!agg) continue;
      const parsedCount = parseValidInt(agg.ratingCount, 0, MAX_RATING_COUNT);
      const parsedAvg = parseValidRating(agg.ratingValue);
      if (parsedCount !== null && parsedAvg !== null) {
        ratingCount = parsedCount;
        averageRating = Number(parsedAvg.toFixed(2));
        break;
      }
    }

    const ds5 = extractPlayCallbackData(html, 'ds:5');
    if (Array.isArray(ds5)) {
      const directTuple = ds5?.[1]?.[2]?.[13];
      const installTuple =
        Array.isArray(directTuple) &&
          typeof directTuple[2] === 'number' &&
          typeof directTuple[1] === 'number'
          ? directTuple
          : findInstallTuple(ds5);

      if (installTuple) {
        downloads =
          parseValidInt(installTuple[2], 0, MAX_DOWNLOADS) ??
          parseValidInt(installTuple[1], 0, MAX_DOWNLOADS);
      }

      if (ratingCount === null || averageRating === null) {
        const ratingBlock = ds5?.[1]?.[2]?.[51];
        const fallbackAvg = parseValidRating(ratingBlock?.[0]?.[1]);
        const fallbackCount = parseValidInt(
          ratingBlock?.[2]?.[1],
          0,
          MAX_RATING_COUNT
        );
        if (fallbackAvg !== null && fallbackCount !== null) {
          averageRating = Number(fallbackAvg.toFixed(2));
          ratingCount = fallbackCount;
        }
      }
    }

    if (ratingCount === null && averageRating === null && downloads === null) {
      return null;
    }

    return { downloads, ratingCount, averageRating };
  } catch {
    return null;
  }
}

async function fetchGooglePlayCountry(country) {
  const url = `https://play.google.com/_/PlayStoreUi/data/batchexecute?rpcids=UsvDTd&hl=en&gl=${country}`;
  const rpcPayload = [
    [
      [
        'UsvDTd',
        JSON.stringify([
          null,
          null,
          [2, 2, [50, null, null], null, []],
          [GOOGLE_PACKAGE_ID, 7],
        ]),
        null,
        'generic',
      ],
    ],
  ];
  const body = `f.req=${encodeURIComponent(JSON.stringify(rpcPayload))}`;
  const results = [];

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'Mozilla/5.0',
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return results;

    const rawText = await readBoundedText(response, MAX_JSON_BYTES);
    const lines = rawText.split('\n');
    for (const line of lines) {
      if (!line.includes('"wrb.fr"') || !line.includes('"UsvDTd"')) continue;
      const parsedLine = JSON.parse(line);
      if (!Array.isArray(parsedLine)) continue;

      for (const chunk of parsedLine) {
        if (!Array.isArray(chunk)) continue;
        if (chunk[0] !== 'wrb.fr' || chunk[1] !== 'UsvDTd' || !chunk[2]) continue;

        const innerData = JSON.parse(chunk[2]);
        const items = innerData?.[0] || [];
        for (const item of items) {
          if (!Array.isArray(item)) continue;
          results.push({
            id: `google-${item[0] || `${country}-${results.length}`}`,
            store: 'google',
            storeLabel: 'Google Play',
            author: (item[1]?.[0] || '').trim(),
            rating: Number(item[2] || 0),
            title: '',
            text: (item[4] || '').trim(),
            date: item[5]?.[0]
              ? new Date(item[5][0] * 1000).toISOString()
              : new Date(0).toISOString(),
          });
        }
      }
    }
  } catch {
    // Ignore unreachable country endpoint
  }

  return results;
}

async function fetchGooglePlayReviews() {
  const batches = await Promise.all(PLAY_COUNTRIES.map(fetchGooglePlayCountry));
  return batches.flat();
}

function normalizeAndFilter(reviews) {
  const seen = new Set();
  const filtered = [];

  for (const review of reviews) {
    const cleanAuthor = (review.author || '').replace(/\s+/g, ' ').trim();
    const cleanText = (review.text || '').replace(/\s+/g, ' ').trim();
    if (
      Number(review.rating) !== 5 ||
      !cleanAuthor ||
      PLACEHOLDER_AUTHOR_PATTERN.test(cleanAuthor) ||
      cleanText.length < 5 ||
      cleanText.length > 500 ||
      EXCLUDE_PATTERN.test(cleanText)
    ) {
      continue;
    }

    const key = cleanText.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    filtered.push({
      ...review,
      author: cleanAuthor,
      rating: 5,
      text: cleanText,
    });
  }

  filtered.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return filtered;
}

function buildCombinedStats(
  liveApple,
  liveGoogle,
  liveAppleDownloads,
  existingStats
) {
  const envAppleDownloads = parseValidInt(
    process.env.FSR_APPLE_DOWNLOADS,
    0,
    MAX_DOWNLOADS
  );
  const envGoogleDownloads = parseValidInt(
    process.env.FSR_GOOGLE_DOWNLOADS,
    0,
    MAX_DOWNLOADS
  );

  if (
    process.env.FSR_APPLE_DOWNLOADS !== undefined &&
    envAppleDownloads === null
  ) {
    console.warn(
      'Ignoring invalid FSR_APPLE_DOWNLOADS value; expected a non-negative integer.'
    );
  }
  if (
    process.env.FSR_GOOGLE_DOWNLOADS !== undefined &&
    envGoogleDownloads === null
  ) {
    console.warn(
      'Ignoring invalid FSR_GOOGLE_DOWNLOADS value; expected a non-negative integer.'
    );
  }

  const prevApple = existingStats?.apple || {};
  const prevGoogle = existingStats?.google || {};

  const appleDownloads =
    envAppleDownloads ??
    parseValidInt(liveAppleDownloads, 0, MAX_DOWNLOADS) ??
    parseValidInt(prevApple.downloads, 0, MAX_DOWNLOADS) ??
    DEFAULT_APPLE_DOWNLOADS;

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
  const existingData = await readExistingData();

  const [
    rawApple,
    rawGoogle,
    liveAppleStats,
    liveGoogleStats,
    liveAppleDownloads,
  ] = await Promise.all([
    fetchAppleReviews(),
    fetchGooglePlayReviews(),
    fetchAppleStats(),
    fetchGooglePlayStats(),
    fetchAppleConnectDownloads(),
  ]);

  const filteredApple = normalizeAndFilter(rawApple);
  const filteredGoogle = normalizeAndFilter(rawGoogle);

  const reviews = [...filteredApple, ...filteredGoogle].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (reviews.length === 0) {
    throw new Error(
      'No live 5-star reviews fetched; aborting without overwriting reviews.json'
    );
  }

  const stats = buildCombinedStats(
    liveAppleStats,
    liveGoogleStats,
    liveAppleDownloads,
    existingData?.stats
  );

  const hasChanged =
    !existingData ||
    existingData.appStoreId !== APPLE_APP_ID ||
    existingData.googlePlayId !== GOOGLE_PACKAGE_ID ||
    JSON.stringify(existingData.stats) !== JSON.stringify(stats) ||
    JSON.stringify(existingData.reviews) !== JSON.stringify(reviews);

  if (!hasChanged) {
    console.log(
      `No changes to FSR reviews or stats (${stats.combined.downloads} downloads, ${stats.combined.ratingCount} ratings, ${stats.combined.averageRating} avg, ${reviews.length} reviews).`
    );
    return;
  }

  const output = {
    appStoreId: APPLE_APP_ID,
    googlePlayId: GOOGLE_PACKAGE_ID,
    updatedAt: new Date().toISOString(),
    stats,
    reviews,
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');

  console.log(
    `Synced ${reviews.length} live 5-star reviews (${filteredApple.length} Apple, ${filteredGoogle.length} Google) to ${OUTPUT_PATH}`
  );
  console.log(
    `Combined stats: ${stats.combined.downloads} downloads, ${stats.combined.ratingCount} ratings, ${stats.combined.averageRating} avg (Apple: ${stats.apple.downloads} dl / ${stats.apple.ratingCount} ratings @ ${stats.apple.averageRating}, Google: ${stats.google.downloads} dl / ${stats.google.ratingCount} ratings @ ${stats.google.averageRating})`
  );
}

main().catch((err) => {
  console.error('Failed to sync FSR reviews:', err);
  process.exit(1);
});
