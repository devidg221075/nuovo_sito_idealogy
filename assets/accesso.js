/* Accessibilità: il pannello dell'icona con la persona e le scelte di chi visita (testo più grande, contrasto, lettura facilitata,
   link sottolineati, comandi grandi, animazioni ferme, lettura ad alta voce).
   Si carica subito, in testa alla pagina, così le scelte valgono dal primo istante e anche per gli script che vengono dopo.
   Le scelte restano nel browser («idealogy-accesso», descritto in cookie/): non si mandano e non si contano. Gli stili sono in fondo a sito.css. */
'use strict';
(() => {
  const NOME = 'idealogy-accesso', R = document.documentElement, qui = document.currentScript.src.replace(/assets\/accesso\.js.*$/, ''), CORPI = [1, 1.2, 1.4, 1.6];
  const SCELTE = {
    contrasto: ['Contrasto alto', 'Testi in bianco o nero pieno, su fondi uniti.'],
    lettura: ['Lettura facilitata', 'Carattere semplice, righe e lettere più distanti. Aiuta anche chi è dislessico.'],
    link: ['Link sottolineati', 'Si riconoscono anche senza il colore.'],
    comandi: ['Comandi più grandi', 'Pulsanti ampi e un contorno evidente per chi usa la tastiera.'],
    fermo: ['Ferma le animazioni', 'Scene 3D, slide ed effetti restano fermi. La pagina si ricarica.']
  };
  let s = {}; try { s = JSON.parse(localStorage.getItem(NOME)) || {}; } catch (e) { /* memoria del browser chiusa: vale solo per questa pagina */ }
  if (typeof s !== 'object' || !CORPI.includes(s.testo)) s = { ...(typeof s === 'object' ? s : {}), testo: 1 };
  // chi ha già chiesto più contrasto al suo dispositivo lo trova acceso
  if (s.contrasto === undefined && matchMedia('(prefers-contrast: more)').matches) s.contrasto = true;
  const salva = () => { try { localStorage.setItem(NOME, JSON.stringify(s)); } catch (e) { /* come sopra */ } };

  /* Animazioni ferme: il sito rispetta già «Riduci movimento» del dispositivo. Qui si fa rispondere di sì a script e fogli di stile */
  if (s.fermo) { const vero = window.matchMedia.bind(window); window.matchMedia = q => vero(q.replace(/\(prefers-reduced-motion:\s*reduce\)/g, '(min-width: 0px)').replace(/\(prefers-reduced-motion:\s*no-preference\)/g, '(max-width: 0px)')); }

  /* Testo più grande: ogni misura scritta nei fogli di stile si moltiplica per --testo (i titoli, già grandi, crescono meno) */
  const fatte = new WeakSet();
  function misura(st) {
    const v = st.fontSize; if (!v || /var\(--(testo|titolo)\)/.test(v) || !/\d(px|rem|vw)/.test(v)) return;
    const px = parseFloat((v.match(/([\d.]+)px/) || [0, 0])[1]) || parseFloat(v) * 16;
    st.setProperty('font-size', `calc(${v} * var(--${px > 26 ? 'titolo' : 'testo'}))`, st.getPropertyPriority('font-size'));
  }
  function regole(elenco) {
    for (const r of elenco) {
      if (s.fermo && r.media && /prefers-reduced-motion/.test(r.media.mediaText)) r.media.mediaText = r.media.mediaText.replace(/\(prefers-reduced-motion:\s*reduce\)/g, '(min-width: 0px)').replace(/\(prefers-reduced-motion:\s*no-preference\)/g, '(max-width: 0px)');
      if (r.style && s.testo > 1) misura(r.style);
      if (r.cssRules && r.cssRules.length) regole(r.cssRules);
    }
  }
  function fogli() {
    if (s.testo === 1 && !s.fermo) return;
    for (const f of document.styleSheets) { if (fatte.has(f)) continue; try { regole(f.cssRules); fatte.add(f); } catch (e) { /* foglio di un altro sito: non si tocca */ } }
    if (s.testo > 1) document.querySelectorAll('[style*="font-size"]').forEach(e => misura(e.style));
  }
  function applica() {
    R.style.setProperty('--testo', s.testo); R.style.setProperty('--titolo', 1 + (s.testo - 1) * .4);
    R.classList.toggle('a-testo', s.testo > 1);
    for (const k in SCELTE) R.classList.toggle('a-' + k, !!s[k]);
    fogli();
  }
  applica();

  /* ---------- Lettura ad alta voce: solo con una voce italiana installata sul dispositivo, così il testo non esce da lì ---------- */
  const parla = window.speechSynthesis; let voce = null, pezzi = [], ora = -1, letto = null, barra = null;
  const cerca = () => { const v = parla ? parla.getVoices().filter(x => x.localService && /^it\b/i.test(x.lang)) : []; voce = v.find(x => x.default) || v[0] || null; document.querySelectorAll('[data-voce]').forEach(e => { e.hidden = !voce; }); };
  function raccogli() {
    const o = [], corpo = document.querySelector('main') || document.body;
    corpo.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,summary,th,td,blockquote,figcaption').forEach(e => {
      if (e.closest('[aria-hidden="true"],form,nav,svg,.umano') || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden' || e.querySelector('p,li,h2,h3,h4,dt')) return;
      const t = e.innerText.replace(/\s+/g, ' ').trim(); if (!t) return;
      // frasi corte: alcune voci si fermano da sole nei testi lunghi
      (t.match(/[^.!?;:]+[.!?;:]*\s*/g) || [t]).reduce((a, f) => { const u = a.length - 1; if (u >= 0 && (a[u] + f).length < 200) a[u] += f; else a.push(f); return a; }, []).forEach(f => o.push([e, f.trim()]));
    });
    return o;
  }
  const evidenzia = e => { if (letto === e) return; if (letto) letto.classList.remove('a-letto'); letto = e; if (e) { e.classList.add('a-letto'); e.scrollIntoView({ block: 'center', behavior: s.fermo || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } };
  let turno = 0;
  function leggi(n) {
    parla.cancel(); const mio = ++turno;
    if (n >= pezzi.length) { smetti(); return; }
    ora = Math.max(0, n); const [e, t] = pezzi[ora], u = new SpeechSynthesisUtterance(t); u.voice = voce; u.lang = voce.lang; u.rate = .95;
    evidenzia(e); u.onend = () => { if (mio === turno) leggi(ora + 1); }; u.onerror = () => { if (mio === turno) pausa(true); };
    parla.speak(u); pausa(false, true);
  }
  function pausa(ferma, soloScritta) { if (!soloScritta) { turno++; parla.cancel(); } const b = barra.querySelector('[data-fai=pausa]'); b.textContent = ferma ? 'Riprendi' : 'Pausa'; b.dataset.ferma = ferma ? '1' : ''; }
  // indietro e avanti saltano al paragrafo, non alla frase
  const salto = d => { let n = ora; const e = pezzi[ora][0]; while (n >= 0 && n < pezzi.length && pezzi[n][0] === e) n += d; if (d < 0) { const p = pezzi[Math.max(0, n)][0]; while (n > 0 && pezzi[n - 1][0] === p) n--; } leggi(n); };
  function smetti() { turno++; parla.cancel(); evidenzia(null); if (barra) { const dentro = barra.contains(document.activeElement); barra.remove(); barra = null; if (dentro) { const m = document.querySelector('main'); m.tabIndex = -1; m.focus({ preventScroll: true }); } } }
  function ascolta() {
    chiudi(); if (barra) smetti(); pezzi = raccogli(); if (!pezzi.length) return;
    barra = document.createElement('div'); barra.className = 'a-barra'; barra.setAttribute('role', 'region'); barra.setAttribute('aria-label', 'Lettura ad alta voce');
    barra.innerHTML = '<button type="button" data-fai="prima">Indietro</button><button type="button" data-fai="pausa">Pausa</button><button type="button" data-fai="dopo">Avanti</button><button type="button" data-fai="fine">Ferma</button>';
    barra.addEventListener('click', e => { const b = e.target.closest('button'), f = b && b.dataset.fai; if (f === 'prima') salto(-1); else if (f === 'dopo') salto(1); else if (f === 'fine') smetti(); else if (f) b.dataset.ferma ? leggi(ora) : pausa(true); });
    document.body.append(barra); barra.querySelector('[data-fai=pausa]').focus(); leggi(0);
  }
  if (parla) { addEventListener('pagehide', () => parla.cancel()); parla.addEventListener && parla.addEventListener('voiceschanged', cerca); }

  /* ---------- Il pannello: si costruisce la prima volta che si apre ---------- */
  let p = null, da = null;
  const X = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function costruisci() {
    p = document.createElement('dialog'); p.className = 'a-pan'; p.setAttribute('aria-labelledby', 'a-titolo');
    p.innerHTML = `<div class="a-in"><div class="a-su"><h2 id="a-titolo">Accessibilità</h2><button type="button" class="close" data-a="chiudi" aria-label="Chiudi il pannello">${X}</button></div>
<p class="a-intro">Adatta il sito a come leggi e navighi. Le scelte restano solo su questo dispositivo.</p>
<fieldset class="a-corpi"><legend>Dimensione del testo</legend><div>${CORPI.map(c => `<label><input type="radio" name="a-corpo" value="${c}"><span>${c === 1 ? 'Normale' : Math.round(c * 100) + '%'}</span></label>`).join('')}</div></fieldset>
<ul class="a-voci">${Object.entries(SCELTE).map(([k, [n, d]]) => `<li><span id="a-n-${k}"><strong>${n}</strong><span>${d}</span></span><button type="button" role="switch" class="a-int" data-k="${k}" aria-labelledby="a-n-${k}" aria-checked="false"><i aria-hidden="true"></i></button></li>`).join('')}
<li data-voce hidden><span id="a-n-voce"><strong>Ascolta la pagina</strong><span>La legge la voce italiana del tuo dispositivo.</span></span><button type="button" class="a-leggi" data-a="ascolta" aria-describedby="a-n-voce">Ascolta</button></li></ul>
<h3>Con la tastiera</h3><ul class="a-tasti"><li><kbd>Tab</kbd> va al comando dopo, <kbd>Maiusc</kbd> <kbd>Tab</kbd> torna indietro.</li><li><kbd>Invio</kbd> apre, <kbd>Esc</kbd> chiude.</li><li>Il primo <kbd>Tab</kbd> della pagina ti porta al contenuto.</li></ul>
<p class="a-giu"><button type="button" class="btn btn-navy" data-a="ripristina">Ripristina tutto</button> <a href="${qui}accessibilita/">Come rendiamo accessibile il sito</a></p>
<p class="a-detto" role="status"></p></div>`;
    document.body.append(p);
    p.addEventListener('click', e => {
      if (e.target === p) { chiudi(); return; }   // fuori dal foglio
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'chiudi') chiudi(); else if (b.dataset.a === 'ascolta') ascolta();
      else if (b.dataset.a === 'ripristina') { const c = s.fermo; s = { testo: 1, contrasto: false }; cambia('Tutto come prima.', c, 'ripristina'); }
      else if (b.dataset.k) { const k = b.dataset.k; s[k] = !s[k]; cambia(`${SCELTE[k][0]}: ${s[k] ? 'attivo' : 'spento'}.`, k === 'fermo', k); }
    });
    p.addEventListener('change', e => { if (e.target.name === 'a-corpo') { s.testo = +e.target.value; cambia(`Testo ${s.testo === 1 ? 'normale' : 'al ' + Math.round(s.testo * 100) + '%'}.`); } });
    p.addEventListener('close', () => { R.classList.remove('a-aperto'); const v = da && da.getClientRects().length ? da : [...document.querySelectorAll('.a-ico')].find(e => e.getClientRects().length); if (v) v.focus(); });
    cerca();
  }
  function mostra() { p.querySelectorAll('[name=a-corpo]').forEach(i => { i.checked = +i.value === s.testo; }); p.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-checked', !!s[b.dataset.k])); }
  function cambia(detto, ricarica, punto) {
    if (ricarica) { s.aperto = punto; salva(); location.reload(); return; }
    salva(); applica(); mostra(); p.querySelector('.a-detto').textContent = detto; dispatchEvent(new Event('resize'));   // le scene 3D rifanno le misure
  }
  function chiudi() { if (p && p.open) p.close(); }
  function apri(chi) { if (barra) smetti(); if (!p) costruisci(); da = chi || null; mostra(); p.querySelector('.a-detto').textContent = ''; p.showModal(); R.classList.add('a-aperto'); p.querySelector('.a-in').scrollTop = 0; }

  document.addEventListener('click', e => { const b = e.target.closest('[data-accesso]'); if (!b || e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return; e.preventDefault(); apri(b); });
  document.addEventListener('DOMContentLoaded', () => {
    fogli();
    document.querySelectorAll('a[data-accesso]').forEach(a => { a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
    // dopo il ricarico si torna dove si era, con il pannello aperto
    if (s.aperto) { const k = s.aperto; delete s.aperto; salva(); apri([...document.querySelectorAll('[data-accesso]')].find(e => e.getClientRects().length)); const b = p.querySelector(k === 'ripristina' ? '[data-a=ripristina]' : `[data-k=${k}]`); if (b) b.focus(); p.querySelector('.a-detto').textContent = s.fermo ? 'Animazioni ferme.' : k === 'ripristina' ? 'Tutto come prima.' : 'Animazioni riattivate.'; }
  });
  // fogli di stile aggiunti dopo (neve sul logo, feste, avvisi)
  addEventListener('load', fogli);
})();
