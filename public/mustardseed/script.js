(() => {
  'use strict';

  const STORE_APP_ID = 'mustardseed';
  const STORE_STATS_PROD_ORIGIN = 'https://codermarvin-store-stats.codermarvin.workers.dev';
  const STORE_STATS_LOCAL_ORIGIN = 'http://127.0.0.1:8787';
  const STORE_URLS = {
    ios: 'https://apps.apple.com/us/app/mustard-seed-bible-habit/id6842354386',
    android: 'https://play.google.com/store/apps/details?id=com.marvinaquino.mustardseed.app'
  };

  function resolveStoreStatsOrigin() {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return STORE_STATS_LOCAL_ORIGIN;
    }
    return STORE_STATS_PROD_ORIGIN;
  }

  function detectClientMeta() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || '';
    const touchPoints = Number(navigator.maxTouchPoints) || 0;
    const isAndroid = /Android/i.test(ua);
    const isIPad =
      (/iPad/i.test(ua) && !window.MSStream) ||
      (/Macintosh/i.test(ua) && touchPoints > 1);
    const isIPhoneOrIPod = /iPhone|iPod/i.test(ua) && !window.MSStream;

    let os = 'Other';
    if (isAndroid) os = 'Android';
    else if (isIPad) os = 'iPadOS';
    else if (isIPhoneOrIPod) os = 'iOS';
    else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
    else if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let device = 'Other';
    if (isIPad || (isAndroid && !/Mobile/i.test(ua)) || /Tablet/i.test(ua)) {
      device = 'Tablet';
    } else if (isIPhoneOrIPod || isAndroid || /Mobile/i.test(ua)) {
      device = 'Mobile';
    } else if (os === 'macOS' || os === 'Windows' || os === 'Linux') {
      device = 'Desktop';
    }

    return { os, device };
  }

  const SOURCE_ALIASES = {
    fb: 'Facebook',
    facebook: 'Facebook',
    fb_ads: 'Facebook',
    meta: 'Facebook',
    ig: 'Instagram',
    insta: 'Instagram',
    instagram: 'Instagram',
    reddit: 'Reddit',
    rdt: 'Reddit',
    tt: 'TikTok',
    tiktok: 'TikTok',
    x: 'X',
    twitter: 'X',
    tw: 'X',
    yt: 'YouTube',
    youtube: 'YouTube',
    threads: 'Threads',
    li: 'LinkedIn',
    linkedin: 'LinkedIn',
    google: 'Google',
    ggl: 'Google',
    discord: 'Discord',
    dc: 'Discord',
    wa: 'WhatsApp',
    whatsapp: 'WhatsApp',
    tg: 'Telegram',
    telegram: 'Telegram',
    pin: 'Pinterest',
    pinterest: 'Pinterest',
    website: 'Website',
    site: 'Website',
    web: 'Website',
    direct: 'Direct',
    other: 'Other'
  };

  function detectTrafficSource() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || '';

    try {
      const params = new URLSearchParams(window.location.search);
      const explicitRaw =
        params.get('utm_source') || params.get('src') || params.get('ref') || '';
      const explicit = explicitRaw.trim().toLowerCase();
      if (explicit) {
        return Object.prototype.hasOwnProperty.call(SOURCE_ALIASES, explicit)
          ? SOURCE_ALIASES[explicit]
          : 'Other';
      }

      if (params.has('igshid')) return 'Instagram';
      if (params.has('fbclid')) {
        return /Instagram/i.test(ua) ? 'Instagram' : 'Facebook';
      }
      if (params.has('ttclid')) return 'TikTok';
      if (params.has('rdt_cid')) return 'Reddit';
      if (params.has('twclid')) return 'X';
      if (params.has('gclid') || params.has('gbraid') || params.has('wbraid')) {
        return 'Google';
      }
      if (params.has('li_fat_id')) return 'LinkedIn';
    } catch {
      // Fall through to UA and referrer detection
    }

    if (/Instagram/i.test(ua)) return 'Instagram';
    if (/Barcelona|Threads/i.test(ua)) return 'Threads';
    if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger/i.test(ua)) return 'Facebook';
    if (/Reddit/i.test(ua)) return 'Reddit';
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'TikTok';
    if (/LinkedInApp/i.test(ua)) return 'LinkedIn';
    if (/Twitter/i.test(ua)) return 'X';
    if (/Pinterest/i.test(ua)) return 'Pinterest';
    if (/Discord/i.test(ua)) return 'Discord';
    if (/Telegram/i.test(ua)) return 'Telegram';
    if (/WhatsApp/i.test(ua)) return 'WhatsApp';

    const ref = document.referrer || '';
    if (!ref) return 'Direct';

    try {
      const refHost = new URL(ref).hostname.toLowerCase();
      const currentHost = (window.location.hostname || '').toLowerCase();
      if (refHost === currentHost || refHost === 'codermarvin.github.io') {
        return 'Website';
      }

      const host = refHost.replace(/^(www\.|m\.|l\.|lm\.|mobile\.|old\.|out\.)+/, '');
      if (
        host === 'facebook.com' ||
        host.endsWith('.facebook.com') ||
        host === 'fb.com' ||
        host === 'fb.me' ||
        host === 'messenger.com' ||
        host.endsWith('.messenger.com')
      ) {
        return 'Facebook';
      }
      if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'Instagram';
      if (host === 'reddit.com' || host.endsWith('.reddit.com') || host === 'redd.it') {
        return 'Reddit';
      }
      if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'TikTok';
      if (
        host === 'x.com' ||
        host.endsWith('.x.com') ||
        host === 'twitter.com' ||
        host.endsWith('.twitter.com') ||
        host === 't.co'
      ) {
        return 'X';
      }
      if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') {
        return 'YouTube';
      }
      if (
        host === 'threads.net' ||
        host.endsWith('.threads.net') ||
        host === 'threads.com' ||
        host.endsWith('.threads.com')
      ) {
        return 'Threads';
      }
      if (host === 'linkedin.com' || host.endsWith('.linkedin.com') || host === 'lnkd.in') {
        return 'LinkedIn';
      }
      if (/^(?:[a-z0-9-]+\.)*google\.[a-z.]+$/.test(host)) return 'Google';
      if (host === 'discord.com' || host.endsWith('.discord.com') || host === 'discord.gg') {
        return 'Discord';
      }
      if (host === 'whatsapp.com' || host.endsWith('.whatsapp.com') || host === 'wa.me') {
        return 'WhatsApp';
      }
      if (
        host === 't.me' ||
        host === 'telegram.org' ||
        host.endsWith('.telegram.org') ||
        host === 'telegram.me'
      ) {
        return 'Telegram';
      }
      if (host === 'pinterest.com' || host.endsWith('.pinterest.com') || host === 'pin.it') {
        return 'Pinterest';
      }
      return 'Other';
    } catch {
      return 'Other';
    }
  }

  function recordStoreHit() {
    const apiOrigin = resolveStoreStatsOrigin();
    if (!apiOrigin) return;

    const endpoint = `${apiOrigin}/api/store-hit`;
    const meta = detectClientMeta();
    const payload = JSON.stringify({
      app: STORE_APP_ID,
      os: meta.os,
      device: meta.device,
      source: detectTrafficSource()
    });

    try {
      if (typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'text/plain' });
        if (navigator.sendBeacon(endpoint, blob)) {
          return;
        }
      }
      if (typeof fetch === 'function') {
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain' },
          body: payload,
          keepalive: true
        }).catch(() => {});
      }
    } catch {
      // Never block app store redirect if telemetry fails
    }
  }

  function detectDeviceStoreUrl() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || '';
    const isAndroid = /Android/i.test(ua);
    if (isAndroid) {
      return STORE_URLS.android;
    }

    const isIOS =
      (/iPad|iPhone|iPod/i.test(ua) && !window.MSStream) ||
      (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    if (isIOS) {
      return STORE_URLS.ios;
    }

    return null;
  }

  function handleStoreHash(isInitialLoad) {
    const hash = window.location.hash.toLowerCase();

    if (hash === '#store-stats') {
      const statsUrl = `../store-stats/?app=${STORE_APP_ID}`;
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
      if (isInitialLoad) {
        window.location.replace(statsUrl);
      } else {
        window.location.assign(statsUrl);
      }
      return;
    }

    if (hash !== '#store') {
      return;
    }

    recordStoreHit();

    const storeUrl = detectDeviceStoreUrl();
    if (storeUrl) {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
      if (isInitialLoad) {
        window.location.replace(storeUrl);
      } else {
        window.location.assign(storeUrl);
      }
      return;
    }

    const scrollToDownload = () => {
      const downloadEl = document.getElementById('download');
      if (downloadEl) {
        const prefersReducedMotion =
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        downloadEl.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scrollToDownload, { once: true });
    } else {
      scrollToDownload();
    }
  }

  handleStoreHash(true);
  window.addEventListener('hashchange', () => handleStoreHash(false));

  const GROWTH_STAGES = [
    {
      stage: 1,
      name: 'Mustard Seed',
      daysLabel: '0+ days streak',
      description: 'Small beginnings hold quiet promise.'
    },
    {
      stage: 2,
      name: 'Germinating Seed',
      daysLabel: '3+ days streak',
      description: 'Roots are taking hold beneath the surface.'
    },
    {
      stage: 3,
      name: 'Sprout',
      daysLabel: '7+ days streak',
      description: 'First tender leaves reach toward the light.'
    },
    {
      stage: 4,
      name: 'Young Plant',
      daysLabel: '30+ days streak',
      description: 'Steady daily reading builds a strong stem.'
    },
    {
      stage: 5,
      name: 'Growing Plant',
      daysLabel: '90+ days streak',
      description: 'Branches spread wide with consistent care.'
    },
    {
      stage: 6,
      name: 'Thriving Shrub',
      daysLabel: '180+ days streak',
      description: 'Deep roots weather every season.'
    },
    {
      stage: 7,
      name: 'Flourishing Tree',
      daysLabel: '364+ days streak',
      description: 'A full year of scripture, rooted and blooming.'
    }
  ];

  const APP_SCREENS = [
    {
      badge: 'Screen 1 of 8',
      title: 'Welcome to Mustard Seed',
      image: 'images/app-preview-1.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Welcome screen showing the sprouting seed icon and flourishing mustard tree',
      description:
        'A calm, inviting entry into your daily scripture habit, inspired by the smallest seed growing into a flourishing tree.',
      points: [
        'Warm botanical artwork that reflects your growth',
        'Instant launch with no sign-up or login wall',
        'Built for quiet, unhurried daily Bible reading'
      ]
    },
    {
      badge: 'Screen 2 of 8',
      title: 'How Your Garden Grows',
      image: 'images/app-preview-2.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed How Your Garden Grows onboarding screen previewing botanical stages and core principles',
      description:
        'Preview the 7 botanical growth stages right in onboarding, built around a bundled one-year plan, grace over guilt, and offline-first privacy.',
      points: [
        '364 daily assignments covering 66 books and 1,189 chapters',
        'Missed days never erase your lifetime growth',
        'Private and offline-first with no account required'
      ]
    },
    {
      badge: 'Screen 3 of 8',
      title: 'Your Bible & Personal Greeting',
      image: 'images/app-preview-3.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Bible and Greeting onboarding screen showing translation, language, and optional name settings',
      description:
        'Choose your preferred Bible translation and language, and add an optional local name for a warm daily garden greeting.',
      points: [
        'Select your preferred Bible version and language',
        'Optional name stored strictly on your device',
        'Change reading preferences anytime in Settings'
      ]
    },
    {
      badge: 'Screen 4 of 8',
      title: 'Stay Rooted Gently',
      image: 'images/app-preview-4.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Gentle Daily Reminder onboarding screen with morning, midday, evening, and custom time options',
      description:
        'Set an optional local reminder for morning, midday, evening, or any custom time, or skip reminders altogether with zero cloud setup.',
      points: [
        'Quick presets for Morning, Midday, Evening, or Custom times',
        'Local device notifications with no account or push tracking',
        'Skip or adjust reminders anytime without friction'
      ]
    },
    {
      badge: 'Screen 5 of 8',
      title: 'Today',
      image: 'images/app-preview-5.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Today screen showing a personal greeting, 5-day streak, snoozeable reading reminder, Today\'s Reading for Mark 1-3, and Young Plant growth stage',
      description:
        'Start each day with a personal greeting, your current streak, gentle snoozeable reminders, and one-tap access to read, listen, or complete today\'s assignment.',
      points: [
        'Direct Read now, Listen, and Mark Reading Completed actions',
        'Snooze or dismiss active daily reminders with one tap',
        'Glanceable plant growth card showing progress to your next stage'
      ]
    },
    {
      badge: 'Screen 6 of 8',
      title: 'Reading Plan',
      image: 'images/app-preview-6.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Reading Plan screen showing Jesus\' Life and Ministry progress, goal switcher pills, filters, and checked-off daily assignments',
      description:
        'Track your active reading plan, switch between goals like One-Year Bible or Psalms & Proverbs, and browse assignments with filters and Jump to Today.',
      points: [
        'Switch between active plans or start a new reading goal anytime',
        'Filter assignments by All, Unfinished, Completed, or Historical markers',
        'Check off daily passages and jump straight to today with one tap'
      ]
    },
    {
      badge: 'Screen 7 of 8',
      title: 'Garden',
      image: 'images/app-preview-7.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Garden screen showing the Whole Garden Overview plot with 3 of 9 planted, Arrange Garden and Explore Globe actions, lifetime stats, and Garden Health and Care',
      description:
        'Watch every active goal take root in your Whole Garden Overview, arrange your plot or explore the globe, and tend plants that need watering today.',
      points: [
        'Visual garden plot with Arrange Garden and Explore Globe views',
        'Lifetime stats for chapters read, sessions, best streak, and planted goals',
        'Garden Health & Care status to tend nourished and thirsty plants'
      ]
    },
    {
      badge: 'Screen 8 of 8',
      title: 'Journal',
      image: 'images/app-preview-8.png',
      width: 1320,
      height: 2868,
      alt: 'Mustard Seed Journal screen showing a private reflection prompt for Mark 1-3, saved Bookmarks, filters, and past passage reflections',
      description:
        'Capture private reflections tied to each day\'s reading and revisit saved bookmarks and notes, stored strictly on your device.',
      points: [
        'Prompted reflection card linked to today\'s passage',
        'Filter your journal across All, Reflections, and Bookmarks',
        'Edit saved notes or jump back to any passage in one tap'
      ]
    }
  ];

  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('main-nav-links');
    if (!toggleBtn || !navLinks) return;

    const mainEl = document.querySelector('main');
    const footerEl = document.querySelector('footer');
    const brandLink = document.querySelector('.brand');

    const setMenuOpen = (isOpen) => {
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.classList.toggle('is-active', isOpen);
      navLinks.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('nav-open', isOpen);
      if (mainEl) mainEl.inert = isOpen;
      if (footerEl) footerEl.inert = isOpen;
    };

    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    if (brandLink) {
      brandLink.addEventListener('click', () => {
        if (navLinks.classList.contains('is-open')) {
          setMenuOpen(false);
        }
      });
    }

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    const mobileMq = window.matchMedia('(max-width: 760px)');
    const handleViewportChange = (event) => {
      if (!event.matches && navLinks.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    };
    if (typeof mobileMq.addEventListener === 'function') {
      mobileMq.addEventListener('change', handleViewportChange);
    }
  }

  function initGrowthJourney() {
    const stageButtons = Array.from(document.querySelectorAll('.stage-step[data-stage-index]'));
    const stagePreview = document.getElementById('growth-stage-preview');
    const stageBadge = document.getElementById('stage-badge');
    const streakBadge = document.getElementById('stage-streak-badge');
    const stageTitle = document.getElementById('stage-title');
    const stageDesc = document.getElementById('stage-description');
    const plantSvg = document.getElementById('plant-growth-svg');
    const svgLayers = Array.from(document.querySelectorAll('#plant-growth-svg .svg-stage-layer'));

    if (!stageButtons.length || !stageBadge || !streakBadge || !stageTitle || !stageDesc) return;

    const matchesLayer = (layer, index) => {
      const exact = layer.getAttribute('data-stage-exact');
      if (exact !== null) {
        return Number(exact) === index;
      }
      const minStage = layer.getAttribute('data-min-stage');
      if (minStage !== null) {
        return index >= Number(minStage);
      }
      const range = layer.getAttribute('data-stage-range');
      if (range !== null) {
        const [start, end] = range.split('-').map(Number);
        return index >= start && index <= end;
      }
      return false;
    };

    const selectStage = (index) => {
      const stageData = GROWTH_STAGES[index];
      if (!stageData) return;

      stageButtons.forEach((btn, btnIdx) => {
        const active = btnIdx === index;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });

      if (stagePreview && stageButtons[index]?.id) {
        stagePreview.setAttribute('aria-labelledby', stageButtons[index].id);
      }

      if (plantSvg) {
        plantSvg.setAttribute(
          'aria-label',
          `Stage ${stageData.stage} of ${GROWTH_STAGES.length}: ${stageData.name} plant illustration`
        );
      }

      stageBadge.textContent = `Stage ${stageData.stage} of ${GROWTH_STAGES.length}`;
      streakBadge.textContent = stageData.daysLabel;
      stageTitle.textContent = stageData.name;
      stageDesc.textContent = stageData.description;

      svgLayers.forEach((layer) => {
        layer.classList.toggle('is-visible', matchesLayer(layer, index));
      });
    };

    stageButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectStage(idx));
      btn.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          event.preventDefault();
          const next = (idx + 1) % stageButtons.length;
          selectStage(next);
          stageButtons[next].focus();
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const prev = (idx - 1 + stageButtons.length) % stageButtons.length;
          selectStage(prev);
          stageButtons[prev].focus();
        }
      });
    });

    selectStage(0);
  }

  function initScreenShowcase() {
    const tabs = Array.from(document.querySelectorAll('.screen-tab[data-screen-index]'));
    const spotlightPanel = document.getElementById('screen-spotlight');
    const spotlightImg = document.getElementById('spotlight-image');
    const spotlightBadge = document.getElementById('spotlight-badge');
    const spotlightTitle = document.getElementById('spotlight-title');
    const spotlightDesc = document.getElementById('spotlight-description');
    const spotlightPoints = document.getElementById('spotlight-points');

    if (!tabs.length || !spotlightImg || !spotlightBadge || !spotlightTitle || !spotlightDesc || !spotlightPoints) {
      return;
    }

    const selectScreen = (index) => {
      const screen = APP_SCREENS[index];
      if (!screen) return;

      tabs.forEach((tab, tabIdx) => {
        const active = tabIdx === index;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.setAttribute('tabindex', active ? '0' : '-1');
      });

      if (spotlightPanel && tabs[index]?.id) {
        spotlightPanel.setAttribute('aria-labelledby', tabs[index].id);
      }

      spotlightImg.src = screen.image;
      spotlightImg.alt = screen.alt;
      spotlightImg.width = screen.width;
      spotlightImg.height = screen.height;
      spotlightBadge.textContent = screen.badge;
      spotlightTitle.textContent = screen.title;
      spotlightDesc.textContent = screen.description;

      const listItems = screen.points.map((point) => {
        const li = document.createElement('li');
        li.textContent = point;
        return li;
      });
      spotlightPoints.replaceChildren(...listItems);
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectScreen(idx));
      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          const next = (idx + 1) % tabs.length;
          selectScreen(next);
          tabs[next].focus();
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          const prev = (idx - 1 + tabs.length) % tabs.length;
          selectScreen(prev);
          tabs[prev].focus();
        }
      });
    });

    selectScreen(0);
  }

  function initFaqAccordion() {
    const questions = Array.from(document.querySelectorAll('.faq-question'));
    if (!questions.length) return;

    questions.forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!item || !panel) return;

        const isExpanded = btn.getAttribute('aria-expanded') === 'true';

        questions.forEach((otherBtn) => {
          const otherItem = otherBtn.closest('.faq-item');
          const otherPanelId = otherBtn.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          otherBtn.setAttribute('aria-expanded', 'false');
          if (otherItem) otherItem.classList.remove('is-open');
          if (otherPanel) otherPanel.hidden = true;
        });

        if (!isExpanded) {
          btn.setAttribute('aria-expanded', 'true');
          item.classList.add('is-open');
          panel.hidden = false;
        }
      });
    });
  }

  function initStoreStats() {
    const statsContainer = document.getElementById('cta-stats');
    const ratingItemEl = document.getElementById('cta-rating-item');
    const ratingValueEl = document.getElementById('cta-rating-value');
    const ratingCountEl = document.getElementById('cta-rating-count');
    const downloadsValueEl = document.getElementById('cta-downloads-value');

    if (!statsContainer || !ratingValueEl || !ratingCountEl || !downloadsValueEl) {
      return;
    }

    fetch('data/stats.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const combined = data?.stats?.combined;
        if (!combined || typeof combined !== 'object') return;

        const downloads = Number(combined.downloads);
        const ratingCount = Number(combined.ratingCount);
        const averageRating = Number(combined.averageRating);

        if (
          !Number.isFinite(downloads) || downloads < 0 || downloads > 1000000000 ||
          !Number.isFinite(ratingCount) || ratingCount < 0 || ratingCount > 100000000 ||
          !Number.isFinite(averageRating) || averageRating < 0 || averageRating > 5
        ) {
          return;
        }

        const hasRatings = ratingCount > 0 && averageRating >= 1;
        const ratingLabel = ratingCount === 1 ? 'Rating' : 'Ratings';

        if (ratingItemEl) {
          if (hasRatings) {
            ratingItemEl.removeAttribute('hidden');
          } else {
            ratingItemEl.setAttribute('hidden', '');
          }
        }

        const setFinalValues = () => {
          ratingValueEl.textContent = hasRatings ? averageRating.toFixed(1) : 'New';
          ratingCountEl.textContent = `${ratingCount.toLocaleString()} ${ratingLabel}`;
          downloadsValueEl.textContent = Math.floor(downloads).toLocaleString();
        };

        const prefersReducedMotion =
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let hasAnimated = false;
        const startCountUp = () => {
          if (hasAnimated) return;
          hasAnimated = true;

          if (
            prefersReducedMotion ||
            typeof window.requestAnimationFrame !== 'function' ||
            (downloads === 0 && !hasRatings)
          ) {
            setFinalValues();
            return;
          }

          const duration = 1200;
          let startTime = null;

          const step = (timestamp) => {
            if (startTime === null) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            ratingValueEl.textContent = hasRatings
              ? (averageRating * eased).toFixed(1)
              : 'New';
            ratingCountEl.textContent = `${Math.round(ratingCount * eased).toLocaleString()} ${ratingLabel}`;
            downloadsValueEl.textContent = Math.round(downloads * eased).toLocaleString();

            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              setFinalValues();
            }
          };

          window.requestAnimationFrame(step);
        };

        if (prefersReducedMotion || (downloads === 0 && !hasRatings)) {
          setFinalValues();
        } else {
          ratingValueEl.textContent = hasRatings ? '0.0' : 'New';
          ratingCountEl.textContent = `0 ${ratingLabel}`;
          downloadsValueEl.textContent = '0';
        }

        statsContainer.removeAttribute('aria-hidden');
        statsContainer.classList.add('is-loaded');

        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                observer.disconnect();
                startCountUp();
              }
            },
            { threshold: 0.25 }
          );
          observer.observe(statsContainer);
        } else {
          startCountUp();
        }
      })
      .catch(() => {
        // Keep #cta-stats hidden if stats.json cannot be loaded
      });
  }

  function initFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initGrowthJourney();
    initScreenShowcase();
    initFaqAccordion();
    initStoreStats();
    initFooterYear();
  });
})();
