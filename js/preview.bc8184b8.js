/* Preview: pointing at a title opens its picture behind the text; on small screens, scrolling does the pointing. */
(() => {
  const CF = window.CF, $ = id => document.getElementById(id);
  let current = null, ghost = null, timer = 0, width = innerWidth;

  /* left and width as shares of the screen, proportion, vertical centre; one composition per record, repeating */
  const wide = [[.259, .482, 1, .56], [.34, .643, 1.6, .535], [.42, .361, .75, .5], [.2187, .643, 1.6, .55], [.5, .361, .75, .5], [.34, .482, 1, .54], [.34, .643, 1.6, .55], [.259, .361, .75, .5]];
  const small = [[.26, .72, .75, .45], [.02, .88, 1.6, .47], [.14, .84, 1, .46]];
  const frameFor = r => {
    const W = document.documentElement.clientWidth, H = innerHeight, i = CF.records.filter(q => q.section === r.section).indexOf(r), big = CF.wide.matches;
    const [x, w, set, mid] = big ? wide[i % wide.length] : small[i % small.length], edge = big ? 24 : 8;
    /* a whole photograph keeps its own proportion, so nothing is cut; details and drawings take the composition's */
    const p = r.plates[0], ratio = !p.drawing && !(p.zoom > 1) ? (p.w || 1536) / (p.h || 1024) : set;
    /* the picture stops above the large title, which is already set and can be measured */
    const top = big ? 72 : 20, floor = H - $('big').offsetHeight - (big ? 32 : 104);
    let width = W * w, height = width / ratio; const most = Math.min(H * (big ? .772 : .5), floor - top);
    if (height > most) { height = most; width = height * ratio; }
    /* a record can ask for a smaller picture: hover: .75 */
    if (r.hover) { width *= r.hover; height *= r.hover; }
    const left = Math.max(edge, Math.min(W * x, W - edge - width));
    return { left, width, height, top: Math.max(top, Math.min(H * mid - height / 2, floor - height)) };
  };
  CF.inset = b => { const W = document.documentElement.clientWidth, H = innerHeight; return `inset(${b.top}px ${W - b.left - b.width}px ${H - b.top - b.height}px ${b.left}px)`; };

  /* letters settle out of noise; the space the finished text needs is held from the start */
  const noise = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  CF.scramble = (el, text, { delay = 0, duration = Math.min(900, 180 + text.length * 26) } = {}) => {
    clearTimeout(el._end); const run = el._run = {};
    const finish = () => { if (el._run === run) { el.textContent = text; el._run = null; } };
    if (CF.motion.matches) return finish();
    const rest = document.createElement('span'); rest.style.visibility = 'hidden';
    const start = performance.now() + delay; let shown = -1;
    const step = now => {
      if (el._run !== run) return; const p = (now - start) / duration; if (p >= 1) return finish();
      const n = Math.max(0, Math.floor(p * text.length)), tail = p < 0 ? 0 : Math.min(2, text.length - n);
      if (n !== shown || p < 0) { shown = n; const t = [...text.slice(n, n + tail)].map(c => c === ' ' ? ' ' : noise[Math.random() * noise.length | 0]).join(''); rest.textContent = text.slice(n + tail); el.replaceChildren(text.slice(0, n) + t, rest); }
      requestAnimationFrame(step);
    };
    step(performance.now()); el._end = setTimeout(finish, delay + duration + 200);
  };

  const fade = (n, to, ms) => n.animate({ opacity: [getComputedStyle(n).opacity, to] }, { duration: ms, easing: 'cubic-bezier(0,0,.2,1)', fill: 'forwards' });
  const drop = p => { if (!p) return; if (CF.motion.matches) return p.layer.remove(); fade(p.layer, 0, 300).onfinish = () => p.layer.remove(); };
  const mark = el => { document.querySelectorAll('.entry.on').forEach(e => e.classList.remove('on')); el?.classList.add('on'); document.body.classList.toggle('previewing', !!el); };

  const show = (r, el) => {
    clearTimeout(timer); if (current?.id === r.id) return;
    $('big').classList.toggle('long', r.title.length > 40); $('big-title').textContent = r.title; $('big-kind').textContent = r.status;
    const f = frameFor(r), layer = document.createElement('div'); layer.className = 'layer'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `<div class="layer-frame" style="left:${f.left}px;top:${f.top}px;width:${f.width}px;height:${f.height}px">${CF.media(r, undefined, { eager: true, sizes: CF.wide.matches ? '65vw' : '90vw' })}</div>`;
    layer.style.clipPath = CF.inset(f);
    drop(ghost); ghost = current; if (ghost) { const o = getComputedStyle(ghost.layer).opacity; ghost.layer.getAnimations().forEach(a => a.cancel()); ghost.layer.classList.add('ghost'); ghost.layer.style.clipPath = ''; if (!CF.motion.matches) ghost.layer.animate({ opacity: [o, .1] }, { duration: 300, easing: 'cubic-bezier(0,0,.2,1)' }); }
    document.body.append(layer); CF.draw(layer); current = { id: r.id, layer };
    if (!CF.motion.matches) layer.animate({ opacity: [0, 1] }, { duration: 300, easing: 'cubic-bezier(0,0,.2,1)' });
    mark(el);
    $('big').classList.add('open'); CF.scramble($('big-title'), r.title); CF.scramble($('big-kind'), r.status);
  };
  const clear = now => {
    const c = current, g = ghost; current = ghost = null; mark(null); $('big').classList.remove('open');
    if (now) { c?.layer.remove(); g?.layer.remove(); } else { drop(c); drop(g); }
  };
  const hide = (now = false) => { clearTimeout(timer); if (now) clear(true); else if (current) timer = setTimeout(clear, 140); };

  CF.preview = {
    show, hide,
    /* hand the open picture over to the page transition */
    take() { const c = current; current = null; clear(true); clearTimeout(timer); if (c) { c.layer.getAnimations().forEach(a => a.cancel()); c.layer.style.zIndex = 10; } return c; },
    bind(root) {
      root.querySelectorAll('.entry').forEach(el => {
        const r = CF.byId(el.dataset.id), a = el.querySelector('a');
        const ok = () => el.isConnected && CF.wide.matches && !CF.leaving && root.dataset.mode === 'txt' && !root.classList.contains('switching');
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && ok()) { clearTimeout(timer); timer = setTimeout(() => ok() && show(r, el), 40); } });
        a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && CF.wide.matches) hide(); });
        a.addEventListener('focus', () => { if (a.matches(':focus-visible') && ok()) show(r, el); });
        a.addEventListener('blur', () => { if (CF.wide.matches) hide(); });
      });
    }
  };
  addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  /* a phone's address bar changes only the height: keep the picture */
  addEventListener('resize', () => { if (CF.wide.matches || innerWidth !== width) hide(true); width = innerWidth; });
})();
