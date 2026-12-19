(() => {
  // Countdown badge and advent doors
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sleeps = Math.round((new Date(now.getFullYear(), 11, 25) - today) / 864e5);
  const badge = document.getElementById('christmas-countdown');
  if (badge && sleeps === 0) badge.textContent = 'Merry Christmas!';
  else if (badge && sleeps > 0 && sleeps <= 31) {
    badge.textContent = `${sleeps} ${sleeps === 1 ? 'sleep' : 'sleeps'} until Christmas`;
  }

  if (now.getMonth() === 11) {
    const day = now.getDate();
    document.querySelectorAll('.advent span').forEach((door, i) => {
      if (i + 1 < day) door.className = 'is-open';
      else if (i + 1 === day) door.className = 'is-today';
    });
    const count = document.getElementById('advent-count');
    if (count) count.textContent = `${Math.min(day, 24)} of 24`;
  }

  // Snowfall, only where a page asks for it
  const stage = document.querySelector('[data-snow]');
  if (!stage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  stage.append(canvas);

  let w, h, flakes, frame, last;
  let wind = 0;
  let targetWind = 0;
  let visible = true;

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    w = stage.clientWidth;
    h = stage.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    flakes = Array.from({ length: Math.min(170, (w * h) / 7000) }, () => {
      const depth = Math.random() ** 2;
      return { x: Math.random() * w, y: Math.random() * h, depth, phase: Math.random() * 6.3 };
    });
    draw(0);
  }

  function draw(dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    wind += (targetWind - wind) * Math.min(1, dt * 1.5);
    for (const f of flakes) {
      f.phase += dt;
      f.y += (22 + f.depth * 60) * dt;
      f.x += (Math.sin(f.phase) * 10 + wind * (15 + f.depth * 60)) * dt;
      if (f.y > h + 6) f.y = -6;
      f.x = (f.x + w) % w;
      ctx.globalAlpha = 0.45 + f.depth * 0.5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 1 + f.depth * 3, 0, 6.3);
      ctx.fill();
    }
  }

  function tick(t) {
    draw(Math.min((t - last) / 1000, 0.05));
    last = t;
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    if (!visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  stage.addEventListener('pointermove', (e) => {
    targetWind = (e.clientX / innerWidth - 0.5) * 2;
  });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(stage);
})();
