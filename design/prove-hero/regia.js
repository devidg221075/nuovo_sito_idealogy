/* Regia: sceglie la scena, tiene il tempo, accende i testi insieme alle immagini. */
'use strict';
(() => {
  const $ = s => document.querySelector(s), casa = $('#prova'), tela = casa.querySelector('canvas'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SERVIZI = [
    ['Fibra', [['Connessi.'], ['Sempre.', 'sole']], 'Fibra FTTH fino a 10 Gbit/s, FTTC, FTTO e GBE simmetriche con banda minima garantita.', 'Verifica la copertura', 'Connettività aziendale'],
    ['Telefonia', [['Chiamate chiare,'], ['numeri tuoi.', 'cielo']], 'Linee VoIP in HD con i numeri che hai già, anche da ISDN. Flat o a consumo, come preferisci.', 'Scopri la telefonia VoIP', 'Chiedi un preventivo'],
    ['Centralino', [['Il centralino'], ['che vive'], ['nel cloud.', 'sole']], 'Chiamate, chat e collaborazione in un’unica piattaforma, su qualsiasi dispositivo.', 'Scopri Idealogy PBX', 'Richiedi una demo'],
    ['Intelligenza artificiale', [['Dalla voce'], ['al significato.', 'cielo']], 'Idealogylogòs ascolta, risponde a ogni ora e passa la chiamata al collega giusto con un riassunto.', 'Scopri Idealogylogòs', 'Prenota una demo'],
    ['Datacenter', [['Server al sicuro,'], ['in Italia.', 'sole']], 'Server virtuali, backup con ripartenza in caso di guasto e housing in un datacenter in Italia.', 'Scopri il datacenter', 'Chiedi un preventivo']
  ];
  $('#servizi').innerHTML = SERVIZI.map((s, i) => `<div class="serv" data-i="${i + 1}"><h2 class="titolo">${s[1].map(r => `<span class="riga ${r[1] || ''}"><span>${r[0]}</span></span>`).join('')}</h2><p class="guida">${s[2]}</p><div class="azioni"><a href="#" class="btn btn-sun">${s[3]}</a><a href="#" class="btn btn-ghost">${s[4]}</a></div></div>`).join('') + `<nav class="indice" aria-label="Servizi">${SERVIZI.map((s, i) => `<button type="button" data-serv="${i + 1}" aria-label="${s[0]}">${s[0]}</button>`).join('')}</nav>`;

  const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) { casa.insertAdjacentHTML('beforeend', '<p class="avviso">Questo browser non mostra la grafica 3D. Prova con una versione recente di Chrome, Safari, Edge o Firefox.</p>'); return; }
  const post = new HERO.Bagliore(gl), pronte = {}; let nome = '', sc, t = 0, fermo = quieto, prima = 0, visibile = true, scala = Math.min(devicePixelRatio || 1, 1.75), lenti = 0, giri = 0;
  const v = { px: 0, py: 0, mx: 0, my: 0, dentro: 0 }; let meta = { x: 0, y: 0, d: 0 };
  let st = { da: 0, a: 0, tf: 0 };

  const misura = () => { const r = casa.getBoundingClientRect(); tela.width = Math.max(2, Math.round(r.width * scala)); tela.height = Math.max(2, Math.round(r.height * scala)); post.misura(tela.width, tela.height); v.aspetto = r.width / r.height; };
  const servizio = i => { if (i === st.a) return; st = { da: st.a, a: i, tf: 0 }; document.querySelectorAll('.serv').forEach(e => e.classList.toggle('on', +e.dataset.i === i)); document.querySelectorAll('[data-serv]').forEach(b => { b.setAttribute('aria-current', +b.dataset.serv === i); b.style.setProperty('--q', 0); }); };
  let frasi = [];
  const scrivi = () => { $('#battute').innerHTML = ''; frasi = sc.battute.map(b => { const e = document.createElement('p'); e.className = `batt b${b.chi}${b.da >= sc.FINALE ? ' grande' : ''}`; e.innerHTML = b.parole.map(p => `<span class="p">${p[0]}</span>`).join(' ') + (b.dove ? `<small>${b.dove}</small>` : ''); $('#battute').append(e); return { b, e, p: [...e.querySelectorAll('.p')], s: e.querySelector('small') }; }); };
  const testi = () => {
    if (nome === 'citta') $('#neon').classList.toggle('on', t >= sc.parole[0]);
    if (nome === 'punti') {
      if (!st.a && t >= sc.INTRO) servizio(1); else if (st.a && st.tf > sc.DUR) servizio(st.a % 5 + 1);
      const b = document.querySelector(`[data-serv="${st.a}"]`); if (b) b.style.setProperty('--q', Math.min(1, st.tf / sc.DUR));
    }
    if (nome === 'voce') for (const f of frasi) { const on = t >= f.b.da - .05 && t < f.b.a; f.e.classList.toggle('on', on); f.e.classList.toggle('via', t >= f.b.a); f.p.forEach((p, i) => p.classList.toggle('on', t >= f.b.parole[i][1])); if (f.s) f.s.classList.toggle('on', t >= f.b.da + .35); }
  };
  const disegna = dt => { v.dt = dt; v.st = nome === 'punti' ? st : null; sc.disegna(t, v, post); };
  const inizio = () => {
    t = 0; st = { da: 0, a: 0, tf: 0 }; document.querySelectorAll('.serv').forEach(e => e.classList.remove('on')); if (nome === 'voce') scrivi();
    const e = $('.entra'); e.classList.remove('entra'); void e.offsetWidth; e.classList.add('entra');
    if (quieto && fermo) { t = sc.fine; if (nome === 'punti') { servizio(1); st.da = 1; st.tf = 4; } }
    testi(); disegna(.016);
  };
  const vai = n => { nome = n; casa.dataset.prova = n; document.querySelectorAll('[data-vai]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vai === n)); sc = pronte[n] ||= HERO.scene[n](gl); inizio(); };
  const stato = () => { $('#ferma').textContent = fermo ? 'Riprendi' : 'Ferma'; };

  const avanza = dt => { t += dt; st.tf += dt; const k = 1 - Math.exp(-dt * 5); v.px += (meta.x - v.px) * k; v.py += (meta.y - v.py) * k; v.dentro += (meta.d - v.dentro) * k; testi(); disegna(dt); };
  const giro = ora => {
    requestAnimationFrame(giro); const vero = (ora - prima) / 1000, dt = Math.min(.05, vero || .016); prima = ora;
    if (!visibile || document.hidden || fermo) return;
    avanza(dt);
    /* Se il computer fatica, si abbassa la definizione, non la fluidità. */
    if (++giri > 20 && vero < .5) { lenti = vero > .026 ? lenti + 1 : Math.max(0, lenti - .5); if (lenti > 24 && scala > .7) { scala = Math.max(.7, scala * .78); lenti = 0; giri = 0; misura(); } }
  };
  casa.addEventListener('pointermove', e => { const r = casa.getBoundingClientRect(); meta = { x: (e.clientX - r.left) / r.width * 2 - 1, y: (e.clientY - r.top) / r.height * 2 - 1, d: 1 }; v.mx = meta.x; v.my = -meta.y; });
  for (const n of ['pointerleave', 'pointercancel']) casa.addEventListener(n, () => { meta = { x: 0, y: 0, d: 0 }; });
  casa.addEventListener('pointerup', e => { if (e.pointerType === 'touch') meta.d = 0; });
  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (a) { e.preventDefault(); return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.vai) { fermo = quieto; stato(); vai(b.dataset.vai); } else if (b.dataset.serv) { servizio(+b.dataset.serv); if (fermo) { st.da = st.a; st.tf = 4; disegna(.016); } }
    else if (b.id === 'ferma') { fermo = !fermo; if (!fermo && quieto && t >= sc.fine) { t = 0; inizio(); } stato(); } else if (b.id === 'capo') { fermo = false; stato(); inizio(); }
  });
  new ResizeObserver(() => { misura(); if (sc) disegna(.016); }).observe(casa);
  new IntersectionObserver(q => { visibile = q[0].isIntersecting; }).observe(casa);
  tela.addEventListener('webglcontextlost', () => { fermo = true; stato(); });
  misura(); stato(); const chiesta = new URLSearchParams(location.search).get('prova'); vai(HERO.scene[chiesta] ? chiesta : 'citta');
  window.PROVA = { vai, a(x, s) { fermo = true; t = x; if (s !== undefined) { servizio(s); st.da = s; st.tf = 5; } testi(); disegna(.016); gl.finish(); }, passo(dt) { fermo = true; avanza(dt); gl.finish(); }, libera() { fermo = false; }, get t() { return t; } };
  requestAnimationFrame(q => { prima = q; giro(q); });
})();
