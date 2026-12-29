/* Costruiscilo in 3D: lega le scelte della pagina alla scena 3D e prepara la richiesta, che parte con invia.php come gli altri moduli.
   La scena è assets/hero3d/pagine/ufficio.js (azienda, negozio, studio).
   Lo usano costruisci-in-3d/ e, con un tipo solo, studi-professionali/, negozi-retail/ e aziende/. Senza 3D restano le scelte, il riepilogo e la richiesta.
   Quello che si costruisce sta in un codice corto: è nel link da mandare e nel modulo.
     «negozio-2-1-1-backup.cassa.wifi»       tipo, persone, telefoni, altre sedi, servizi
   Lo stesso codice lo legge invia.php: se cambia qui, cambia anche là. */
'use strict';
(() => {
  const box = document.querySelector('[data-ufficio]'); if (!box) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const TIPI = {
    studio: { tuo: 'il tuo studio', dentro: 'Persone in studio', altre: 'Altre sedi da collegare', una: 'altra sede', piu: 'altre sedi', per: 'Studi professionali' },
    negozio: { tuo: 'il tuo negozio', dentro: 'Persone in negozio', altre: 'Altri negozi da collegare', una: 'altro negozio', piu: 'altri negozi', per: 'Negozi e retail' },
    azienda: { tuo: 'il tuo ufficio', dentro: 'Persone in ufficio', altre: 'Altre sedi da collegare', una: 'altra sede', piu: 'altre sedi', per: 'Aziende' }
  };
  const ESEMPI = {
    studio: { persone: 4, telefoni: 2, sedi: 0, centralino: true, ia: false, backup: false, server: false, casa: false, cassa: false, wifi: false },
    negozio: { persone: 2, telefoni: 1, sedi: 1, centralino: false, ia: false, backup: true, server: false, casa: false, cassa: true, wifi: true },
    azienda: { persone: 18, telefoni: 8, sedi: 2, centralino: true, ia: true, backup: true, server: true, casa: true, cassa: false, wifi: false }
  };
  const SERVIZI = { centralino: 'Centralino in cloud', ia: 'Idealogylogòs (IA che risponde)', backup: 'Linea di backup', server: 'Server e copie nel datacenter', casa: 'Lavoro da casa', cassa: 'Cassa e POS', wifi: 'Wi-Fi per i clienti' };
  const CON_CENTRALINO = ['ia', 'casa']; /* lavorano solo insieme al centralino: si accendono e si spengono con lui */
  const q = new URLSearchParams(location.search), fisso = box.dataset.ufficio;

  const codice = () => [s.tipo, s.persone, s.telefoni, s.sedi, Object.keys(SERVIZI).filter(k => s[k]).join('.')].filter(x => x !== '').join('-');
  /* Il codice arriva da un link: si prende solo quello che torna, il resto si ignora */
  const leggi = c => {
    const m = /^(studio|negozio|azienda)-(\d{1,2})-(\d{1,2})-(\d)(?:-([a-z.]{1,60}))?$/.exec(c || ''); if (!m) return null;
    const v = { tipo: m[1] }, si = (m[5] || '').split('.'); for (const k in SERVIZI) v[k] = si.includes(k);
    v.persone = Math.min(31, Math.max(1, +m[2])); v.sedi = Math.min(6, +m[4]); v.telefoni = Math.min(+m[3], v.persone, 30); if (CON_CENTRALINO.some(k => v[k])) v.centralino = true; return v;
  };
  const chiesto = fisso ? null : leggi(q.get('ufficio')), tipo0 = fisso || (ESEMPI[q.get('tipo')] ? q.get('tipo') : 'azienda');
  const s = { tipo: tipo0, ...ESEMPI[tipo0], ...chiesto }; let st = null, foto = '', vecchia = true, detto = !fisso && !!(chiesto || ESEMPI[q.get('tipo')]);

  /* Le parole: numeri scritti sempre allo stesso modo, nella pagina e nell'email */
  const tante = (n, una, piu) => `${n} ${n === 1 ? una : piu}`, T = () => TIPI[s.tipo], persone = () => s.persone > 30 ? 'più di 30 persone' : tante(s.persone, 'persona', 'persone'), sedi = () => s.sedi > 5 ? '6 o più' : String(s.sedi);
  /* I profili sono quelli della pagina Connettività in fibra */
  const profilo = () => s.sedi ? ['SU PROGETTO', 'per realtà con più sedi'] : s.persone <= 15 ? ['BASIC', 'fino a 10–15 postazioni'] : s.persone <= 30 ? ['PROFESSIONAL', 'fino a 30 postazioni'] : ['PREMIUM', 'oltre 30 postazioni'];
  const scelti = () => Object.keys(SERVIZI).filter(k => s[k]).map(k => SERVIZI[k]);
  const senza = () => s.persone > 30 ? 'gli altri usano le app' : s.persone - s.telefoni === 1 ? "l'altra persona usa le app" : `gli altri ${s.persone - s.telefoni} usano le app`;
  /* Le app per rispondere arrivano con il centralino in cloud */
  const telefoni = () => s.telefoni ? `${s.telefoni} da tavolo${s.centralino && s.persone > s.telefoni ? ', ' + senza() : ''}` : s.centralino ? 'nessuno da tavolo, si usano le app' : 'nessuno';
  const casa = (document.querySelector('link[rel="canonical"]')?.href || location.href).replace(/^(https?:\/\/[^/]+\/).*$/, '$1'), link = () => `${casa}costruisci-in-3d/?ufficio=${codice()}`;
  const righe = () => [['Persone', persone().replace(/ person[ae]$/, '')], ['Telefoni', telefoni()], [T().piu[0].toUpperCase() + T().piu.slice(1), s.sedi ? sedi() : s.tipo === 'negozio' ? 'nessuno' : 'nessuna'], ['Ti serve', scelti().join(', ') || 'solo la linea'], ['Linea', `profilo ${profilo()[0]}, da confermare`]];

  /* Fin dove si può salire: non più telefoni che persone. L'ultimo numero vale «o più» */
  const tetto = k => k === 'telefoni' ? Math.min(30, s.persone) : +$(`[data-num="${k}"]`).dataset.max, OLTRE = { persone: '30+', sedi: '6+' }, breve = k => s[k] >= +$(`[data-num="${k}"]`).dataset.max && OLTRE[k] || String(s[k]);
  const f = $('[data-richiesta] form'), parte = $('[data-richiesta]');
  const mostra = () => {
    const t = T(); for (const [k, v] of [['dentro', t.dentro], ['altre', t.altre], ['tuo', t.tuo]]) for (const e of $$(`[data-parola="${k}"]`)) e.textContent = v;
    if (detto) $('[data-titolo]').textContent = `Costruisci ${t.tuo} in\u00a03D.`;
    for (const r of $$('[data-num]')) { const k = r.dataset.num, v = s[k], max = tetto(k); r.querySelector('output').textContent = breve(k); const [giu, su] = r.querySelectorAll('[data-passo]'); giu.disabled = v <= +r.dataset.min; su.disabled = v >= max; const i = r.querySelector('input'); if (i) { i.value = v; i.style.setProperty('--pieno', (v - i.min) / (i.max - i.min) * 100 + '%'); i.setAttribute('aria-valuetext', persone()); } }
    for (const c of $$('[data-si]')) c.checked = s[c.dataset.si];
    for (const b of $$('[data-esempio]')) b.setAttribute('aria-pressed', b.dataset.esempio === s.tipo);
    const [p, per] = profilo(), n = scelti().length, app = $('[data-app]'); if (app) app.textContent = s.telefoni >= s.persone ? 'Uno per ciascuno' : !s.centralino ? 'Con il centralino in cloud bastano le app' : s.telefoni ? senza()[0].toUpperCase() + senza().slice(1) : 'Tutti con le app su computer e cellulare';
    $('[data-conto]').textContent = [persone(), s.sedi ? s.sedi === 1 ? '1 ' + t.una : `${sedi()} ${t.piu}` : '', n ? tante(n, 'servizio', 'servizi') : ''].filter(Boolean).join(' · ');
    $('[data-profilo]').innerHTML = `Per la linea si parte dal profilo <strong>${p}</strong>, ${per}. Quello giusto te lo diciamo dopo la verifica di copertura, che è gratuita.`;
    $('[data-dati]').innerHTML = righe().map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
    /* Quello che parte con il modulo: il codice, e il riepilogo a parole se l'email va mandata a mano (rete di sicurezza in sito.js) */
    f.elements.ufficio.value = codice(); f.elements.interesse.value = t.per; f.elements.riepilogo.defaultValue = [t.tuo[0].toUpperCase() + t.tuo.slice(1), ...righe().map(([a, b]) => `- ${a}: ${b}`), `- Aprilo in 3D: ${link()}`].join('\n'); $('[data-detto]').textContent = '';
  };
  /* La foto si fa quando serve, e solo se dall'ultima volta è cambiato qualcosa */
  const scatta = () => { if (!st || vecchia === false || !box.classList.contains('tre-d')) return; const x = st.scena.foto(960, 600); if (!x) return; foto = x; vecchia = false; const r = $('[data-foto]'); r.querySelector('img').src = foto; r.hidden = false; };
  const cambia = novita => { s.telefoni = Math.min(s.telefoni, s.persone, 30); mostra(); accendi(); vecchia = true; if (st) { st.scena.imposta(s, novita); st.aggiorna(); } };

  const metti = (k, v) => { const r = $(`[data-num="${k}"]`), n = Math.max(+r.dataset.min, Math.min(tetto(k), v)); if (n === s[k]) return; const su = n > s[k]; s[k] = n; cambia(su ? k : null); };
  for (const r of $$('[data-num]')) { const k = r.dataset.num; r.addEventListener('click', e => { const b = e.target.closest('[data-passo]'); if (b) metti(k, s[k] + +b.dataset.passo); }); r.querySelector('input')?.addEventListener('input', e => metti(k, +e.target.value)); }
  for (const c of $$('[data-si]')) { const k = c.dataset.si, l = c.closest('label'); c.addEventListener('change', () => { s[k] = c.checked; if (CON_CENTRALINO.includes(k) && c.checked) s.centralino = true; if (k === 'centralino' && !c.checked) for (const x of CON_CENTRALINO) s[x] = false; cambia(c.checked ? k : null); }); for (const [e, id] of [['pointerenter', k], ['pointerleave', null]]) l.addEventListener(e, x => { if (st && x.pointerType === 'mouse') st.scena.indica(id); }); }
  for (const b of $$('[data-esempio]')) b.addEventListener('click', () => { detto = true; Object.assign(s, ESEMPI[b.dataset.esempio], { tipo: b.dataset.esempio }); cambia(null); });

  /* La richiesta: si apre al tocco, con la foto e il riepilogo già pronti */
  $('[data-manda]').addEventListener('click', () => { if (!parte.querySelector('[data-inviato]').hidden) mostraModulo(parte); parte.hidden = false; scatta(); parte.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); $('#ri-title').focus({ preventScroll: true }); });
  new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) scatta(); }, { rootMargin: '0px 0px -12% 0px' }).observe(parte);
  /* La foto parte insieme al modulo. Se il server la rifiuta si riprova senza: la richiesta vale più della foto */
  let conFoto = true; f.addEventListener('formdata', e => { scatta(); if (!conFoto || !foto || !box.classList.contains('tre-d')) return; const b = atob(foto.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); e.formData.set('foto', new Blob([u], { type: 'image/jpeg' }), 'in-3d.jpg'); });
  f.addEventListener('bloccato', e => { if (conFoto && foto) { conFoto = false; e.preventDefault(); } });

  /* Il link con dentro quello che si è costruito: sul telefono apre le app (WhatsApp, email…), sul computer si copia */
  $('[data-condividi]').addEventListener('click', async () => {
    const d = $('[data-detto]'), url = link(), tuo = T().tuo;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'Costruiscilo in 3D – Idealogy', text: `Guarda ${tuo} in 3D:`, url }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    d.textContent = await copia(url) ? 'Link copiato: chi lo apre trova quello che hai costruito tu.' : url;
  });

  /* Il 3D: si apre una volta sola. Il riquadro deve avere una misura prima di accendersi, quindi prima si mostra e poi si apre */
  const spento = () => { st = null; tre = false; box.classList.remove('tre-d'); }, stretto = matchMedia('(max-width: 1060px)'), prova = document.createElement('canvas').getContext('webgl2'); let aperta = false, tre = !!(window.STANZA && prova); prova?.getExtension('WEBGL_lose_context')?.loseContext();
  function accendi() {
    if (!tre || aperta) return; const palco = $('[data-stanza]'); aperta = true;
    STANZA.apri(palco, 'pagine/ufficio', { segue: 0 }).then(x => {
      if (!x) return spento(); st = window.UFFICIO = x; palco.addEventListener('spenta', spento); cambia(null);
      let giu = null, mosso = 0; const t = x.tela, lascia = () => { giu = null; t.classList.remove('gira'); };
      t.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY }; mosso = 0; });
      t.addEventListener('pointermove', e => { if (!giu) return; const dx = e.clientX - giu.x, dy = e.clientY - giu.y; mosso += Math.hypot(dx, dy); if (mosso > 6) { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); t.classList.add('gira'); x.scena.gira(dx / t.clientWidth * (stretto.matches ? 3.8 : 4.4), e.pointerType === 'mouse' ? dy / t.clientHeight * 1.5 : 0); x.aggiorna(); } giu.x = e.clientX; giu.y = e.clientY; });
      for (const e of ['pointerup', 'pointercancel']) t.addEventListener(e, () => { if (mosso > 6) vecchia = true; lascia(); });
    });
  }
  if (!tre) spento(); mostra(); accendi();
})();
