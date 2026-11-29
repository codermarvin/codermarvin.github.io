import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const APPLE_APP_ID = '1567406091';
const GOOGLE_PACKAGE_ID = 'com.marvinaquino.service_app';
const OUTPUT_PATH = fileURLToPath(
  new URL('../public/fsr/data/reviews.json', import.meta.url)
);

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

async function fetchAppleStorefront(country) {
  const url = `https://itunes.apple.com/${country}/rss/customerreviews/page=1/id=${APPLE_APP_ID}/sortby=mostrecent/json`;
  const results = [];

  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return results;

    const data = await response.json();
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

    const rawText = await response.text();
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

async function main() {
  const [rawApple, rawGoogle] = await Promise.all([
    fetchAppleReviews(),
    fetchGooglePlayReviews(),
  ]);

  const filteredApple = normalizeAndFilter(rawApple);
  const filteredGoogle = normalizeAndFilter(rawGoogle);

  const reviews = [...filteredApple, ...filteredGoogle].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  if (reviews.length === 0) {
    throw new Error('No live 5-star reviews fetched; aborting without overwriting reviews.json');
  }

  const output = {
    appStoreId: APPLE_APP_ID,
    googlePlayId: GOOGLE_PACKAGE_ID,
    updatedAt: new Date().toISOString(),
    reviews,
  };

  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');

  console.log(
      `Synced ${reviews.length} live 5-star reviews (${filteredApple.length} Apple, ${filteredGoogle.length} Google) to ${OUTPUT_PATH}`
  );
}

main().catch((err) => {
  console.error('Failed to sync FSR reviews:', err);
  process.exit(1);
});
