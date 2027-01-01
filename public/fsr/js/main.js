(function () {
  "use strict";

  const MOBILE_BREAKPOINT_QUERY = "(max-width: 768px)";
  const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
  const MAX_TESTIMONIAL_SLIDES = 8;
  const AUTOPLAY_INTERVAL_MS = 6000;
  const FETCH_TIMEOUT_MS = 5000;
  const STORE_APP_ID = "fsr";
  const STORE_STATS_PROD_ORIGIN = "https://codermarvin-store-stats.codermarvin.workers.dev";
  const STORE_STATS_LOCAL_ORIGIN = "http://127.0.0.1:8787";
  const STORE_URLS = {
    ios: "https://apps.apple.com/app/id1567406091",
    android: "https://play.google.com/store/apps/details?id=com.marvinaquino.service_app"
  };

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia(REDUCED_MOTION_QUERY).matches
    );
  }

  function resolveStoreStatsOrigin() {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return STORE_STATS_LOCAL_ORIGIN;
    }
    return STORE_STATS_PROD_ORIGIN;
  }

  function detectClientMeta() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || "";
    const touchPoints = Number(navigator.maxTouchPoints) || 0;
    const isAndroid = /Android/i.test(ua);
    const isIPad =
      (/iPad/i.test(ua) && !window.MSStream) ||
      (/Macintosh/i.test(ua) && touchPoints > 1);
    const isIPhoneOrIPod = /iPhone|iPod/i.test(ua) && !window.MSStream;

    let os = "Other";
    if (isAndroid) os = "Android";
    else if (isIPad) os = "iPadOS";
    else if (isIPhoneOrIPod) os = "iOS";
    else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
    else if (/Windows/i.test(ua)) os = "Windows";
    else if (/Linux/i.test(ua)) os = "Linux";

    let device = "Other";
    if (isIPad || (isAndroid && !/Mobile/i.test(ua)) || /Tablet/i.test(ua)) {
      device = "Tablet";
    } else if (isIPhoneOrIPod || isAndroid || /Mobile/i.test(ua)) {
      device = "Mobile";
    } else if (os === "macOS" || os === "Windows" || os === "Linux") {
      device = "Desktop";
    }

    return { os: os, device: device };
  }

  const SOURCE_ALIASES = {
    fb: "Facebook",
    facebook: "Facebook",
    fb_ads: "Facebook",
    meta: "Facebook",
    ig: "Instagram",
    insta: "Instagram",
    instagram: "Instagram",
    reddit: "Reddit",
    rdt: "Reddit",
    tt: "TikTok",
    tiktok: "TikTok",
    x: "X",
    twitter: "X",
    tw: "X",
    yt: "YouTube",
    youtube: "YouTube",
    threads: "Threads",
    li: "LinkedIn",
    linkedin: "LinkedIn",
    google: "Google",
    ggl: "Google",
    discord: "Discord",
    dc: "Discord",
    wa: "WhatsApp",
    whatsapp: "WhatsApp",
    tg: "Telegram",
    telegram: "Telegram",
    pin: "Pinterest",
    pinterest: "Pinterest",
    website: "Website",
    site: "Website",
    web: "Website",
    direct: "Direct",
    other: "Other"
  };

  function detectTrafficSource() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || "";

    try {
      const params = new URLSearchParams(window.location.search);
      const explicitRaw =
        params.get("utm_source") || params.get("src") || params.get("ref") || "";
      const explicit = explicitRaw.trim().toLowerCase();
      if (explicit) {
        return Object.prototype.hasOwnProperty.call(SOURCE_ALIASES, explicit)
          ? SOURCE_ALIASES[explicit]
          : "Other";
      }

      if (params.has("igshid")) return "Instagram";
      if (params.has("fbclid")) {
        return /Instagram/i.test(ua) ? "Instagram" : "Facebook";
      }
      if (params.has("ttclid")) return "TikTok";
      if (params.has("rdt_cid")) return "Reddit";
      if (params.has("twclid")) return "X";
      if (params.has("gclid") || params.has("gbraid") || params.has("wbraid")) {
        return "Google";
      }
      if (params.has("li_fat_id")) return "LinkedIn";
    } catch {
      // Fall through to UA and referrer detection
    }

    if (/Instagram/i.test(ua)) return "Instagram";
    if (/Barcelona|Threads/i.test(ua)) return "Threads";
    if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger/i.test(ua)) return "Facebook";
    if (/Reddit/i.test(ua)) return "Reddit";
    if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "TikTok";
    if (/LinkedInApp/i.test(ua)) return "LinkedIn";
    if (/Twitter/i.test(ua)) return "X";
    if (/Pinterest/i.test(ua)) return "Pinterest";
    if (/Discord/i.test(ua)) return "Discord";
    if (/Telegram/i.test(ua)) return "Telegram";
    if (/WhatsApp/i.test(ua)) return "WhatsApp";

    const ref = document.referrer || "";
    if (!ref) return "Direct";

    try {
      const refHost = new URL(ref).hostname.toLowerCase();
      const currentHost = (window.location.hostname || "").toLowerCase();
      if (refHost === currentHost || refHost === "codermarvin.github.io") {
        return "Website";
      }

      const host = refHost.replace(/^(www\.|m\.|l\.|lm\.|mobile\.|old\.|out\.)+/, "");
      if (
        host === "facebook.com" ||
        host.endsWith(".facebook.com") ||
        host === "fb.com" ||
        host === "fb.me" ||
        host === "messenger.com" ||
        host.endsWith(".messenger.com")
      ) {
        return "Facebook";
      }
      if (host === "instagram.com" || host.endsWith(".instagram.com")) return "Instagram";
      if (host === "reddit.com" || host.endsWith(".reddit.com") || host === "redd.it") {
        return "Reddit";
      }
      if (host === "tiktok.com" || host.endsWith(".tiktok.com")) return "TikTok";
      if (
        host === "x.com" ||
        host.endsWith(".x.com") ||
        host === "twitter.com" ||
        host.endsWith(".twitter.com") ||
        host === "t.co"
      ) {
        return "X";
      }
      if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") {
        return "YouTube";
      }
      if (
        host === "threads.net" ||
        host.endsWith(".threads.net") ||
        host === "threads.com" ||
        host.endsWith(".threads.com")
      ) {
        return "Threads";
      }
      if (host === "linkedin.com" || host.endsWith(".linkedin.com") || host === "lnkd.in") {
        return "LinkedIn";
      }
      if (/^(?:[a-z0-9-]+\.)*google\.[a-z.]+$/.test(host)) return "Google";
      if (host === "discord.com" || host.endsWith(".discord.com") || host === "discord.gg") {
        return "Discord";
      }
      if (host === "whatsapp.com" || host.endsWith(".whatsapp.com") || host === "wa.me") {
        return "WhatsApp";
      }
      if (
        host === "t.me" ||
        host === "telegram.org" ||
        host.endsWith(".telegram.org") ||
        host === "telegram.me"
      ) {
        return "Telegram";
      }
      if (host === "pinterest.com" || host.endsWith(".pinterest.com") || host === "pin.it") {
        return "Pinterest";
      }
      return "Other";
    } catch {
      return "Other";
    }
  }

  function recordStoreHit() {
    const apiOrigin = resolveStoreStatsOrigin();
    if (!apiOrigin) return;

    const endpoint = apiOrigin + "/api/store-hit";
    const meta = detectClientMeta();
    const payload = JSON.stringify({
      app: STORE_APP_ID,
      os: meta.os,
      device: meta.device,
      source: detectTrafficSource()
    });

    try {
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "text/plain" });
        if (navigator.sendBeacon(endpoint, blob)) {
          return;
        }
      }
      if (typeof fetch === "function") {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: payload,
          keepalive: true
        }).catch(function () {});
      }
    } catch {
      // Never block app store redirect if telemetry fails
    }
  }

  function detectDeviceStoreUrl() {
    const ua = navigator.userAgent || navigator.vendor || window.opera || "";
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

    if (hash === "#store-stats") {
      const statsUrl = "../store-stats/?app=" + STORE_APP_ID;
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }
      if (isInitialLoad) {
        window.location.replace(statsUrl);
      } else {
        window.location.assign(statsUrl);
      }
      return;
    }

    if (hash !== "#store") {
      return;
    }

    recordStoreHit();

    const storeUrl = detectDeviceStoreUrl();
    if (storeUrl) {
      if (window.history && typeof window.history.replaceState === "function") {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search
        );
      }
      if (isInitialLoad) {
        window.location.replace(storeUrl);
      } else {
        window.location.assign(storeUrl);
      }
      return;
    }

    function scrollToDownload() {
      const downloadEl = document.getElementById("download");
      if (downloadEl) {
        downloadEl.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth"
        });
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scrollToDownload, { once: true });
    } else {
      scrollToDownload();
    }
  }

  handleStoreHash(true);
  window.addEventListener("hashchange", function () {
    handleStoreHash(false);
  });

  function logStructuredError(message, error, context) {
    const payload = {
      timestamp: new Date().toISOString(),
      level: "error",
      message: message,
      errorType: error instanceof Error ? error.name : typeof error,
      errorMessage: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      context: context
    };
    console.error(JSON.stringify(payload));
  }

  function updateCopyrightYear() {
    const year = String(new Date().getFullYear());
    const targets = document.querySelectorAll("[data-current-year]");
    for (let i = 0; i < targets.length; i++) {
      targets[i].textContent = year;
    }
  }

  function initMobileMenu() {
    const header = document.getElementById("header");
    const toggleButton = document.querySelector(".header-menu-toggle");
    const nav = document.getElementById("header-nav-wrap");
    if (!header || !toggleButton || !nav) return;

    const mobileQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia(MOBILE_BREAKPOINT_QUERY)
        : null;

    function isMobileViewport() {
      return mobileQuery ? mobileQuery.matches : window.innerWidth <= 768;
    }

    function setMenuOpen(open, restoreFocus) {
      toggleButton.classList.toggle("is-clicked", open);
      nav.classList.toggle("is-open", open);
      toggleButton.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open && restoreFocus) {
        toggleButton.focus();
      }
    }

    toggleButton.addEventListener("click", function () {
      const isOpen = toggleButton.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen, false);
    });

    const navLinks = nav.querySelectorAll("a");
    for (let i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener("click", function () {
        if (isMobileViewport()) {
          setMenuOpen(false, false);
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (
        event.key === "Escape" &&
        toggleButton.getAttribute("aria-expanded") === "true"
      ) {
        setMenuOpen(false, true);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        toggleButton.getAttribute("aria-expanded") === "true" &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false, false);
      }
    });

    if (mobileQuery && typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", function (event) {
        if (!event.matches) {
          setMenuOpen(false, false);
        }
      });
    }
  }

  function initSmoothScroll() {
    const links = document.querySelectorAll("a.smoothscroll");
    for (let i = 0; i < links.length; i++) {
      links[i].addEventListener("click", function (event) {
        const targetHash = this.hash;
        if (!/^#[A-Za-z][A-Za-z0-9_-]*$/.test(targetHash)) return;

        const targetEl = document.getElementById(targetHash.slice(1));
        if (!targetEl) return;

        event.preventDefault();
        const behavior = prefersReducedMotion() ? "auto" : "smooth";
        if (targetHash === "#top") {
          window.scrollTo({ top: 0, behavior: behavior });
        } else {
          targetEl.scrollIntoView({ behavior: behavior, block: "start" });
        }

        if (window.history && typeof window.history.pushState === "function") {
          window.history.pushState(null, "", targetHash);
        } else {
          window.location.hash = targetHash;
        }
      });
    }
  }

  function initSectionObserver() {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".header-main-nav li a[href^='#']");
    if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) {
      return;
    }

    const linkById = Object.create(null);
    for (let i = 0; i < navLinks.length; i++) {
      const href = navLinks[i].getAttribute("href");
      if (href && href.length > 1) {
        linkById[href.slice(1)] = navLinks[i];
      }
    }

    function setActiveSection(activeId) {
      for (let i = 0; i < navLinks.length; i++) {
        const link = navLinks[i];
        const li = link.parentElement;
        const isCurrent = linkById[activeId] === link;
        if (li) {
          li.classList.toggle("current", isCurrent);
        }
        if (isCurrent) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    }

    const visibleSections = Object.create(null);
    const observer = new IntersectionObserver(
      function (entries) {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          const id = entry.target.id;
          if (!id) continue;
          if (entry.isIntersecting) {
            visibleSections[id] = entry.intersectionRatio;
          } else {
            delete visibleSections[id];
          }
        }

        // Pick the earliest visible section in document order so upward scrolls into #home stay accurate.
        for (let i = 0; i < sections.length; i++) {
          const id = sections[i].id;
          if (Object.prototype.hasOwnProperty.call(visibleSections, id)) {
            setActiveSection(id);
            break;
          }
        }
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: [0, 0.1, 0.25]
      }
    );

    for (let i = 0; i < sections.length; i++) {
      observer.observe(sections[i]);
    }
  }

  function initBackToTop() {
    const goTopButton = document.getElementById("go-top");
    const heroSection = document.getElementById("home");
    if (!goTopButton) return;

    if ("IntersectionObserver" in window && heroSection) {
      const observer = new IntersectionObserver(
        function (entries) {
          for (let i = 0; i < entries.length; i++) {
            goTopButton.classList.toggle("is-visible", !entries[i].isIntersecting);
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(heroSection);
      return;
    }

    const pxShow = 500;
    const onScroll = function () {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      goTopButton.classList.toggle("is-visible", scrollTop >= pxShow);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function formatCount(num) {
    const floored = Math.floor(num);
    try {
      return new Intl.NumberFormat("en-US").format(floored);
    } catch (error) {
      logStructuredError("Failed to format stat number with Intl.NumberFormat", error, {
        value: floored
      });
      return String(floored).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }
  }

  function renderCombinedStats(stats) {
    const combined = stats && stats.combined;
    if (!combined || typeof combined !== "object") return;

    const downloads = Number(combined.downloads);
    const ratingCount = Number(combined.ratingCount);
    const averageRating = Number(combined.averageRating);

    if (
      !Number.isFinite(downloads) || downloads <= 0 || downloads > 1000000000 ||
      !Number.isFinite(ratingCount) || ratingCount <= 0 || ratingCount > 100000000 ||
      !Number.isFinite(averageRating) || averageRating < 1 || averageRating > 5
    ) {
      return;
    }

    const container = document.getElementById("fsr-download-stats");
    if (!container) return;

    const avgEl = container.querySelector('[data-stat="avg-rating"]');
    const ratingCountEl = container.querySelector('[data-stat="rating-count"]');
    const downloadCountEl = container.querySelector('[data-stat="download-count"]');
    if (!avgEl || !ratingCountEl || !downloadCountEl) return;

    function setFinalValues() {
      avgEl.textContent = averageRating.toFixed(1);
      ratingCountEl.textContent = formatCount(ratingCount);
      downloadCountEl.textContent = formatCount(downloads);
    }

    let hasAnimated = false;
    function startCountUp() {
      if (hasAnimated) return;
      hasAnimated = true;

      if (prefersReducedMotion() || typeof window.requestAnimationFrame !== "function") {
        setFinalValues();
        return;
      }

      const duration = 1200;
      let startTime = null;

      function step(timestamp) {
        if (startTime === null) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        avgEl.textContent = (averageRating * eased).toFixed(1);
        ratingCountEl.textContent = formatCount(Math.round(ratingCount * eased));
        downloadCountEl.textContent = formatCount(Math.round(downloads * eased));

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          setFinalValues();
        }
      }

      window.requestAnimationFrame(step);
    }

    if (prefersReducedMotion()) {
      setFinalValues();
      container.removeAttribute("hidden");
      return;
    }

    avgEl.textContent = "0.0";
    ratingCountEl.textContent = "0";
    downloadCountEl.textContent = "0";
    container.removeAttribute("hidden");

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              observer.disconnect();
              startCountUp();
              break;
            }
          }
        },
        { threshold: 0.25 }
      );
      observer.observe(container);
    } else {
      startCountUp();
    }
  }

  function shuffleArray(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function deduplicateReviewsById(reviews) {
    if (!Array.isArray(reviews)) return [];
    const seenIds = Object.create(null);
    const unique = [];

    for (let i = 0; i < reviews.length; i++) {
      const item = reviews[i];
      if (!item || typeof item !== "object") continue;
      if (typeof item.id !== "string" || !item.id.trim()) continue;
      if (typeof item.text !== "string" || !item.text.trim()) continue;
      if (typeof item.author !== "string" || !item.author.trim()) continue;
      if (item.store !== "apple" && item.store !== "google") continue;

      if (seenIds[item.id]) continue;
      seenIds[item.id] = true;
      unique.push(item);
    }

    return unique;
  }

  function selectWeightedReviews(reviews, totalSlides, stats) {
    const applePool = [];
    const googlePool = [];
    for (let i = 0; i < reviews.length; i++) {
      if (reviews[i].store === "apple") {
        applePool.push(reviews[i]);
      } else if (reviews[i].store === "google") {
        googlePool.push(reviews[i]);
      }
    }

    const totalPool = applePool.length + googlePool.length;
    const targetTotal = Math.min(totalSlides, totalPool);
    if (targetTotal <= 0) return [];

    const appleRatingCount = stats && stats.apple ? Number(stats.apple.ratingCount) : 0;
    const googleRatingCount = stats && stats.google ? Number(stats.google.ratingCount) : 0;
    const appleShare =
      Number.isFinite(appleRatingCount) &&
        Number.isFinite(googleRatingCount) &&
        appleRatingCount > 0 &&
        googleRatingCount > 0
        ? appleRatingCount / (appleRatingCount + googleRatingCount)
        : applePool.length / totalPool;

    let appleCount = 0;
    let googleCount = 0;
    if (applePool.length === 0) {
      googleCount = targetTotal;
    } else if (googlePool.length === 0) {
      appleCount = targetTotal;
    } else {
      appleCount = Math.min(
        applePool.length,
        Math.max(1, Math.round(appleShare * targetTotal))
      );
      googleCount = Math.min(googlePool.length, targetTotal - appleCount);
      if (appleCount + googleCount < targetTotal) {
        appleCount = Math.min(applePool.length, targetTotal - googleCount);
      }
    }

    const pickedApple = shuffleArray(applePool).slice(0, appleCount);
    const pickedGoogle = shuffleArray(googlePool).slice(0, googleCount);
    return shuffleArray(pickedApple.concat(pickedGoogle));
  }

  function createSlideElement(review) {
    const slide = document.createElement("div");
    slide.className = "testimonial-slide";

    const rating = document.createElement("div");
    rating.className = "testimonial-rating";
    rating.setAttribute("aria-label", "5 out of 5 stars");
    for (let i = 0; i < 5; i++) {
      const star = document.createElement("i");
      star.className = "fa fa-star";
      star.setAttribute("aria-hidden", "true");
      rating.appendChild(star);
    }

    const quote = document.createElement("p");
    quote.textContent = review.text;

    const authorWrap = document.createElement("div");
    authorWrap.className = "testimonial-author";

    const authorInfo = document.createElement("div");
    authorInfo.className = "author-info";

    const authorName = document.createElement("span");
    authorName.className = "author-name";
    authorName.textContent = review.author;

    const isApple = review.store === "apple";
    const storeBadge = document.createElement("span");
    storeBadge.className = "position store-badge " + (isApple ? "store-apple" : "store-google");

    const storeIcon = document.createElement("i");
    storeIcon.className = "fa " + (isApple ? "fa-apple" : "fa-android");
    storeIcon.setAttribute("aria-hidden", "true");

    const storeLabel = review.storeLabel || (isApple ? "App Store" : "Google Play");
    storeBadge.appendChild(storeIcon);
    storeBadge.appendChild(document.createTextNode(" " + storeLabel));

    authorInfo.appendChild(authorName);
    authorInfo.appendChild(storeBadge);
    authorWrap.appendChild(authorInfo);

    slide.appendChild(rating);
    slide.appendChild(quote);
    slide.appendChild(authorWrap);
    return slide;
  }

  function initCarousel(reviews) {
    const slider = document.getElementById("testimonial-slider");
    if (!slider) return;

    const viewport = slider.querySelector(".testimonial-viewport");
    const controls = slider.querySelector(".testimonial-controls");
    const dotsContainer = slider.querySelector(".testimonial-dots");
    const prevButton = slider.querySelector(".testimonial-prev");
    const nextButton = slider.querySelector(".testimonial-next");
    if (!viewport || !controls || !dotsContainer || !prevButton || !nextButton) return;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < reviews.length; i++) {
      fragment.appendChild(createSlideElement(reviews[i]));
    }
    viewport.replaceChildren(fragment);

    const slideCount = reviews.length;
    if (slideCount <= 1) {
      controls.setAttribute("hidden", "");
      return;
    }

    let currentIndex = 0;
    const dotButtons = [];
    const dotsFragment = document.createDocumentFragment();

    for (let i = 0; i < slideCount; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "testimonial-dot";
      dot.setAttribute("aria-label", "Show testimonial " + (i + 1) + " of " + slideCount);
      dot.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      dot.addEventListener("click", function () {
        goToSlide(i, true);
      });
      dotButtons.push(dot);
      dotsFragment.appendChild(dot);
    }

    dotsContainer.replaceChildren(dotsFragment);
    controls.removeAttribute("hidden");

    function updateDots(activeIndex) {
      for (let i = 0; i < dotButtons.length; i++) {
        dotButtons[i].setAttribute("aria-pressed", i === activeIndex ? "true" : "false");
      }
    }

    let isProgrammaticScroll = false;
    let programmaticScrollTimer = null;
    let scrollFrame = 0;

    function clearProgrammaticScroll() {
      isProgrammaticScroll = false;
      if (programmaticScrollTimer !== null) {
        window.clearTimeout(programmaticScrollTimer);
        programmaticScrollTimer = null;
      }
    }

    function scheduleProgrammaticScrollClear(delayMs) {
      if (programmaticScrollTimer !== null) {
        window.clearTimeout(programmaticScrollTimer);
      }
      programmaticScrollTimer = window.setTimeout(clearProgrammaticScroll, delayMs);
    }

    function goToSlide(targetIndex, smooth) {
      const normalized = ((targetIndex % slideCount) + slideCount) % slideCount;
      currentIndex = normalized;
      updateDots(normalized);

      if (scrollFrame) {
        window.cancelAnimationFrame(scrollFrame);
        scrollFrame = 0;
      }

      const width = viewport.clientWidth;
      if (width > 0) {
        const targetLeft = normalized * width;
        const useSmooth = smooth && !prefersReducedMotion();
        if (Math.abs(viewport.scrollLeft - targetLeft) > 1) {
          isProgrammaticScroll = true;
          scheduleProgrammaticScrollClear(useSmooth ? 700 : 150);
        }
        viewport.scrollTo({
          left: targetLeft,
          behavior: useSmooth ? "smooth" : "auto"
        });
      }
    }

    prevButton.addEventListener("click", function () {
      goToSlide(currentIndex - 1, true);
    });

    nextButton.addEventListener("click", function () {
      goToSlide(currentIndex + 1, true);
    });

    viewport.addEventListener(
      "scroll",
      function () {
        if (isProgrammaticScroll) {
          scheduleProgrammaticScrollClear(150);
          return;
        }
        if (scrollFrame) return;
        scrollFrame = window.requestAnimationFrame(function () {
          scrollFrame = 0;
          if (isProgrammaticScroll) return;
          const width = viewport.clientWidth;
          if (width <= 0) return;
          const nextIndex = Math.round(viewport.scrollLeft / width);
          if (nextIndex >= 0 && nextIndex < slideCount && nextIndex !== currentIndex) {
            currentIndex = nextIndex;
            updateDots(nextIndex);
          }
        });
      },
      { passive: true }
    );

    viewport.addEventListener(
      "scrollend",
      function () {
        if (isProgrammaticScroll) {
          clearProgrammaticScroll();
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", function () {
      goToSlide(currentIndex, false);
    });

    let autoplayTimer = null;
    let isHovered = false;
    let isFocused = false;

    function stopAutoplay() {
      if (autoplayTimer !== null) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function startAutoplay() {
      stopAutoplay();
      if (prefersReducedMotion() || isHovered || isFocused || document.hidden) {
        return;
      }
      autoplayTimer = window.setInterval(function () {
        goToSlide(currentIndex + 1, true);
      }, AUTOPLAY_INTERVAL_MS);
    }

    slider.addEventListener("mouseenter", function () {
      isHovered = true;
      stopAutoplay();
    });

    slider.addEventListener("mouseleave", function () {
      isHovered = false;
      startAutoplay();
    });

    slider.addEventListener("focusin", function () {
      isFocused = true;
      stopAutoplay();
    });

    slider.addEventListener("focusout", function (event) {
      if (!slider.contains(event.relatedTarget)) {
        isFocused = false;
        startAutoplay();
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stopAutoplay();
      } else {
        startAutoplay();
      }
    });

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia(REDUCED_MOTION_QUERY)
        : null;
    if (motionQuery && typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", function () {
        if (prefersReducedMotion()) {
          stopAutoplay();
        } else {
          startAutoplay();
        }
      });
    }

    startAutoplay();
  }

  async function initReviewsAndStats() {
    if (typeof window.fetch !== "function") return;

    const controller =
      typeof window.AbortController === "function" ? new window.AbortController() : null;
    const timeoutId = controller
      ? window.setTimeout(function () {
        controller.abort();
      }, FETCH_TIMEOUT_MS)
      : null;

    let data = null;
    try {
      const response = await window.fetch("data/reviews.json", {
        cache: "no-cache",
        signal: controller ? controller.signal : undefined
      });
      if (!response.ok) {
        throw new Error("HTTP " + response.status + " fetching data/reviews.json");
      }
      data = await response.json();
    } catch (error) {
      logStructuredError("Failed to load reviews data", error, {
        endpoint: "data/reviews.json"
      });
      return;
    } finally {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    }

    if (!data || typeof data !== "object") return;

    const stats = data.stats && typeof data.stats === "object" ? data.stats : null;
    if (stats) {
      renderCombinedStats(stats);
    }

    const uniqueReviews = deduplicateReviewsById(data.reviews);
    if (uniqueReviews.length > 0) {
      const selected = selectWeightedReviews(uniqueReviews, MAX_TESTIMONIAL_SLIDES, stats);
      if (selected.length > 0) {
        initCarousel(selected);
      }
    }
  }

  updateCopyrightYear();
  initMobileMenu();
  initSmoothScroll();
  initSectionObserver();
  initBackToTop();
  initReviewsAndStats();
})();
