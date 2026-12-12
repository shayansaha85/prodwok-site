(() => {
  const THEME_KEY = 'prodwok-website-theme';
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  // Theme-synced App Screenshot Switcher (12 sections, light & dark)
  const SHOTS = {
    dashboard: {
      file: 'dashboard.png',
      alt: 'prodwok Dashboard showing active Pomodoro timer, today’s tasks, upcoming deadlines, and 7-day productivity chart',
      title: 'Dashboard',
      desc: 'Live Pomodoro timer, today’s tasks, upcoming deadlines, 7-day analytics, and daily habits at a glance.',
    },
    todo: {
      file: 'todo.png',
      alt: 'prodwok To-Do List with natural-language quick add, priorities, tags, and Eisenhower Matrix toggle',
      title: 'To-Do List',
      desc: 'Natural-language quick add, priorities, subtasks, saved filters, and Eisenhower Matrix view.',
    },
    pomodoro: {
      file: 'pomodoro.png',
      alt: 'prodwok Pomodoro timer with focus presets, focus ring, ambient audio controls, and daily goal stats',
      title: 'Pomodoro',
      desc: 'Timestamp-synced focus intervals, Zen mode, ambient audio (Brown Noise, Rain, Static), and daily focus goals.',
    },
    kanban: {
      file: 'kanban.png',
      alt: 'prodwok Kanban Boards with Backlog, To Do, In Progress, Review, and Done columns',
      title: 'Kanban Boards',
      desc: 'Up to 5 full-width columns with drag-and-drop cards, custom column shades, priorities, and subtasks.',
    },
    calendar: {
      file: 'calendar.png',
      alt: 'prodwok Calendar & Planner with monthly grid, day plan sidebar, tasks, and .ics import',
      title: 'Calendar & Planner',
      desc: 'Day, Week, Month, and Year views linking plans, tasks, Kanban boards, and meeting notes—plus .ics import.',
    },
    habits: {
      file: 'habits.png',
      alt: 'prodwok Habits tracker with daily check-ins, streaks, and weekly completion rates',
      title: 'Habits',
      desc: 'Daily habit check-ins, streak tracking, and consistency progress synced with your Dashboard.',
    },
    countdowns: {
      file: 'countdowns.png',
      alt: 'prodwok Countdowns view showing pinned event and milestone countdown cards',
      title: 'Countdowns',
      desc: 'Pin important deadlines, launches, and milestones with live countdown cards.',
    },
    expenses: {
      file: 'expenses.png',
      alt: 'prodwok Expenses & Budget view with monthly budget progress, daily cashflow chart, and PDF export',
      title: 'Expenses & Budget',
      desc: 'Monthly budget tracking, incoming vs. outgoing cashflow charts, and styled PDF financial statement export.',
    },
    journal: {
      file: 'journal.png',
      alt: 'prodwok Daily Journal with mood check-ins and private offline reflection entries',
      title: 'Daily Journal',
      desc: 'Private daily journaling with mood check-ins and searchable entry history.',
    },
    notes: {
      file: 'notes.png',
      alt: 'prodwok Rich Notes editor with pinned notes list and formatting toolbar including Bold, Italic, Underline, and Checklists',
      title: 'Notes',
      desc: 'Pinned scratchpad and rich-text notes with Bold, Italic, Underline (Ctrl+U), lists, quotes, and code.',
    },
    'meeting-notes': {
      file: 'meeting-notes.png',
      alt: 'prodwok Meeting Notes with structured template, attendees, linked Kanban board, tables, and action items',
      title: 'Meeting Notes',
      desc: 'Structured templates, attendees, tables, PDF/Markdown export, and one-click action-item conversion to tasks.',
    },
    'read-later': {
      file: 'read-later.png',
      alt: 'prodwok Read Later bookmarks manager with site icons, categories, and read/unread filters',
      title: 'Read Later',
      desc: 'Save links and articles locally with automatic website icons, categories, and favorites.',
    },
  };

  const shotImg = document.getElementById('active-screenshot');
  const shotCaption = document.getElementById('active-caption');
  const shotCounter = document.getElementById('shot-counter');
  const shotTabs = Array.from(document.querySelectorAll('.shot-tab'));
  const shotPrev = document.getElementById('shot-prev');
  const shotNext = document.getElementById('shot-next');
  let activeShotIdx = 0;

  function selectShot(index) {
    if (shotTabs.length === 0) return;
    const safeIdx = (index + shotTabs.length) % shotTabs.length;
    const tab = shotTabs[safeIdx];
    const key = tab?.getAttribute('data-shot');
    const data = key ? SHOTS[key] : null;
    if (!data || !shotImg || !shotCaption) return;
    activeShotIdx = safeIdx;
    const folder = root.classList.contains('dark') ? 'dark' : 'light';
    shotTabs.forEach((t, i) => t.setAttribute('aria-selected', String(i === safeIdx)));
    shotImg.src = `assets/screenshots/${folder}/${data.file}`;
    shotImg.alt = data.alt;
    shotCaption.innerHTML = `<strong>${data.title}</strong> — ${data.desc}`;
    if (shotCounter) shotCounter.textContent = `${safeIdx + 1} / ${shotTabs.length}`;
  }

  shotTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectShot(idx));
  });
  shotPrev?.addEventListener('click', () => selectShot(activeShotIdx - 1));
  shotNext?.addEventListener('click', () => selectShot(activeShotIdx + 1));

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
  let activeModal = null;
  let lastOpener = null;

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

  closeModalBtn?.addEventListener('click', closeActiveModal);
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeActiveModal);
  });
  [supportModal, downloadModal].forEach((modal) => {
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
    btn.addEventListener('click', async () => {
      const targetEl = btn.closest('.checksum-bar')?.querySelector('.checksum-value') || shaEl;
      const hash = targetEl?.textContent?.trim();
      if (!hash) return;
      try {
        await navigator.clipboard.writeText(hash);
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1500);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(targetEl);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    });
  });
})();
