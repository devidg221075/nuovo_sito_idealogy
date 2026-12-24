/* Costruisci il tuo ufficio: lega le scelte della pagina alla stanza 3D, prepara la richiesta e l'anteprima dell'email.
   Senza 3D resta tutto: scelte, riepilogo e richiesta. Sul sito vero l'invio passa da invia.php; qui si vede solo l'anteprima. */
'use strict';
(() => {
  const box = document.querySelector('[data-ufficio]'); if (!box) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const ESEMPI = {
    studio: { persone: 4, telefoni: 2, sedi: 0, centralino: true, ia: false, backup: false, server: false, casa: false, cassa: false, wifi: false },
    negozio: { persone: 2, telefoni: 1, sedi: 1, centralino: false, ia: false, backup: true, server: false, casa: false, cassa: true, wifi: true },
    azienda: { persone: 18, telefoni: 8, sedi: 2, centralino: true, ia: true, backup: true, server: true, casa: true, cassa: false, wifi: false }
  };
  const NOMI = { centralino: 'Centralino in cloud', ia: 'Idealogylogòs (IA che risponde)', backup: 'Linea di backup', server: 'Server e copie nel datacenter', casa: 'Lavoro da casa', cassa: 'Cassa e POS', wifi: 'Wi-Fi per i clienti' };
  const CON_CENTRALINO = ['ia', 'casa']; /* lavorano solo insieme al centralino: si accendono e si spengono con lui */
  const s = { ...ESEMPI.studio }; let st = null, foto = '', vecchia = true;

  /* Le parole: numeri scritti sempre allo stesso modo, nella pagina e nell'email */
  const tante = (n, una, piu) => `${n} ${n === 1 ? una : piu}`, persone = () => s.persone > 30 ? 'più di 30 persone' : tante(s.persone, 'persona', 'persone'), sedi = () => s.sedi > 5 ? '6 o più' : String(s.sedi);
  /* I profili sono quelli della pagina Connettività in fibra */
  const profilo = () => s.sedi ? ['SU PROGETTO', 'per realtà con più sedi'] : s.persone <= 15 ? ['BASIC', 'fino a 10–15 postazioni'] : s.persone <= 30 ? ['PROFESSIONAL', 'fino a 30 postazioni'] : ['PREMIUM', 'oltre 30 postazioni'];
  const scelti = si => Object.keys(NOMI).filter(k => s[k] === si).map(k => NOMI[k]);
  const senza = () => s.persone > 30 ? 'gli altri usano le app' : s.persone - s.telefoni === 1 ? "l'altra persona usa le app" : `gli altri ${s.persone - s.telefoni} usano le app`;
  /* Le app per rispondere arrivano con il centralino in cloud */
  const telefoni = () => s.telefoni ? `${s.telefoni} da tavolo${s.centralino && s.persone > s.telefoni ? ', ' + senza() : ''}` : s.centralino ? 'nessuno da tavolo, si usano le app' : 'nessuno';

  const mostra = () => {
    for (const r of $$('[data-num]')) { const k = r.dataset.num, v = s[k], max = k === 'telefoni' ? Math.min(30, s.persone) : +r.dataset.max; r.querySelector('output').textContent = k === 'persone' && v > 30 ? '30+' : k === 'sedi' && v > 5 ? '6+' : v; const [giu, su] = r.querySelectorAll('[data-passo]'); giu.disabled = v <= +r.dataset.min; su.disabled = v >= max; const i = r.querySelector('input'); if (i) { i.value = v; i.style.setProperty('--pieno', (v - 1) / 30 * 100 + '%'); i.setAttribute('aria-valuetext', persone()); } }
    for (const c of $$('[data-si]')) c.checked = s[c.dataset.si];
    for (const b of $$('[data-esempio]')) b.setAttribute('aria-pressed', Object.entries(ESEMPI[b.dataset.esempio]).every(([k, v]) => s[k] === v));
    const [p, per] = profilo(), n = scelti(true).length; $('[data-app]').textContent = s.telefoni >= s.persone ? 'Uno per ciascuno' : !s.centralino ? 'Con il centralino in cloud bastano le app' : s.telefoni ? senza()[0].toUpperCase() + senza().slice(1) : 'Tutti con le app su computer e cellulare';
    $('[data-conto]').textContent = [persone(), s.sedi ? tante(sedi(), 'altra sede', 'altre sedi').replace('1 altre sedi', '1 altra sede') : '', n ? tante(n, 'servizio', 'servizi') : ''].filter(Boolean).join(' · ');
    $('[data-profilo]').innerHTML = `Per la linea si parte dal profilo <strong>${p}</strong>, ${per}. Quello giusto te lo diciamo dopo la verifica di copertura, che è gratuita.`;
    $('[data-dati]').innerHTML = [['Persone', persone().replace(/ person[ae]$/, '')], ['Telefoni', telefoni()], ['Altre sedi', s.sedi ? sedi() : 'nessuna'], ['Ti serve', scelti(true).join(', ') || 'solo la linea'], ['Linea', `profilo ${p}, da confermare`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  };
  /* La foto si fa quando serve: arrivando alla richiesta, e solo se dall'ultima volta è cambiato qualcosa */
  const scatta = () => { if (!st || vecchia === false || !box.classList.contains('tre-d')) return; const f = st.scena.foto(960, 600); if (!f) return; foto = f; vecchia = false; const r = $('[data-foto]'); r.querySelector('img').src = foto; r.hidden = false; };
  const cambia = novita => { s.telefoni = Math.min(s.telefoni, s.persone, 30); mostra(); vecchia = true; if (st) { st.scena.imposta(s, novita); st.aggiorna(); } };

  const metti = (k, v) => { const r = $(`[data-num="${k}"]`), max = k === 'telefoni' ? Math.min(30, s.persone) : +r.dataset.max, n = Math.max(+r.dataset.min, Math.min(max, v)); if (n === s[k]) return; const su = n > s[k]; s[k] = n; cambia(su ? k : null); };
  for (const r of $$('[data-num]')) { const k = r.dataset.num; r.addEventListener('click', e => { const b = e.target.closest('[data-passo]'); if (b) metti(k, s[k] + +b.dataset.passo); }); r.querySelector('input')?.addEventListener('input', e => metti(k, +e.target.value)); }
  for (const c of $$('[data-si]')) { const k = c.dataset.si, l = c.closest('label'); c.addEventListener('change', () => { s[k] = c.checked; if (CON_CENTRALINO.includes(k) && c.checked) s.centralino = true; if (k === 'centralino' && !c.checked) for (const x of CON_CENTRALINO) s[x] = false; cambia(c.checked ? k : null); }); for (const [e, id] of [['pointerenter', k], ['pointerleave', null]]) l.addEventListener(e, x => { if (st && x.pointerType === 'mouse') st.scena.indica(id); }); }
  for (const b of $$('[data-esempio]')) b.addEventListener('click', () => { Object.assign(s, ESEMPI[b.dataset.esempio]); cambia(null); });
  $('[data-manda]').addEventListener('click', scatta); new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) scatta(); }, { rootMargin: '0px 0px -12% 0px' }).observe($('#richiesta'));

  /* La richiesta: sul sito parte davvero, qui si vede l'email */
  const f = $('[data-richiesta]'), err = f.querySelector('.form-err'), esito = $('[data-esito]'), compila = $('[data-compila]');
  const email = () => {
    const d = Object.fromEntries(new FormData(f)), quando = new Date().toLocaleString('it-IT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), nome = d.nome.trim(), prima = nome.split(/\s+/)[0], v = x => (x || '').trim();
    const testi = { nome, prima, quando, oggetto: 'Il tuo ufficio', frase: `${persone()[0].toUpperCase() + persone().slice(1)}${s.sedi ? ', ' + (s.sedi === 1 ? '1 altra sede' : sedi() + ' altre sedi') : ''}. Linea indicata:`, profilo: profilo()[0], note: v(d.note), persone: persone().replace(/ person[ae]$/, ''), telefoni: telefoni(), sedi: s.sedi ? sedi() : 'nessuna', serve: scelti(true).join('\n') || 'Solo la linea', niente: scelti(false).join(', '), comune: v(d.comune), azienda: v(d.azienda), telefono: v(d.telefono), email: v(d.email) };
    const h = $('[data-email]'), o = h.shadowRoot || h.attachShadow({ mode: 'open' }); o.innerHTML = window.MODELLO_EMAIL.replace(/§(\w+)§/g, (_, k) => k in testi && testi[k] ? esc(testi[k]).replace(/\n/g, '<br>') : '§vuoto§');
    /* Righe senza dati, messaggio vuoto e pulsante «Chiama» senza numero si tolgono, come fa l'email vera */
    for (const c of o.querySelectorAll('.dato')) if (c.textContent.includes('§vuoto§')) c.parentElement.remove(); for (const p of o.querySelectorAll('td[bgcolor="#E6EAF7"]')) if (!p.querySelector('table') && p.textContent.includes('§vuoto§')) p.closest('table').parentElement.parentElement.remove();
    for (const a of o.querySelectorAll('a[href^="tel:0000"]')) testi.telefono ? (a.href = 'tel:' + testi.telefono.replace(/[^+\d]/g, ''), a.textContent = 'Chiama ' + testi.telefono) : (a.closest('.btn') || a).remove(); for (const a of o.querySelectorAll('a[href^="mailto:"]')) a.href = 'mailto:' + testi.email;
    if (foto) { const giallo = o.querySelector('h1').closest('tr'), r = document.createElement('tr'); r.innerHTML = '<td style="padding:0;font-size:0;line-height:0;background:#0B1130"><img alt="L\'ufficio costruito dal cliente" width="600" style="display:block;width:100%;height:auto"></td>'; r.querySelector('img').src = foto; giallo.after(r); }
  };
  f.addEventListener('submit', e => { e.preventDefault(); const no = [...f.elements].find(x => x.willValidate && !x.checkValidity()); err.hidden = !no; if (no) { err.textContent = no.name === 'nome' ? 'Scrivi nome e cognome.' : no.name === 'email' ? "Controlla l'indirizzo email." : "Per mandare la richiesta serve il consenso all'informativa privacy."; no.focus(); return; } scatta(); email(); compila.hidden = true; esito.hidden = false; esito.focus({ preventScroll: true }); $('#richiesta').scrollIntoView({ block: 'start' }); });
  $('[data-ancora]').addEventListener('click', () => { esito.hidden = true; compila.hidden = false; f.reset(); $('#uf-title').scrollIntoView({ block: 'center' }); });
  if (!window.MODELLO_EMAIL) fetch('modello-email.html').then(r => r.text()).then(t => { window.MODELLO_EMAIL = t; });

  /* Se la pagina si aggiorna mentre qualcuno la usa, scelte e testi tornano com'erano */
  const caldo = window.claude && window.claude.hot; if (caldo && caldo.snapshot) { caldo.snapshot(() => ({ s: { ...s }, f: [...f.elements].filter(x => x.id && x.id !== 'r-priv').map(x => [x.id, x.value]) })); caldo.ready && caldo.ready(d => { if (!d || !d.s) return; Object.assign(s, d.s); cambia(null); for (const [i, v] of d.f || []) { const x = document.getElementById(i); if (x) x.value = v; } }); }
  mostra();

  /* Il 3D. Il riquadro deve avere una misura prima di accendersi */
  const palco = $('.uf-tre'), stretto = matchMedia('(max-width: 1060px)'), prova = document.createElement('canvas').getContext('webgl2'); if (!window.STANZA || !prova) return; prova.getExtension('WEBGL_lose_context')?.loseContext(); box.classList.add('tre-d');
  STANZA.apri(palco, box.dataset.scena || '../../design/prove-ufficio/ufficio', { segue: 0 }).then(x => {
    if (!x) { box.classList.remove('tre-d'); return; } st = x; window.UFFICIO = x; cambia(null); palco.addEventListener('spenta', () => box.classList.remove('tre-d'));
    let giu = null, mosso = 0; const t = st.tela, lascia = () => { giu = null; t.classList.remove('gira'); };
    t.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY }; mosso = 0; });
    t.addEventListener('pointermove', e => { if (!giu) return; const dx = e.clientX - giu.x, dy = e.clientY - giu.y; mosso += Math.hypot(dx, dy); if (mosso > 6) { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); t.classList.add('gira'); st.scena.gira(dx / t.clientWidth * (stretto.matches ? 3.8 : 4.4), e.pointerType === 'mouse' ? dy / t.clientHeight * 1.5 : 0); st.aggiorna(); } giu.x = e.clientX; giu.y = e.clientY; });
    for (const e of ['pointerup', 'pointercancel']) t.addEventListener(e, () => { if (mosso > 6) { vecchia = true; } lascia(); });
  });
})();
