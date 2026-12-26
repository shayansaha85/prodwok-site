(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 639px)');
  const isNight = () => root.classList.contains('dark');
  // All dates are the visitor's own local time. January is the celebration month.
  const isNewYear = (now) => now.getMonth() === 0;

  // Every page ends with the same scene the homepage opens with
  document.querySelector('.site-footer')?.insertAdjacentHTML('beforebegin', `
    <aside class="scene closing-scene" aria-label="New Year countdown">
      <p class="countdown-line" role="timer"><span class="countdown-label"></span> <span class="countdown"></span></p>
      <div class="city"><svg aria-hidden="true"></svg><p class="city-note"></p></div>
    </aside>`);
  const scenes = [...document.querySelectorAll('.scene')];

  // City: twelve towers, one window per day of the year
  const WIDE = { w: 1440, h: 236, cols: [4, 5, 3, 6, 4, 5, 3, 5, 4, 3, 6, 5], px: 20, py: 18, ww: 11, wh: 11, pad: 9, lobby: 20, sign: 66 };
  const NARROW = { w: 400, h: 156, cols: [3, 4, 2, 3, 4, 3, 2, 4, 3, 2, 4, 4], px: 8, py: 8.5, ww: 5, wh: 5.5, pad: 3, lobby: 8, sign: 28 };

  const PARTY = ['#ff7a66', '#8db8ff', '#8fd9a0', '#ff9fcb', '#ffa04d', '#b9a2ff'];

  function drawCity() {
    const now = new Date();
    const year = now.getFullYear();
    const c = small.matches ? NARROW : WIDE;
    const widths = c.cols.map((n) => n * c.px + c.pad * 2);
    const gap = (c.w - widths.reduce((a, b) => a + b)) / 13;
    let svg = '';
    let x = gap;
    const roofs = [];
    c.cols.forEach((cols, m) => {
      const days = new Date(year, m + 1, 0).getDate();
      const top = c.h - c.lobby - Math.ceil(days / cols) * c.py - c.pad;
      roofs.push({ x, top, w: widths[m] });
      svg += `<path class="tower" d="M${x} ${top}h${widths[m]}V${c.h}H${x}z"/>`;
      for (let d = 1; d <= days; d++) {
        const wx = x + c.pad + ((d - 1) % cols) * c.px + (c.px - c.ww) / 2;
        const wy = c.h - c.lobby - (Math.floor((d - 1) / cols) + 1) * c.py;
        const when = m - now.getMonth() || d - now.getDate();
        // In January the whole city stays lit to celebrate
        const state = isNewYear(now) || when < 0 ? 'lit' : when === 0 ? 'today' : '';
        // Two windows in five change colour at night, each at its own pace
        const seed = d * 137 + m * 211;
        const party = state === 'lit' && seed % 5 < 2;
        const extra = party ? `;--c:${PARTY[seed % PARTY.length]};--t:${5 + (seed % 50) / 10}s;--w:${1.4 + (seed % 37) / 10}s` : '';
        svg += `<rect class="win ${state}${party ? ' party' : ''}" style="--d:${seed % 900}ms${extra}" x="${wx}" y="${wy}" width="${c.ww}" height="${c.wh}"/>`;
      }
      x += widths[m] + gap;
    });
    // The coming year stands as a sign across the May and June roofs
    const [a, b] = roofs.slice(4, 6);
    const u = c.sign / 66;
    const base = Math.min(a.top, b.top) - 16 * u;
    const posts = [[a, 0.25], [a, 0.75], [b, 0.25], [b, 0.75]].map(([r, f]) => `M${r.x + r.w * f} ${base}V${r.top}`).join('');
    svg += `<path class="sign-frame" stroke-width="${3 * u}" d="${posts}M${a.x + 6 * u} ${base}H${b.x + b.w - 6 * u}"/>
      <text class="sign" x="${(a.x + b.x + b.w) / 2}" y="${base - 4 * u}" font-size="${c.sign}">${isNewYear(now) ? year : year + 1}</text>`;
    document.querySelectorAll('.city > svg').forEach((el) => {
      el.setAttribute('viewBox', `0 0 ${c.w} ${c.h}`);
      el.innerHTML = svg;
    });
    writeNote();
  }

  function writeNote() {
    const now = new Date();
    const year = now.getFullYear();
    const left = Math.round((new Date(year + 1, 0, 1) - new Date(year, now.getMonth(), now.getDate())) / 864e5) - 1;
    const rest = isNewYear(now) ? 'All of them are yours.' : left ? `${left} to go.` : 'Today is the last one.';
    document.querySelectorAll('.city-note').forEach((el) => {
      el.textContent = `Every window is a day of ${year}. ${rest}`;
    });
  }

  // Countdown
  let day;
  let counting = false;
  let finaleUntil = 0;

  function tick() {
    const now = new Date();
    let label = 'Happy New Year';
    let text = '';
    const year = now.getFullYear() + (isNewYear(now) ? 0 : 1);
    if (isNewYear(now)) {
      // Only visitors who watched the clock run out get the finale
      if (counting) finaleUntil = performance.now() + 20000;
      counting = false;
    } else {
      const s = Math.floor((new Date(year, 0, 1) - now) / 1000);
      const pad = (n) => String(n).padStart(2, '0');
      const days = Math.floor(s / 86400);
      label = 'New Year in';
      const clock = [s / 3600 % 24, s / 60 % 60, s % 60].map((n) => pad(Math.floor(n))).join(':');
      text = days ? `${days} day${days > 1 ? 's' : ''} ${clock}` : clock;
      counting = true;
    }
    document.querySelectorAll('.countdown-label').forEach((el) => { el.textContent = label; });
    document.querySelectorAll('.countdown').forEach((el) => { el.textContent = text; });
    if (now.getDate() !== day) {
      day = now.getDate();
      drawCity();
    }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();
  small.addEventListener('change', drawCity);

  // Sky: kites by day, fireworks by night
  // Mostly gold, with the soft red, green and blue of real shells
  const SPARKS = ['#ffc861', '#ffc861', '#ffe2a8', '#ff7a66', '#8fd9a0', '#8db8ff'];
  const HOT = '#fff6e0';
  const KITES = [['#e2574c', '#c4443a'], ['#2f6fb5', '#255a94'], ['#eba937', '#cf8f22'], ['#2f8f7a', '#257363']];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // One soft dot of light per colour, drawn once and reused for every spark
  const glows = {};
  function glow(color) {
    if (glows[color]) return glows[color];
    const dot = document.createElement('canvas');
    dot.width = dot.height = 64;
    const g = dot.getContext('2d');
    const light = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(0.14, color);
    light.addColorStop(0.4, `${color}38`);
    light.addColorStop(1, `${color}00`);
    g.fillStyle = light;
    g.fillRect(0, 0, 64, 64);
    return (glows[color] = dot);
  }

  const press = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click';
  const KITE_ICON = '<path fill="currentColor" d="M12 2l6 7-6 8-6-8z"/><path d="M12 17c3 2-2 3 0 5"/>';
  const SPARK_ICON = '<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.3 3.3M15.1 15.1l3.3 3.3M18.4 5.6l-3.3 3.3M8.9 15.1l-3.3 3.3"/>';

  function startSky(stage) {
    stage.insertAdjacentHTML('afterbegin', '<span class="orb sun"></span><span class="orb moon"></span><canvas class="sky" aria-hidden="true"></canvas>');
    // An occasional nudge that the sky can be clicked. Decorative, like the sky itself
    stage.querySelector('.city').insertAdjacentHTML('beforeend', '<span class="sky-hint" aria-hidden="true"></span>');
    const hint = stage.querySelector('.sky-hint');
    let hintAt = 0;
    let hintTimer;

    function hideHint(wait) {
      clearTimeout(hintTimer);
      hint.classList.remove('is-shown');
      hintAt = performance.now() + wait;
    }

    function showHint() {
      hint.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${isNight() ? SPARK_ICON : KITE_ICON}</svg>${press} the sky, ${isNight() ? 'light it up' : 'fly a kite'}`;
      hint.classList.toggle('is-right');
      hint.classList.add('is-shown');
      hintAt = Infinity;
      hintTimer = setTimeout(hideHint, 5000, 12000);
    }

    const canvas = stage.querySelector('.sky');
    const ctx = canvas.getContext('2d');
    let w, h, narrow, frame, last;
    let nextLaunch = 0;
    let rockets = [];
    let sparks = [];
    let flashes = [];
    let kites = [];

    // x and y are fractions of the sky, so kites keep their place on resize
    function addKite(x, y, risen = 0) {
      kites.push({ x, y, risen, colors: KITES[kites.length % KITES.length], size: 0.75 + Math.random() * 0.45, phase: Math.random() * 6.3, speed: 0.75 + Math.random() * 0.5 });
      if (kites.length > 14) kites.splice(6, 1);
    }

    // Kites and automatic fireworks stay beside the text, not behind it
    function fillKites() {
      kites = [];
      // Without side margins, the free sky is the top corner and just above the rooftops
      const roofs = 1 - (stage.querySelector('.city').offsetHeight - 6) / h;
      const spots = narrow
        ? [[0.1, stage.matches('.hero-stage') ? 0.07 : 0.3], [0.38, roofs], [0.93, roofs]]
        : [[0.07, 0.24], [0.15, 0.5], [0.21, 0.16], [0.8, 0.42], [0.87, 0.62], [0.94, 0.32]];
      spots.forEach(([x, y]) => addKite(x, y, still ? 1 : -Math.random() * 0.6));
    }

    function drawKite(k, dt) {
      k.phase += dt * k.speed;
      k.risen = Math.min(1, k.risen + dt / 2.2);
      const rise = 1 - (1 - Math.max(0, k.risen)) ** 3;
      const sway = Math.sin(k.phase * 0.7) + 0.5 * Math.sin(k.phase * 1.3);
      const x = k.x * w + sway * Math.min(w * 0.035, 48);
      const y = h - (h - k.y * h) * rise + Math.sin(k.phase * 1.1) * (narrow ? 6 : 16);
      const s = (small.matches ? 13 : 23) * k.size;
      const foot = k.x * w + (narrow ? 0 : (k.x < 0.5 ? 1 : -1) * w * 0.04);

      ctx.strokeStyle = 'rgba(60, 80, 105, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (foot - x) * 0.25, (y + h) / 2 + 40, foot, h);
      ctx.stroke();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.cos(k.phase * 0.7) * 0.32 + (k.x < 0.5 ? -0.12 : 0.12));
      ctx.fillStyle = k.colors[0];
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.82, 0);
      ctx.lineTo(0, s);
      ctx.fill();
      ctx.fillStyle = k.colors[1];
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(-s * 0.82, 0);
      ctx.lineTo(0, s);
      ctx.fill();
      ctx.strokeStyle = k.colors[0];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, s);
      for (let i = 1; i <= 12; i++) ctx.lineTo(Math.sin(k.phase * 4 - i * 0.6) * i * s * 0.025, s + i * s * 0.13);
      ctx.stroke();
      ctx.restore();
    }

    // lag is how far the glowing tail trails behind the spark, in seconds
    function addSpark(x, y, vx, vy, life, color, size, lag, drag, fall) {
      sparks.push({ x, y, mx: x, my: y, tx: x, ty: y, vx, vy, age: 0, life, color, size, lag, drag, fall, flicker: Math.random() * 6.3 });
    }

    function burst(x, y) {
      const willow = Math.random() < 0.3;
      const color = willow ? SPARKS[0] : pick(SPARKS);
      const core = Math.random() < 0.4 ? pick(SPARKS) : color;
      const reach = Math.min(w, 1100) * (0.12 + Math.random() * 0.07);
      const drag = willow ? 1.9 : 2.6;
      const count = small.matches ? 70 : 130;
      for (let i = 0; i < count; i++) {
        // Even directions on a sphere, seen from the side
        const up = Math.random() * 2 - 1;
        const flat = Math.sqrt(1 - up * up);
        const turn = Math.random() * Math.PI * 2;
        const inner = i % 4 === 0;
        const speed = reach * drag * (inner ? 0.5 : 0.9 + Math.random() * 0.15);
        addSpark(x, y, Math.cos(turn) * flat * speed, up * speed,
          (willow ? 2.4 : 1.5) + Math.random() * 0.9, inner ? core : color,
          willow ? 1.1 : 1.5, willow ? 0.34 : 0.12, drag, willow ? 95 : 60);
      }
      flashes.push({ x, y, size: reach * 1.5, color, age: 0 });
    }

    function launch(x, y) {
      if (rockets.length < 12) rockets.push({ x, y: h * 0.85, from: h * 0.85, to: y, t: 0, lean: (Math.random() - 0.5) * 50 });
    }

    function drawFireworks(dt) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      rockets = rockets.filter((r) => {
        r.t += dt / 1.1;
        if (r.t >= 1) {
          burst(r.x, r.to);
          return false;
        }
        const slow = (1 - r.t) ** 2;
        r.y = r.from + (r.to - r.from) * (1 - slow);
        const x = r.x - r.lean * slow;
        // The climbing shell sheds embers that fall away
        if (Math.random() < dt * 70) addSpark(x, r.y, (Math.random() - 0.5) * 22, 20 + Math.random() * 40, 0.25 + Math.random() * 0.4, SPARKS[0], 0.7, 0.06, 1.5, 70);
        ctx.globalAlpha = 0.9 - r.t * 0.5;
        ctx.drawImage(glow(SPARKS[0]), x - 7, r.y - 7, 14, 14);
        return true;
      });

      // A brief soft light where the shell opens
      flashes = flashes.filter((f) => {
        f.age += dt;
        if (f.age > 0.45) return false;
        ctx.globalAlpha = 0.3 * (1 - f.age / 0.45) ** 2;
        ctx.drawImage(glow(f.color), f.x - f.size, f.y - f.size, f.size * 2, f.size * 2);
        return true;
      });

      sparks = sparks.filter((p) => {
        p.age += dt;
        if (p.age >= p.life) return false;
        const drag = Math.exp(-p.drag * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + p.fall * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const mid = 1 - Math.exp((-2 * dt) / p.lag);
        p.mx += (p.x - p.mx) * mid;
        p.my += (p.y - p.my) * mid;
        p.tx += (p.mx - p.tx) * mid;
        p.ty += (p.my - p.ty) * mid;

        // White-hot at first, then colour, then an uneven flicker as it burns out
        const left = 1 - p.age / p.life;
        let light = Math.min(1, left * 1.7);
        if (left < 0.45) light *= 0.55 + 0.45 * Math.sin(p.age * 38 + p.flicker);
        const color = p.age < 0.16 ? HOT : p.color;
        ctx.strokeStyle = color;
        ctx.lineWidth = p.size * 0.7;
        ctx.globalAlpha = light * 0.22;
        ctx.beginPath();
        ctx.moveTo(p.tx, p.ty);
        ctx.lineTo(p.mx, p.my);
        ctx.stroke();
        ctx.lineWidth = p.size;
        ctx.globalAlpha = light * 0.55;
        ctx.beginPath();
        ctx.moveTo(p.mx, p.my);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        const r = p.size * 3.6;
        ctx.globalAlpha = light;
        ctx.drawImage(glow(color), p.x - r, p.y - r, r * 2, r * 2);
        return true;
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      if (isNight()) drawFireworks(dt);
      else kites.forEach((k) => drawKite(k, dt));
    }

    function loop(t) {
      if (isNight() && t > nextLaunch) {
        const side = Math.random() * (small.matches ? 0.16 : 0.24);
        launch(w * (Math.random() < 0.5 ? side : 1 - side), h * (0.1 + Math.random() * 0.4));
        nextLaunch = t + (t < finaleUntil ? 380 : 650 + Math.random() * 900);
      }
      if (t > hintAt) showHint();
      draw(Math.min((t - last) / 1000, 0.05));
      last = t;
      frame = requestAnimationFrame(loop);
    }

    // Day or night has just begun
    function reset() {
      rockets = [];
      sparks = [];
      flashes = [];
      hideHint(3000);
      nextLaunch = 0;
      fillKites();
      if (!still) return;
      // Reduced motion: one frozen moment instead of a show
      if (isNight()) {
        burst(w * 0.13, h * 0.3);
        burst(w * 0.87, h * 0.3);
        for (let i = 0; i < 40; i++) draw(1 / 60);
      } else draw(0);
    }

    function resize() {
      const dpr = Math.min(devicePixelRatio, 2);
      w = stage.clientWidth;
      h = stage.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
      const wasNarrow = narrow;
      narrow = w < 1100;
      if (still || narrow !== wasNarrow) reset();
    }
    resize();
    new ResizeObserver(resize).observe(stage);
    if (still) return reset;

    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }).observe(stage);

    stage.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      hideHint(20000);
      const box = stage.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = Math.min(e.clientY - box.top, h * 0.7);
      if (isNight()) launch(x, y);
      else addKite(x / w, y / h);
    });
    return reset;
  }

  const resets = scenes.map(startSky);
  let night = isNight();
  new MutationObserver(() => {
    if (isNight() === night) return;
    night = isNight();
    resets.forEach((reset) => reset());
  }).observe(root, { attributeFilter: ['class'] });
})();
