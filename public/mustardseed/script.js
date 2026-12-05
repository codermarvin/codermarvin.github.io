(() => {
  'use strict';

  const GOOGLE_SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycbyuIfEy86MaUrIQ2bP2z2rKVHO4Y8gKEoupENHFFHnqtTQ7LT0ADgmQ8MEzuX8FjrwQRA/exec';
  const WAITLIST_SOURCE = 'Mustard Seed Website';
  const WAITLIST_JOINED_KEY = 'mustardseed_waitlist_joined';
  const MAX_EMAIL_LENGTH = 254;
  const MAX_WAITLIST_COUNT = 100000000;
  const LOCAL_PART_PATTERN = /^[A-Za-z0-9.!#$%&*/?^_`{|}~][A-Za-z0-9.!#$%&*+/=?^_`{|}~-]*$/;
  const DOMAIN_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
  const UNSAFE_EMAIL_CHARS = /[\x00-\x1f\x7f<>"'\\\s]/;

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
      title: 'Daily Garden & Streak',
      image: 'images/app-preview-5.png',
      alt: 'Mustard Seed Daily Garden screen showing Stage 4 Young Plant, 12-day streak, 103 chapters read, and active reading reminder',
      description:
        'See your plant stage, current streak, best streak, and total chapters read at a glance, with gentle snoozeable reading reminders.',
      points: [
        '7 botanical growth stages tied to reading consistency',
        'Live progress bar toward your next plant stage',
        'Snooze or dismiss active daily reminders with one tap'
      ]
    },
    {
      badge: 'Screen 6 of 8',
      title: 'Read, Listen & Local Reflections',
      image: 'images/app-preview-6.png',
      alt: 'Mustard Seed Read and Reflect screen showing Leviticus 14-15, chapter checkboxes, and personal reflection box with dictate button',
      description:
        'Open each day\'s chapters for text or audio, check off chapters as you read, and write or dictate private reflections auto-saved on your device.',
      points: [
        'Direct Read and Listen actions for every daily assignment',
        'Individual chapter check-offs to track partial progress',
        'Write or dictate private reflections auto-saved locally'
      ]
    },
    {
      badge: 'Screen 7 of 8',
      title: 'One-Year Reading Plan',
      image: 'images/app-preview-7.png',
      alt: 'Mustard Seed One-Year Reading Plan screen showing filters, overall completion percentage, and color-coded biblical sections',
      description:
        'Browse 364 daily assignments across color-coded biblical sections with filters for All, Unfinished, Completed, and Historical markers plus Jump to Today.',
      points: [
        'Color-coded sections with per-section completion bars',
        'Filter by All, Unfinished, Completed, or Historical markers',
        'Jump straight to today\'s assignment with one tap'
      ]
    },
    {
      badge: 'Screen 8 of 8',
      title: 'Growth, Milestones & Multiple Goals',
      image: 'images/app-preview-8.png',
      alt: 'Mustard Seed Growth and Goals screen showing multiple active reading goals including One-Year Bible, Jesus\' Life and Ministry, and Psalms and Proverbs',
      description:
        'Track multiple active reading goals side by side, from the One-Year Bible to Jesus\' Life & Ministry or Psalms & Proverbs, each with its own plant and streak.',
      points: [
        'Create, switch, edit, archive, or reset multiple reading goals',
        'Each goal grows its own plant stage and streak independently',
        'Switch between Active Goal, Garden, and Goals tabs anytime'
      ]
    }
  ];

  /**
   * Validates email in linear time without backtracking and blocks formula/HTML characters.
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    if (email.length < 3 || email.length > MAX_EMAIL_LENGTH) {
      return false;
    }
    if (/^[=+\-@]/.test(email) || UNSAFE_EMAIL_CHARS.test(email)) {
      return false;
    }

    const parts = email.split('@');
    if (parts.length !== 2) {
      return false;
    }

    const [local, domain] = parts;
    if (local.length < 1 || local.length > 64 || domain.length < 3 || domain.length > 253) {
      return false;
    }
    if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
      return false;
    }
    if (!LOCAL_PART_PATTERN.test(local) || !DOMAIN_PATTERN.test(domain)) {
      return false;
    }

    const tld = domain.slice(domain.lastIndexOf('.') + 1);
    return tld.length >= 2;
  }

  /**
   * Records a non-PII boolean submission flag in localStorage.
   */
  function markWaitlistJoined() {
    try {
      window.localStorage.setItem(WAITLIST_JOINED_KEY, 'true');
    } catch {
      // Storage may be unavailable in private browsing or restricted sandboxes.
    }
  }

  /**
   * Renders waitlist confirmation using DOM element creation and textContent only.
   * @param {HTMLElement} container
   * @param {string} email
   */
  function renderWaitlistSuccess(container, email) {
    container.replaceChildren();

    const title = document.createElement('strong');
    title.className = 'waitlist-success-title';
    title.textContent = 'Your seed is planted!';

    const body = document.createElement('span');
    body.append('We saved ');

    const emailNode = document.createElement('span');
    emailNode.className = 'waitlist-success-email';
    emailNode.textContent = email;

    body.append(emailNode, ' to the Mustard Seed waitlist. We will send one email when the app launches.');
    container.append(title, body);
    container.hidden = false;
  }

  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const navLinks = document.getElementById('main-nav-links');
    if (!toggleBtn || !navLinks) return;

    const closeMenu = () => {
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.classList.remove('is-active');
      navLinks.classList.remove('is-open');
      document.body.classList.remove('nav-open');
    };

    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!expanded));
      toggleBtn.classList.toggle('is-active', !expanded);
      navLinks.classList.toggle('is-open', !expanded);
      document.body.classList.toggle('nav-open', !expanded);
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
        closeMenu();
        toggleBtn.focus();
      }
    });

    const mobileMq = window.matchMedia('(max-width: 760px)');
    const handleViewportChange = (event) => {
      if (!event.matches && navLinks.classList.contains('is-open')) {
        closeMenu();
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
      });

      if (spotlightPanel && tabs[index]?.id) {
        spotlightPanel.setAttribute('aria-labelledby', tabs[index].id);
      }

      spotlightImg.src = screen.image;
      spotlightImg.alt = screen.alt;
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

  function parseWaitlistCount(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const raw = payload.count ?? payload.total;
    if (typeof raw !== 'number' && typeof raw !== 'string') return null;
    const count = Number(raw);
    if (!Number.isInteger(count) || count < 0 || count > MAX_WAITLIST_COUNT) {
      return null;
    }
    return count;
  }

  function initWaitlistCounter() {
    const counters = Array.from(document.querySelectorAll('[data-waitlist-counter]'))
      .map((root) => ({
        root,
        valueEl: root.querySelector('[data-waitlist-count]'),
        labelEl: root.querySelector('[data-waitlist-label]'),
        hasAnimated: false,
        rafId: null
      }))
      .filter((entry) => entry.valueEl && entry.labelEl);

    if (!counters.length) {
      return { increment: () => { } };
    }

    let currentCount = null;
    let hasIncremented = false;

    const getLabel = (count) =>
      count === 1 ? 'seed planted on the waitlist' : 'seeds planted on the waitlist';

    const prefersReducedMotion = () =>
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const triggerBump = (valueEl) => {
      valueEl.classList.remove('is-bumping');
      void valueEl.offsetWidth;
      valueEl.classList.add('is-bumping');
    };

    const setEntryValue = (entry, count, { bump = false } = {}) => {
      if (entry.rafId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(entry.rafId);
        entry.rafId = null;
      }
      entry.valueEl.textContent = count.toLocaleString();
      entry.labelEl.textContent = getLabel(count);
      entry.root.hidden = false;
      entry.root.classList.add('is-revealed');
      if (bump && !prefersReducedMotion()) {
        triggerBump(entry.valueEl);
      }
    };

    const animateEntry = (entry, targetCount) => {
      if (entry.hasAnimated) {
        setEntryValue(entry, targetCount);
        return;
      }
      entry.hasAnimated = true;

      if (prefersReducedMotion() || typeof window.requestAnimationFrame !== 'function') {
        setEntryValue(entry, targetCount);
        return;
      }

      const duration = Math.min(1400, Math.max(850, targetCount * 45));
      let startTime = null;
      let lastRendered = -1;

      entry.valueEl.textContent = '0';
      entry.labelEl.textContent = getLabel(targetCount);
      entry.root.hidden = false;
      entry.root.classList.add('is-revealed');

      const step = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const displayValue = Math.round(targetCount * eased);

        if (displayValue !== lastRendered) {
          lastRendered = displayValue;
          entry.valueEl.textContent = displayValue.toLocaleString();
        }

        if (progress < 1) {
          entry.rafId = window.requestAnimationFrame(step);
        } else {
          entry.rafId = null;
          setEntryValue(entry, targetCount, { bump: true });
        }
      };

      entry.rafId = window.requestAnimationFrame(step);
    };

    const revealCount = (count) => {
      if (!Number.isInteger(count) || count < 1) {
        counters.forEach(({ root }) => {
          root.hidden = true;
        });
        return;
      }

      const reduced = prefersReducedMotion();

      counters.forEach((entry) => {
        entry.labelEl.textContent = getLabel(count);
        entry.valueEl.textContent = reduced ? count.toLocaleString() : '0';
        entry.root.hidden = false;
        entry.root.classList.add('is-revealed');

        if (reduced || typeof window.IntersectionObserver !== 'function') {
          animateEntry(entry, count);
          return;
        }

        const observer = new window.IntersectionObserver(
          (entries) => {
            if (entries.some((item) => item.isIntersecting)) {
              observer.disconnect();
              animateEntry(entry, currentCount ?? count);
            }
          },
          { threshold: 0.2 }
        );
        observer.observe(entry.root);
      });
    };

    const countUrl = new URL(GOOGLE_SCRIPT_URL);
    countUrl.searchParams.set('source', WAITLIST_SOURCE);

    fetch(countUrl.toString(), { method: 'GET', cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const parsed = parseWaitlistCount(data);
        if (parsed === null) return;
        currentCount = parsed;
        if (currentCount >= 1) {
          revealCount(currentCount);
        }
      })
      .catch(() => {
        // Keep counters hidden until the Apps Script doGet endpoint returns a valid count.
      });

    return {
      increment: () => {
        if (hasIncremented || currentCount === null) return;
        hasIncremented = true;
        currentCount = Math.min(currentCount + 1, MAX_WAITLIST_COUNT);
        counters.forEach((entry) => {
          entry.hasAnimated = true;
          setEntryValue(entry, currentCount, { bump: true });
        });
      }
    };
  }

  function initWaitlistForms(waitlistCounter) {
    const formPairs = [
      {
        form: document.getElementById('waitlist-form'),
        input: document.getElementById('waitlist-email-hero'),
        error: document.getElementById('waitlist-error-hero'),
        success: document.getElementById('waitlist-success')
      },
      {
        form: document.getElementById('waitlist-form-bottom'),
        input: document.getElementById('waitlist-email-bottom'),
        error: document.getElementById('waitlist-error-bottom'),
        success: document.getElementById('waitlist-success-bottom')
      }
    ].filter((entry) => entry.form && entry.input && entry.error && entry.success);

    formPairs.forEach((entry) => {
      const { form, input, error, success } = entry;
      const submitBtn = form.querySelector('.waitlist-submit');
      const submitLabel = submitBtn ? submitBtn.querySelector('span') : null;
      const defaultBtnLabel = submitLabel ? submitLabel.textContent : 'Join Waitlist';

      const clearError = () => {
        error.textContent = '';
        error.hidden = true;
        input.removeAttribute('aria-invalid');
      };

      const showError = (message) => {
        error.textContent = message;
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
      };

      input.addEventListener('input', () => {
        if (!error.hidden) {
          clearError();
        }
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearError();

        const email = input.value.trim();
        if (!email) {
          showError('Please enter your email address.');
          input.focus();
          return;
        }
        if (email.length > MAX_EMAIL_LENGTH) {
          showError('Email address must be 254 characters or fewer.');
          input.focus();
          return;
        }
        if (!isValidEmail(email)) {
          showError('Please enter a valid email address (for example, name@example.com).');
          input.focus();
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          if (submitLabel) submitLabel.textContent = 'Planting...';
        }

        try {
          await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
              email,
              source: WAITLIST_SOURCE,
              submittedAt: new Date().toISOString()
            })
          });
        } catch {
          showError('We could not reach the waitlist service. Please check your connection and try again.');
          input.focus();
          return;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            if (submitLabel) submitLabel.textContent = defaultBtnLabel;
          }
        }

        markWaitlistJoined();
        if (waitlistCounter && typeof waitlistCounter.increment === 'function') {
          waitlistCounter.increment();
        }
        form.hidden = true;
        renderWaitlistSuccess(success, email);
        if (typeof success.focus === 'function') {
          success.focus();
        }
      });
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
    const waitlistCounter = initWaitlistCounter();
    initWaitlistForms(waitlistCounter);
    initFooterYear();
  });
})();
