{
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const euro = n => n.toFixed(2).replace('.', ',') + ' €';
const gramm = n => String(Math.round(n)) + ' g Protein';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const lesen = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const merken = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };

/* ---------- Seitenwechsel ---------- */
const titel = { start: 'Pitbowl', menue: 'Menü', 'build-your-bowl': 'Build your Bowl', catering: 'Catering', 'ueber-uns': 'Über uns', kontakt: 'Kontakt', warenkorb: 'Warenkorb' };
let seite = 'start', grossSichtbar = true;
const navStand = () => document.body.classList.toggle('start-oben', seite === 'start' && grossSichtbar);
function zeige() {
  const h = location.hash.slice(1);
  seite = titel[h] ? h : 'start';
  $$('[data-view]').forEach(v => v.hidden = v.dataset.view !== seite);
  $$('#menu a').forEach(a => a.getAttribute('href') === '#' + seite ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  menueZu(); navStand(); $('#toast').hidden = true;
  scrollTo(0, 0);
}
const burger = $('#burger'), menu = $('#menu');
function menueZu() { menu.classList.remove('auf'); burger.setAttribute('aria-expanded', 'false') }
burger.onclick = () => burger.setAttribute('aria-expanded', String(menu.classList.toggle('auf')));
addEventListener('keydown', e => { if (e.key === 'Escape') menueZu() });
const beob = new IntersectionObserver(e => { grossSichtbar = e[0].isIntersecting; navStand() }, { rootMargin: '-80px 0px 0px' });
beob.observe($('#gross'));

/* ---------- Warenkorb ---------- */
let korb = lesen('pitbowl-korb', []), toastUhr;
function melde(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toastUhr); toastUhr = setTimeout(() => el.hidden = true, 2600) }
function rein(name, info, preis, bild) {
  const da = korb.find(p => p.name === name && p.info === info);
  da ? da.menge++ : korb.push({ name, info, preis, bild, menge: 1 });
  malKorb(); melde(name + ' liegt im Warenkorb');
}
function malKorb() {
  merken('pitbowl-korb', korb);
  const n = korb.reduce((s, p) => s + p.menge, 0), z = $('#anzahl');
  z.textContent = n; z.hidden = !n;
  $('#korbliste').innerHTML = !n
    ? '<p class="lead">Noch leer. Das lässt sich ändern.</p><div class="btns"><a class="btn" href="#menue">Zum Menü</a><a class="btn linie" href="#build-your-bowl">Build your Bowl</a></div>'
    : korb.map((p, i) => `<div class="posten"><img src="img/${esc(p.bild)}.webp" alt=""><div><h3>${esc(p.name)}</h3><small>${esc(p.info)}</small></div>
        <div class="menge"><button data-i="${i}" data-d="-1" aria-label="Eins weniger">−</button><span>${p.menge}</span><button data-i="${i}" data-d="1" aria-label="Eins mehr">+</button></div>
        <span class="preis">${euro(p.preis * p.menge)}</span></div>`).join('') +
      `<div class="kopf" style="margin:30px 0 0"><div><p>Abholung: Hochstraße 7, Sonthofen</p><p class="summe-gross">${euro(korb.reduce((s, p) => s + p.preis * p.menge, 0))}</p></div><button class="btn" id="kasse">Zur Kasse</button></div>
       <p class="lead" id="kasse-info" role="status" hidden>Das ist noch ein Entwurf, die Kasse ist nicht angeschlossen. Bestellen kannst du solange auf <a href="https://www.pitbowl.de/menu">pitbowl.de</a>.</p>`;
}
$('#korbliste').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'kasse') return void ($('#kasse-info').hidden = false);
  const i = +b.dataset.i; korb[i].menge += +b.dataset.d;
  if (korb[i].menge < 1) korb.splice(i, 1);
  malKorb();
});

/* ---------- Bowls ---------- */
$('#start-bowls').innerHTML = BOWLS.map(b => `<a href="#menue"><img src="img/bowl-${b.id}.webp" alt="" loading="lazy"><h3>${b.name}</h3><p>ab ${euro(b.klein)}</p></a>`).join('');

