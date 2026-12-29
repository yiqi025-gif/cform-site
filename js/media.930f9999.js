/* Media: photographs, crops of photographs, and generated line drawings. */
(() => {
  const CF = window.CF;
  CF.motion = matchMedia('(prefers-reduced-motion: reduce)');
  CF.wide = matchMedia('(min-width: 900px)');
  CF.hover = matchMedia('(hover: hover) and (pointer: fine)');
  CF.ease = 'cubic-bezier(.7,0,.12,1)';
  CF.easeOut = 'cubic-bezier(.16,1,.3,1)';
  CF.esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  CF.byId = id => CF.records.find(r => r.id === id);
  CF.label = r => CF.site.sections[r.section].groups?.[r.group] || CF.site.sections[r.section].label;
  CF.credit = (r, p = r.plates[0]) => p.drawing ? 'Generated drawing.' : p.credit ?? r.visual ?? 'Concept imagery.';
  /* what the picture shows, then where it comes from */
  CF.caption = (r, p = r.plates[0]) => [p.caption && `${p.caption}.`, p.detail && `Detail: ${p.detail.toLowerCase()}.`, CF.credit(r, p)].filter(Boolean).join(' ');

  /* a wide picture filling a taller frame is drawn wider than the frame; how much wider, for `sizes` */
  CF.spill = (p, frame) => Math.max(1, (p.w || 1536) / (p.h || 1024) / frame);

  CF.media = (r, p = r.plates[0], { full = false, eager = false, small = false, sizes = '100vw' } = {}) => {
    if (p.drawing) return `<div class="media"><canvas data-drawing="${p.drawing}" role="img" aria-label="Generated line drawing accompanying ${CF.esc(r.title)}"></canvas></div>`;
    const zoom = full ? 1 : p.zoom || 1, w = p.w || 1536, h = p.h || 1024, at = n => `/assets/${p.image.replace(/\.jpg$/, `-${n}.jpg`)} ${n}w`;
    /* project pictures (those with w and h) also have a 320 version; only those wider than 1000 have an 800 one */
    const set = [p.w && at(320), w > 1000 && at(800), !(small && p.w && w > 1000) && `/assets/${p.image} ${w}w`].filter(Boolean).join(', ');
    const alt = (p.caption ? `${r.title}: ${p.caption}` : r.alt || '') + (p.detail && !full ? `. Detail: ${p.detail.toLowerCase()}` : '');
    const src = zoom > 1.2 ? `src="/assets/${p.image}"` : `src="/assets/${p.image}" srcset="${set}" sizes="${sizes}"`;
    return `<div class="media"><img ${src} width="${w}" height="${h}" alt="${CF.esc(alt)}" style="--x:${p.x ?? 50}%;--y:${p.y ?? 50}%;--z:${zoom}" ${eager ? '' : 'loading="lazy"'} decoding="async"></div>`;
  };

  /* until a project picture arrives, its 320 version, usually loaded already, stands in; it also stays if the picture fails */
  CF.standIn = (media, p) => {
    if (!media || !p.w) return; const i = media.firstChild;
    media.style.background = `url("/assets/${p.image.replace(/\.jpg$/, '-320.jpg')}") ${p.x ?? 50}% ${p.y ?? 50}% / cover`;
    if (!i.complete) { i.style.opacity = 0; i.onload = () => { i.style.opacity = ''; }; }
  };

  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  CF.rng = rng;

  const drawings = {
    /* a regular grid, displaced where judgement intervenes */
    field(c, w, h) {
      const s = Math.max(w, h) / 46, u = Math.hypot(w, h);
      for (let y = -s; y < h + s; y += s) for (let x = -s; x < w + s; x += s) {
        const dx = x - w * .62, dy = y - h * .42, k = Math.exp(-(dx * dx + dy * dy) / (u * u * .045));
        const a = k * 2.6 + Math.sin(x / u * 5) * .12, l = s * (.18 + k * .75);
        const px = x + dx * k * .35, py = y + dy * k * .35;
        c.moveTo(px - Math.cos(a) * l / 2, py - Math.sin(a) * l / 2); c.lineTo(px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2);
      }
    },
    /* parallel threads that change course around one another */
    weave(c, w, h) {
      for (let i = 0; i <= 64; i++) for (let x = 0; x <= w; x += w / 90) {
        const t = x / w, v = i / 64, y = h * (v + .13 * Math.sin(t * 6 + v * 5) * Math.sin(v * Math.PI) * Math.sin(t * Math.PI));
        x ? c.lineTo(x, y) : c.moveTo(x, y);
      }
    },
    network(c, w, h) {
      const r = rng(11), p = Array.from({ length: 150 }, () => { const a = r() * 6.283, d = Math.sqrt(r()); return [w * (.5 + Math.cos(a) * d * .47), h * (.5 + Math.sin(a) * d * .47)]; });
      p.forEach((a, i) => {
        p.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).sort((m, n) => m[0] - n[0]).slice(1, 5).forEach(([, j]) => { if (j > i || r() > .5) { c.moveTo(...a); c.lineTo(...p[j]); } });
        c.rect(a[0] - 1.5, a[1] - 1.5, 3, 3);
      });
    },
    /* two circle systems, neither one absorbing the other */
    interference(c, w, h) {
      const m = Math.min(w, h);
      for (const x of [.4, .6]) for (let i = 1; i < 34; i++) { const R = m * .0135 * i; c.moveTo(w * x + R, h / 2); c.arc(w * x, h / 2, R, 0, 6.2832); }
    },
    orbit(c, w, h) {
      const m = Math.min(w, h) * .43;
      for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI; c.moveTo(w / 2 + Math.cos(a) * m, h / 2 + Math.sin(a) * m); c.ellipse(w / 2, h / 2, m, m * (.12 + .5 * Math.abs(Math.sin(a * 2))), a, 0, 6.2832); }
    }
  };
  const palette = { field: ['#e9ecf1', '#002fa7'], weave: ['#111318', '#e9ecf1'], network: ['#111318', '#ffffff'], interference: ['#e9ecf1', '#111318'], orbit: ['#e9ecf1', '#002fa7'] };

  const paint = cv => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    cv.width = w * d; cv.height = h * d;
    const c = cv.getContext('2d'), [bg, ink] = palette[cv.dataset.drawing];
    c.scale(d, d); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = ink; c.lineWidth = Math.max(.6, Math.min(w, h) / 900); c.beginPath(); drawings[cv.dataset.drawing](c, w, h); c.stroke();
  };
  const ro = 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => e.target.isConnected ? paint(e.target) : ro.unobserve(e.target))) : null;
  CF.draw = root => root.querySelectorAll('canvas[data-drawing]').forEach(cv => { paint(cv); ro?.observe(cv); });

  /* rolling digits, shared by the archive and the study counter */
  CF.roll = (el, n, label) => {
    const s = String(n).padStart(2, '0');
    if (el.children.length !== 2) el.innerHTML = [0, 1].map(() => `<span class="digit"><span>${'0123456789'.split('').map(d => `<b>${d}</b>`).join('')}</span></span>`).join('');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', label || s);
    [...el.children].forEach((d, i) => d.firstChild.style.setProperty('--n', s[i]));
  };
})();
