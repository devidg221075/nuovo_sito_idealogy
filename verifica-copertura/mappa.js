/* Mappa dei comuni, in Verifica copertura e nella home: scrivi o tocca il tuo comune, la luce parte da Arezzo e il modulo qui sotto si riempie da solo.
   Nella home il modulo non c'è: il pulsante porta a Verifica copertura con il comune già scritto.
   Senza 3D funziona lo stesso, sul disegno piatto. Non dice se la fibra c'è: quello lo controlliamo noi sull'indirizzo. */
'use strict';
(() => {
  const box = document.querySelector('[data-mappa]'); if (!box) return;
  const campo = box.querySelector('#m-comune'), nome = box.querySelector('[data-nome]'), frase = box.querySelector('[data-frase]'), avanti = box.querySelector('[data-avanti]'), piana = box.querySelector('.mappa-piana'), palco = box.querySelector('.mappa-tre'), modulo = document.querySelector('form[data-precompila]');
  const disegni = new Map([...piana.querySelectorAll('path')].map(p => [p.dataset.comune, p])), iniziale = [nome.textContent, frase.textContent];
  const liscia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  /* Comuni uniti da poco e frazioni grandi: chi ci abita le scrive così */
  const altri = { 'stia': 'Pratovecchio Stia', 'pratovecchio': 'Pratovecchio Stia', 'laterina': 'Laterina Pergine Valdarno', 'pergine valdarno': 'Laterina Pergine Valdarno', 'pergine': 'Laterina Pergine Valdarno', 'castelfranco di sopra': 'Castelfranco Piandiscò', 'pian di sco': 'Castelfranco Piandiscò', 'piandisco': 'Castelfranco Piandiscò', 'san giovanni': 'San Giovanni Valdarno', 'terranuova': 'Terranuova Bracciolini', 'foiano': 'Foiano della Chiana', 'marciano': 'Marciano della Chiana', 'civitella': 'Civitella in Val di Chiana', 'chiusi della verna': 'Chiusi della Verna', 'san sepolcro': 'Sansepolcro', 'borgo san sepolcro': 'Sansepolcro', 'camucia': 'Cortona', 'terontola': 'Cortona', 'rassina': 'Castel Focognano', 'soci': 'Bibbiena', 'badia al pino': 'Civitella in Val di Chiana', 'rigutino': 'Arezzo' };
  const chiavi = new Map([...disegni.keys()].map(n => [liscia(n), n])); for (const k in altri) if (!chiavi.has(k)) chiavi.set(k, altri[k]);
  let stanza = null, scelto = null;

  const scegli = (n, scritto = n) => {
    scelto = disegni.has(n) ? n : null; disegni.forEach((p, k) => p.classList.toggle('on', k === scelto)); box.classList.toggle('scelta', !!scritto); avanti.hidden = !scritto;
    if (!scritto) [nome.textContent, frase.textContent] = iniziale;
    else if (scelto) { nome.textContent = scelto; frase.textContent = 'La copertura cambia da una via all\'altra: con l\'indirizzo controlliamo quali reti arrivano proprio alla tua sede.'; }
    else { nome.textContent = scritto; frase.textContent = 'È fuori dalla provincia di Arezzo, ma lavoriamo in tutta Italia: lasciaci l\'indirizzo e controlliamo lo stesso.'; }
    if (scritto && modulo) { modulo.elements.comune.value = scelto && liscia(scritto) !== liscia(scelto) && altri[liscia(scritto)] ? scritto : scelto || scritto; modulo.elements.provincia.value = scelto ? 'AR' : ''; }
    if (!modulo) avanti.href = avanti.getAttribute('href').replace(/(\?[^#]*)?#/, () => (scritto ? '?comune=' + encodeURIComponent(scritto) : '') + '#');
    if (stanza) { stanza.scena.scegli(scelto); stanza.aggiorna(); }
  };
  const tocca = n => { campo.value = n; scegli(n); };
  const leggi = fine => { const s = campo.value.trim(), n = chiavi.get(liscia(s)); if (n) { if (n !== scelto || fine) scegli(n, s); } else if (!s || fine) scegli(null, s); };
  campo.addEventListener('input', () => leggi(false)); campo.addEventListener('change', () => leggi(true));
  campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); leggi(true); } });
  piana.addEventListener('click', e => { const p = e.target.closest('path'); if (p) tocca(p.dataset.comune); });
  /* Dopo il salto al modulo il cursore è già sull'indirizzo */
  avanti.addEventListener('click', e => { const v = document.getElementById('v-indirizzo'); if (!v) return; e.preventDefault(); document.getElementById('richiesta').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); v.focus({ preventScroll: true }); });
  /* Arrivi dalla home con il comune già scritto */
  const dato = new URLSearchParams(location.search).get('comune'); if (dato) { campo.value = dato.slice(0, 80); leggi(true); if (location.hash === '#richiesta') addEventListener('load', () => setTimeout(() => document.getElementById('v-indirizzo')?.focus({ preventScroll: true }), 60)); }

  if (window.STANZA) STANZA.apri(palco, 'pagine/mappa', { segue: .15 }).then(s => {
    if (!s) return; stanza = s; box.classList.add('tre-d'); palco.addEventListener('spenta', () => { stanza = null; box.classList.remove('tre-d'); });
    s.scena.scegli(scelto); s.aggiorna();
    /* Un tocco sceglie, trascinando si gira la mappa; in verticale la pagina scorre come sempre */
    let giu = null, mosso = 0, giro = 0; const t = s.tela;
    t.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY, g: giro }; mosso = 0; });
    t.addEventListener('pointermove', e => {
      if (giu) { mosso = Math.max(mosso, Math.hypot(e.clientX - giu.x, e.clientY - giu.y)); if (mosso > 7) { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); t.classList.add('gira'); giro = Math.max(-1.1, Math.min(1.1, giu.g - (e.clientX - giu.x) / t.clientWidth * 2.6)); s.v.giro = giro; s.aggiorna(); return; } }
      if (e.pointerType === 'mouse') { const n = s.scena.sotto(s.v); s.scena.punta(n); t.classList.toggle('su', !!n); s.aggiorna(); }
    });
    const lascia = () => { giu = null; t.classList.remove('gira'); };
    t.addEventListener('pointerup', () => { if (giu && mosso <= 7) { const n = s.scena.sotto(s.v); if (n) tocca(n); } lascia(); });
    t.addEventListener('pointercancel', lascia); t.addEventListener('pointerleave', () => { s.scena.punta(null); s.aggiorna(); });
  });
})();