const ohne = { id: 'ohne', name: 'Keine Soße', protein: 0 };
$('#karten').innerHTML = BOWLS.map(b => `<article class="karte" data-b="${b.id}">
  <img src="img/bowl-${b.id}.webp" alt="${b.name}">
  <div class="zeile"><h3>${b.name}</h3><span class="preis"></span></div><p class="klein"></p>
  <div class="wahl" role="radiogroup" aria-label="Größe ${b.name}">${[['klein', 'Klein'], ['gross', 'Groß']].map(([v, t]) => `<label><input type="radio" id="${b.id}-${v}" name="g-${b.id}" value="${v}"${v === 'gross' ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>
  <details><summary><span>Soße: <span class="s-name"></span></span></summary><div class="liste">${[...DRESSINGS, ohne].map((d, i) => `<label><input type="radio" id="${b.id}-${d.id}" name="s-${b.id}" value="${d.id}"${i ? '' : ' checked'}>${d.name}</label>`).join('')}</div></details>
  <details><summary>Zutaten und Allergene</summary><div class="liste"><p>${b.zutaten.join(', ')}</p><p style="margin-top:8px"><strong>Allergene:</strong> ${b.allergene.join(', ')}</p></div></details>
  <button class="btn">In den Warenkorb</button></article>`).join('');
const stand = k => {
  const b = BOWLS.find(x => x.id === k.dataset.b), g = $(`[name=g-${b.id}]:checked`, k).value, s = [...DRESSINGS, ohne].find(d => d.id === $(`[name=s-${b.id}]:checked`, k).value);
  return { b, g, s, preis: b[g], protein: (g === 'klein' ? b.pk : b.pg) + s.protein * 90 };
};
const malKarte = k => { const x = stand(k); $('.preis', k).textContent = euro(x.preis); $('.klein', k).textContent = gramm(x.protein); $('.s-name', k).textContent = x.s.name };
$$('#karten .karte').forEach(k => {
  malKarte(k); k.addEventListener('change', () => malKarte(k));
  $('.btn', k).onclick = () => { const x = stand(k); rein(x.b.name, (x.g === 'klein' ? 'Klein' : 'Groß') + ', ' + x.s.name, x.preis, 'bowl-' + x.b.id) };
});

/* ---------- Getränke ---------- */
$('#trinken').innerHTML = DRINKS.map(d => `<article class="karte" data-d="${d.id}"><div class="flasche"><img alt=""></div>
  <div class="zeile"><h3>${d.name}</h3><span class="preis"></span></div><p class="klein">${d.info}</p>
  <select class="feld" id="sorte-${d.id}" aria-label="Sorte ${d.name}">${d.sorten.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('')}</select>
  <button class="btn">In den Warenkorb</button></article>`).join('');
$$('#trinken .karte').forEach(k => {
  const d = DRINKS.find(x => x.id === k.dataset.d), sel = $('select', k), s = () => d.sorten[+sel.value];
  const mal = () => { const i = $('.flasche img', k); i.src = `img/f-${s()[1]}.webp`; i.alt = d.name + ' ' + s()[0]; $('.preis', k).textContent = euro(s()[2]) };
  mal(); sel.onchange = mal;
  $('.btn', k).onclick = () => rein(d.name, s()[0], s()[2], 'f-' + s()[1]);
});

/* ---------- Build your Bowl ---------- */
let bau = lesen('pitbowl-bau', { g: 'gross', w: {} });
const alle = GRUPPEN.flatMap(g => g.items.map(i => ({ g, name: i[0], bild: i[1], p: i[2], k: i[3], gr: i[4], preis: i[5] })));
const zahl = n => bau.w[n] || 0, summe = g => g.items.reduce((s, i) => s + zahl(i[0]), 0);
$('#gruppen').innerHTML = GRUPPEN.map(g => `<fieldset class="gruppe"><legend>${g.name}</legend><p>${g.hinweis}</p><div class="steine">${g.items.map(i => `<div class="steinbox"><button type="button" class="stein${i[1] ? '' : ' ohne'}" data-n="${i[0]}">${i[1] ? `<img src="img/z-${i[1]}.webp" alt="">` : ''}${i[0]}<b hidden></b></button><button type="button" class="weg" data-weg="${i[0]}" aria-label="${i[0]} entfernen" hidden><i></i></button></div>`).join('')}</div></fieldset>`).join('');
function rechne() {
  const z = [], pro = GRUPPEN[1], teuer = Math.max(0, ...pro.items.filter(i => zahl(i[0])).map(i => i[5]));
  const teuerster = pro.items.find(i => zahl(i[0]) && i[5] === teuer);
  z.push([bau.g === 'klein' ? 'Bowl klein' : 'Bowl groß' + (teuerster ? ' mit ' + teuerster[0] : ''), bau.g === 'klein' ? GRUNDPREIS : teuer || GRUNDPREIS]);
  for (const g of GRUPPEN) if (g.extra) { const m = summe(g) - g.frei; if (m > 0) z.push([`${m} × ${g.name} extra`, m * g.extra]) }
  return { z, preis: z.reduce((s, x) => s + x[1], 0), protein: alle.reduce((s, i) => s + zahl(i.name) * i.p * (bau.g === 'klein' ? i.k : i.gr), 0) };
}
const sossen = { 'Honig Senf': '#e2a72e', 'Mango Curry': '#f0b43c', 'Sesam': '#d8c29a', 'Kokos Erdnuss': '#b98149' };
function malBau() {
  merken('pitbowl-bau', bau);
  $$('[name=bgr]').forEach(r => r.checked = r.value === bau.g);
  $$('#gruppen .stein').forEach(b => { const n = zahl(b.dataset.n), einzeln = GRUPPEN.find(g => g.items.some(i => i[0] === b.dataset.n)).einzeln; b.setAttribute('aria-pressed', String(n > 0)); $('b', b).textContent = n; $('b', b).hidden = !n || !!einzeln; b.nextElementSibling.hidden = !n || !!einzeln });
  const basis = alle.find(i => i.g.id === 'basis' && zahl(i.name)), dress = alle.find(i => i.g.id === 'dressing' && zahl(i.name));
  const teile = alle.filter(i => !i.g.einzeln).flatMap(i => Array(Math.min(zahl(i.name), 3)).fill(i));
  const n = teile.length, aussen = n <= 6 ? n : Math.ceil(n * .68), innen = n - aussen;
  $('#schuessel').innerHTML = (basis ? `<img class="basis" src="img/z-${basis.bild}.webp" alt="${basis.name}">` : n ? '' : '<p>Such dir zuerst eine Basis aus</p>') +
    teile.map((t, i) => { const a = i < aussen, m = a ? aussen : innen, w = (a ? i : i - aussen) / m * 2 * Math.PI - Math.PI / 2 + (a ? 0 : .5), r = n === 1 ? 0 : a ? 25 : innen === 1 ? 0 : 10;
      return `<img class="teil" src="img/z-${t.bild}.webp" alt="${t.name}" style="left:${50 + Math.cos(w) * r}%;top:${50 + Math.sin(w) * r}%">` }).join('') +
    (dress ? `<svg class="sosse" viewBox="0 0 100 100" fill="none" stroke="${sossen[dress.name]}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-label="${dress.name}"><path d="M12 36L30 24L20 52L48 18L34 66L66 20L50 74L80 34L66 78L88 54"/></svg>` : '');
  const r = rechne();
  $('#bar-preis').textContent = euro(r.preis);
  $('#rechnung').innerHTML = r.z.map(([t, p]) => `<div><dt>${t}</dt><dd>${euro(p)}</dd></div>`).join('') + `<div><dt>Protein</dt><dd>${Math.round(r.protein)} g</dd></div><div class="summe"><dt>Gesamt</dt><dd>${euro(r.preis)}</dd></div>`;
}
$('#gruppen').addEventListener('click', e => {
  const w = e.target.closest('[data-weg]'), s = e.target.closest('[data-n]');
  if (w) { const n = w.dataset.weg; zahl(n) > 1 ? bau.w[n]-- : delete bau.w[n]; const stein = w.previousElementSibling; malBau(); if (w.hidden) stein.focus() }
  else if (s) {
    const n = s.dataset.n, g = GRUPPEN.find(g => g.items.some(i => i[0] === n));
    if (g.einzeln) { const war = zahl(n); g.items.forEach(i => delete bau.w[i[0]]); if (!war) bau.w[n] = 1 } else bau.w[n] = zahl(n) + 1;
    malBau();
  }
});
$$('[name=bgr]').forEach(r => r.onchange = () => { bau.g = r.value; malBau() });
$('#zufall').onclick = () => { bau.w = {}; for (const g of GRUPPEN) [...g.items].map(i => [Math.random(), i[0]]).sort((a, b) => a[0] - b[0]).slice(0, g.frei || 1).forEach(x => bau.w[x[1]] = 1); malBau() };
$('#bar-rein').onclick = () => $('#bau-rein').click();
$('#bau-rein').onclick = () => {
  if (!summe(GRUPPEN[0])) return melde('Such dir noch eine Basis aus');
  const was = alle.filter(i => zahl(i.name)).map(i => (zahl(i.name) > 1 ? zahl(i.name) + ' × ' : '') + i.name).join(', '), b = alle.find(i => i.g.id === 'basis' && zahl(i.name));
  rein('Deine Bowl', (bau.g === 'klein' ? 'Klein: ' : 'Groß: ') + was, rechne().preis, 'z-' + b.bild);
  bau.w = {}; malBau();
};

/* ---------- Kontakt: Entwurf merkt sich Getipptes bis zum Schließen ---------- */
const form = $('#kontaktform');
['k-mail', 'k-betreff', 'k-text'].forEach(id => { const f = $('#' + id); try { f.value = sessionStorage.getItem(id) || '' } catch {} f.oninput = () => { try { sessionStorage.setItem(id, f.value) } catch {} } });
form.onsubmit = e => { e.preventDefault(); $('#k-meldung').hidden = false };

malKorb(); malBau(); addEventListener('hashchange', zeige); zeige();
}
