/* Scene 3D dentro la pagina (non in testata): si caricano quando stai per arrivarci e si fermano quando non si vedono.
     STANZA.apri(riquadro, 'pagine/mappa', { ogni: s => {…}, segue: 0.7 }).then(s => …)
   «riquadro» è un elemento vuoto con una misura sua. Se il 3D non c'è la promessa torna null e resta quello che c'era nella pagina.
   «segue»: quanto la scena si gira seguendo il mouse (0 = ferma).
   s.v: vista (mouse, giro col dito) · s.scena: quello che la scena espone · s.t: tempo · s.tempo(f): lo decide la pagina, per esempio con lo scorrimento. */
'use strict';
window.STANZA = (() => {
  const io = document.currentScript.src, base = io.replace(/[^/]*$/, ''), ver = (io.match(/\?.*/) || [''])[0], q = new URLSearchParams(location.search), prova = q.has('3d'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const file = window.FILE3D ||= {}, carica = f => file[f] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + f + '.js' + ver; s.onload = ok; s.onerror = no; document.head.append(s); });
  const vicino = el => new Promise(ok => { const o = new IntersectionObserver(x => { if (x.some(e => e.isIntersecting)) { o.disconnect(); ok(); } }, { rootMargin: '700px 0px' }); o.observe(el); });

  const apri = async (el, nome, { ogni, segue = .7 } = {}) => {
    const tela = document.createElement('canvas'); tela.setAttribute('aria-hidden', 'true');
    const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !prova }); if (!gl) return null;
    try {
      await vicino(el); await carica('motore'); await carica('officina');
      await Promise.all([carica('pezzi'), carica(nome), ...[500, 600, 700, 800].map(p => document.fonts.load(p + ' 40px Poppins'))]);
      const v = { px: 0, py: 0, mx: 0, my: 0, dentro: 0, giro: 0, quadro: { x: 0, y: 0, w: 1, h: 1, pieno: true } }, meta = { x: 0, y: 0, d: 0 };
      let esporta = {}; HERO.espone = x => { esporta = x; }; const scena = HERO.scene[nome.replace(/^.*\//, '')](gl), post = new HERO.Bagliore(gl); HERO.espone = null;
      let scala = Math.min(devicePixelRatio || 1, 1.75), vista = true, vivo = true, manuale = false, prima = 0, lenti = 0, giri = 0, orologio = 0, tempo = null;
      const s = { el, v, tela, scena: esporta, t: 0, quieto, tempo(f) { tempo = f; } };
      const misura = () => { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const w = Math.round(r.width * scala), h = Math.round(r.height * scala); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; post.misura(w, h); } v.aspetto = r.width / r.height; };
      const spegni = () => { if (!vivo) return; vivo = false; el.classList.remove('accesa'); tela.remove(); el.dispatchEvent(new Event('spenta')); };
      const disegna = dt => { const k = quieto ? 1 : 1 - Math.exp(-dt * 5); const w = quieto ? 0 : segue; v.px += (meta.x * w + v.giro / .30 - v.px) * k; v.py += (meta.y * w - v.py) * k; v.dentro += (meta.d - v.dentro) * k; v.dt = dt; v.orologio = orologio; post.buio = 1 - HERO.morbido(orologio, 0, .7); if (ogni) ogni(s); if (tempo) s.t = tempo(s); scena.disegna(s.t, v, post); };
      const avanza = dt => { orologio += dt; if (!tempo) s.t += dt; disegna(dt); };
      const giro = x => {
        if (!vivo) return; requestAnimationFrame(giro); const vero = (x - prima) / 1000; prima = x; if (!vista || document.hidden || manuale) return; avanza(Math.min(.05, vero || .016));
        /* Se il computer fatica si abbassa la definizione; se non basta, si torna al disegno */
        if (++giri > 30 && vero < .5 && !prova) { lenti = vero > .026 ? lenti + 1 : Math.max(0, lenti - .5); if (lenti > 24) { lenti = 0; giri = 0; if (scala > .62) { scala = Math.max(.6, scala * .78); misura(); } else if (vero > .06) spegni(); } }
      };
      el.append(tela); el.classList.add('accesa'); misura(); tela.addEventListener('webglcontextlost', spegni);
      const dove = e => { const r = tela.getBoundingClientRect(); v.mx = (e.clientX - r.left) / r.width * 2 - 1; v.my = 1 - (e.clientY - r.top) / r.height * 2; return r; };
      tela.addEventListener('pointermove', e => { dove(e); if (e.pointerType === 'mouse') { meta.x = v.mx; meta.y = -v.my; meta.d = 1; } }); tela.addEventListener('pointerdown', dove); tela.addEventListener('pointerleave', () => { meta.x = meta.y = meta.d = 0; });
      new ResizeObserver(() => { if (vivo) { misura(); if (manuale || quieto) disegna(0); } }).observe(el); new IntersectionObserver(x => { vista = x[x.length - 1].isIntersecting; }).observe(el);
      if (quieto) { s.t = scena.fine; orologio = 9; disegna(0); s.aggiorna = () => { if (vivo) disegna(0); }; } else { s.aggiorna = () => { }; requestAnimationFrame(x => { prima = x; giro(x); }); }
      /* Per le foto e i video di prova */
      s.passo = dt => { manuale = true; avanza(dt); gl.finish(); }; s.salta = x => { manuale = true; orologio = Math.max(orologio, 2); s.t = x; disegna(.016); gl.finish(); };
      return s;
    } catch (e) { console.warn('Scena 3D non disponibile', nome, e); tela.remove(); el.classList.remove('accesa'); return null; }
  };
  return { apri, quieto };
})();
