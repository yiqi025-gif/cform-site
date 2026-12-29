/* Addresses: the one place that decides every page's address, old # links, title, description, share card and
   structured data. The site, the builder (tools/build.py) and the sitemap all read them from here. */
(() => {
  const CF = window.CF, { site, records } = CF, open = k => !!site.sections[k] && !site.sections[k].hidden;
  const dir = { practice: 'design', studies: 'research', services: 'services', exchange: 'exchange', about: 'about' };
  CF.recordPath = r => `/${dir[r.section]}/${r.section === 'studies' && r.slug || r.id}/`;
  const home = { key: 'practice', h: 'practice', path: '/', home: true };
  const section = k => ({ key: k, h: k, path: `/${dir[k]}/` }), entry = r => ({ key: 'entry', r, h: `entry/${r.id}`, path: CF.recordPath(r) }), service = s => ({ key: 'services', s, h: `service/${s.id}`, path: `/${s.id}/` });
  /* the kind of space a project belongs to */
  CF.serviceOf = r => site.services.kinds.find(s => s.works[0] === r.id) || site.services.kinds.find(s => s.works.includes(r.id));
  /* every public page, in the order of the sitemap */
  CF.routes = () => [home, ...Object.keys(site.sections).filter(open).flatMap(k => [section(k), ...(k === 'services' ? site.services.kinds.map(service) : []), ...records.filter(r => r.section === k).map(entry)])];
  const tidy = p => { try { p = decodeURIComponent(p); } catch {} return p.replace(/index\.html$/, '').replace(/\/*$/, '/'); };
  CF.find = path => CF.routes().find(t => t.path === tidy(path)) || null;
  CF.pathOf = h => CF.routes().find(t => t.h === h && !t.home)?.path || '/';
  /* the addresses used before 2027, all of them after a #: they go on working. Anything else after a # is not a page */
  CF.legacy = hash => {
    let h = hash.replace(/^#/, ''); try { h = decodeURIComponent(h); } catch {}
    if (h === 'home' || h === 'index') return home;
    const k = ({ design: 'practice', research: 'studies', journal: 'studies', contact: 'about' })[h] || h;
    if (open(k)) return { ...section(k), anchor: h === 'contact' ? 'contact' : '' };
    const m = /^(entry|practice|studies)\/([^/]+)\/?$/.exec(h), r = m && records.find(q => open(q.section) && (m[1] === 'entry' ? q.id === m[2] : q.section === m[1] && (q.slug === m[2] || q.id === m[2])));
    return r ? entry(r) : null;
  };

  /* ---- what a search result or a shared link shows ---- */
  const full = p => site.url + p, org = { '@id': full('/#organization') };
  const studio = { '@type': 'Organization', ...org, name: 'C FORM', url: full('/') }, website = { '@type': 'WebSite', '@id': full('/#website'), name: 'C FORM', url: full('/') };
  CF.meta = to => {
    const m = to.s ? to.s.meta : to.r ? to.r.meta || {} : to.home ? site.meta : site.sections[to.key].meta, who = to.r || to.s && records.find(r => r.id === to.s.cover), p = who && (who.article?.lead || who.plates[0]);
    return {
      url: full(to.path), title: m.title || `${to.r?.title} — C FORM`, description: m.description || to.r?.summary || to.r?.intro, type: to.r?.section === 'studies' ? 'article' : 'website',
      image: p?.image ? { src: full(`/assets/${p.image}`), w: p.w || 1536, h: p.h || 1024, alt: p.alt || (p.caption ? `${who.title}: ${p.caption}${/visualisation/i.test(p.credit || '') ? ' (design visualisation)' : ''}` : who.alt || who.title) } : { src: full('/assets/share.jpg'), w: 1200, h: 630, alt: site.full }
    };
  };
  /* only what the pages themselves say; no address, reviews, awards or dates that are not shown */
  CF.data = to => {
    const m = CF.meta(to), up = to.r ? section(to.r.section) : to.s && section('services'), graph = [];
    if (to.home) graph.push(
      { '@type': 'WebSite', '@id': full('/#website'), url: full('/'), name: 'C FORM', alternateName: ['C FORM Design Research Studio', 'c.form'], inLanguage: 'en-GB', publisher: org },
      { '@type': 'Organization', ...org, name: 'C FORM', alternateName: 'C FORM Design Research Studio', url: full('/'), logo: full('/assets/icon-180.png'), description: site.about.intro, founder: { '@type': 'Person', '@id': full('/about/#danna-yu'), name: 'Danna Yu' }, address: { '@type': 'PostalAddress', addressLocality: 'London', addressCountry: 'GB' }, sameAs: [site.instagram] });
    else if (to.key === 'about') graph.push(
      { '@type': 'AboutPage', '@id': m.url, url: m.url, name: m.title, description: m.description, about: studio, inLanguage: 'en-GB' },
      { '@type': 'Person', '@id': full('/about/#danna-yu'), name: 'Danna Yu', jobTitle: 'Founder', worksFor: studio, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Royal College of Art' }, hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'BIID Registered Interior Designer' } });
    else if (to.s) graph.push({ '@type': 'Service', '@id': m.url, url: m.url, name: to.s.service, description: m.description, image: m.image.src, provider: studio });
    else if (!to.r) graph.push({ '@type': 'CollectionPage', '@id': m.url, url: m.url, name: m.title, description: m.description, inLanguage: 'en-GB', isPartOf: website, hasPart: to.key === 'services' ? site.services.kinds.map(s => ({ '@type': 'Service', name: s.service, url: full(`/${s.id}/`), provider: org })) : records.filter(r => r.section === to.key).map(r => ({ '@type': r.section === 'studies' ? 'Article' : 'CreativeWork', name: r.title, url: full(CF.recordPath(r)) })) });
    else {
      const year = to.r.facts?.find(f => f[0] === 'Year')?.[1];
      graph.push({ '@type': to.r.section === 'studies' ? 'Article' : 'CreativeWork', '@id': m.url, url: m.url, ...(to.r.section === 'studies' ? { headline: to.r.title } : {}), name: to.r.title, description: m.description, image: m.image.src, ...(year ? { dateCreated: year } : {}), publisher: studio, inLanguage: 'en-GB' });
    }
    if (!to.home) graph.push({ '@type': 'BreadcrumbList', itemListElement: [['C FORM', '/'], ...(up ? [[site.sections[up.key].label, up.path]] : []), [to.s ? to.s.label : to.r ? to.r.title : site.sections[to.key].label, to.path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: full(p) })) });
    return { '@context': 'https://schema.org', '@graph': graph };
  };
  CF.head = to => {
    const m = CF.meta(to), set = (q, v) => { const n = document.querySelector(q); if (n) n.content = v; };
    document.title = m.title; document.querySelector('link[rel=canonical]').href = m.url; document.getElementById('data').textContent = JSON.stringify(CF.data(to)).replace(/</g, '\\u003c');
    set('meta[name=description]', m.description); set('meta[property="og:type"]', m.type); set('meta[property="og:title"]', m.title); set('meta[property="og:description"]', m.description); set('meta[property="og:url"]', m.url);
    set('meta[property="og:image"]', m.image.src); set('meta[property="og:image:width"]', m.image.w); set('meta[property="og:image:height"]', m.image.h); set('meta[property="og:image:alt"]', m.image.alt);
  };
})();
