(() => {
  'use strict';

  // Set this to your deployed Cloudflare Worker origin (e.g. 'https://codermarvin-store-stats.<subdomain>.workers.dev')
  const PROD_API_ORIGIN = 'https://codermarvin-store-stats.codermarvin.workers.dev';
  const LOCAL_API_ORIGIN = 'http://127.0.0.1:8787';

  const APP_CONFIG = {
    all: { label: 'All Apps', backHref: '../' },
    fsr: { label: 'Field Service Record', backHref: '../fsr/' },
    mustardseed: { label: 'Mustard Seed', backHref: '../mustardseed/' },
    byebyesoda: { label: 'ByeBye Soda', backHref: '../byebyesoda/' }
  };

  const regionNames =
    typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
      ? new Intl.DisplayNames(['en'], { type: 'region' })
      : null;

  function resolveApiOrigin() {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return LOCAL_API_ORIGIN;
    }
    return PROD_API_ORIGIN;
  }

  function resolveAppFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get('app') || 'all').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(APP_CONFIG, raw) ? raw : 'all';
  }

  function formatCountry(code) {
    const upper = typeof code === 'string' ? code.trim().toUpperCase() : '';
    if (!upper || upper === 'ZZ') {
      return 'Unknown';
    }
    if (regionNames) {
      try {
        const name = regionNames.of(upper);
        if (name) return `${name} (${upper})`;
      } catch {
        // Fallback to raw ISO code
      }
    }
    return upper;
  }

  function formatUpdatedAt(isoString) {
    if (!isoString) return 'No activity yet';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Updated recently';
    return `Last hit: ${date.toLocaleString()}`;
  }

  function renderBreakdown(listEl, badgeEl, rows, total, labelFormatter) {
    listEl.replaceChildren();
    badgeEl.textContent = String(rows.length);

    if (!rows.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'stat-empty';
      emptyLi.textContent = 'No data recorded yet.';
      listEl.appendChild(emptyLi);
      return;
    }

    const safeTotal = total > 0 ? total : rows.reduce((sum, r) => sum + (Number(r.count) || 0), 0);

    rows.forEach((row) => {
      const count = Number(row.count) || 0;
      const pct = safeTotal > 0 ? Math.round((count / safeTotal) * 100) : 0;

      const li = document.createElement('li');
      li.className = 'stat-row';

      const top = document.createElement('div');
      top.className = 'stat-row-top';

      const labelSpan = document.createElement('span');
      labelSpan.className = 'stat-label';
      labelSpan.textContent = labelFormatter(row);

      const numSpan = document.createElement('span');
      numSpan.className = 'stat-numbers';
      const strong = document.createElement('strong');
      strong.textContent = count.toLocaleString();
      numSpan.appendChild(strong);
      numSpan.appendChild(document.createTextNode(` (${pct}%)`));

      top.appendChild(labelSpan);
      top.appendChild(numSpan);

      const progress = document.createElement('progress');
      progress.className = 'stat-progress';
      progress.max = 100;
      progress.value = Math.max(pct, count > 0 ? 3 : 0);
      progress.setAttribute('aria-hidden', 'true');

      li.appendChild(top);
      li.appendChild(progress);
      listEl.appendChild(li);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const tabs = Array.from(document.querySelectorAll('.app-tab[data-app]'));
    const backLink = document.getElementById('back-link');
    const totalCountEl = document.getElementById('total-count');
    const updatedAtEl = document.getElementById('updated-at');
    const refreshBtn = document.getElementById('refresh-btn');
    const statusBanner = document.getElementById('status-banner');
    const statusMessage = document.getElementById('status-message');
    const retryBtn = document.getElementById('retry-btn');

    const sourceList = document.getElementById('source-list');
    const sourceBadge = document.getElementById('source-count-badge');
    const countryList = document.getElementById('country-list');
    const countryBadge = document.getElementById('country-count-badge');
    const osList = document.getElementById('os-list');
    const osBadge = document.getElementById('os-count-badge');
    const deviceList = document.getElementById('device-list');
    const deviceBadge = document.getElementById('device-count-badge');

    let activeApp = resolveAppFromUrl();

    function showStatus(message, { isError = false, showRetry = false } = {}) {
      statusMessage.textContent = message;
      statusBanner.classList.toggle('is-error', isError);
      statusBanner.hidden = false;
      retryBtn.hidden = !showRetry;
    }

    function hideStatus() {
      statusBanner.hidden = true;
      statusBanner.classList.remove('is-error');
      retryBtn.hidden = true;
    }

    function syncTabs() {
      const cfg = APP_CONFIG[activeApp] || APP_CONFIG.all;
      document.title = `Store Redirect Stats | ${cfg.label}`;
      if (backLink) {
        backLink.href = cfg.backHref;
        backLink.textContent = `\u2190 Back to ${cfg.label}`;
      }
      tabs.forEach((tab) => {
        const isCurrent = tab.getAttribute('data-app') === activeApp;
        tab.classList.toggle('is-active', isCurrent);
        tab.setAttribute('aria-selected', String(isCurrent));
      });
    }

    async function loadStats() {
      const apiOrigin = resolveApiOrigin();
      if (!apiOrigin) {
        totalCountEl.textContent = '0';
        updatedAtEl.textContent = 'Endpoint not configured';
        renderBreakdown(sourceList, sourceBadge, [], 0, () => '');
        renderBreakdown(countryList, countryBadge, [], 0, () => '');
        renderBreakdown(osList, osBadge, [], 0, () => '');
        renderBreakdown(deviceList, deviceBadge, [], 0, () => '');
        showStatus('Stats API endpoint is not configured yet.', { isError: true });
        return;
      }

      refreshBtn.disabled = true;
      showStatus('Loading stats...');

      try {
        const res = await fetch(
          `${apiOrigin}/api/store-stats?app=${encodeURIComponent(activeApp)}`,
          { method: 'GET', cache: 'no-store' }
        );

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();
        const total = Number(data?.total) || 0;
        totalCountEl.textContent = total.toLocaleString();
        updatedAtEl.textContent = formatUpdatedAt(data?.updatedAt);

        renderBreakdown(
          sourceList,
          sourceBadge,
          Array.isArray(data?.bySource) ? data.bySource : [],
          total,
          (row) => String(row.label || 'Unknown')
        );
        renderBreakdown(
          countryList,
          countryBadge,
          Array.isArray(data?.byCountry) ? data.byCountry : [],
          total,
          (row) => formatCountry(row.code)
        );
        renderBreakdown(
          osList,
          osBadge,
          Array.isArray(data?.byOs) ? data.byOs : [],
          total,
          (row) => String(row.label || 'Other')
        );
        renderBreakdown(
          deviceList,
          deviceBadge,
          Array.isArray(data?.byDevice) ? data.byDevice : [],
          total,
          (row) => String(row.label || 'Other')
        );

        if (total === 0) {
          showStatus('No #store opens recorded yet for this selection.');
        } else {
          hideStatus();
        }
      } catch {
        showStatus('Unable to load stats right now. Please try again.', {
          isError: true,
          showRetry: true
        });
      } finally {
        refreshBtn.disabled = false;
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextApp = tab.getAttribute('data-app');
        if (!nextApp || !Object.prototype.hasOwnProperty.call(APP_CONFIG, nextApp)) return;
        activeApp = nextApp;
        if (window.history && typeof window.history.replaceState === 'function') {
          const url = new URL(window.location.href);
          url.searchParams.set('app', activeApp);
          window.history.replaceState(null, '', url.toString());
        }
        syncTabs();
        loadStats();
      });
    });

    refreshBtn.addEventListener('click', loadStats);
    retryBtn.addEventListener('click', loadStats);

    syncTabs();
    loadStats();
  });
})();
