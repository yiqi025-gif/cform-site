/* Practice: one project at a time, by its cover, on a coloured ground; a looping strip of all the covers at the left edge.
   Wheel, arrows, swipe or the strip move through; otherwise it moves on by itself. */
(() => {
  const CF = window.CF, $ = id => document.getElementById(id), HOLD = 5000;
  let plates = [], at = 0, gallery, stage, strip, off = null, busy = 0, pending = null, zoomed = false, introduced = false;
  let place = 0, shown = 0, spin = 0, wait = null, intro = 0;
  const holds = new Set();
  const two = n => String(n).padStart(2, '0'), kind = r => { const all = CF.gallery.list.filter(q => q.group === r.group); return `${CF.label(r)} ${two(all.indexOf(r) + 1)}`; };
  /* what the project is, then the credit the picture itself needs: its photographer, or that it is a visualisation */
  const about = ({ r, p }) => [r.summary || r.intro, p.credit || (/^Photography/.test(r.visual || '') && r.visual)].filter(Boolean).join(' ');
  const spoken = (p, i) => `${p.r.title}, project ${i + 1} of ${plates.length}`;

  const html = () => {
    const s = CF.site.sections.practice;
    return `<div class="gallery" id="gallery" role="group" aria-label="${CF.esc(s.label)}. Use the arrow keys to move between projects.">
      <div class="strip"><div class="strip-run" id="strip"></div></div>
      <button type="button" class="stage" id="stage" aria-pressed="false"></button>
      <div class="study"><p class="study-lead">${CF.esc(s.lead)}</p>
        <div class="study-info"><h2><span class="study-no"><span id="study-no"></span></span> <span class="study-title"><span id="study-title"></span></span></h2><p class="study-more"><span class="soft" id="study-credit"></span><a class="link" id="study-link">View the project</a></p></div></div>
      <button type="button" class="meter" id="meter"><span id="count"></span><i class="meter-line"><i id="meter-fill"></i></i><span>${two(plates.length)}</span><span class="meter-word" id="meter-word"></span></button>
      <p class="tap" id="tap" aria-hidden="true">Tap to zoom.</p>
    </div><div class="grain" id="grain" aria-hidden="true"></div><p class="pill" id="pill" aria-hidden="true">Zoom in</p>
    <nav class="index" aria-label="All projects"><ul>${CF.gallery.list.map(r => `<li><a href="${CF.recordPath(r)}">${CF.esc(r.title)}</a> <span>${CF.esc(r.status)}. ${CF.esc(r.summary || r.intro)}</span><noscript>${CF.media(r, undefined, { sizes: '(max-width: 899px) 90vw, 30vw' })}</noscript></li>`).join('')}</ul></nav>`;
  };

  /* ---- strip: the same pictures repeated, so it never ends ---- */
  const sets = () => { const h = strip.firstElementChild?.offsetHeight || 80; return Math.ceil((Math.max(innerHeight, screen.height) / 2 / h + 2) / plates.length); };
  const fillStrip = () => {
    const tile = (p, i, k, mid) => `<button type="button" class="tile" data-i="${i}" data-k="${k}" tabindex="-1" ${mid ? `aria-label="${CF.esc(spoken(p, i))}"` : 'aria-hidden="true"'}>${CF.media(p.r, p.p, { eager: true, sizes: '100px' }).replace(/ alt="[^"]*"/, ' alt=""').replace(/ role="img" aria-label="[^"]*"/, '')}</button>`;
    strip.innerHTML = tile(plates[0], 0, 0, true); const side = sets(); strip.side = side;
    strip.innerHTML = Array.from({ length: side * 2 + 1 }, (_, s) => plates.map((p, i) => tile(p, i, (s - side) * plates.length + i, s === side)).join('')).join('');
    CF.draw(strip);
  };
  const setStrip = () => {
    const n = plates.length, h = strip.firstElementChild.getBoundingClientRect().height, turn = ((shown % n) + n) % n;
    strip.style.transform = `translate3d(0,${(-(strip.side * n + turn + .5) * h).toFixed(2)}px,0)`;
  };
  const roll = () => {
    cancelAnimationFrame(spin); if (CF.motion.matches) { shown = place; return setStrip(); }
    let then = performance.now();
    const step = now => {
      const d = place - shown; shown += d * (1 - Math.exp(-(now - then) / 150)); then = now;
      if (Math.abs(place - shown) < .002) { shown = place; return setStrip(); }
      setStrip(); spin = requestAnimationFrame(step);
    };
    spin = requestAnimationFrame(step);
  };

  /* ---- moving on by itself: the fine line fills, then the next picture opens ---- */
  const hold = (why, on) => { on ? holds.add(why) : holds.delete(why); if (wait && wait.playState !== 'finished') holds.size ? wait.pause() : wait.play(); label(); };
  const start = () => {
    wait?.cancel(); wait = null; const fill = $('meter-fill');
    if (CF.motion.matches) { fill.style.transform = `scaleX(${(at + 1) / plates.length})`; return; }
    fill.style.transform = '';
    const w = wait = fill.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { duration: HOLD, fill: 'both' });
    w.onfinish = () => { if (wait === w) go(at + 1, 1, false); };
    if (holds.size) w.pause();
  };
  const label = () => { const m = $('meter'); if (!m) return; const on = holds.has('user'); $('meter-word').textContent = on ? 'Play' : 'Pause'; m.setAttribute('aria-label', `${on ? 'Play' : 'Pause'} the sequence`); m.disabled = CF.motion.matches; };

  /* ---- one picture replaces another by opening from its centre ---- */
  const large = p => CF.media(p.r, p.p, { eager: true, sizes: `(max-width: 899px) ${Math.round(90 * CF.spill(p.p, .75))}vw, ${Math.round(48 * CF.spill(p.p, .75))}vw` });
  const ready = new Map(), passing = new Map();
  /* fetch the pictures on either side, so the next one is there when it opens */
  const prepare = () => [1, -1].forEach(d => { const p = plates[(at + d + plates.length) % plates.length]; if (!p.p.image || ready.has(p.p)) return; ready.set(p.p, load(large(p))); });
  /* on arrival the pictures are small and pass quickly, so a small file will do; all are fetched beforehand */
  const quick = p => CF.media(p.r, p.p, { eager: true, small: true, sizes: `(max-width: 899px) ${Math.round(60 * CF.spill(p.p, .75))}vw, ${Math.round(17 * CF.spill(p.p, .75))}vw` });
  const load = html => { const t = document.createElement('template'); t.innerHTML = html; return document.importNode(t.content, true); };
  const swap = (p, ms, pass) => {
    const el = document.createElement('span'); el.className = 'shot'; el.innerHTML = (pass ? quick : large)(p);
    CF.standIn(el.firstChild, p.p);
    const olds = [...stage.children]; olds.at(-1)?.getAnimations({ subtree: true }).forEach(a => a.finish()); olds.slice(0, -1).forEach(o => o.remove()); stage.append(el); CF.draw(el);
    if (CF.motion.matches || !olds.length || !ms) return olds.forEach(o => o.remove());
    el.firstChild.animate({ transform: ['scale(1.2)', 'none'] }, { duration: ms * 1.25, easing: CF.easeOut });
    el.animate({ clipPath: ['inset(50%)', 'inset(0)'] }, { duration: ms, easing: CF.ease }).finished.then(() => { let o; while ((o = el.previousElementSibling)) o.remove(); }).catch(() => {});
  };
  const tell = (p, first) => {
    /* each project has its own ground; words stay dark on all of them */
    CF.setGround(p.r.ground || CF.site.sections.practice.ground); CF.setCard(p.r);
    if (!gallery.classList.contains('arriving')) prepare(); $('count').textContent = two(at + 1); $('study-link').href = CF.recordPath(p.r); $('study-link').setAttribute('aria-label', `View the project: ${p.r.title}`);
    $('study-credit').textContent = about(p);
    if (first || $('study-title').dataset.id !== p.r.id) {
      $('study-title').dataset.id = p.r.id;
      CF.scramble($('study-no'), kind(p.r)); CF.scramble($('study-title'), p.r.title);
    }
    stage.setAttribute('aria-label', `Enlarge picture: ${p.r.title}`);
    /* the strip is one stop for the keyboard: the current picture, always in the middle */
    const held = strip.contains(document.activeElement);
    strip.querySelectorAll('.tile').forEach(t => { const on = +t.dataset.i === at; t.classList.toggle('on', on); if (t.hasAttribute('aria-hidden')) return; t.tabIndex = on ? 0 : -1; on ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'); if (on && held) t.focus({ preventScroll: true }); });
  };
  const go = (to, by, asked = true) => {
    const n = plates.length; at = ((to % n) + n) % n; place += by;
    swap(plates[at], 750); tell(plates[at]); roll(); start();
    if (asked) $('live').textContent = `${kind(plates[at].r)}: ${spoken(plates[at], at)}`;
    try { sessionStorage.setItem('cform-project', at); } catch {}
  };
  /* One movement at a time; the latest request made meanwhile waits its turn. */
  const ask = by => {
    if (!by) return; if (intro) endIntro();
    if (busy) { pending = by; return; }
    go(at + by, by);
    busy = setTimeout(() => { busy = 0; const p = pending; pending = null; if (p) ask(p); }, CF.motion.matches ? 200 : 520);
  };

  /* ---- arrival: a small picture runs through the projects, then grows and the text follows ---- */
  const endIntro = () => {
    clearTimeout(intro); intro = 0; introduced = true; passing.clear(); if (!gallery.classList.contains('arriving')) return;
    swap(plates[at], 420); gallery.classList.remove('arriving'); tell(plates[at], true); hold('intro', false); start();
  };
  const arrive = () => {
    gallery.classList.add('arriving'); hold('intro', true);
    const n = plates.length; shown = place - (introduced ? 2 : n); setStrip(); roll();
    if (introduced) { swap(plates[at], 0, true); intro = setTimeout(endIntro, 420); return; }
    /* each picture passes once it has loaded; on a slow line the run waits a little, then makes do with the strip's small one, and leaves out what is still missing */
    let left = n, late = 0;
    const next = () => {
      if (--left <= 0) return endIntro();
      const p = plates[(at + left) % n], i = passing.get(p)?.querySelector('img');
      const got = m => m && m.complete && m.naturalWidth, small = strip.querySelector(`.tile[data-i="${plates.indexOf(p)}"] img`);
      if (i && !got(i) && !(late >= 480 && got(small))) { if (late < 2400) { late += 60; left++; intro = setTimeout(next, 60); } else next(); return; }
      swap(p, stage.children.length ? 260 : 0, true); intro = setTimeout(next, left > 1 ? 230 : 290);
    };
    next();
  };

  const zoom = on => {
    if (on === zoomed) return; if (intro) endIntro(); zoomed = on; gallery.classList.toggle('zoomed', on); document.body.classList.toggle('enlarged', on);
    stage.setAttribute('aria-pressed', on); $('pill').textContent = on ? 'Zoom out' : 'Zoom in'; $('tap').textContent = on ? 'Tap to return.' : 'Tap to zoom.'; hold('zoom', on);
  };

  CF.grain = el => {
    const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'), d = x.createImageData(220, 220), r = CF.rng(7);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() * 255; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); el.style.backgroundImage = `url(${c.toDataURL()})`;
  };

  const listen = () => {
    const ac = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ac.signal });
    let sum = 0, prev = 0, last = 0, low = 0, stepped = 0, tx = null, ty = 0, swiped = 0;
    /* A flick and its inertia count as one gesture; a pause, a fresh push or steady wheel notches start the next. */
    on(window, 'wheel', e => {
      if (e.ctrlKey || holds.has('menu') || holds.has('opening')) return; e.preventDefault();
      /* the event's own time, so a stalled frame is not taken for a pause */
      const now = e.timeStamp || performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, m = Math.abs(d) * (e.deltaMode === 1 ? 30 : 1);
      if (now - prev > 160) { sum = 0; stepped = 0; }
      const same = Math.abs(m - last) < .5; prev = now; last = m;
      if (stepped) {
        const age = now - stepped; if (age < 500) { low = m; return; }
        if (!(m > low * 1.5 + 10) && !(same && m >= 90 && age > 700)) { low = Math.min(low, m); return; }
        stepped = 0; sum = 0;
      }
      sum += Math.sign(d) * m;
      if (Math.abs(sum) > 36) { ask(Math.sign(sum)); sum = 0; stepped = now; low = m; }
    }, { passive: false });
    on(window, 'keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || holds.has('menu') || holds.has('opening')) return;
      if (e.key === 'Escape' && zoomed) return zoom(false);
      const k = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1, Home: -at, End: plates.length - 1 - at }[e.key];
      if (k !== undefined) { e.preventDefault(); ask(k); }
    });
    on(gallery, 'touchstart', e => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } else tx = null; }, { passive: true });
    on(gallery, 'touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty, d = Math.abs(dx) > Math.abs(dy) ? dx : dy; tx = null; if (Math.abs(d) > 40) { swiped = performance.now(); ask(-Math.sign(d)); } }, { passive: true });
    on(gallery, 'click', e => {
      if (performance.now() - swiped < 400) return;
      const t = e.target.closest('.tile'); if (t) { const n = plates.length; return ask(+t.dataset.k - ((Math.round(place) % n) + n) % n); }
      if (e.target.closest('#stage')) return zoom(!zoomed);
      if (e.target.closest('#meter')) return hold('user', !holds.has('user'));
      if (zoomed && !e.target.closest('a')) zoom(false);
    });
    /* reading by keyboard, or looking elsewhere, stops the clock */
    on(gallery, 'focusin', e => hold('focus', e.target.matches(':focus-visible') && e.target.id !== 'meter')); on(gallery, 'focusout', () => hold('focus', false));
    on($('study-link'), 'pointerenter', () => hold('link', true)); on($('study-link'), 'pointerleave', () => hold('link', false));
    on(document, 'visibilitychange', () => hold('away', document.hidden));
    const menu = new MutationObserver(() => hold('menu', $('menu').classList.contains('open'))); menu.observe($('menu'), { attributes: true, attributeFilter: ['class'] });
    const pill = $('pill');
    on(stage, 'pointermove', e => { if (e.pointerType !== 'mouse') return; pill.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`; pill.classList.add('open'); });
    on(stage, 'pointerleave', () => pill.classList.remove('open'));
    on(window, 'resize', setStrip); on(strip, 'mousedown', e => e.preventDefault()); on(strip.parentElement, 'scroll', e => { e.currentTarget.scrollTop = 0; });
    on(CF.motion, 'change', () => { if (intro) endIntro(); start(); label(); });
    return () => { ac.abort(); menu.disconnect(); };
  };

  const begin = () => { if (CF.motion.matches) { swap(plates[at], 0); tell(plates[at], true); start(); introduced = true; } else { tell(plates[at], true); arrive(); } };

  CF.gallery = {
    list: [],
    html() { this.list = Object.keys(CF.site.sections.practice.groups).flatMap(g => CF.records.filter(r => r.section === 'practice' && r.group === g)); plates = this.list.map(r => ({ r, p: r.plates[0] })); return html(); },
    /* behind the opening the gallery stays still on plain paper; enter() starts it */
    open(waiting, anew) {
      /* coming from the menu runs through the projects again; coming back from a project does not */
      if (anew) introduced = false;
      gallery = $('gallery'); if (!CF.motion.matches) gallery.classList.add('arriving'); stage = $('stage'); strip = $('strip'); const paused = holds.has('user'); holds.clear(); if (paused) holds.add('user'); zoomed = false; if (document.hidden) holds.add('away');
      let saved = 0; try { saved = +(sessionStorage.getItem('cform-project') || 0); } catch {}
      at = !waiting && plates[saved] ? saved : 0; place = shown = at;
      /* the opening starts a new visit, so the place kept from the last one goes */
      if (waiting) try { sessionStorage.removeItem('cform-project'); } catch {}
      if (!introduced && !CF.motion.matches) { for (let i = plates.length - 1; i > 0; i--) { const p = plates[(at + i) % plates.length]; passing.set(p, load(quick(p))); } passing.set('first', load(large(plates[at]))); }
      fillStrip(); setStrip(); CF.grain($('grain')); label(); off = listen();
      if (waiting) { holds.add('opening'); gallery.classList.add('arriving'); tell(plates[at], true); CF.setGround(); } else begin();
    },
    enter() { if (holds.delete('opening')) { gallery.classList.remove('arriving'); begin(); } },
    close() {
      clearTimeout(busy); clearTimeout(intro); cancelAnimationFrame(spin); busy = intro = 0; pending = null; off?.(); off = null; const w = wait; wait = null; w?.cancel();
      zoomed = false; document.body.classList.remove('enlarged');
    }
  };
})();
