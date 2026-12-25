/* Conversazione con Idealogylogòs. Chi risponde lo decide LOGOS.chiedi: oggi risposte.js, la dimostrazione con le risposte già scritte. Qui ci sono la pagina e la sfera.
   LOGOS.chiedi(storia, { testo: s => …tutta la risposta fin qui…, signal }) → promessa con il testo finale
   LOGOS.poi(storia) → le domande da suggerire dopo la risposta (facoltativo)
   Il testo della risposta entra sempre come testo, mai come codice della pagina. In fondo può esserci [[pagina]]: diventa un pulsante, solo se è nell'elenco qui sotto. */
'use strict';
(() => {
  const s = document.querySelector('[data-logos]'); if (!s || !window.LOGOS) return;
  const $ = q => s.querySelector(q), log = $('.lg-dialogo'), form = $('.lg-form'), campo = form.querySelector('textarea'), spunti = $('.lg-spunti'), stato = $('.lg-stato'), nuova = $('.lg-nuova'), invia = $('.lg-invia'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAGINE = { 'connettivita-fibra': 'Connettività in fibra', 'verifica-copertura': 'Verifica la copertura', 'telefonia-voip': 'Telefonia VoIP', 'centralino-cloud': 'Centralino in cloud', 'intelligenza-artificiale': 'Intelligenza artificiale', 'datacenter-cloud': 'Datacenter e cloud', 'siti-web-domini-email': 'Web, domini ed email', 'soluzioni-su-progetto': 'Soluzioni su progetto', 'suite-voce': 'Suite Voce', 'suite-ai': 'Suite AI', assistenza: 'Assistenza', contatti: 'Contatti', 'chi-siamo': 'Chi siamo', 'diventa-partner': 'Diventa partner', arezzo: 'Da Arezzo a tutta Italia', 'wifi-aziendale': 'Wi-Fi aziendale', 'costruisci-in-3d': 'Costruiscilo in 3D', 'wiki/cambiare-operatore': 'Cambia operatore e tieni il numero' };
  const DICE = { fermo: 'Tocca una domanda o scrivi la tua', ascolta: 'Ti ascolta', pensa: 'Ci sta pensando', parla: 'Ti risponde' };
  const inizio = [...spunti.children];
  let storia = [], ferma = null, scena = null, modo = '';
  const mostra = m => { if (m === modo) return; modo = m; stato.textContent = m === 'fermo' && storia.length ? 'Chiedi pure altro' : DICE[m]; scena && scena.stato(m); };
  const nodo = (tag, classe, testo) => { const n = document.createElement(tag); if (classe) n.className = classe; if (testo) n.textContent = testo; return n; };
  const pulita = t => { let pagina = ''; const p = t.replace(/\s*\[\[([a-z-]*)\]?\]?\s*$/, (_, x) => { if (t.includes(']]')) pagina = x; return ''; }).replace(/\s*\[$/, ''); return { p, pagina: PAGINE[pagina] ? pagina : '' }; };
  const inFondo = n => { if (getComputedStyle(log).overflowY === 'auto') log.scrollTop = log.scrollHeight; else { const r = n.getBoundingClientRect(), h = (window.visualViewport || {}).height || innerHeight; if (r.bottom > h - 116) scrollBy({ top: Math.min(r.bottom - h + 116, r.top - 70), behavior: quieto ? 'auto' : 'smooth' }); } };

  const suggerisci = b => { spunti.replaceChildren(...b); spunti.hidden = !b.length; };

  const chiedi = async domanda => {
    domanda = domanda.trim().slice(0, 400); if (!domanda || ferma) return;
    ferma = new AbortController(); const mia = ferma; s.classList.add('occupato'); invia.setAttribute('aria-label', 'Ferma la risposta'); spunti.hidden = true; log.hidden = false; nuova.hidden = true; campo.value = ''; altezza();
    storia.push({ role: 'user', content: domanda }); const d = nodo('p', 'lg-tu', domanda), r = nodo('div', 'lg-lui attesa'), p = nodo('p', '', '…'); d.prepend(nodo('span', 'sr', 'Tu: ')); r.append(nodo('span', 'sr', 'Idealogylogòs: '), p); r.setAttribute('aria-busy', 'true'); log.append(d, r); inFondo(r); mostra('pensa');
    let detto = '', tutto = '';
    /* Le parole arrivano a blocchi: si scrivono una alla volta, così la voce della sfera e il testo vanno insieme */
    let scritto = 0, finita = false; const parola = () => { const { p: t } = pulita(tutto); if (scritto >= t.length) return false; mostra('parla'); r.classList.remove('attesa'); const resto = t.length - scritto; let n = scritto + Math.max(1, Math.ceil(resto / (finita ? 34 : 60))); while (n < t.length && !/\s/.test(t[n])) n++; scritto = n; detto = t.slice(0, n); p.textContent = detto; scena && scena.voce(.32); inFondo(r); return true; };
    const battito = setInterval(parola, 55);
    try {
      const fine = await LOGOS.chiedi(storia.slice(-9), { testo: x => { tutto = x; }, signal: mia.signal }); tutto = fine || tutto; finita = true;
      await new Promise(ok => { const a = setInterval(() => { if (mia.signal.aborted || scritto >= pulita(tutto).p.length) { clearInterval(a); ok(); } }, 40); });
      if (!pulita(tutto).p) throw Object.assign(new Error('vuota'), { code: 'vuota' });
    } catch (e) { if (!mia.signal.aborted) { const t = pulita(tutto).p; if (t) p.textContent = t; guasto(e, r, p, !!t); } }
    clearInterval(battito); r.removeAttribute('aria-busy'); r.classList.remove('attesa');
    const { pagina } = pulita(tutto);
    if (mia.signal.aborted && !detto) { r.remove(); d.remove(); storia.pop(); } else if (r.classList.contains('errore')) { storia.pop(); campo.value = domanda; } else { storia.push({ role: 'assistant', content: detto }); if (pagina && !mia.signal.aborted) { const base = s.dataset.base, b = nodo(base === undefined ? 'span' : 'a', 'lg-pagina', (base === undefined ? 'Nel sito: ' : 'Vai a ') + PAGINE[pagina]); if (base !== undefined) b.href = base + pagina + '/'; r.append(b); inFondo(r); } }
    ferma = null; s.classList.remove('occupato'); invia.setAttribute('aria-label', 'Invia la domanda'); nuova.hidden = !storia.length; if (!log.children.length) { log.hidden = true; suggerisci(inizio); } else if (LOGOS.poi && storia.length) { suggerisci(LOGOS.poi(storia).map(t => { const b = nodo('button', '', t); b.type = 'button'; return b; })); spunti.scrollLeft = 0; if (getComputedStyle(log).overflowY === 'auto') inFondo(r); else { const h = (window.visualViewport || {}).height || innerHeight, su = Math.min(form.getBoundingClientRect().bottom - h + 24, d.getBoundingClientRect().top - 80); if (su > 0) scrollBy({ top: su, behavior: quieto ? 'auto' : 'smooth' }); } } mostra(campo.value ? 'ascolta' : 'fermo'); if (matchMedia('(hover:hover)').matches) campo.focus({ preventScroll: true });
  };
  const guasto = (e, r, p, iniziata) => {
    r.classList.add('errore'); const T = { rate_limited: 'Troppe domande tutte insieme. Aspetta un minuto e riprova, oppure chiama lo ', tetto: 'Per oggi ha finito le risposte. Chiamaci allo ', not_granted: 'Per provarlo serve il tuo consenso: premi di nuovo Invia e accetta. Oppure chiama lo ' };
    p.textContent = (iniziata ? p.textContent + '\n\nLa risposta si è interrotta. Riprova, oppure chiama lo ' : T[e && e.code] || 'In questo momento non riesce a rispondere. Riprova tra poco, oppure chiama lo '); const a = nodo('a', '', '0575 403643'); a.href = 'tel:+390575403643'; p.append(a, '.'); console.warn('Idealogylogòs', e && (e.code || e.message));
  };

  const altezza = () => { if (CSS.supports('field-sizing', 'content')) return; campo.style.height = 'auto'; campo.style.height = Math.min(124, campo.scrollHeight) + 'px'; };
  form.addEventListener('submit', e => e.preventDefault());
  /* Sul pulsante e non sull'invio del modulo: nei riquadri isolati il browser i moduli non li manda */
  invia.addEventListener('click', e => { e.preventDefault(); if (ferma) ferma.abort(); else chiedi(campo.value); });
  campo.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!ferma) chiedi(campo.value); } });
  campo.addEventListener('input', () => { altezza(); if (!ferma) { mostra(campo.value ? 'ascolta' : 'fermo'); scena && scena.tocco(.42); } });
  campo.addEventListener('focus', () => { if (!ferma) { mostra('ascolta'); } }); campo.addEventListener('blur', () => { if (!ferma && !campo.value) mostra('fermo'); });
  spunti.addEventListener('click', e => { const b = e.target.closest('button'); if (b) chiedi(b.textContent); });
  nuova.addEventListener('click', () => { storia = []; log.replaceChildren(); log.hidden = true; suggerisci(inizio); nuova.hidden = true; modo = ''; mostra('fermo'); campo.focus(); });
  mostra('fermo');

  if (window.STANZA && !STANZA.quieto) { const palco = $('.lg-palco'); s.classList.add('tre-d'); STANZA.apri(palco, 'pagine/sfera', { segue: .55 }).then(x => { if (!x) return s.classList.remove('tre-d'); scena = x.scena; const m = modo; modo = ''; mostra(m); palco.addEventListener('spenta', () => { scena = null; s.classList.remove('tre-d'); }); window.SFERA = x; }); }
})();
