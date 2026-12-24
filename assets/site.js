/* Poliklinika DaVinci. Plain JS, no dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* hero: the logo assembles once, then rests on the still. No video on reduced motion or data saver. */
  const film = $('.film'), vid = $('#film'), rest = () => film.classList.add('rest');
  if (document.documentElement.classList.contains('intro') && scrollY < innerHeight / 2) {
    const late = setTimeout(rest, 2500);                       // slow line: just show the finished still
    vid.addEventListener('playing', () => { clearTimeout(late); if (!film.classList.contains('rest')) film.classList.add('play'); }, { once: true });
    vid.addEventListener('ended', rest); vid.addEventListener('error', rest);
    vid.src = 'assets/hero.mp4';
    const p = vid.play(); if (p) p.catch(rest);
  } else rest();

  /* nav */
  const nav = $('#nav'), hero = $('.hero'), burger = $('#burger'), menu = $('#menu');
  const onScroll = () => nav.classList.toggle('on', scrollY > hero.offsetHeight - 90);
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
      `<a class="btn btn-y" href="#termini" data-svc="${svc}">Cakto terminin</a><p class="fine">Ky orientim nuk e zëvendëson vizitën te mjeku. Për urgjenca thirr 112.</p>`;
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
