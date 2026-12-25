/* Testata 3D: carica il motore e le scene, le disegna dietro ai testi e segue il carosello.
   Home: <section class="hero" data-hero3d="citta,voip,..."> con dentro <div class="palco"></div>, una scena per slide.
   Pagine interne: <section class="pg-hero" data-hero3d="pagine/fibra">, il riquadro del disegno ha l'attributo data-scena;
   la scena è assets/hero3d/pagine/fibra.js e usa l'officina (officina.js) e i pezzi pronti (pezzi.js).
   Se il browser o il computer non reggono il 3D non succede niente: restano i disegni della pagina. */
'use strict';
(() => {
  const casa = document.querySelector('[data-hero3d]'), palco = casa && casa.querySelector('.palco'); if (!palco) return;
  const io = document.currentScript.src, base = io.replace(/[^/]*$/, ''), ver = (io.match(/\?.*/) || [''])[0], q = new URLSearchParams(location.search);
  const nomi = casa.dataset.hero3d.split(',').map(s => s.trim().split(':')), interna = casa.classList.contains('pg-hero'), slide = interna ? [casa.querySelector('[data-scena]').parentElement] : [...casa.querySelectorAll('.slide')], arte = interna ? '[data-scena]' : '.slide-art', quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tela = document.createElement('canvas');
  /* Chi usa un lettore di schermo sente la descrizione del disegno che la scena sostituisce */
  const detto = interna && (casa.querySelector('[data-scena]').getAttribute('aria-label') || casa.querySelector('[data-scena] [role=img][aria-label]')?.getAttribute('aria-label')); if (detto) { tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', detto); } else tela.setAttribute('aria-hidden', 'true');
  /* «failIfMajorPerformanceCaveat»: senza scheda grafica si resta sui disegni (con ?3d si forza, per le prove). */
  const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !q.has('3d') }); if (!gl) return;
  palco.append(tela);
  /* I file già chiesti (anche da stanza.js) non si caricano due volte */
  const file = window.FILE3D ||= {}, carica = f => file[f] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + f + '.js' + ver; s.onload = ok; s.onerror = no; document.head.append(s); });
  const riposo = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);

  const pronte = {}, v = { px: 0, py: 0, mx: 0, my: 0, dentro: 0, quadro: { x: .4, y: 0, w: .45, h: .7 }, slide: { y: 0 } };
  let post, scala = Math.min(devicePixelRatio || 1, 1.75), meta = { x: 0, y: 0, d: 0 }, ora = -1, chiesta = 0, t = 0, orologio = 0, buio = 1, vista = true, prima = 0, lenti = 0, giri = 0, vivo = false, manuale = false, daPar = 0;
  const costruisci = n => pronte[n] ||= HERO.scene[n.replace(/^.*\//, '')](gl);
  const spegni = () => { vivo = false; casa.classList.remove('tre-d'); tela.remove(); };

  const misura = () => {
    const r = palco.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const w = Math.round(r.width * scala), h = Math.round(r.height * scala); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; post.misura(w, h); }
    v.aspetto = r.width / r.height;
    /* Il riquadro libero a destra dei testi: è lì che la scena mette il soggetto. */
    const a = slide[Math.max(0, chiesta)] && slide[Math.max(0, chiesta)].querySelector(arte), b = a && a.getBoundingClientRect();
    v.quadro = b && b.width ? { x: (b.left + b.width / 2 - r.left) / r.width * 2 - 1, y: 1 - (b.top + b.height / 2 - r.top) / r.height * 2, w: b.width / r.width, h: b.height / r.height, pieno: false } : { x: 0, y: 0, w: 1, h: 1, pieno: true };
    /* Nelle pagine interne il soggetto prende tutta la colonna accanto ai testi, anche se il disegno di prima era più piccolo. */
    if (interna && b && b.width) { const z = (casa.querySelector('.pg-hero-in') || a.parentElement).getBoundingClientRect(), t0 = casa.querySelector('h1').parentElement.getBoundingClientRect(), dx = z.right - 24, sx = Math.min(b.left, Math.max(t0.right + 16, dx - 620)); if (dx - sx > 260 && t0.right < b.right) { const largo = dx - sx, alto = Math.max(b.height, Math.min(r.height * .90, largo * .86)); v.quadro = { x: (sx + largo / 2 - r.left) / r.width * 2 - 1, y: 0, w: largo / r.width, h: alto / r.height, pieno: false }; } }
    const c = slide[0].parentElement.getBoundingClientRect(); v.slide.y = 1 - (c.top + c.height / 2 - r.top) / r.height * 2; if (matchMedia('(max-width: 1060px)').matches) { v.quadro.pieno = true; if (interna) { v.quadro.x = 0; v.quadro.y = .08; } }
  };
  const parole = () => { const a = ora >= 0 && pronte[nomi[ora][0]]; if (a && a.testi) a.testi(t); if (ora !== 0) return; const s = pronte[nomi[0][0]], e = casa.querySelector('[data-accendi]'); if (s && s.parole && e) e.classList.toggle('acceso', t >= s.parole[0]); };
  const disegna = dt => {
    const [n, par] = nomi[ora], s = pronte[n]; if (!s) return;
    v.dt = dt; v.orologio = orologio; v.st = par ? { da: daPar, a: +par, tf: Math.max(0, t) } : null; post.buio = buio; s.disegna(t, v, post);
  };
  const cambia = i => { const [n, par] = nomi[i]; daPar = ora >= 0 && nomi[ora][0] === n ? +nomi[ora][1] || 0 : 0; const s = costruisci(n), p = ora >= 0 && pronte[nomi[ora][0]]; if (p && p !== s && p.esce) p.esce(); if (s.entra && p !== s) s.entra(palco); ora = i;
    /* Se i punti arrivano da un'altra scena, prima si vede per un attimo il simbolo del logo. */
    t = quieto ? s.fine : par && !daPar ? -.8 : 0; misura(); parole(); };
  const avanza = dt => {
    const stessa = ora >= 0 && nomi[ora][0] === nomi[chiesta][0];
    if (ora !== chiesta) { if (stessa) cambia(chiesta); else { buio += dt / .3; if (buio >= 1) { buio = 1; cambia(chiesta); } } } else buio = Math.max(0, buio - dt / .7);
    t += dt; orologio += dt; const k = 1 - Math.exp(-dt * 5); v.px += (meta.x - v.px) * k; v.py += (meta.y - v.py) * k; v.dentro += (meta.d - v.dentro) * k; parole(); disegna(dt);
  };
  const giro = q => {
    if (!vivo) return; requestAnimationFrame(giro); const vero = (q - prima) / 1000, dt = Math.min(.05, vero || .016); prima = q; if (!vista || document.hidden || manuale) return;
    if (quieto) { if (ora !== chiesta) { cambia(chiesta); buio = 0; disegna(0); } return; }
    avanza(dt);
    /* Se il computer fatica si abbassa la definizione, non la fluidità; se non basta, si torna ai disegni. */
    if (++giri > 30 && vero < .5 && !q0) { lenti = vero > .026 ? lenti + 1 : Math.max(0, lenti - .5); if (lenti > 24) { lenti = 0; giri = 0; if (scala > .62) { scala = Math.max(.6, scala * .78); misura(); } else if (vero > .06) spegni(); } }
  };
  const q0 = q.has('3d');

  const via = async () => {
    try {
      await carica('motore');
      if (interna) { await carica('officina'); await Promise.all([carica('pezzi'), carica(nomi[0][0]), ...[500, 600, 700, 800].map(p => document.fonts.load(p + ' 40px Poppins'))]); }
      post = new HERO.Bagliore(gl);
      /* Nei giorni di festa la pagina scrive gli auguri in data-auguri (Natale, Capodanno, Befana: natale.js) o il nome in data-festa (tutte le altre: festa.js e feste/nome.js). */
      if (casa.dataset.auguri) { if (/Befana/.test(casa.dataset.auguri)) await carica('befana'); await carica('natale'); await HERO.natale.attesa(); HERO.auguri = casa.dataset.auguri.split(' '); }
      else if (casa.dataset.festa) { const f = window.CALENDARIO.festa; await carica('festa'); await carica('feste/' + f.nome); const s = HERO.feste[f.nome].stagione; if (s) { await carica('stagioni'); HERO.stagione = s; } await HERO.festa.attesa(); HERO.vestita = f; }
      /* Negli altri giorni la città segue le stagioni (data-stagione lo scrive la pagina in base alla data). */
      else if (casa.dataset.stagione) { await carica('stagioni'); HERO.stagione = casa.dataset.stagione; }
      if (!interna) await carica(nomi[0][0]); casa.classList.add('tre-d'); misura(); cambia(chiesta === 0 ? 0 : 0); vivo = true;
      requestAnimationFrame(x => { prima = x; giro(x); }); if (quieto) { buio = 0; disegna(0); }
      new ResizeObserver(() => { if (vivo) { misura(); if (quieto || manuale) disegna(0); } }).observe(palco);
      new IntersectionObserver(x => { vista = x[0].isIntersecting; }).observe(palco);
      for (const [n] of nomi.slice(1)) if (!HERO.scene[n]) { await carica(n); }
      for (const [n] of nomi) if (!pronte[n]) await new Promise(ok => riposo(() => { try { costruisci(n); } catch (e) { console.warn('Scena 3D', n, e); } ok(); }));
      casa.dispatchEvent(new Event('scene-pronte'));
    } catch (e) { console.warn('Testata 3D non disponibile', e); spegni(); }
  };
  casa.addEventListener('scena', e => { chiesta = e.detail; });
  casa.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(); meta = { x: (e.clientX - r.left) / r.width * 2 - 1, y: (e.clientY - r.top) / r.height * 2 - 1, d: 1 }; v.mx = meta.x; v.my = -meta.y; });
  for (const n of ['pointerleave', 'pointercancel']) casa.addEventListener(n, () => { meta = { x: 0, y: 0, d: 0 }; });
  casa.addEventListener('pointerup', e => { if (e.pointerType === 'touch') meta.d = 0; });
  tela.addEventListener('webglcontextlost', spegni);
  /* Per le foto e i video di prova: HERO3D.a(slide, secondi) mostra un istante preciso. */
  window.HERO3D = { a(i, s) { manuale = true; chiesta = i; if (ora !== i) cambia(i); daPar = +nomi[i][1] || 0; t = s; buio = 0; misura(); parole(); disegna(.016); gl.finish(); }, passo(dt) { manuale = true; avanza(dt); gl.finish(); }, libera() { manuale = false; }, get pronta() { return nomi.every(([n]) => pronte[n]); } };
  via();
})();
