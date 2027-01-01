// Interactive Calculator, Navigation, FAQ, and App Stats for ByeBye Soda
(() => {
  'use strict';

  const STORE_APP_ID = 'byebyesoda';
  const STORE_STATS_PROD_ORIGIN = 'https://codermarvin-store-stats.codermarvin.workers.dev';
  const STORE_STATS_LOCAL_ORIGIN = 'http://127.0.0.1:8787';
  const STORE_URLS = {
    ios: 'https://apps.apple.com/us/app/byebye-soda-cut-sugary-drinks/id6825617340',
    android: 'https://play.google.com/store/apps/details?id=com.marvinaquino.byebyesoda'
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
    if (/Android/i.test(ua)) {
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
})();

document.addEventListener('DOMContentLoaded', () => {
  const reducedMotionQuery =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  // Elements for Calculator
  const cansSlider = document.getElementById('calc-cans');
  const priceSlider = document.getElementById('calc-price');
  const cansValText = document.getElementById('calc-cans-val');
  const priceValText = document.getElementById('calc-price-val');
  const yearlyMoneyText = document.getElementById('calc-yearly-money');
  const yearlySugarText = document.getElementById('calc-yearly-sugar');
  const cubesCountText = document.getElementById('calc-cubes-count');
  const rewardItemText = document.getElementById('calc-reward-item');

  // Grams of sugar in standard 12oz (355ml) soda can (average ~39g)
  const SUGAR_PER_CAN_GRAMS = 39;
  const GRAMS_PER_SUGAR_CUBE = 4; // 1 standard sugar cube = 4g

  // Dynamic reward milestones based on annual savings
  const getRewardEquivalent = (savings) => {
    if (savings < 400) {
      return "That's enough to cover 3 pairs of high-performance running shoes! 👟";
    } else if (savings < 800) {
      return "That pays for an entire year of premium gym membership & wellness classes! 🏋️";
    } else if (savings < 1400) {
      return "That covers a brand new Apple Watch Ultra or a weekend wellness spa getaway! 🏖️";
    } else if (savings < 2200) {
      return "That covers a round-trip vacation flight plus boutique hotel stays! ✈️";
    } else {
      return "That's enough for a state-of-the-art road bike or a full vacation adventure! 🚵";
    }
  };

  function updateCalculator() {
    if (!cansSlider || !priceSlider) return;

    const cans = parseInt(cansSlider.value, 10);
    const price = parseFloat(priceSlider.value);

    // Update slider label tags
    cansValText.textContent = `${cans} ${cans === 1 ? 'can' : 'cans'} / day`;
    priceValText.textContent = `$${price.toFixed(2)} / drink`;

    // Calculations
    const annualMoney = cans * price * 365;
    const annualSugarGrams = cans * SUGAR_PER_CAN_GRAMS * 365;
    const annualSugarKg = annualSugarGrams / 1000;
    const annualCubes = Math.round(annualSugarGrams / GRAMS_PER_SUGAR_CUBE);

    // Render formatted numbers
    yearlyMoneyText.textContent = `$${Math.round(annualMoney).toLocaleString()}`;
    yearlySugarText.textContent = `${annualSugarKg.toFixed(1)} kg`;
    cubesCountText.textContent = `~${annualCubes.toLocaleString()} sugar cubes avoided`;
    rewardItemText.textContent = getRewardEquivalent(annualMoney);
  }

  if (cansSlider && priceSlider) {
    cansSlider.addEventListener('input', updateCalculator);
    priceSlider.addEventListener('input', updateCalculator);
    updateCalculator();
  }

  // FAQ Accordion Interaction
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isExpanded = item.classList.contains('active');

      // Close all items
      document.querySelectorAll('.faq-item').forEach((faq) => {
        faq.classList.remove('active');
        const qBtn = faq.querySelector('.faq-question');
        if (qBtn) qBtn.setAttribute('aria-expanded', 'false');
      });

      // Toggle clicked item
      if (!isExpanded) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // Mobile navigation menu toggle
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mainNavLinks = document.getElementById('main-nav-links');
  const mobileNavQuery =
    window.matchMedia && window.matchMedia('(max-width: 820px)');

  if (mobileMenuToggle && mainNavLinks) {
    const setNavState = (open) => {
      const isMobile = mobileNavQuery ? mobileNavQuery.matches : window.innerWidth <= 820;
      const shouldOpen = isMobile && open;

      mobileMenuToggle.setAttribute('aria-expanded', String(shouldOpen));
      mobileMenuToggle.classList.toggle('active', shouldOpen);
      mainNavLinks.classList.toggle('open', shouldOpen);
      document.body.classList.toggle('nav-open', shouldOpen);

      if (isMobile && !shouldOpen) {
        mainNavLinks.inert = true;
        mainNavLinks.setAttribute('aria-hidden', 'true');
      } else {
        mainNavLinks.inert = false;
        mainNavLinks.removeAttribute('aria-hidden');
      }
    };

    setNavState(false);

    mobileMenuToggle.addEventListener('click', () => {
      const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      setNavState(!isExpanded);
    });

    mainNavLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setNavState(false);
      });
    });

    document.addEventListener('click', (e) => {
      const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      if (!isExpanded) return;
      if (!mainNavLinks.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
        setNavState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
      if (!isExpanded) return;
      setNavState(false);
      mobileMenuToggle.focus();
    });

    if (mobileNavQuery) {
      const handleNavViewportChange = () => setNavState(false);
      if (typeof mobileNavQuery.addEventListener === 'function') {
        mobileNavQuery.addEventListener('change', handleNavViewportChange);
      } else if (typeof mobileNavQuery.addListener === 'function') {
        mobileNavQuery.addListener(handleNavViewportChange);
      }
    }
  }

  // Smooth Scroll with exact gap below sticky header
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#' || !targetId) return;
      const targetElem = document.querySelector(targetId);
      if (targetElem) {
        e.preventDefault();
        const header = document.querySelector('.site-header');
        const headerHeight = header ? header.offsetHeight : 70;
        const gap = 16;
        const elemPosition = targetElem.getBoundingClientRect().top + window.pageYOffset;
        const targetScrollTop = elemPosition - headerHeight - gap;
        const prefersReducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;

        window.scrollTo({
          top: targetScrollTop,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });

        history.pushState(null, '', targetId);
      }
    });
  });

  // Pause autoplaying gameplay preview when reduced motion is preferred
  const bottleDashVideo = document.querySelector('.bottledash-video');
  if (bottleDashVideo && reducedMotionQuery) {
    const syncVideoMotion = (matches) => {
      if (matches) {
        bottleDashVideo.pause();
        bottleDashVideo.removeAttribute('autoplay');
      }
    };
    syncVideoMotion(reducedMotionQuery.matches);
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', (e) => syncVideoMotion(e.matches));
    }
  }

  // Dynamic App Store + Google Play combined stats
  const statsContainer = document.getElementById('cta-stats');
  const ratingValueEl = document.getElementById('cta-rating-value');
  const ratingCountEl = document.getElementById('cta-rating-count');
  const downloadsValueEl = document.getElementById('cta-downloads-value');

  if (statsContainer && ratingValueEl && ratingCountEl && downloadsValueEl) {
    fetch('data/stats.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const combined = data?.stats?.combined;
        if (!combined || typeof combined !== 'object') return;

        const downloads = Number(combined.downloads);
        const ratingCount = Number(combined.ratingCount);
        const averageRating = Number(combined.averageRating);

        if (
          !Number.isFinite(downloads) || downloads <= 0 || downloads > 1000000000 ||
          !Number.isFinite(ratingCount) || ratingCount < 0 || ratingCount > 100000000 ||
          !Number.isFinite(averageRating) || averageRating < 0 || averageRating > 5
        ) {
          return;
        }

        const hasRatings = ratingCount > 0 && averageRating >= 1;
        const ratingLabel = ratingCount === 1 ? 'Rating' : 'Ratings';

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

          if (prefersReducedMotion || typeof window.requestAnimationFrame !== 'function') {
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

        if (prefersReducedMotion) {
          setFinalValues();
        } else {
          ratingValueEl.textContent = hasRatings ? '0.0' : 'New';
          ratingCountEl.textContent = `0 ${ratingLabel}`;
          downloadsValueEl.textContent = '0';
        }

        statsContainer.removeAttribute('hidden');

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
});
