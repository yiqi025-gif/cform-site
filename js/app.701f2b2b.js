/* Routing, page templates, the rolling title, scroll-linked movement. */
(() => {
  const CF = window.CF, { site, records, esc } = CF, $ = id => document.getElementById(id);
  const view = $('view'), rail = $('rail-top'), slot = $('slot'), body = document.body;
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  /* touch screens wide enough for columns have no hover preview, so they start on images */
  const startMode = () => CF.wide.matches && matchMedia('(hover: none)').matches ? 'img' : 'txt';
  let chosen = store('cform-mode'), mode = chosen || startMode(), page = '', shown = '', routeId = 0, viaLink = false, tracked = [];
  const scrolls = new Map();
  /* sections marked hidden in content/site.js have no page and no link */
  const open = key => !!site.sections[key] && !site.sections[key].hidden;
  document.querySelectorAll('.nav').forEach(n => { n.innerHTML = Object.keys(site.sections).filter(k => open(k) && !site.sections[k].quiet).map(k => `<a href="${CF.pathOf(k)}">${esc(site.sections[k].label)}</a>`).join('<span class="sep" aria-hidden="true">,</span> '); });

  /* ---- the title slot: one place on every page where titles roll ---- */
  CF.setSlot = (text, instant) => {
    if (text === shown && slot.children.length) return; shown = text;
    const line = document.createElement('div'); line.className = 'slot-line';
    const words = text.split(' '), stop = !/[.?!]$/.test(text);
    line.innerHTML = words.map((w, i) => `<span class="w"><span>${esc(w)}${stop && i === words.length - 1 ? '<i class="stop"></i>' : ''}</span></span>`).join(' ');
    const olds = [...slot.children]; slot.append(line);
    if (CF.motion.matches || instant) return olds.forEach(o => o.remove());
    olds.forEach(o => { o.classList.add('gone'); [...o.querySelectorAll('.w>span')].forEach(s => s.animate({ transform: [getComputedStyle(s).transform, 'translateY(-115%)'] }, { duration: 380, easing: CF.ease, fill: 'forwards' })); setTimeout(() => o.remove(), 390); });
    line.querySelectorAll('.w>span').forEach((s, i) => s.animate({ transform: ['translateY(115%)', 'none'] }, { duration: 620, delay: 90 + i * 28, easing: CF.easeOut, fill: 'backwards' }));
  };
  CF.setGround = (ground = '#f6f6f4', ink = '#111111') => {
    const s = document.documentElement.style, light = ink.toLowerCase() === '#111111';
    s.setProperty('--ground', ground); s.setProperty('--ink', ink);
    s.setProperty('--dot', light ? '#002fa7' : ink);
    document.querySelector('meta[name=theme-color]').content = ground;
  };

  /* the phone menu and foot are frosted glass in the project's own ground; C FORM blue on Research and About */
  CF.setCard = r => {
    const s = document.documentElement.style; s.setProperty('--card', r?.ground || '#002fa7'); s.setProperty('--card-ink', r?.ground ? '#111111' : '#ffffff');
  };

  /* ---- templates ---- */
  const entry = (r, i) => `<li class="entry e-${i % 10}" data-id="${r.id}"><a href="${CF.recordPath(r)}" aria-label="${esc(`${r.title}. ${CF.label(r)}, ${r.status}`)}"><span class="thumb" aria-hidden="true" style="--tone:${r.tone || r.ground || '#111318'}"><span class="thumb-in">${CF.media(r, undefined, { sizes: '(max-width: 899px) 28vw, 15vw' })}</span></span><span class="entry-text"><span class="line"><span class="entry-title" data-text="${esc(r.title)}">${esc(r.title)}</span></span><span class="entry-meta"><span class="line"><span>${esc(CF.label(r))}</span></span><span class="line"><span>${esc(r.status)}</span></span><span class="line mono"><span>No.${String(i + 1).padStart(2, '0')}</span></span></span></span></a></li>`;
  const arrow = '<svg viewBox="0 0 16 13" aria-hidden="true"><path d="M0 6.5h14M8.5 1l5.7 5.5L8.5 12"/></svg>';
  const masked = text => text.split(' ').map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
  const pages = {
    practice() { CF.pageTitle = site.sections.practice.label; view.innerHTML = `<h1 class="sr" id="name"></h1>${CF.gallery.html()}`; },
    studies() {
      const s = site.sections.studies, list = records.filter(r => r.section === 'studies');
      CF.pageTitle = s.label;
      view.innerHTML = `<h1 class="sr">${esc(s.label)}. ${esc(s.heading)}.</h1>
        <section class="top"><p class="lab">${esc(site.tagline)}</p>
          <div class="say"><p class="say-text">${masked(`${s.heading}. ${s.description}`)}</p><p class="say-link"><a href="${CF.pathOf('about')}"><span>About the studio</span><i class="arrow" aria-hidden="true">${arrow}${arrow}</i></a></p></div>
          <p class="aside">${esc(site.sections.practice.teaser)}<br><a href="${CF.pathOf('practice')}">${esc(site.sections.practice.label)}</a></p></section>
        <section class="works" aria-label="Living Archive"><div class="side"><p class="side-name">Living Archive</p><div class="side-hold"><p><b>${String(list.length).padStart(2, '0')}</b> Records</p>
            <div class="modes" role="group" aria-label="Archive view"><button type="button" data-mode="txt">Txt</button><i aria-hidden="true"></i><button type="button" data-mode="img">Img</button></div></div></div>
          <ul class="archive" id="archive" data-mode="${mode}">${list.map(entry).join('')}</ul>
          <ul class="notices">${site.notices.map(CF.byId).filter(Boolean).map(n => `<li><span class="mono">${esc(n.status)}</span><a href="${CF.recordPath(n)}">${esc(n.title)}</a></li>`).join('')}</ul></section>
        <div class="home-notes"><p>${esc(site.statement)}</p><p>${esc(s.note)}</p><p>${esc(site.archiveNote)}</p></div>`;
      rail.innerHTML = ''; body.dataset.mode = mode; syncMode(); CF.preview.bind($('archive'));
    },
    section(key) {
      const s = site.sections[key], list = records.filter(r => r.section === key);
      CF.pageTitle = s.label;
      rail.innerHTML = `<p class="note">${esc(s.description)}</p>`;
      view.innerHTML = `<h1 class="sr">${esc(s.label)}</h1><ol class="spreads">${list.map((r, i) => `<li class="spread s-${i % 3}" data-reveal data-track="${r.id}"><a href="${CF.recordPath(r)}" data-expand><span class="spread-media"><span class="drift" data-drift>${CF.media(r, undefined, { eager: i === 0, sizes: '75vw' })}</span></span><span class="spread-text"><span class="spread-title">${esc(r.title)}</span><span class="quiet">${esc(r.status)}</span><span class="spread-intro">${esc(r.intro)}</span></span></a><p class="credit">${esc(CF.credit(r))}</p></li>`).join('')}</ol><p class="note page-note">${esc(s.note)}</p>`;
    },
    about() {
      CF.pageTitle = 'About'; rail.innerHTML = '';
      const a = site.about, parts = [...a.sections, { label: 'Outline', outline: a.outline }], key = p => p.id || 'about-' + p.label.toLowerCase();
      view.innerHTML = `<h1 class="sr">About C FORM</h1><div class="grain" id="grain" aria-hidden="true"></div>
        <section class="about-top"><p class="about-intro">${masked(a.intro)}</p><p class="about-place">Design Research Studio<br>London, United Kingdom</p></section>
        <div class="form-tools"><span id="form-name" class="soft"></span><button type="button" id="form-new">Draw another</button><button type="button" id="form-pause">Pause</button></div>
        <div class="about-main"><nav class="about-side" aria-label="On this page"><ul>${parts.map(p => `<li><button type="button" data-to="${key(p)}">${esc(p.label)}</button></li>`).join('')}</ul></nav>
        ${parts.map((p, i) => `<section class="about-section" id="${key(p)}"><header><h2 class="mono" tabindex="-1">(${esc(p.label)})</h2><span class="mono" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></header><div class="about-text" data-reveal>${p.title ? `<h3>${esc(p.title)}</h3>` : ''}${p.lead ? `<ol>${p.lead.map(l => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}${(p.body || []).map(t => `<p>${esc(t)}</p>`).join('')}${p.list ? `<ul>${p.list.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${p.services ? `<ul>${site.services.kinds.map(k => `<li><a class="link" href="/${k.id}/">${esc(k.label)}</a></li>`).join('')}<li><a class="link" href="${CF.pathOf('services')}">All services</a></li></ul>` : ''}${p.link ? `<p><a class="link" href="${esc(p.link.href)}" target="_blank" rel="noopener noreferrer">${esc(p.link.text)}</a></p>` : ''}${p.outline ? `<dl>${p.outline.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</div></section>`).join('')}</div>`;
      CF.grain($('grain'));
      $('form-pause').hidden = CF.motion.matches;
      $('form-new').onclick = () => CF.form.renew();
      $('form-pause').onclick = e => { e.currentTarget.textContent = CF.form.toggle() ? 'Play' : 'Pause'; };
    },
    /* the overview, or one kind of space */
    services(s) {
      const v = site.services, list = v.kinds; CF.pageTitle = s ? s.label : 'Services'; rail.innerHTML = ''; let n = 0;
      const part = (label, inner) => `<section class="sv-section"><header><h2 class="mono">(${esc(label)})</h2><span class="mono" aria-hidden="true">${String(++n).padStart(2, '0')}</span></header>${inner}</section>`;
      const paras = t => t.map(p => `<p>${esc(p)}</p>`).join(''), steps = `<ol class="sv-steps">${v.steps.map(([t, d], i) => `<li><span class="mono" aria-hidden="true">${i + 1}</span><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>`;
      const card = (r, href, name, note, two) => `<li data-reveal><a href="${href}"><span class="sv-pic">${CF.media(r, undefined, { sizes: `(max-width: 899px) and (max-height: 600px) and (orientation: landscape) 40vw, (max-width: 899px) ${Math.round(82 * CF.spill(r.plates[0], 1.18))}vw, ${Math.round((two ? 42 : 28) * CF.spill(r.plates[0], two ? 1.33 : .8))}vw` })}</span><span class="sv-name">${esc(name)}</span><span class="sv-note">${esc(note.replace(/\.$/, ''))}${/visualisation/i.test(r.plates[0].credit || '') ? `${s ? '.' : ','} ${s ? 'D' : 'd'}esign visualisation` : ''}</span></a></li>`;
      const contact = () => part('Contact', `<div class="sv-text"><h3>Discuss a project</h3>${paras(v.contact)}<p>${site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : `<a href="${esc(site.instagram)}" target="_blank" rel="noopener noreferrer">@c.form.drs on Instagram</a>`}</p></div>`);
      const top = (say, lead, back) => `<section class="sv-top">${back}<h1 class="sv-say">${masked(say)}</h1><div class="sv-lead">${paras(lead)}</div></section>`;
      if (!s) {
        const home = CF.byId(v.homes[1]);
        view.innerHTML = top(v.say, v.lead, `<p class="sv-back">Services</p>`)
          + part('What we design', `<ul class="sv-works two">${list.map(k => card(CF.byId(k.cover), `/${k.id}/`, k.label, `${k.short} Pictured: ${CF.byId(k.cover).title}`, true)).join('')}</ul>`)
          + part('How we work', steps) + part('Bespoke joinery', `<div class="sv-text">${paras(v.joinery)}</div>`)
          + part('Homes', `<div class="sv-text"><p>${esc(v.homes[0])} <a href="${CF.recordPath(home)}">See the project</a></p></div>`) + contact();
        return;
      }
      const study = CF.byId(s.study), two = s.works.length === 2;
      view.innerHTML = top(s.say, s.lead, `<p class="sv-back"><a href="${CF.pathOf('services')}">Services</a> / ${esc(s.label)}</p>`)
        + part('Selected projects', `<ul class="sv-works${two ? ' two' : ''}">${s.works.map(CF.byId).map(r => card(r, CF.recordPath(r), r.title, r.status, two)).join('')}</ul>`)
        + part('Spaces', `<ul class="sv-kinds">${s.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`) + part('From design to delivery', `<div class="sv-text">${paras(s.how)}<p class="sv-stages">${v.steps.map(([t]) => esc(t)).join(', ')}.</p><p><a href="${CF.pathOf('services')}">How we work, step by step</a></p></div>`)
        + part('Related research', `<div class="sv-text"><h3><a href="${CF.recordPath(study)}">${esc(study.title)}</a></h3><p>${esc(study.meta.description)}</p></div>`) + contact()
        + part('Other services', `<ul class="sv-more">${list.filter(k => k !== s).map(k => `<li><a href="/${k.id}/">${esc(k.label)}</a></li>`).join('')}</ul>`);
    },
    entry(r) {
      CF.pageTitle = r.title;
      /* a record written as a feature has its own layout: js/article.js */
      if (r.article) { rail.innerHTML = ''; view.innerHTML = CF.article(r); return; }
      const back = open(r.section) ? r.section : 'practice', i = records.indexOf(r), next = records[(i + 1) % records.length], p = r.plates[0], rest = r.plates.slice(1), h = { ...p, ...p.hero };
      /* the four that follow in the same section, starting again at the top */
      const peers = records.filter(q => q.section === r.section), own = peers.indexOf(r), others = [...peers.slice(own + 1), ...peers.slice(0, own)];
      /* a project named by a study links back to it */
      const study = r.section === 'practice' && records.find(q => (q.links || []).some(l => l.items.some(i => i.id === r.id))), related = study ? [study, ...others.slice(0, 3)] : others.slice(0, 4);
      rail.innerHTML = `<p><a class="link" href="${CF.pathOf(back)}">Back to ${site.sections[back].label}</a></p><p class="quiet rail-meta">${esc(CF.label(r))}<br>${esc(r.status)}</p>`;
      view.innerHTML = `<article class="record"><h1 class="sr">${esc(r.title)}</h1>
        <figure class="record-hero${r.heroSize === 'small' ? ' small' : ''}"><div class="record-media" id="hero"><span class="drift${h.still ? ' still' : ''}"${h.still ? '' : ' data-drift'}>${CF.media(r, h, { eager: true, sizes: `(max-width: 899px) ${Math.round(100 * CF.spill(p, .9))}vw, ${r.heroSize === 'small' ? 42 : Math.round(75 * CF.spill(p, 1.3))}vw` })}</span></div><figcaption class="credit">${esc(CF.caption(r, p))}</figcaption></figure>
        <p class="record-intro">${esc(r.intro)}</p>
        ${r.facts ? `<dl class="facts">${r.facts.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${k === 'Type' && CF.serviceOf(r) ? `<a href="/${CF.serviceOf(r).id}/">${esc(v)}</a>` : esc(v)}</dd></div>`).join('')}</dl>` : ''}
        <div class="prose">${r.body.map(t => `<p>${esc(t)}</p>`).join('')}</div>
        ${r.questions ? `<section class="questions"><h2>Questions to explore</h2><ul>${r.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ul></section>` : ''}
        ${rest.length ? `<div class="record-plates">${rest.map((q, n) => `<figure data-reveal${q.w > q.h ? ' class="land"' : ''}><div class="plate-media"${q.w ? ` style="aspect-ratio:${q.w}/${q.h}"` : ''}>${CF.media(r, q, { sizes: `(max-width: 899px) ${q.w > q.h ? 94 : 62}vw, ${n % 3 < 2 ? 32 : q.w > q.h ? 56 : 40}vw` })}</div><figcaption class="credit">${esc(CF.caption(r, q))}</figcaption></figure>`).join('')}</div>` : ''}
        ${related.length ? `<section class="related"><h2>Related records</h2><p class="note">${esc(site.sections[r.section].note)}</p><ul>${related.map(q => `<li><a href="${CF.recordPath(q)}"><span>${esc(q.title)}</span><span class="quiet">${esc(q === study ? CF.label(q) : q.status)}</span></a></li>`).join('')}</ul></section>` : ''}
        <a class="next" href="${CF.recordPath(next)}"><span class="quiet">Next record</span><span class="next-title">${esc(next.title)}</span></a></article>`;
      /* a record with chapters is a long read: js/essay.js */
      if (r.chapters) CF.essay(r, view.firstElementChild);
    }
  };

  /* ---- studies: arrival, and the two ways of looking ---- */
  const up = 'cubic-bezier(.16,1,.55,1)', soft = 'cubic-bezier(0,0,.2,1)';
  const appear = (n, delay, duration = 600) => n?.animate({ opacity: [0, 1] }, { duration, delay, easing: soft, fill: 'backwards' });
  const onScreen = n => { const b = n.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; };
  /* text settles in place; pictures arrive as a block of colour, then open left to right */
  function bring(items, delay = 0) {
    const img = $('archive').dataset.mode === 'img';
    items.forEach((e, i) => {
      const d = delay + i * (img ? 70 : 45), t = e.querySelector('.entry-title');
      CF.scramble(t, t.dataset.text, { delay: d });
      if (!img) return appear(e.querySelector('.entry-meta'), d + 80);
      const wipe = { clipPath: ['inset(0 100% 0 0)', 'inset(0)'] };
      e.querySelector('.thumb').animate(wipe, { duration: 520, delay: d, easing: up, fill: 'backwards' });
      e.querySelector('.thumb-in').animate(wipe, { duration: 700, delay: d + 300, easing: up, fill: 'backwards' });
    });
  }
  let later;
  function watch() {
    later?.disconnect(); const box = $('archive'); if (CF.motion.matches || !box) return;
    const wait = [...box.children].filter(e => !onScreen(e)); wait.forEach(e => e.classList.add('wait'));
    later = new IntersectionObserver(es => { const now = es.filter(e => e.isIntersecting).map(e => e.target); now.forEach(e => { e.classList.remove('wait'); later.unobserve(e); }); bring(now); }, { rootMargin: '0px 0px -4% 0px' });
    wait.forEach(e => later.observe(e));
  }
  /* large text rises line by line from behind an edge */
  function rise(root, delay) {
    let y = null, row = -1;
    [...root.querySelectorAll('.w')].forEach(w => { if (y === null || Math.abs(w.offsetTop - y) > 4) { y = w.offsetTop; row++; } w.firstChild.animate({ transform: ['translateY(130%)', 'none'] }, { duration: 700, delay: delay + 120 + row * 130, easing: up, fill: 'backwards' }); });
  }
  function arriveServices() {
    if (CF.motion.matches) return; rise(view.querySelector('.sv-say'), 0); appear(view.querySelector('.sv-back'), 0); appear(view.querySelector('.sv-lead'), 480);
  }
  function arriveAbout() {
    if (CF.motion.matches) return; rise(view.querySelector('.about-intro'), 0);
    appear(view.querySelector('.about-place'), 640); ['.form-tools', '.about-main'].forEach(q => appear(view.querySelector(q), 820));
  }
  function arrive(delay = 0) {
    if (CF.motion.matches) return; rise(view.querySelector('.say'), delay);
    appear(view.querySelector('.lab'), delay); appear(view.querySelector('.say-link'), delay + 480); appear(view.querySelector('.aside'), delay + 420);
    ['.side', '.notices'].forEach(q => appear(view.querySelector(q), delay + 700));
    bring([...$('archive').children].filter(onScreen), delay + 760);
  }
  const syncMode = () => document.querySelectorAll('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
  let switchId = 0;
  async function setMode(next) {
    if (next === mode) return; const box = $('archive'), id = ++switchId;
    mode = next; if (!box) return; syncMode(); CF.preview.hide(true); box.classList.add('switching');
    if (!CF.motion.matches) { await box.animate({ opacity: [getComputedStyle(box).opacity, 0] }, { duration: 160, fill: 'forwards' }).finished.catch(() => {}); if (id !== switchId || !box.isConnected) return; }
    later?.disconnect(); box.querySelectorAll('.wait').forEach(e => e.classList.remove('wait'));
    box.dataset.mode = body.dataset.mode = mode; CF.draw(box); box.getAnimations().forEach(a => a.cancel()); box.classList.remove('switching');
    if (!CF.motion.matches) { watch(); bring([...box.children].filter(onScreen)); } tick();
  }

  /* the picture on its way into a record's opening image; it scrolls with the page and gives way to a new navigation */
  let expandFrom = null, flight = null;

  /* ---- scroll-linked ---- */
  let queued = false;
  function tick() {
    queued = false; if (flight) flight.layer.style.transform = `translateY(${flight.y - scrollY}px)`;
    const y = scrollY, H = innerHeight, max = document.documentElement.scrollHeight - H, moving = !CF.motion.matches;
    const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    $('travel').style.transform = `scaleX(${p})`; $('travel').hidden = max < 80;
    $('scroll-hint').classList.toggle('gone', page !== 'studies' || max < 80 || y > 60);
    body.classList.toggle('at-end', page !== 'practice' && $('foot').getBoundingClientRect().top < H - 60);
    if (page === 'studies' && !CF.wide.matches && !CF.leaving) follow(H);
    if (moving) view.querySelectorAll('[data-drift]').forEach(d => { const r = d.parentElement.getBoundingClientRect(); if (r.bottom > -100 && r.top < H + 100) d.style.transform = `translateY(${((r.top + r.height / 2 - H / 2) / H * -7).toFixed(2)}%)`; });
    if (page === 'about') {
      const parts = [...view.querySelectorAll('.about-section')], on = max > 0 && y >= max - 2 ? parts.at(-1) : parts.filter(s => s.getBoundingClientRect().top < H * .3).at(-1);
      view.querySelectorAll('[data-to]').forEach(b => on && y > 60 && b.dataset.to === on.id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      const side = view.querySelector('.about-side'); side.classList.toggle('gone', $('foot').getBoundingClientRect().top < side.firstElementChild.getBoundingClientRect().bottom + 12);
    }
    if (page === 'exchange') {
      const on = tracked.filter(t => t.getBoundingClientRect().top < H * .5).at(-1);
      CF.setSlot(CF.wide.matches && on && y > 60 ? CF.byId(on.dataset.track).title : CF.pageTitle);
    }
  }
  /* small screens: whichever entry passes the reading line shows its picture */
  function follow(H) {
    const box = $('archive'), line = H * .36; if (box.dataset.mode !== 'txt' || box.classList.contains('switching')) return;
    const items = [...box.children], on = items.filter(e => e.getBoundingClientRect().top <= line).at(-1);
    if (!on || scrollY < 40 || $('foot').getBoundingClientRect().top < H - 30) return CF.preview.hide(true);
    CF.preview.show(CF.byId(on.dataset.id), on);
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  let io;
  const reveal = () => {
    io?.disconnect(); if (CF.motion.matches || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .05, rootMargin: '0px 0px -4% 0px' });
    view.querySelectorAll('[data-reveal]').forEach(e => { e.classList.add('hide'); io.observe(e); });
  };

  /* ---- routing ---- */
  /* an old # link first, then the address itself; js/routes.js knows both */
  const parse = () => {
    const old = CF.legacy(location.hash); if (old) return old;
    return { ...(CF.find(location.pathname) || CF.find('/')), anchor: location.hash.slice(1) };
  };
  const leads = (a, h) => a.getAttribute('href') === CF.pathOf(h);
  /* the address bar, title and statistics for the page now shown; an old # link becomes the real address */
  function settle(to) {
    history.replaceState({ seen: 1 }, '', to.path + location.search + (to.anchor ? `#${to.anchor}` : ''));
    CF.head(to); const h = $('name'); if (h) h.textContent = to.home ? `${site.full}. Commercial interior design, London.` : `${site.sections.practice.groups.projects}. C FORM.`;
    CF.visited?.(to);
  }
  function render(to, restore) {
    CF.preview.hide(true); CF.gallery.close(); CF.form.close(); io?.disconnect();
    page = to.key; body.dataset.page = page; later?.disconnect(); $('menu').shut?.(); delete body.dataset.mode;
    const section = to.r ? to.r.section : page === 'services' ? 'practice' : page;
    document.querySelectorAll('.nav a').forEach(a => leads(a, section) ? a.setAttribute('aria-current', to.r || page === 'services' ? 'true' : 'page') : a.removeAttribute('aria-current'));
    /* the first page is already in the document; its opening picture, perhaps still arriving, is kept */
    const kept = !begun && to.r && view.querySelector('#hero img'); begun = true;
    if (to.r) pages.entry(to.r); else if (page === 'exchange') pages.section(page); else pages[page](to.s);
    CF.setGround(...(page === 'about' ? ['#002fa7', '#ffffff'] : [])); CF.setCard(to.r);
    if (page === 'practice') CF.gallery.open(!!$('opening'), arriving); else if (page !== 'studies') CF.setSlot(CF.pageTitle);
    if (page === 'about') CF.form.open();
    CF.draw(view); tracked = [...view.querySelectorAll('[data-track]')];
    const made = kept && view.querySelector('#hero img'), same = made && made.getAttribute('src') === kept.getAttribute('src'); if (same) { made.parentNode.style.cssText = kept.parentNode.style.cssText; made.replaceWith(kept); }
    if (to.r && !same) CF.standIn(view.querySelector('#hero .media'), { ...to.r.plates[0], ...to.r.plates[0].hero });
    scrollTo({ top: restore || 0, behavior: 'instant' }); reveal(); if (page === 'studies') watch(); tick();
    /* coming back returns to where the reader was; a new visit goes to the part the link names */
    if (to.anchor && (restore === undefined || !history.state)) $(to.anchor)?.scrollIntoView();
    settle(to); document.documentElement.classList.add('ready');
  }
  /* an open image carries through to the record it belongs to */
  function carry(to) {
    let c = CF.preview.take(), layer = c?.layer;
    if (c && c.id !== to.r?.id) { c.layer.remove(); layer = null; }
    if (!layer && to.r && expandFrom) {
      const f = expandFrom.getBoundingClientRect(); layer = document.createElement('div'); layer.className = 'layer'; layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = `<div class="layer-frame" style="left:${f.left}px;top:${f.top}px;width:${f.width}px;height:${f.height}px">${CF.media(to.r, undefined, { eager: true, sizes: '75vw' })}</div>`;
      layer.style.clipPath = CF.inset(f); body.append(layer); CF.draw(layer);
    }
    expandFrom = null; return layer;
  }
  let last = '', begun = false, arriving = false;
  async function route() {
    const to = parse(), first = !last, link = viaLink; viaLink = false;
    if (to.h === last) { settle(to); if (to.anchor) $(to.anchor)?.scrollIntoView(); else if (link) scrollTo({ top: 0, behavior: CF.motion.matches ? 'instant' : 'smooth' }); return; }
    const id = ++routeId, back = !link;
    const restore = back ? scrolls.get(to.h) : 0, left = last; last = to.h; arriving = link && page !== 'entry';
    if (first || CF.motion.matches) { flight?.layer.remove(); flight = null; CF.preview.hide(true); render(to, first && to.r ? scrollY : restore); if (first && page === 'about') arriveAbout(); if (first && page === 'services') arriveServices(); }
    else {
      CF.leaving = true;
      if (flight) { const f = flight.layer; f.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' }).finished.catch(() => {}).then(() => f.remove()); }
      const layer = carry(to); if (!layer) CF.preview.hide(true);
      if (page === 'practice' || page === 'about') CF.setGround();
      await view.animate({ opacity: [getComputedStyle(view).opacity, 0] }, { duration: 200, fill: 'forwards' }).finished.catch(() => {});
      if (id !== routeId) { layer?.remove(); return; }
      /* the address may have moved on during the fade */
      CF.leaving = false; render(parse(), restore); view.getAnimations().forEach(a => a.effect.target === view && a.cancel());
      const hero = $('hero');
      if (layer && hero) {
        const b = hero.getBoundingClientRect(), fr = layer.firstElementChild, o = { duration: 720, easing: CF.ease, fill: 'forwards' }, now = getComputedStyle(layer).clipPath, r = fr.getBoundingClientRect();
        layer.getAnimations().forEach(a => a.cancel()); hero.style.visibility = 'hidden'; const mine = flight = { layer, y: scrollY };
        layer.animate({ clipPath: [now, CF.inset(b)] }, o);
        fr.animate({ left: [r.left + 'px', b.left + 'px'], top: [r.top + 'px', b.top + 'px'], width: [r.width + 'px', b.width + 'px'], height: [r.height + 'px', b.height + 'px'] }, o).finished.catch(() => {}).then(() => { hero.style.visibility = ''; layer.remove(); if (flight === mine) flight = null; });
      } else { layer?.remove(); if (hero) hero.animate({ clipPath: ['inset(calc(100% - 9px) calc(100% - 9px) 0 0)', 'inset(0)'] }, { duration: 900, easing: CF.ease }); }
      if (page === 'studies') arrive(); else if (page === 'about') arriveAbout(); else if (page === 'services') arriveServices(); else view.querySelectorAll('.spreads,.record-intro,.prose').forEach((n, i) => n.animate({ opacity: [0, 1] }, { duration: 500, delay: 60 + i * 60, fill: 'backwards' }));
    }
    if (!first) {
      /* going back puts the keyboard on the link that was followed, when it is still there */
      const from = back && page !== 'practice' && /^(entry|service)\//.test(left) && [...view.querySelectorAll('a')].find(a => leads(a, left));
      (from || $('main')).focus({ preventScroll: true }); $('live').textContent = document.title; }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'), b = e.target.closest('button');
    if (a?.id === 'skip') { e.preventDefault(); $('main').focus(); return; }
    /* links within the site open in place; with a key held, or without scripts, they are ordinary links */
    const to = a && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && a.origin === location.origin && CF.find(a.pathname);
    if (to) {
      e.preventDefault(); viaLink = to.path !== location.pathname; scrolls.set(last, scrollY);
      expandFrom = a.hasAttribute('data-expand') ? a.querySelector('.spread-media') : a.closest('.archive[data-mode=img]') ? a.querySelector('.thumb') : a.id === 'study-link' ? $('stage') : null;
      if (viaLink) { history.pushState(null, '', to.path); route(); } else { expandFrom = null; scrollTo({ top: 0, behavior: CF.motion.matches ? 'instant' : 'smooth' }); }
    }
    if (b?.dataset.mode) { store('cform-mode', chosen = b.dataset.mode); setMode(chosen); }
    if (b?.dataset.to) { const s = $(b.dataset.to); s.scrollIntoView({ behavior: CF.motion.matches ? 'instant' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); }
    if (b?.hasAttribute('data-top')) { scrollTo({ top: 0, behavior: CF.motion.matches ? 'instant' : 'smooth' }); $('main').focus({ preventScroll: true }); }
  });
  CF.motion.addEventListener('change', e => { const b = $('form-pause'); if (b) b.hidden = e.matches; });
  history.scrollRestoration = 'manual';
  addEventListener('scroll', () => { if (!CF.leaving) scrolls.set(last, scrollY); }, { passive: true });
  addEventListener('popstate', route);
  addEventListener('beforeprint', () => view.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }));

  /* ---- London time ---- */
  const clock = () => { const t = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }).format(new Date()); document.querySelectorAll('[data-clock]').forEach(n => { n.textContent = t; }); setTimeout(clock, 60050 - Date.now() % 60000); };
  clock();

  /* ---- small-screen menu ---- */
  const menu = $('menu'), menuButton = $('menu-button');
  const setMenu = open => { menu.classList.toggle('open', open); $('menu-body').inert = !open; menuButton.setAttribute('aria-expanded', open); menuButton.textContent = open ? 'Close' : 'Menu'; };
  menu.shut = () => menu.classList.contains('open') && setMenu(false);
  /* About keeps its place when a tablet or phone is turned */
  let spot = null, spotWide = CF.wide.matches;
  const line = s => parseFloat(getComputedStyle(s).scrollMarginTop) + parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  addEventListener('scroll', () => {
    if (page !== 'about' || CF.wide.matches !== spotWide) return;
    const s = [...view.querySelectorAll('.about-section')].filter(s => s.getBoundingClientRect().top <= line(s) + 2).at(-1), r = s?.getBoundingClientRect();
    spot = s && { s, f: (line(s) - r.top) / r.height };
  }, { passive: true });
  CF.wide.addEventListener('change', () => {
    spotWide = CF.wide.matches; const at = spot;
    if (page === 'about' && at?.s.isConnected) requestAnimationFrame(() => { const r = at.s.getBoundingClientRect(); scrollBy({ top: r.top - line(at.s) + at.f * r.height, behavior: 'instant' }); });
  });
  CF.wide.addEventListener('change', () => { menu.shut(); if (!chosen) setMode(startMode()); });
  menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('pointerdown', e => { if (!menu.contains(e.target)) menu.shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus(); } });
  menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.shut(); });
  menu.addEventListener('click', e => { if (e.target.closest('a[href^="/"]')) setMenu(false); });

  /* ---- opening: held, then gone quickly; the header and the page follow ---- */
  route();
  const opening = $('opening');
  if (opening) {
    const still = CF.motion.matches, begun = opening.getAnimations({ subtree: true })[0]?.currentTime || 0; let ending = false;
    const tap = e => { if (e.target.closest('a[href]')) end(); };
    const end = () => {
      if (ending) return; ending = true; clearTimeout(timer); document.removeEventListener('click', tap); removeEventListener('keydown', end); removeEventListener('popstate', end);
      const leave = () => {
        opening.remove(); if (page === 'practice') CF.gallery.enter(); if (still) return tick();
        document.querySelectorAll('.head > *').forEach(n => n.animate({ opacity: [0, 1] }, { duration: 500, easing: 'ease-out' }));
        tick();
      };
      if (still) return leave();
      const out = opening.firstElementChild.animate({ opacity: [1, 0] }, { duration: 150, easing: 'ease-out', fill: 'forwards' }); out.onfinish = leave;
    };
    const timer = setTimeout(end, still ? 1800 : Math.max(0, 2900 - begun));
    /* anyone in a hurry can press a key, tap or click; on release, so the same tap never reaches the gallery */
    opening.addEventListener('pointerup', end); opening.addEventListener('pointercancel', end); addEventListener('keydown', end); addEventListener('popstate', end); document.addEventListener('click', tap);
    opening.addEventListener('wheel', e => e.preventDefault(), { passive: false });
  }
})();
