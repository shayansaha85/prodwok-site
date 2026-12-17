(() => {
  const THEME_KEY = 'prodwok-website-theme';
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  // Theme-synced App Screenshot Switcher (12 sections, light & dark)
  const SHOTS = {
    dashboard: {
      file: 'dashboard',
      alt: 'prodwok Dashboard showing active Pomodoro timer, today’s tasks, upcoming deadlines, and 7-day productivity chart',
      title: 'Dashboard',
      desc: 'Live Pomodoro timer, today’s tasks, upcoming deadlines, 7-day analytics, and daily habits at a glance.',
    },
    todo: {
      file: 'todo',
      alt: 'prodwok To-Do List with natural-language quick add, priorities, tags, and Eisenhower Matrix toggle',
      title: 'To-Do List',
      desc: 'Natural-language quick add, priorities, subtasks, saved filters, and Eisenhower Matrix view.',
    },
    pomodoro: {
      file: 'pomodoro',
      alt: 'prodwok Pomodoro timer with focus presets, focus ring, ambient audio controls, and daily goal stats',
      title: 'Pomodoro',
      desc: 'Timestamp-synced focus intervals, Zen mode, ambient audio (Brown Noise, Rain, Static), and daily focus goals.',
    },
    kanban: {
      file: 'kanban',
      alt: 'prodwok Kanban Boards with Backlog, To Do, In Progress, Review, and Done columns',
      title: 'Kanban Boards',
      desc: 'Up to 5 full-width columns with drag-and-drop cards, custom column shades, priorities, and subtasks.',
    },
    calendar: {
      file: 'calendar',
      alt: 'prodwok Calendar & Planner with monthly grid, day plan sidebar, tasks, and .ics import',
      title: 'Calendar & Planner',
      desc: 'Day, Week, Month, and Year views linking plans, tasks, Kanban boards, and meeting notes—plus .ics import.',
    },
    habits: {
      file: 'habits',
      alt: 'prodwok Habits tracker with daily check-ins, streaks, and weekly completion rates',
      title: 'Habits',
      desc: 'Daily habit check-ins, streak tracking, and consistency progress synced with your Dashboard.',
    },
    countdowns: {
      file: 'countdowns',
      alt: 'prodwok Countdowns view showing pinned event and milestone countdown cards',
      title: 'Countdowns',
      desc: 'Pin important deadlines, launches, and milestones with live countdown cards.',
    },
    expenses: {
      file: 'expenses',
      alt: 'prodwok Expenses & Budget view with monthly budget progress, daily cashflow chart, and PDF export',
      title: 'Expenses & Budget',
      desc: 'Monthly budget tracking, incoming vs. outgoing cashflow charts, and styled PDF financial statement export.',
    },
    journal: {
      file: 'journal',
      alt: 'prodwok Daily Journal with mood check-ins and private offline reflection entries',
      title: 'Daily Journal',
      desc: 'Private daily journaling with mood check-ins and searchable entry history.',
    },
    notes: {
      file: 'notes',
      alt: 'prodwok Rich Notes editor with pinned notes list and formatting toolbar including Bold, Italic, Underline, and Checklists',
      title: 'Notes',
      desc: 'Pinned scratchpad and rich-text notes with Bold, Italic, Underline (Ctrl+U), lists, quotes, and code.',
    },
    'meeting-notes': {
      file: 'meeting-notes',
      alt: 'prodwok Meeting Notes with structured template, attendees, linked Kanban board, tables, and action items',
      title: 'Meeting Notes',
      desc: 'Structured templates, attendees, tables, PDF/Markdown export, and one-click action-item conversion to tasks.',
    },
    'read-later': {
      file: 'read-later',
      alt: 'prodwok Read Later bookmarks manager with site icons, categories, and read/unread filters',
      title: 'Read Later',
      desc: 'Save links and articles locally with automatic website icons, categories, and favorites.',
    },
  };

  const SHOT_KEYS = Object.keys(SHOTS);
  const showcaseEl = document.getElementById('screenshots');
  const shotImg = document.getElementById('active-screenshot');
  const shotCaption = document.getElementById('active-caption');
  const shotCounter = document.getElementById('shot-counter');
  const shotDotsWrap = document.getElementById('shot-dots');
  const prefetchedShots = new Set();
  const shotDots = [];
  let activeShotIdx = 0;
  let carouselTimer = null;
  let carouselPaused = false;

  if (shotDotsWrap) {
    SHOT_KEYS.forEach((key, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'shot-dot';
      dot.setAttribute('aria-label', `Show ${SHOTS[key].title}`);
      dot.setAttribute('aria-current', idx === 0 ? 'true' : 'false');
      dot.addEventListener('click', () => {
        selectShot(idx, idx < activeShotIdx ? -1 : 1);
        restartCarousel();
      });
      shotDotsWrap.appendChild(dot);
      shotDots.push(dot);
    });
  }

  function getShotPaths(key) {
    const data = key ? SHOTS[key] : null;
    if (!data) return null;
    const folder = root.classList.contains('dark') ? 'dark' : 'light';
    const base = `assets/screenshots/${folder}/${data.file}`;
    return {
      data,
      src: `${base}.webp`,
      srcset: `${base}-1024.webp 1024w, ${base}.webp 2040w`,
    };
  }

  function prefetchShot(index) {
    if (SHOT_KEYS.length === 0) return;
    const safeIdx = (index + SHOT_KEYS.length) % SHOT_KEYS.length;
    const paths = getShotPaths(SHOT_KEYS[safeIdx]);
    if (!paths) return;
    const target = window.innerWidth * (window.devicePixelRatio || 1) > 1200
      ? paths.src
      : paths.src.replace(/\.webp$/, '-1024.webp');
    if (prefetchedShots.has(target)) return;
    prefetchedShots.add(target);
    const img = new Image();
    img.src = target;
  }

  function selectShot(index, dir = 1) {
    if (SHOT_KEYS.length === 0) return;
    const safeIdx = (index + SHOT_KEYS.length) % SHOT_KEYS.length;
    const paths = getShotPaths(SHOT_KEYS[safeIdx]);
    if (!paths || !shotImg || !shotCaption) return;
    const { data, src, srcset } = paths;
    const alreadyActive = activeShotIdx === safeIdx && shotImg.getAttribute('src') === src;
    activeShotIdx = safeIdx;
    prefetchShot(safeIdx + 1);
    if (alreadyActive) return;

    shotDots.forEach((d, i) => d.setAttribute('aria-current', String(i === safeIdx)));
    shotImg.classList.remove('anim-next', 'anim-prev');
    shotImg.srcset = srcset;
    shotImg.src = src;
    shotImg.alt = data.alt;
    void shotImg.offsetWidth;
    shotImg.classList.add(dir < 0 ? 'anim-prev' : 'anim-next');
    shotCaption.innerHTML = `<strong>${data.title}</strong> — ${data.desc}`;
    if (shotCounter) shotCounter.textContent = `${safeIdx + 1} / ${SHOT_KEYS.length}`;
  }

  function stopCarousel() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  function startCarousel() {
    stopCarousel();
    if (
      carouselPaused ||
      document.hidden ||
      !shotImg ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    carouselTimer = setInterval(() => selectShot(activeShotIdx + 1), 4000);
  }

  function restartCarousel() {
    startCarousel();
  }

  document.querySelectorAll('[data-shot-prev]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectShot(activeShotIdx - 1, -1);
      restartCarousel();
    });
  });
  document.querySelectorAll('[data-shot-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectShot(activeShotIdx + 1, 1);
      restartCarousel();
    });
  });

  if (showcaseEl) {
    showcaseEl.addEventListener('pointerenter', () => {
      carouselPaused = true;
      stopCarousel();
    });
    showcaseEl.addEventListener('pointerleave', () => {
      carouselPaused = false;
      startCarousel();
    });
    showcaseEl.addEventListener('focusin', () => {
      carouselPaused = true;
      stopCarousel();
    });
    showcaseEl.addEventListener('focusout', (e) => {
      if (!showcaseEl.contains(e.relatedTarget)) {
        carouselPaused = false;
        startCarousel();
      }
    });

    let touchStartX = 0;
    showcaseEl.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0]?.clientX ?? 0;
    }, { passive: true });
    showcaseEl.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX;
      if (Math.abs(dx) > 40) {
        const dir = dx < 0 ? 1 : -1;
        selectShot(activeShotIdx + dir, dir);
        restartCarousel();
      }
    }, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCarousel();
    else startCarousel();
  });

  startCarousel();

  function getSavedTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
  }

  function applyTheme(mode) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
    root.classList.toggle('dark', isDark);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', `Theme: ${mode}. Click to switch.`);
      themeBtn.title = `Theme: ${mode}`;
    }
    if (themeLabel) {
      themeLabel.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
    }
    selectShot(activeShotIdx);
  }

  let currentTheme = getSavedTheme();
  applyTheme(currentTheme);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (currentTheme === 'system') applyTheme('system');
  });

  themeBtn?.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : currentTheme === 'dark' ? 'system' : 'light';
    localStorage.setItem(THEME_KEY, currentTheme);
    applyTheme(currentTheme);
  });

  // Mobile menu toggle
  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  mobileBtn?.addEventListener('click', () => {
    const open = mobileMenu.hasAttribute('hidden');
    if (open) mobileMenu.removeAttribute('hidden');
    else mobileMenu.setAttribute('hidden', '');
    mobileBtn.setAttribute('aria-expanded', String(open));
  });
  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.setAttribute('hidden', '');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // FAQ accordion
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        if (expanded) panel.setAttribute('hidden', '');
        else panel.removeAttribute('hidden');
      }
      const sign = trigger.querySelector('.faq-sign');
      if (sign) sign.textContent = expanded ? '+' : '−';
    });
  });

  // Inbuilt page modals (Support Developer & Download Instructions)
  const supportModal = document.getElementById('support-modal');
  const closeModalBtn = document.getElementById('close-support-modal');
  const downloadModal = document.getElementById('download-modal');
  const closeDownloadBtn = document.getElementById('close-download-modal');
  const unixModal = document.getElementById('unix-download-modal');
  const closeUnixBtn = document.getElementById('close-unix-modal');
  const unixBadge = document.getElementById('unix-modal-badge');
  const unixTitle = document.getElementById('unix-modal-title');
  const unixFallback = document.getElementById('unix-modal-fallback');
  const unixSteps = document.getElementById('unix-modal-steps');
  let activeModal = null;
  let lastOpener = null;

  const UNIX_GUIDES = {
    mac: {
      badge: 'macOS · Apple Silicon & Intel',
      title: 'Installing prodwok on macOS',
      url: 'https://github.com/shayansaha85/prodwok-codebase/releases/download/v1.0.0/prodwok-1.0.0-mac.zip',
      steps: [
        {
          label: 'Unzip the downloaded archive and open Terminal inside the folder:',
          cmd: 'unzip prodwok-1.0.0-mac.zip && cd prodwok-mac',
        },
        {
          label: 'Option A — Install once as a background service (auto-starts on login), then open http://127.0.0.1:47291/ anytime:',
          cmd: 'bash install-service.sh',
        },
        {
          label: 'Manage the macOS background service later (start/restart or stop):',
          cmd: 'launchctl kickstart -k gui/$(id -u)/com.prodwok.server',
        },
        {
          label: 'Option B — Or run directly in Terminal without installing a service (opens browser automatically):',
          cmd: 'bash start-prodwok.sh',
        },
      ],
    },
    linux: {
      badge: 'Linux · x64 & ARM64',
      title: 'Installing prodwok on Linux',
      url: 'https://github.com/shayansaha85/prodwok-codebase/releases/download/v1.0.0/prodwok-1.0.0-linux.zip',
      steps: [
        {
          label: 'Unzip the downloaded archive and open Terminal inside the folder:',
          cmd: 'unzip prodwok-1.0.0-linux.zip && cd prodwok-linux',
        },
        {
          label: 'Option A — Install once as a systemd service, then open http://127.0.0.1:47291/ anytime:',
          cmd: 'bash install-service.sh',
        },
        {
          label: 'From then on, start, stop, or check status with systemctl:',
          cmd: 'sudo systemctl start prodwok',
        },
        {
          label: 'Option B — Or run directly in Terminal without systemd (opens default browser automatically):',
          cmd: 'bash start-prodwok.sh',
        },
      ],
    },
  };

  function copyWithFeedback(btn, text, fallbackEl) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(
      () => {
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1500);
      },
      () => {
        if (!fallbackEl) return;
        const range = document.createRange();
        range.selectNodeContents(fallbackEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      },
    );
  }

  function openUnixModal(osKey, opener) {
    const info = UNIX_GUIDES[osKey];
    if (!info || !unixModal) return;
    if (unixBadge) unixBadge.textContent = info.badge;
    if (unixTitle) unixTitle.textContent = info.title;
    if (unixFallback) {
      unixFallback.setAttribute('href', info.url);
      unixFallback.setAttribute('download', info.url.split('/').pop() || '');
    }
    if (unixSteps) {
      unixSteps.replaceChildren();
      info.steps.forEach((step) => {
        const li = document.createElement('li');
        const p = document.createElement('span');
        p.textContent = step.label;
        const box = document.createElement('div');
        box.className = 'cmd-box';
        const code = document.createElement('code');
        code.className = 'mono';
        code.textContent = step.cmd;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy-btn';
        btn.textContent = 'Copy';
        btn.addEventListener('click', () => copyWithFeedback(btn, step.cmd, code));
        box.append(code, btn);
        li.append(p, box);
        unixSteps.appendChild(li);
      });
    }
    openModal(unixModal, closeUnixBtn, opener);
  }

  function openModal(modal, focusTarget, opener) {
    if (!modal) return;
    if (activeModal && activeModal !== modal) {
      activeModal.setAttribute('hidden', '');
    }
    lastOpener = opener || null;
    activeModal = modal;
    modal.removeAttribute('hidden');
    focusTarget?.focus();
  }

  function closeActiveModal() {
    if (!activeModal) return;
    activeModal.setAttribute('hidden', '');
    activeModal = null;
    if (lastOpener && typeof lastOpener.focus === 'function') {
      lastOpener.focus();
    }
  }

  document.querySelectorAll('[data-open-support]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(supportModal, closeModalBtn, btn));
  });
  document.querySelectorAll('a[download="prodwok-setup.exe"]').forEach((link) => {
    link.addEventListener('click', () => openModal(downloadModal, closeDownloadBtn, link));
  });
  document.querySelectorAll('[data-open-unix]').forEach((el) => {
    el.addEventListener('click', () => {
      const osKey = el.getAttribute('data-open-unix');
      if (osKey) openUnixModal(osKey, el);
    });
  });

  closeModalBtn?.addEventListener('click', closeActiveModal);
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeActiveModal);
  });
  [supportModal, downloadModal, unixModal].forEach((modal) => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeActiveModal();
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeModal) {
      closeActiveModal();
    }
  });

  // Copy installer SHA-256 checksum (works in both download section and popup)
  const shaEl = document.getElementById('installer-sha256');
  document.querySelectorAll('[data-copy-sha256]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetEl = btn.closest('.checksum-bar')?.querySelector('.checksum-value') || shaEl;
      copyWithFeedback(btn, targetEl?.textContent?.trim(), targetEl);
    });
  });
})();
