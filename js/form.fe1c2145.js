/* About: one set of points that scatters, connects and settles into a series of forms.
   Scroll moves through the series; every visit draws new proportions. */
(() => {
  const CF = window.CF, RINGS = 26, SEG = 38, N = RINGS * SEG;
  const cv = document.getElementById('form'), ctx = cv.getContext('2d');
  let forms, scatter, links, W = 0, H = 0, raf = 0, angle = .5, last = 0, start = 0, burst = 1, paused = false, active = false, mx = -9999, my = -9999, ox = 0, oy = 0;
  let sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
  CF.formNames = ['Vessel', 'Tower', 'Loaf', 'C'];

  const smooth = (stops, t) => { const p = t * (stops.length - 1), i = Math.min(stops.length - 2, p | 0), f = p - i, k = f * f * (3 - 2 * f); return stops[i] + (stops[i + 1] - stops[i]) * k; };
  const make = seed => {
    const r = CF.rng(seed), v = (a, b) => a + r() * (b - a);
    const vessel = [v(.28, .4), v(.6, .82), v(.62, .8), v(.3, .42), v(.2, .28), v(.3, .42)];
    const bays = 2 + (r() * 3 | 0), rw = v(.62, .8), rd = v(.45, .62), lw = v(.84, .96), ld = v(.55, .66), open = v(.62, .85), twist = v(-.4, .4);
    const out = [[], [], [], []];
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) {
      const t = i / (RINGS - 1), a = j / SEG * 6.28318, ca = Math.cos(a), sa = Math.sin(a);
      const R = smooth(vessel, t); out[0].push([R * Math.cos(a + twist * t), 1 - 2 * t, R * Math.sin(a + twist * t)]);
      const q = 1 / Math.max(Math.abs(ca), Math.abs(sa)), step = 1 - .16 * Math.floor(t * bays * .999) ; out[1].push([ca * q * rw * step, .85 - 1.7 * t, sa * q * rd * step]);
      const lat = t * Math.PI, crust = 1 + .05 * Math.sin(a * 2 + t * 9); out[2].push([-Math.cos(lat) * lw, .22 - Math.max(-.22, Math.sin(lat) * ca * ld * .9 * crust) , Math.sin(lat) * sa * ld]);
      const c = open + t * (6.28318 - 2 * open), tube = .2; out[3].push([(.78 + tube * ca) * Math.cos(c), (.78 + tube * ca) * Math.sin(c), tube * 1.5 * sa]);
    }
    forms = out;
    scatter = Array.from({ length: N }, () => [v(-1, 1), v(-1.25, 1.25), v(-1, 1), v(0, 6.28), v(0, .45)]);
    links = scatter.map((p, i) => { let best = -1, d = 9; for (let k = 0; k < 60; k++) { const j = r() * N | 0; if (j === i) continue; const q = scatter[j], e = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (e < d) { d = e; best = j; } } return best; });
  };

  const state = () => {
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) * (forms.length - 1) : 0;
    const i = Math.min(forms.length - 2, p | 0), f = p - i;
    const hold = Math.min(1, Math.max(0, (f - .25) / .5)); /* each form rests before it lets go */
    return { i, f: hold };
  };
  const frame = now => {
    raf = 0; if (!active) return;
    const still = CF.motion.matches, dt = Math.min(50, now - last || 16); last = now;
    if (!paused && !still) angle += dt * .00016;
    if (!still) burst = Math.max(0, burst - dt / 3200); else burst = 0;
    const { i, f } = state(), A = forms[i], B = forms[i + 1], e0 = still ? Math.round(f) : f;
    const disp = Math.min(1, (still ? 0 : Math.sin(f * Math.PI) * .72) + burst * burst * (3 - 2 * burst));
    const wide = CF.wide.matches, size = Math.min(W * (wide ? .2 : .38), H * .36);
    const cx = wide ? W * .775 : W * .5, cy = wide ? H * .52 : H * .5;
    const spreadX = wide ? W * .165 / size : W * .47 / size;
    /* the loaf and the C sway rather than spin, so they stay recognisable */
    const flat = i === 1 ? e0 : i === 2 ? 1 : 0, turn = (angle + Math.PI) % (2 * Math.PI) - Math.PI, an = turn * (1 - flat) + Math.sin(angle * 2) * .38 * flat, ca = Math.cos(an), sa = Math.sin(an), tilt = .34 * (1 - (i === 2 ? e0 : 0)), ct = Math.cos(tilt), st = Math.sin(tilt), t = paused || still ? 0 : now * .0004;
    for (let k = 0; k < N; k++) {
      const a = A[k], b = B[k], s = scatter[k], g = Math.min(1, Math.max(0, (e0 - s[4] * .4) / .82)), u = g * g * (3 - 2 * g);
      const d = Math.min(1, Math.max(0, disp * 1.45 - s[4])), dd = d * d * (3 - 2 * d);
      const x0 = a[0] + (b[0] - a[0]) * u, y0 = a[1] + (b[1] - a[1]) * u, z0 = a[2] + (b[2] - a[2]) * u;
      const x1 = x0 * ca + z0 * sa, z1 = z0 * ca - x0 * sa, y1 = y0 * ct - z1 * st, z2 = z1 * ct + y0 * st;
      let x = x1 + (s[0] * spreadX + Math.sin(t + s[3]) * .05 - x1) * dd, y = y1 + (s[1] + Math.cos(t * .8 + s[3]) * .05 - y1) * dd;
      x = cx + x * size; y = cy + y * size;
      const qx = x - mx, qy = y - my, q = qx * qx + qy * qy;
      if (q < 16900 && !still) { const l = Math.sqrt(q) || 1, w = (1 - l / 130) ** 2 * 34; x += qx / l * w; y += qy / l * w; }
      sx[k] = x; sy[k] = y; sz[k] = z2;
    }
    ctx.clearRect(0, 0, W, H); ctx.strokeStyle = ctx.fillStyle = '#fff';
    const lattice = Math.max(0, 1 - disp * 1.5);
    ctx.lineWidth = .7;
    if (lattice > .01) for (const front of [0, 1]) {
      ctx.globalAlpha = lattice * (front ? .85 : .26); ctx.beginPath();
      for (let r = 0; r < RINGS; r++) for (let j = 0; j < SEG; j++) {
        const k = r * SEG + j; if ((sz[k] < 0 ? 1 : 0) !== front) continue;
        const n = r * SEG + (j + 1) % SEG; ctx.moveTo(sx[k], sy[k]); ctx.lineTo(sx[n], sy[n]);
        if (r < RINGS - 1 && j % 2 === 0) { ctx.moveTo(sx[k], sy[k]); ctx.lineTo(sx[k + SEG], sy[k + SEG]); }
      }
      ctx.stroke();
    }
    const web = Math.max(0, Math.sin(Math.min(1, disp) * Math.PI));
    if (web > .01) { ctx.globalAlpha = web * .5; ctx.beginPath(); for (let k = 0; k < N; k++) if (links[k] >= 0) { ctx.moveTo(sx[k], sy[k]); ctx.lineTo(sx[links[k]], sy[links[k]]); } ctx.stroke(); }
    ctx.globalAlpha = (.25 + disp * .75); ctx.beginPath(); for (let k = 0; k < N; k++) ctx.rect(sx[k] - 1, sy[k] - 1, 2, 2); ctx.fill(); ctx.globalAlpha = 1;
    const name = CF.formNames[Math.round(i + e0)], cap = document.getElementById('form-name'); if (cap && cap.textContent !== name) cap.textContent = name;
    if (!still && !paused || burst > 0) request();
  };
  const request = () => { if (!raf && active && !document.hidden) raf = requestAnimationFrame(frame); };
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; const r = cv.getBoundingClientRect(); ox = r.left; oy = r.top; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); request(); };

  CF.form = {
    open() { active = true; cv.hidden = false; paused = false; burst = 1; last = 0; make((performance.timeOrigin + performance.now()) | 0); size(); },
    close() { active = false; cv.hidden = true; cancelAnimationFrame(raf); raf = 0; },
    renew() { make((Math.random() * 1e9) | 0); burst = 1; last = 0; request(); },
    toggle() { paused = !paused; last = 0; request(); return paused; }
  };
  addEventListener('resize', () => active && size());
  addEventListener('scroll', request, { passive: true });
  document.addEventListener('visibilitychange', () => { last = 0; request(); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX - ox; my = e.clientY - oy; if (active) request(); } }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx = my = -9999; });
})();
