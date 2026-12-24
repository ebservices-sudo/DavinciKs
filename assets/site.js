/* Poliklinika DaVinci. Plain JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* hero: the logo is a window onto the real reception. Scroll flies you through its head and in. */
  const hero = $('.hero'), room = $('#room'), win = $('#win'), first = $('#heroIn'), arrive = $('#arrive'), g = win.getContext('2d');
  const LOGO = new Path2D('M10.2717 16.1129L10.2704 16.1136C10.0799 16.237 9.8578 16.3024 9.63088 16.3026L1.17807 16.3045C0.527552 16.3047 0 15.7771 0 15.1266V13.3104C0 12.5604 0.69158 12.0013 1.42495 12.1586L9.87888 13.9723C10.9049 14.1923 11.1527 15.543 10.2717 16.1129ZM14.7139 13.6302L4.14621 6.8033C3.51622 6.39631 3.42198 5.51197 3.95213 4.98144L5.23656 3.69608C5.69636 3.23591 6.44224 3.23571 6.90241 3.69551L14.5202 11.3097C14.9803 11.7695 15.7262 11.7693 16.186 11.3092L23.7983 3.69141C24.2581 3.23142 25.0038 3.23105 25.464 3.69086L26.7492 4.97528C27.2799 5.50544 27.1862 6.38996 26.5564 6.79752L15.9927 13.6298C15.6036 13.8816 15.1031 13.8816 14.7139 13.6302ZM15.9882 16.7161L26.5558 23.543C27.1858 23.95 27.28 24.8343 26.7499 25.3649L25.4655 26.6502C25.0056 27.1104 24.2598 27.1106 23.7996 26.6508L16.1819 19.0366C15.7217 18.5768 14.9758 18.577 14.516 19.0371L6.90368 26.6547C6.44388 27.1149 5.69819 27.1152 5.23802 26.6554L3.95284 25.371C3.42212 24.8409 3.51581 23.9563 4.14561 23.5488L14.7093 16.7165C15.0984 16.4647 15.5989 16.4647 15.9882 16.7161ZM29.5267 16.3034L21.0733 16.3052C20.8464 16.3052 20.6243 16.2397 20.4338 16.1168C19.5524 15.5472 19.7995 14.1964 20.8253 13.9758L29.2789 12.1579C30.0122 12.0002 30.7044 12.5593 30.7044 13.3094V15.1255C30.7044 15.776 30.177 16.3032 29.5267 16.3034Z');
  LOGO.addPath((p => (p.arc(15.354, 3.479, 3.479, 0, 7), p))(new Path2D()));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cl = v => Math.min(1, Math.max(0, v)), ease = t => t * t * (3 - 2 * t);
  let W = 0, H = 0, D = 1, at = 0, to = 0, raf = 0, prev = 0;
  function paint(p) {
    const phone = W <= 700 || (W <= 900 && H > W), z = ease(cl(p / .8));
    const s0 = phone ? Math.min(W * .9 / 30.7, H * .4 / 27) : Math.min(H * .76 / 27, W * .47 / 30.7);
    const s1 = Math.hypot(W, H) / 2 / 3.479 * 1.06, s = s0 * Math.pow(s1 / s0, z);
    const lx = phone ? W / 2 : W * .725, ly = phone ? H * .1 + 13.5 * s0 : H * .53;      // logo centre at rest
    const hx = lx, hy = ly + (3.479 - 13.5) * s0, m = ease(z);                            // the head is the doorway
    g.setTransform(D, 0, 0, D, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    if (z < 1) {
      g.fillStyle = '#1a7b82'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
      g.translate(hx + (W / 2 - hx) * m, hy + (H / 2 - hy) * m); g.rotate(z * .7); g.scale(s, s); g.translate(-15.354, -3.479); g.fill(LOGO);
    }
    room.style.transform = `scale(${(1.32 - .32 * ease(cl(p))).toFixed(4)})`;
    const out = cl(p / .18); first.style.opacity = 1 - out; first.style.transform = `translateY(${-40 * out}px)`; first.style.visibility = out === 1 ? 'hidden' : '';
    const inn = ease(cl((p - .7) / .2)); arrive.style.opacity = inn; arrive.firstElementChild.style.transform = `translateY(${30 * (1 - inn)}px)`;
  }
  const where = () => calm.matches ? 0 : cl(scrollY / Math.max(1, hero.offsetHeight - H));
  function step(now) {
    const dt = Math.min(64, now - (prev || now - 16)); prev = now;
    at += (to - at) * (1 - Math.pow(.8, dt / 16.7));
    if (Math.abs(to - at) < .0006) at = to;
    paint(at); raf = at === to ? 0 : requestAnimationFrame(step); if (!raf) prev = 0;
  }
  const go = () => { to = where(); if (!raf && to !== at) raf = requestAnimationFrame(step); };
  function size() {
    const r = win.getBoundingClientRect(); if (r.width === W && r.height === H) return;
    W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, 2); win.width = W * D; win.height = H * D; at = to = where(); paint(at); win.classList.add('k');
  }
  size(); addEventListener('resize', size); addEventListener('scroll', go, { passive: true }); calm.addEventListener('change', () => { at = to = where(); paint(at); });

  /* nav */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  const onScroll = () => nav.classList.toggle('on', scrollY > (calm.matches ? H - 90 : (hero.offsetHeight - H) * .42));
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  const toggle = o => { burger.setAttribute('aria-expanded', o); menu.classList.toggle('o', o); nav.classList.toggle('m', o); document.documentElement.style.overflow = o ? 'hidden' : ''; };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('o')) { toggle(false); burger.focus(); } });

  /* open now, Kosovo time */
  const open = $('#open');
  const tick = () => {
    try {
      const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Belgrade', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':').map(Number);
      const y = h * 60 + m >= 420 && h < 23; open.classList.toggle('y', y);
      $('span', open).textContent = y ? 'Hapur tani, deri në 23:00' : 'Mbyllur tani, hapemi në 07:00';
    } catch (_) {}
  };
  tick(); setInterval(tick, 60000);

  /* preselect a service in the form */
  const sel = $('#sel');
  const choose = v => { const o = [...sel.options].find(o => o.text === v); if (o) sel.value = o.value; };
  document.addEventListener('click', e => { const a = e.target.closest('[data-svc]'); if (a) choose(a.dataset.svc); });

  /* Ku te dhemb? */
  const P = {}; $$('#people li').forEach(li => { P[li.dataset.k] = { n: $('b', li).textContent, t: $('span', li).textContent }; });
  const A = [
    // label, organ layer, dot x%, y%, object, service, text, people
    ['Koka', 'brain', 50, 15.6, 'brain', 'Neurologji', 'Dhimbje koke, marramendje, mpirje ose humbje e ndjesisë.', []],
    ['Veshi, hunda, fyti', '', 54.2, 21.6, 'ear', 'Otorinolaringologji', 'Dhimbje fyti, veshi i zënë, hundë e bllokuar, dëgjim i dobët.', []],
    ['Dhëmbët', '', 0, 0, 'tooth', 'Stomatologji', 'Dhimbje dhëmbi, pastrim ose kontroll, edhe për fëmijë.', ['albane-krasniqi', 'dardan-mulolli']],
    ['Zemra', 'heart', 52.3, 35.4, 'heart', 'Kardiologji', 'Rrahje të shpejta, shtypje në gjoks, tension i lartë.', ['luan-keka', 'endrit-dragusha']],
    ['Frymëmarrja', 'lungs', 46.2, 35.6, 'lungs', 'Pulmologji', 'Kollë që nuk ndalet, gulçim, astmë.', ['artan-haxhiaj']],
    ['Barku', 'stomach', 51, 45.4, 'stomach', 'Gastroenterologji', 'Dhimbje barku, urth, fryrje, probleme me tretjen.', ['jeton-bytyqi', 'qendrim-zenelaj']],
    ['Veshkat', 'kidney', 47.2, 51, 'kidney', 'Urologji', 'Dhimbje në bel, djegie ose vështirësi gjatë urinimit.', []],
    ['Kockat dhe nyjet', 'bones', 43.8, 72.8, 'bone', 'Ortopedi dhe reumatologji', 'Dhimbje gjuri, shpine ose shpatulle, nyje të ënjtura.', ['minir-begaj', 'arian-zenelaj', 'besim-bytyqi']],
    ['Lëkura', '', 74, 24.6, 'drop', 'Dermatologji', 'Skuqje, kruajtje, akne, ose një nishan që ka ndryshuar.', ['flutura-haxhijaha']],
    ['Hormonet', '', 0, 0, 'helix', 'Endokrinologji', 'Tiroidja, sheqeri, lodhje ose ndryshim peshe pa arsye.', ['valentina-rexhepi-osaj']],
    ['Shëndeti i gruas', '', 0, 0, 'flower', 'Gjinekologji', 'Kontrolle të rregullta, shtatzëni, cikël i çrregullt.', ['lindita-ibrahimi']],
    ['Fëmija im', '', 0, 0, 'bear', 'Pediatri', 'Temperaturë, vaksina, rritje dhe kontrolle për fëmijë.', ['naser-rexha', 'hafize-rafuna']],
    ['Nuk e di', '', 0, 0, 'capsules', 'Mjekësi familjare', 'Fillo këtu. Mjeku i përgjithshëm të dëgjon dhe të drejton te specialisti i duhur.', ['betim-hajrizi', 'ardian-asllani']]
  ];
  const picks = $('#picks'), dots = $('#dots'), body = $('#body'), ans = $('#answer');
  A.forEach((a, i) => {
    picks.insertAdjacentHTML('beforeend', `<button type="button" data-i="${i}" aria-pressed="false">${a[0]}</button>`);
    if (a[2]) dots.insertAdjacentHTML('beforeend', `<button type="button" data-i="${i}" aria-pressed="false" aria-label="${a[0]}" style="left:${a[2]}%;top:${a[3]}%"></button>`);
  });
  function pick(i) {
    const [, organ, x, y, ic, svc, txt, who] = A[i];
    $$('[data-i]', body.parentNode).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    body.classList.toggle('has', !!organ); $$('.l[data-o]', body).forEach(l => { const on = l.dataset.o === organ; l.classList.toggle('on', on); if (on) l.style.transformOrigin = `${x}% ${y}%`; });
    ans.innerHTML = `<h3>${svc}</h3><img src="assets/img/ic/${ic}.webp" alt="" width="440" height="440"><p>${txt}</p>` +
      `<ul class="docs">${who.map(k => `<li><img src="assets/img/team/${k}.webp" alt="" width="60" height="60"><span><b>${esc(P[k].n)}</b>${esc(P[k].t)}</span></li>`).join('')}</ul>` +
      `<a class="btn btn-t" href="#termini" data-svc="${svc}">Cakto terminin</a><p class="fine">Ky orientim nuk e zëvendëson vizitën te mjeku. Për urgjenca thirr 112.</p>`;
  }
  body.parentNode.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; pick(+b.dataset.i);
    if (innerWidth <= 600) { const c = $(`[data-i="${b.dataset.i}"]`, picks); picks.scrollTo({ left: c.offsetLeft - innerWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' }); ans.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  });
  pick(3);

  /* prices */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const data = (window.DV_PRICES || []).map(([n, v]) => ({ n: n.normalize('NFC'), v, k: norm(n) }));
  const q = $('#q'), res = $('#results'), cnt = $('#count');
  function draw() {
    const t = norm(q.value).trim().split(/\s+/).filter(Boolean);
    const L = data.filter(d => t.every(x => d.k.includes(x)));
    if (t[0]) L.sort((a, b) => !a.k.startsWith(t[0]) - !b.k.startsWith(t[0]));
    cnt.textContent = t.length ? `${L.length} ${L.length === 1 ? 'rezultat' : 'rezultate'}` : `${data.length} çmime`;
    res.innerHTML = L.map(d => {
      let n = esc(d.n); const i = t[0] ? d.k.indexOf(t[0]) : -1;
      if (i >= 0 && d.k.length === d.n.length) n = esc(d.n.slice(0, i)) + '<mark>' + esc(d.n.slice(i, i + t[0].length)) + '</mark>' + esc(d.n.slice(i + t[0].length));
      return `<li><span>${n}</span><b>${d.v ? d.v + ' €' : 'Pyet në recepcion'}</b></li>`;
    }).join('') || `<li><span>Nuk e gjetëm. Provo një emër tjetër, ose na telefono në <a href="tel:+38349607040">049 607 040</a>.</span></li>`;
    res.scrollTop = 0;
  }
  q.addEventListener('input', draw); $$('.quick button').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; draw(); })); draw();

  /* team */
  const people = $('#people'), all = $('#all'); all.hidden = false;
  all.textContent = `Shfaq të gjithë (${people.children.length})`;
  all.addEventListener('click', () => { people.classList.add('full'); all.hidden = true; });

  /* booking: opens a ready email */
  const form = $('#form'), err = $('#err'), done = $('#done');
  form.dita.min = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form)), a = !f.emri.trim(), b = f.tel.replace(/\D/g, '').length < 6;
    form.emri.setAttribute('aria-invalid', a); form.tel.setAttribute('aria-invalid', b); err.hidden = !(a || b);
    if (a || b) { (a ? form.emri : form.tel).focus(); return; }
    const txt = [`Emri: ${f.emri}`, `Telefoni: ${f.tel}`, `Shërbimi: ${f.sherbimi}`, `Dita: ${f.dita ? f.dita.split('-').reverse().join('.') : 'çdo ditë'}`, '', f.shenim].join('\n');
    location.href = 'mailto:davincipoliklinika@gmail.com?subject=' + encodeURIComponent('Kërkesë për termin: ' + f.sherbimi) + '&body=' + encodeURIComponent(txt);
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
  });
  $('#yr').textContent = new Date().getFullYear();
})();
