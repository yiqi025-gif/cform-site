/* Essay: a record with `chapters` is laid out as a long read below its opening picture: chapters of text,
   with rows of pictures and redrawn diagrams between them, then links to related records and credits.
   Used by project pages (Design) and research articles (Research). See README.md, "Long reads". */
(() => {
  const CF = window.CF, { esc } = CF;

  /* ---- diagrams: redrawn from source documents; each says where it comes from in its caption ---- */
  const steps = list => `<ol class="d-steps">${list.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`;
  const cell = (zh, en, note) => `<div class="d-cell"><p class="d-zh" lang="zh-Hans">${esc(zh)}</p><p class="d-en">${esc(en)}</p>${note ? `<p class="d-note">${esc(note)}</p>` : ''}</div>`;
  const diagrams = {
    shift: () => `<div class="d-two">
        <div><p class="mono">From</p><p class="d-big"><span lang="zh-Hans">「药」</span> Medicine</p><p class="d-note">Coming when in need <span lang="zh-Hans">有需要才来</span></p></div>
        <div><p class="mono">To</p><p class="d-big"><span lang="zh-Hans">「日常生活」</span> Everyday life</p><p class="d-note">Coming by choice <span lang="zh-Hans">日常愿意来</span></p></div>
      </div>
      <div class="d-four">${cell('尝', 'Taste', 'Light drinks and light food')}${cell('选', 'Select', 'Retail, tonics, gifting')}${cell('玩', 'Play', 'Culture, craft, interaction')}${cell('连', 'Connect', 'Membership, solar terms, cyclical care')}</div>`,
    concept: () => `<div class="d-concept"><p class="d-huge" lang="zh-Hans">古智 · 新仪</p><p class="d-big">Ancient Wisdom, New Rituals</p>
      <p class="d-note"><span lang="zh-Hans">把百年本草智慧，转化为当代人的日常仪式。</span><br>Turning a century of herbal wisdom into the daily rituals of people today.</p></div>`,
    gifts: () => `<p class="d-lead">From completing a transaction to building a relationship</p>
      <div class="d-five">${cell('自养', 'Self-care', 'For oneself')}${cell('轻礼', 'A light gift', 'Friends, colleagues, visits')}${cell('关怀礼', 'A gift of care', 'Family, birthdays, solar terms')}${cell('敬养礼', 'A gift of respect', 'Elders')}${cell('重礼', 'A formal gift', 'Important relationships, business')}</div>`
  };

  /* ---- figures ---- */
  const sizes = { full: ['75vw'], wide: ['58vw'], pair: ['36vw', '36vw'], lead: ['50vw', '24vw'], trio: ['24vw', '24vw', '24vw'], grid: ['18vw'], inset: ['34vw'], beside: ['34vw'] };
  const caption = (r, p) => `${p.no ? `<span class="mono">${esc(p.no)}</span> ` : ''}${esc(p.diagram ? [p.caption && `${p.caption}.`, p.credit].filter(Boolean).join(' ') : CF.caption(r, p))}`;
  const figure = (r, p, size) => p.diagram
    ? `<figure class="e-fig e-dia-fig"><div class="e-dia" role="group" aria-label="${esc(p.caption || 'Diagram')}">${diagrams[p.diagram]()}</div><figcaption class="credit">${caption(r, p)}</figcaption></figure>`
    : `<figure class="e-fig${p.w > p.h ? ' land' : ''}" data-reveal><div class="e-media" style="aspect-ratio:${p.w}/${p.h}">${CF.media(r, p, { sizes: `(max-width: 899px) 94vw, ${size}` })}</div><figcaption class="credit">${caption(r, p)}</figcaption></figure>`;
  const row = (r, w) => { const s = sizes[w.layout] || sizes.full; return `<div class="e-row e-${w.layout}">${w.items.map((p, i) => figure(r, p, s[i] || s[0])).join('')}${w.text ? `<div class="e-note">${w.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}</div>`; };
  const chapter = (r, c) => `<section class="e-ch"${c.id ? ` id="${esc(c.id)}"` : ''}>
      <header class="e-head">${c.no ? `<p class="mono e-no">Chapter ${esc(c.no)}</p>` : '<p class="e-no" aria-hidden="true"></p>'}
        <div><h2 class="e-title">${esc(c.title)}</h2>${c.sub || c.zh ? `<p class="e-sub">${c.zh ? `<span lang="zh-Hans">${esc(c.zh)}</span> ` : ''}${esc(c.sub || '')}</p>` : ''}</div></header>
      <div class="prose e-body">${(c.body || []).map(t => `<p>${esc(t)}</p>`).join('')}${c.list ? `<ul class="e-list">${c.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>
      ${(c.rows || []).map(w => row(r, w)).join('')}
      ${c.note ? `<p class="e-aside note">${esc(c.note)}</p>` : ''}</section>`;

  const html = r => `
      <header class="e-open"><p class="mono e-kicker">${esc(r.kicker || '')}</p>
        <p class="e-heading">${esc(r.heading || r.title)}</p>${r.sub ? `<p class="e-heading e-quiet">${esc(r.sub)}</p>` : ''}</header>
      ${r.facts ? `<dl class="facts">${r.facts.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      <div class="prose e-intro">${r.body.map(t => `<p>${esc(t)}</p>`).join('')}</div>
      ${r.chapters.map(c => chapter(r, c)).join('')}
      ${(r.links || []).map(l => `<section class="e-links"><h2 class="mono">${esc(l.label)}</h2>${l.text ? `<p class="note">${esc(l.text)}</p>` : ''}<ul>${l.items.map(i => { const q = CF.byId(i.id); return q ? `<li><a href="#entry/${q.id}"><span class="e-link-title">${esc(i.title || (q.heading && q.section === 'practice' ? `${q.title} — ${q.heading}` : q.title))}</span>${i.note ? `<span class="quiet">${esc(i.note)}</span>` : ''}</a></li>` : ''; }).join('')}</ul></section>`).join('')}
      ${r.references?.length ? `<section class="e-refs"><h2 class="mono">References</h2><ol>${r.references.map(([t, h]) => `<li>${h ? `<a class="link" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>` : esc(t)}</li>`).join('')}</ol></section>` : ''}
      ${r.credits ? `<footer class="e-credits"><h2 class="mono">${esc(r.creditsTitle || 'Project credits')}</h2><dl>${r.credits.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd${v ? '' : ' class="quiet"'}>${esc(v || 'To be confirmed')}</dd></div>`).join('')}</dl>${r.creditsNote ? `<p class="note">${esc(r.creditsNote)}</p>` : ''}</footer>` : ''}`;

  /* called by the record page once its opening picture is in place: the usual text and picture grid give way to the essay */
  CF.essay = (r, record) => {
    record.classList.add('essay');
    record.querySelectorAll('.record-intro, .facts, .prose, .questions, .record-plates, .related').forEach(n => n.remove());
    record.querySelector('h1').textContent = r.heading ? `${r.title} — ${r.heading}` : r.title;
    record.querySelector('.next').insertAdjacentHTML('beforebegin', html(r));
  };

  /* ---- addresses and what a shared link or a search result shows ---- */
  /* #practice/qingyu and #studies/<id> lead to the record, beside the usual #entry/<id> */
  CF.alias = h => { const m = /^(practice|studies)\/(.+)$/.exec(h); if (!m) return; const r = CF.records.find(q => q.section === m[1] && (q.slug === m[2] || q.id === m[2])); return r && `entry/${r.id}`; };
  const first = { title: document.title, canonical: document.querySelector('link[rel=canonical]')?.href, description: document.querySelector('meta[name=description]')?.content, ogt: document.querySelector('meta[property="og:title"]')?.content, ogd: document.querySelector('meta[property="og:description"]')?.content, ogi: document.querySelector('meta[property="og:image"]')?.content };
  const set = (q, v) => { const n = document.querySelector(q); if (n && v) n.content = v; };
  CF.head = r => {
    const m = r?.meta;
    if (m?.title) document.title = m.title;
    set('meta[name=description]', m?.description || first.description);
    set('meta[property="og:title"]', m?.title || first.ogt); set('meta[property="og:description"]', m?.description || first.ogd);
    set('meta[property="og:image"]', m && r.plates[0].image ? new URL(`assets/${r.plates[0].image}`, location.href).href : first.ogi);
    let c = document.querySelector('link[rel=canonical]');
    if (m?.path) { if (!c) { c = document.createElement('link'); c.rel = 'canonical'; document.head.append(c); } c.href = new URL(`#${m.path}`, location.href.split('#')[0]).href; } else if (c && first.canonical) c.href = first.canonical; else c?.remove();
  };
})();
