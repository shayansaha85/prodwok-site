// "Keep the lights on": tap each window while it is lit. Pointer, touch and keyboard (arrows + Enter)
(() => {
  const section = document.getElementById('play');
  if (!section) return;

  const ROUND = 20000;
  const COLS = 4;
  const BEST_KEY = 'prodwok-website-game-best';
  const tower = section.querySelector('.game-tower');
  const start = section.querySelector('.game-start');
  const timeEl = section.querySelector('[data-time]');
  const scoreEl = section.querySelector('[data-score]');
  const bestEl = section.querySelector('[data-best]');
  const result = section.querySelector('.game-result');

  let best = Number(localStorage.getItem(BEST_KEY)) || 0;
  let score = 0;
  let endsAt = 0;
  let timers = [];
  bestEl.textContent = best;

  const panes = Array.from({ length: 20 }, (_, i) => {
    const pane = document.createElement('button');
    pane.type = 'button';
    pane.className = 'pane';
    pane.disabled = true;
    pane.setAttribute('aria-label', `Window ${i + 1}, dark`);
    tower.append(pane);
    return pane;
  });

  function setLit(pane, lit) {
    pane.classList.toggle('is-lit', lit);
    pane.setAttribute('aria-label', `Window ${panes.indexOf(pane) + 1}, ${lit ? 'lit' : 'dark'}`);
  }

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // Windows come faster and stay lit for less time as the round goes on
  function lightOne() {
    const progress = 1 - (endsAt - performance.now()) / ROUND;
    const dark = panes.filter((p) => !p.classList.contains('is-lit'));
    const pane = dark[Math.floor(Math.random() * dark.length)];
    if (pane) {
      setLit(pane, true);
      const turn = (pane.turn = (pane.turn || 0) + 1);
      later(() => { if (pane.turn === turn) setLit(pane, false); }, 1500 - 700 * progress);
    }
    later(lightOne, 720 - 370 * progress);
  }

  function countDown() {
    const left = endsAt - performance.now();
    timeEl.textContent = Math.max(0, Math.ceil(left / 1000));
    if (left <= 0) finish();
    else later(countDown, 100);
  }

  function finish() {
    timers.forEach(clearTimeout);
    timers = [];
    const record = score > best;
    if (record) {
      best = score;
      localStorage.setItem(BEST_KEY, best);
      bestEl.textContent = best;
    }
    panes.forEach((p) => {
      p.disabled = true;
      setLit(p, score > 0);
    });
    result.textContent = `You caught ${score} ${score === 1 ? 'light' : 'lights'}. ${record ? 'New best!' : score ? `Your best is ${best}.` : 'Tap a window while it glows.'}`;
    start.textContent = 'Play again';
    // A late tap meant for a window must not start a new round
    setTimeout(() => { start.disabled = false; }, 700);
  }

  start.addEventListener('click', () => {
    score = 0;
    scoreEl.textContent = 0;
    result.textContent = 'Tap the windows that glow.';
    start.disabled = true;
    start.textContent = 'Playing';
    panes.forEach((p) => {
      p.disabled = false;
      setLit(p, false);
    });
    tower.scrollIntoView({ block: 'nearest' });
    panes[0].focus({ preventScroll: true });
    endsAt = performance.now() + ROUND;
    countDown();
    lightOne();
  });

  function hit(pane) {
    if (!pane || pane.disabled || !pane.classList.contains('is-lit')) return;
    pane.turn++;
    setLit(pane, false);
    scoreEl.textContent = ++score;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pane.animate([{ transform: 'scale(1.18)', backgroundColor: '#fff' }, {}], { duration: 260, easing: 'ease-out' });
    }
  }

  // pointerdown reacts instantly on phones; click with detail 0 is the keyboard
  tower.addEventListener('pointerdown', (e) => hit(e.target.closest('.pane')));
  tower.addEventListener('click', (e) => { if (e.detail === 0) hit(e.target.closest('.pane')); });
  tower.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.key];
    if (!step) return;
    e.preventDefault();
    panes[panes.indexOf(document.activeElement) + step]?.focus();
  });
})();
