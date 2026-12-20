(() => {
  const THEME_KEY = 'prodwok-website-theme';
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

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
  const unixVideo = document.getElementById('unix-modal-video');
  const unixSteps = document.getElementById('unix-modal-steps');
  let activeModal = null;
  let lastOpener = null;

  const UNIX_GUIDES = {
    mac: {
      badge: 'macOS · Apple Silicon & Intel',
      title: 'Installing prodwok on macOS',
      video: 'https://www.youtube.com/watch?v=mv8kQTsHGgU&t=104s',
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
      video: 'https://www.youtube.com/watch?v=mv8kQTsHGgU&t=174s',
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
    if (unixVideo) unixVideo.setAttribute('href', info.video);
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
