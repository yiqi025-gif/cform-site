/* Article: a record with `article` is laid out as a feature, text and pictures in turn, on the full twelve columns. */
(() => {
  const CF = window.CF, { esc } = CF;
  const img = (f, sizes, eager) => {
    const at = n => `/assets/${f.image.replace(/\.jpg$/, `-${n}.jpg`)} ${n}w`;
    return `<img src="/assets/${f.image}" srcset="${at(320)}, ${at(800)}, /assets/${f.image} ${f.w}w" sizes="${sizes}" width="${f.w}" height="${f.h}" alt="${esc(f.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  };
  const figure = (f, i, sizes) => `<figure class="a-fig a-f${i}" data-reveal><div class="a-media" style="aspect-ratio:${f.w}/${f.h}">${img(f, sizes)}</div>${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>`;
  /* how wide each picture is drawn, by layout, for `sizes` */
  const widths = { arrival: ['48vw', '32vw'], product: ['57vw', '24vw'], culture: ['40vw', '40vw'], theatre: ['48vw', '32vw', '32vw'], question: ['48vw'], closing: ['32vw'] };
  CF.article = r => {
    const a = r.article, back = CF.site.sections[r.section].label;
    return `<article class="article">
      <header class="a-block a-lead">
        <div class="a-head"><p class="a-back"><a class="link" href="${CF.pathOf(r.section)}">Back to ${esc(back)}</a></p>
          <div><p class="mono a-series">${esc(a.series)}</p><h1>${esc(r.title)}</h1><p class="a-sub">${esc(a.subtitle)}</p><p class="a-deck">${esc(r.intro)}</p><p class="a-meta">${a.meta.map(esc).join('<br>')}</p></div></div>
        <figure class="a-fig"><div class="a-media media" id="hero" style="aspect-ratio:${a.lead.w}/${a.lead.h}">${img(a.lead, '(max-width: 599px) 100vw, 48vw', true)}</div>${a.lead.caption ? `<figcaption>${esc(a.lead.caption)}</figcaption>` : ''}</figure>
      </header>
      ${a.blocks.map(b => `<section class="a-block a-${b.layout}"><div class="a-text">${b.h ? `<h2>${esc(b.h)}</h2>` : ''}${b.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>${(b.figs || []).map((f, i) => figure(f, i, `(max-width: 599px) 100vw, ${widths[b.layout][i]}`)).join('')}</section>`).join('')}
      <footer class="a-block a-credits">
        <dl>${a.credits.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <div class="a-reading"><h2 class="mono">Further reading</h2><ul>${a.reading.map(([t, h]) => `<li><a class="link" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul>
          <p class="a-return"><a class="link" href="${CF.pathOf(r.section)}">Back to ${esc(back)}</a></p></div>
      </footer></article>`;
  };
})();
