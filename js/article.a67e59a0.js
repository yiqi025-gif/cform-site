/* Article: a record with `article` is laid out as a feature, text and pictures in turn, on the full twelve columns. */
(() => {
  const CF = window.CF, { esc } = CF;
  const img = (f, sizes, eager) => {
    const at = n => `/assets/${f.image.replace(/\.jpg$/, `-${n}.jpg`)} ${n}w`;
    return `<img src="/assets/${f.image}" srcset="${at(320)}, ${f.w > 800 ? at(800) + ', ' : ''}/assets/${f.image} ${f.w}w" sizes="${sizes}" width="${f.w}" height="${f.h}" alt="${esc(f.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  };
  const figure = (f, i, sizes) => `<figure class="a-fig a-f${i}" style="--r:${(f.w / f.h).toFixed(3)}" data-reveal><div class="a-media" style="aspect-ratio:${f.w}/${f.h}">${img(f, sizes)}</div>${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>`;
  /* **words** are set heavier; a list inside `text` is a list of points */
  const fmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^*]+)\*/g, '$1<em>$2</em>').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a class="link" href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  const table = t => `<div class="a-table"><table><thead><tr>${t.head.map(c => `<th scope="col">${fmt(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${fmt(c)}</td>` : `<th scope="row">${fmt(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  /* in `text`: a paragraph, a list of points, { h3 } a smaller heading, { table: { head, rows } } */
  const para = t => Array.isArray(t) ? `<ul>${t.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>` : t.h3 ? `<h3>${esc(t.h3)}</h3>` : t.table ? table(t.table) : `<p>${fmt(t)}</p>`;
  /* how wide each picture is drawn, by layout, for `sizes` */
  const widths = { arrival: ['48vw', '32vw'], product: ['57vw', '24vw'], culture: ['40vw', '40vw'], theatre: ['48vw', '32vw', '32vw'], question: ['48vw'], closing: ['32vw'], chapter: ['40vw', '40vw'], wide: [], essay: [] };
  CF.article = r => {
    const a = r.article, back = CF.site.sections[r.section].label;
    return `<article class="article">
      <header class="a-block a-lead">
        <div class="a-head"><p class="a-back"><a class="link" href="${CF.pathOf(r.section)}">Back to ${esc(back)}</a></p>
          <div><p class="mono a-series">${esc(a.series)}</p><h1>${esc(r.title)}</h1><p class="a-sub">${esc(a.subtitle)}</p><p class="a-deck">${esc(r.intro)}</p><p class="a-meta">${a.meta.map(esc).join('<br>')}</p></div></div>
        <figure class="a-fig"><div class="a-media media" id="hero" style="aspect-ratio:${a.lead.w}/${a.lead.h}">${img(a.lead, '(max-width: 599px) 100vw, 48vw', true)}</div>${a.lead.caption ? `<figcaption>${esc(a.lead.caption)}</figcaption>` : ''}</figure>
      </header>
      ${a.blocks.map(b => { const figs = (b.figs || []).map((f, i) => figure(f, i, `(max-width: 599px) 100vw, ${b.layout === 'band' ? Math.round(96 / b.figs.length) + 'vw' : widths[b.layout][i]}`)).join(''), text = (b.text || []).map(para).join('');
        /* a band: one to four pictures in a row across the page; cases: short texts side by side */
        if (b.layout === 'band') return `<section class="a-block a-band a-n${b.figs.length}">${figs}</section>`;
        if (b.layout === 'cases') return `<section class="a-block a-cases">${b.cases.map(c => `<div class="a-case a-text"><h3>${esc(c.h)}</h3>${c.text.map(para).join('')}</div>`).join('')}</section>`;
        /* a chapter: its heading and pictures in the left half, its text in the right */
        return b.layout === 'chapter' ? `<section class="a-block a-chapter${b.cont ? ' a-cont' : ''}"><div class="a-side${(b.figs || []).length > 1 ? '' : ' a-stay'}">${b.h ? `<h2>${esc(b.h)}</h2>` : ''}${figs}</div><div class="a-text">${text}</div></section>`
          : `<section class="a-block a-${b.layout}${b.cont ? ' a-cont' : ''}"><div class="a-text">${b.h ? `<h2>${esc(b.h)}</h2>` : ''}${text}</div>${figs}</section>`; }).join('')}
      <footer class="a-block a-credits">
        <div class="a-cred"><dl>${a.credits.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${a.note ? `<p class="a-note">${esc(a.note)}</p>` : ''}</div>
        <div class="a-reading">${a.references ? `<h2 class="mono">References</h2><ol class="a-refs">${a.references.map(t => `<li>${fmt(t)}</li>`).join('')}</ol>` : `<h2 class="mono">Further reading</h2><ul>${a.reading.map(([t, h]) => `<li><a class="link" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('')}</ul>`}
          <p class="a-return"><a class="link" href="${CF.pathOf(r.section)}">Back to ${esc(back)}</a></p></div>
      </footer></article>`;
  };
})();
