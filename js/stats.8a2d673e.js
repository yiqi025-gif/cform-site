/* Visitor statistics. Nothing is loaded from Google, and no cookie is set, until the visitor accepts. */
(() => {
  const CF = window.CF, ID = 'G-8NF8E9QS8T', LIVE = /(^|\.)cformdrs\.com$/.test(location.hostname), OFF = `ga-disable-${ID}`, KEY = 'cform-cookies', YEAR = 31536e6;
  const $ = id => document.getElementById(id), card = $('consent'), note = $('privacy');
  let now = null, sent = '', loaded = false, ready = false, choice = null, from = document.referrer, query = location.search;
  const early = [];
  try { const c = JSON.parse(localStorage.getItem(KEY)); if (c && Date.now() - c.at < YEAR) choice = c.yes; } catch {}

  /* the site changes page without loading a new one, so each page is reported here, once, with its own address */
  const report = ([path, title]) => {
    const p = { page_location: location.origin + path + query, page_title: title, page_referrer: from }; query = '';
    gtag('set', p); gtag('event', 'page_view', p); from = p.page_location;
  };
  const view = () => {
    if (choice !== true || !LIVE || now === null || now === sent) return;
    if (!loaded) {
      loaded = true; window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      gtag('js', new Date()); gtag('config', ID, { send_page_view: false });
      /* Google's script counts the bare address by itself as it starts, whatever config says; it is held quiet until that has passed */
      window[OFF] = true;
      const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
      s.onload = () => setTimeout(() => {
        /* Google also watches the address bar and would count every page a second time */
        const push = dataLayer.push; dataLayer.push = (...a) => { a = a.filter(x => !/^gtm\.historyChange/.test(x?.event)); return a.length ? push.apply(dataLayer, a) : true; };
        ready = true; window[OFF] = choice !== true; if (choice === true) early.forEach(report); early.length = 0; }, 100); document.head.append(s);
    }
    /* pages turned while the script is still on its way are kept until it arrives */
    sent = now; const seen = [now, document.title]; if (ready) report(seen); else early.push(seen);
  };
  CF.visited = to => { now = to.path; view(); };

  const state = () => { $('privacy-state').textContent = choice === true ? 'You have accepted.' : choice === false ? 'You have declined.' : 'Nothing is collected until you accept.'; };
  const choose = yes => {
    choice = yes; try { localStorage.setItem(KEY, JSON.stringify({ yes, at: Date.now() })); } catch {}
    window[OFF] = !yes || (loaded && !ready); card.hidden = true; state();
    if (yes) return view();
    sent = ''; early.length = 0; document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(c => /^_ga/.test(c)).forEach(c => ['', '; domain=.cformdrs.com'].forEach(d => { document.cookie = `${c}=; path=/; max-age=0${d}`; }));
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cookies], [data-privacy]'); if (!b) { if (e.target === note) note.close(); return; }
    if (b.dataset.cookies) choose(b.dataset.cookies === 'yes'); else { state(); note.showModal(); }
  });
  /* the gallery listens to the whole window; the card and the note keep their own gestures */
  [card, note].forEach(n => ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'keydown'].forEach(t => n.addEventListener(t, e => e.stopPropagation(), { passive: true })));
  /* the question waits until the opening has gone */
  const ask = () => { if (choice !== null) return; if ($('opening')) return setTimeout(ask, 400); card.hidden = false; };
  ask();
})();
