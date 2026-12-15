/* Poliklinika DaVinci · site behaviour. Plain JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const R = (p, a, b) => clamp((p - a) / (b - a));
  const E = t => t * t * (3 - 2 * t);                       // smoothstep ease
  const back = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const RM = '(prefers-reduced-motion: reduce)';
  const rmq = matchMedia(RM);

  /* ---------- delta-gated writes ---------- */
  const cache = new WeakMap();
  function put(el, key, val) {
    let c = cache.get(el); if (!c) { c = {}; cache.set(el, c); }
    if (c[key] === val) return;
    c[key] = val;
    if (key[0] === '@') el.setAttribute(key.slice(1), val);
    else if (key.startsWith('--')) el.style.setProperty(key, val);
    else el.style[key] = val;
  }
  const f3 = n => (Math.round(n * 1000) / 1000).toString();

  /* ---------- seeded rng for split offsets ---------- */
  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  /* ---------- split hero text ---------- */
  function splitBand(band, seed) {
    const el = $('[data-split]', band); if (!el) return;
    const text = el.textContent.trim();
    const em = el.dataset.em || '';
    const r = rng(seed);
    el.textContent = '';
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text; el.appendChild(sr);
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true'); el.appendChild(vis);
    const fx = band.className;
    if (fx.includes('fx-blur')) {
      vis.className = 'stack';
      vis.innerHTML = '<span class="soft"></span><span class="sharp"></span>';
      vis.firstChild.textContent = text; vis.lastChild.textContent = text;
      return;
    }
    const words = text.split(/\s+/);
    const n = words.length, mid = (n - 1) / 2;
    const totalChars = text.replace(/\s/g, '').length;
    const spread = parseFloat(band.dataset.spread || '0.5');
    let ci = 0;
    words.forEach((w, i) => {
      const ws = document.createElement('span'); ws.className = 'w';
      if (fx.includes('fx-grid')) {
        [...w].forEach(ch => {
          const c = document.createElement('span'); c.className = 'c'; c.textContent = ch;
          c.style.setProperty('--th', f3(ci / totalChars * spread + r() * 0.06));
          c.style.setProperty('--jx', Math.round(-18 - r() * 34) + 'px');
          ws.appendChild(c); ci++;
        });
      } else {
        ws.textContent = w;
        if (fx.includes('fx-meet')) {
          const side = i <= mid ? -1 : 1;
          ws.style.setProperty('--th', f3(r() * 0.16));
          ws.style.setProperty('--jx', Math.round(side * (36 + Math.abs(i - mid) * 16)) + 'px');
        } else if (fx.includes('fx-punch')) {
          ws.style.setProperty('--th', f3(i / n * 0.45));
          if (em && w.startsWith(em)) ws.classList.add('em');
        } else {
          ws.style.setProperty('--th', f3(i / n * 0.42));
        }
      }
      vis.appendChild(ws);
      if (i < n - 1) vis.appendChild(document.createTextNode(' '));
    });
  }

  /* ---------- hero ---------- */
  const hero = $('.hero');
  const bands = $$('.band').map((el, i) => {
    splitBand(el, 1009 * (i + 3));
    const a = parseFloat(el.dataset.a), b = parseFloat(el.dataset.b);
    return { el, a, b, ramp: parseFloat(el.dataset.ramp) || Math.min(0.045, (b - a) * 0.35), op: -1, k: -1, vis: '' };
  });
  const V = {
    cons: $('#cons'), circle: $('#cCircle'), square: $('#cSquare'), axes: $('#cAxes'), ticks: $('#cTicks'), ring: $('#ring'),
    gA: $('#ghostA'), gB: $('#ghostB'), fig: $('#fig'), lb: $('#fLB'), rb: $('#fRB'), arms: $('#fARMS'), legs: $('#fLEGS'),
    head: $('#fHead'), pulse: $('#pulse'), disk: $('#disk'), rip1: $('#rip1'), rip2: $('#rip2'), prog: $('.progress'), settled: null
  };
  const drawEls = [V.circle, V.square, V.axes, V.ticks, ...$$('use', V.gA), ...$$('use', V.gB), V.lb, V.rb, V.arms, V.legs];
  const stage = $('#stage');
  let loadK = 1, loadLin = 1;

  function draw(el, t) { put(el, 'strokeDashoffset', f3(100 * (1 - t))); }

  function renderVisual(p) {
    // The construction draws itself on arrival (time-based), so the first screen is already whole.
    // Scroll then assembles the figure, drops the head and blooms the teal disk.
    const L = loadLin;
    draw(V.circle, Math.max(E(R(L, 0, 0.62)), E(R(p, 0, 0.12))));
    draw(V.square, Math.max(E(R(L, 0.14, 0.78)), E(R(p, 0, 0.14))));
    draw(V.axes, Math.max(E(R(L, 0.3, 0.92)), E(R(p, 0, 0.16))));
    draw(V.ticks, Math.max(E(R(L, 0.42, 1)), E(R(p, 0, 0.18))));
    put(V.ring, 'opacity', f3(Math.max(E(R(L, 0.5, 1)), R(p, 0, 0.1))));
    put(V.cons, '@opacity', f3(1 - 0.62 * E(R(p, 0.58, 0.8))));

    const gOp = Math.max(E(R(L, 0.55, 1)) * 0.9, E(R(p, 0, 0.06))) * (1 - E(R(p, 0.42, 0.52)));
    const gDraw = Math.max(E(R(L, 0.55, 1)), E(R(p, 0, 0.14)));
    const th = 26 * (1 - E(R(p, 0.08, 0.46)));
    [[V.gA, 1], [V.gB, -1]].forEach(([g, s]) => {
      put(g, '@opacity', f3(gOp));
      const [ua, ul] = g.children;
      put(ua, '@transform', `rotate(${f3(s * th)} 15.352 13.75)`);
      put(ul, '@transform', `rotate(${f3(-s * th * 0.7)} 15.352 16.7)`);
      draw(ua, gDraw); draw(ul, gDraw);
    });

    const fDraw = E(R(p, 0.16, 0.4)), fill = E(R(p, 0.36, 0.5));
    put(V.fig, '@opacity', p < 0.155 ? '0' : '1');
    [V.lb, V.rb, V.arms, V.legs].forEach(u => { draw(u, fDraw); put(u, 'fillOpacity', f3(fill)); });
    const off = (1 - E(R(p, 0.16, 0.46))) * 7;
    put(V.lb, '@transform', `translate(${f3(-off)} 0)`);
    put(V.rb, '@transform', `translate(${f3(off)} 0)`);

    const hT = R(p, 0.44, 0.56);
    put(V.head, '@transform', `translate(0 ${f3(-(1 - back(hT)) * 9)})`);
    put(V.head, '@opacity', f3(R(p, 0.44, 0.47)));
    const pt = R(p, 0.54, 0.68);
    put(V.pulse, '@opacity', pt > 0 && pt < 1 ? f3(0.7 * (1 - pt)) : '0');
    put(V.pulse, '@transform', `translate(15.354 3.479) scale(${f3(1 + 2.4 * pt)}) translate(-15.354 -3.479)`);

    put(V.disk, '@r', f3(340 * E(R(p, 0.54, 0.76))));
    [[V.rip1, 0.66, 0.9], [V.rip2, 0.72, 0.96]].forEach(([el, a, b]) => {
      const t = R(p, a, b);
      put(el, '@r', f3(340 + 150 * E(t)));
      put(el, '@opacity', t > 0 && t < 1 ? f3(0.55 * (1 - t)) : '0');
    });
    const settled = p > 0.97;
    if (settled !== V.settled) { V.settled = settled; stage.classList.toggle('settled', settled && heroOnScreen); }
    put(V.prog, '--p', f3(p));
  }

  const smooth = (p, e0, e1) => E(clamp((p - e0) / (e1 - e0)));
  function renderCaptions(p) {
    const last = bands.length - 1;
    bands.forEach((B, i) => {
      const f = Math.min(0.02, (B.b - B.a) / 3);
      let op = (i === 0 ? 1 : smooth(p, B.a, B.a + f)) * (i === last ? 1 : 1 - smooth(p, B.b - f, B.b));
      let k = clamp((p - B.a) / B.ramp);
      if (i === 0) k = Math.max(k, loadK);
      if (Math.abs(op - B.op) > 0.004 || (op === 0) !== (B.op === 0) || op === 1 && B.op !== 1) { B.op = op; put(B.el, 'opacity', f3(op)); }
      if (Math.abs(k - B.k) > 0.008 || (k === 1 && B.k !== 1) || (k === 0 && B.k !== 0)) { B.k = k; put(B.el, '--k', f3(k)); }
      const vis = op < 0.02 ? 'hidden' : 'visible';
      if (vis !== B.vis) { B.vis = vis; B.el.style.visibility = vis; }
    });
  }

  let target = 0, shown = 0, rafId = null, lastTick = 0, heroOnScreen = true, scrubOn = false, loadStart = 0;
  function heroProgress() {
    const r = hero.getBoundingClientRect();
    const range = hero.offsetHeight - innerHeight;
    return range > 0 ? clamp(-r.top / range) : 1;
  }
  function tick(now) {
    const dt = Math.min(100, now - (lastTick || now));
    lastTick = now;
    if (loadLin < 1) { loadLin = clamp((now - loadStart) / 2000); loadK = E(clamp(loadLin * 1.6)); }
    shown += (target - shown) * (1 - Math.pow(1 - 0.17, dt / 16.667));
    const converged = Math.abs(target - shown) < 0.0004;
    if (converged) shown = target;
    renderVisual(shown); renderCaptions(shown);
    if (converged && loadLin >= 1) { rafId = null; lastTick = 0; }
    else rafId = requestAnimationFrame(tick);
  }
  function kick() { if (rafId === null && heroOnScreen && scrubOn) rafId = requestAnimationFrame(tick); }
  function onHeroScroll() { target = heroProgress(); kick(); }

  function enableScrub() {
    if (scrubOn) return; scrubOn = true;
    drawEls.forEach(el => { el.style.strokeDasharray = '100 100'; });
    bands.forEach(B => { B.op = -1; B.k = -1; B.vis = ''; });
    addEventListener('scroll', onHeroScroll, { passive: true });
    addEventListener('resize', onHeroScroll, { passive: true });
    target = shown = heroProgress();
    if (shown < 0.02) { loadK = 0; loadLin = 0; loadStart = performance.now(); }
    renderVisual(shown); renderCaptions(shown);
    kick();
  }
  function disableScrub() {
    scrubOn = false;
    removeEventListener('scroll', onHeroScroll); removeEventListener('resize', onHeroScroll);
    if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    loadK = 1; loadLin = 1;
    renderVisual(1);
    drawEls.forEach(el => { el.style.strokeDasharray = ''; });
  }
  new IntersectionObserver(es => { heroOnScreen = es[0].isIntersecting; stage.classList.toggle('settled', heroOnScreen && !!V.settled); if (heroOnScreen) onHeroScroll(); }, { rootMargin: '100px 0px' }).observe(hero);

  /* ---------- page: counters, reveals, living elements ---------- */
  const counters = $$('[data-count]');
  function runCounter(el) {
    const to = +el.dataset.count, t0 = performance.now(), dur = 1600;
    let last = '';
    const step = now => {
      const t = clamp((now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - t, 3)));
      const s = String(v); if (s !== last) { last = s; el.textContent = s; }
      if (t < 1 && !rmq.matches) requestAnimationFrame(step); else el.textContent = String(to);
    };
    el.textContent = '0'; requestAnimationFrame(step);
  }
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); revealIO.unobserve(el);
    if (el.classList.contains('stats') && !rmq.matches) $$('[data-count]', el).forEach(runCounter);
    if (el.id === 'teamGrid') setTimeout(() => el.classList.add('settled'), 1900);
  }), { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, #teamGrid').forEach(el => revealIO.observe(el));
  $$('.member').forEach((m, i) => m.style.setProperty('--i', i));

  const liveIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
  $$('.why-lead, .diag-media, .steps, .reviews').forEach(el => liveIO.observe(el));

  function pinToFinalStates() {
    disableScrub();
    $$('.reveal, #teamGrid').forEach(el => el.classList.add('in'));
    counters.forEach(c => { c.textContent = c.dataset.count; });
  }
  function applyHeroMode() { if (rmq.matches) pinToFinalStates(); else enableScrub(); }
  rmq.addEventListener('change', applyHeroMode);
  applyHeroMode();

  document.addEventListener('visibilitychange', () => document.body.classList.toggle('paused', document.hidden));

  /* ---------- nav ---------- */
  const nav = $('#nav'), menuBtn = $('#menuBtn'), links = $('#navLinks');
  let solid = null;
  function navState() {
    const s = scrollY > hero.offsetHeight - 90;
    if (s !== solid) { solid = s; nav.classList.toggle('solid', s); }
  }
  addEventListener('scroll', navState, { passive: true }); addEventListener('resize', navState, { passive: true }); navState();
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', String(open)); links.classList.toggle('open', open); nav.classList.toggle('menu-open', open);
  });
  links.addEventListener('click', e => { if (e.target.closest('a')) { menuBtn.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); nav.classList.remove('menu-open'); } });
  const linkMap = { sherbimet: 'sherbimet', cmimet: 'cmimet', mjeket: 'mjeket', termini: 'kontakti' };
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    const a = $(`.nav-links a[href="#${linkMap[e.target.id]}"]`);
    if (a) a.classList.toggle('active', e.isIntersecting);
  }), { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(linkMap).forEach(id => { const s = document.getElementById(id); if (s) navIO.observe(s); });

  /* ---------- price finder: the interactive moment ---------- */
  const data = (window.DV_PRICES || []).map(([n, v, c]) => ({ n, v, c, k: norm(n) }));
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 .+\-()]/g, ' '); }
  const CAT = { lab: 'Laborator', mikro: 'Mikrobiologji', proc: 'Procedurë' };
  const q = $('#q'), res = $('#results'), count = $('#count'), more = $('#more');
  let cat = 'all', limit = 30, timer = null;
  const esc = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  function highlight(item, toks) {
    const t = toks.find(x => x.length > 0);
    if (!t) return esc(item.n);
    const i = item.k.indexOf(t);
    if (i < 0 || item.k.length !== item.n.length) return esc(item.n);
    return esc(item.n.slice(0, i)) + '<mark>' + esc(item.n.slice(i, i + t.length)) + '</mark>' + esc(item.n.slice(i + t.length));
  }
  function renderPrices() {
    if (!res) return;
    const toks = norm(q.value).trim().split(/\s+/).filter(Boolean);
    const list = data.filter(d => (cat === 'all' || d.c === cat) && toks.every(t => d.k.includes(t)));
    if (toks.length) list.sort((a, b) => (a.k.startsWith(toks[0]) ? 0 : 1) - (b.k.startsWith(toks[0]) ? 0 : 1));
    count.textContent = !toks.length && cat === 'all' ? `${data.length} çmime` : `${list.length} ${list.length === 1 ? 'rezultat' : 'rezultate'}`;
    if (!list.length) {
      res.innerHTML = `<li class="empty">Nuk e gjetëm “${esc(q.value.trim())}”. Provo një emër tjetër, ose na telefono në <a href="tel:+38349607040">049 607 040</a>.</li>`;
      more.hidden = true; return;
    }
    res.innerHTML = list.slice(0, limit).map(d =>
      `<li><span class="nm">${highlight(d, toks)}</span><span class="cat">${CAT[d.c]}</span><span class="lead" aria-hidden="true"></span>${d.v > 0 ? `<span class="pr">${d.v} €</span>` : '<span class="pr ask">Pyet në recepcion</span>'}</li>`).join('');
    more.hidden = list.length <= limit;
  }
  if (q) {
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { limit = 30; renderPrices(); }, 70); });
    $$('.filters .chip').forEach(b => b.addEventListener('click', () => {
      cat = b.dataset.cat; limit = 30;
      $$('.filters .chip').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
      renderPrices();
    }));
    $$('.quick button').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; limit = 30; renderPrices(); q.focus({ preventScroll: true }); }));
    more.addEventListener('click', () => { limit += 40; renderPrices(); });
    renderPrices();
  }

  /* ---------- reviews: duplicate so the drift loops without a gap ---------- */
  const track = $('#track');
  if (track) [...track.children].forEach(li => { const c = li.cloneNode(true); c.classList.add('dup'); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });

  /* ---------- booking form: honest mailto ---------- */
  const form = $('#form'), done = $('#done'), err = $('#err');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = (fd.get('emri') || '').trim(), tel = (fd.get('tel') || '').trim();
    const badName = !name, badTel = tel.replace(/\D/g, '').length < 6;
    form.emri.setAttribute('aria-invalid', String(badName)); form.tel.setAttribute('aria-invalid', String(badTel));
    if (badName || badTel) { err.hidden = false; (badName ? form.emri : form.tel).focus(); return; }
    err.hidden = true;
    const svc = fd.get('sherbimi'); const d = fd.get('dita');
    const day = d ? d.split('-').reverse().join('.') : 'Çdo ditë më shkon mirë';
    const body = [`Emri: ${name}`, `Telefoni: ${tel}`, `Shërbimi: ${svc}`, `Dita që më përshtatet: ${day}`, '', (fd.get('shenim') || '').trim()].join('\n');
    location.href = 'mailto:davincipoliklinika@gmail.com?subject=' + encodeURIComponent('Kërkesë për termin: ' + svc) + '&body=' + encodeURIComponent(body);
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
  });

  /* ---------- open now, in Kosovo time ---------- */
  const openEl = $('#openNow');
  function openState() {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const h = +parts.find(x => x.type === 'hour').value, m = +parts.find(x => x.type === 'minute').value;
      const mins = h * 60 + m, open = mins >= 420 && mins < 1380;
      openEl.classList.toggle('is-open', open);
      const txt = open ? 'Hapur tani · deri në 23:00' : 'Mbyllur tani · hapemi në 07:00';
      const span = openEl.querySelector('span'); if (span.textContent !== txt) span.textContent = txt;
    } catch (_) { /* keep the static hours line */ }
  }
  if (openEl) { openState(); setInterval(openState, 60000); }

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
