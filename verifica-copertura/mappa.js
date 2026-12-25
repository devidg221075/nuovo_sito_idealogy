/* Mappa d'Italia, in Verifica copertura e nella home: tocca la provincia e poi il comune, oppure scrivilo; la luce parte da Arezzo e il modulo qui sotto si riempie da solo.
   Nella home il modulo non c'è: il pulsante porta a Verifica copertura con il comune già scritto.
   Senza 3D funziona lo stesso, sul disegno piatto. Non dice se la fibra c'è: quello lo controlliamo noi sull'indirizzo.
   I comuni stanno in province/XX.json (uno per provincia, si scarica solo quello che serve) e in province/comuni.json (i nomi, per cercare). */
'use strict';
(() => {
  const box = document.querySelector('[data-mappa]'); if (!box) return;
  const base = document.currentScript.src.replace(/[^/]*$/, '') + 'province/', uno = q => box.querySelector(q);
  const campo = uno('#m-comune'), lista = uno('#m-lista'), nome = uno('[data-nome]'), frase = uno('[data-frase]'), avanti = uno('[data-avanti]'), indietro = uno('[data-indietro]'), piana = uno('.mappa-piana'), palco = uno('.mappa-tre'), modulo = document.querySelector('form[data-precompila]');
  const province = new Map([...piana.querySelectorAll('[data-italia] path')].map(p => [p.dataset.sigla, p])), iniziale = [nome.textContent, frase.textContent];
  const liscia = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  /* Chi scrive «Reggio Calabria» cerca «Reggio di Calabria»: le paroline non contano */
  const corta = k => k.split(' ').filter(p => !/^(d|l|di|de|del|dei|degli|della|delle|dell|nel|nell|nella|in|a|al|sul|sull|sulla|e|la|il|lo)$/.test(p)).join(' ') || k;
  /* Comuni uniti da poco e frazioni grandi dalle nostre parti: chi ci abita le scrive così */
  const altri = { 'Stia': 'Pratovecchio Stia', 'Laterina': 'Laterina Pergine Valdarno', 'Pergine Valdarno': 'Laterina Pergine Valdarno', 'Castelfranco di Sopra': 'Castelfranco Piandiscò', 'Pian di Scò': 'Castelfranco Piandiscò', 'Borgo San Sepolcro': 'Sansepolcro', 'Camucia': 'Cortona', 'Terontola': 'Cortona', 'Rassina': 'Castel Focognano', 'Soci': 'Bibbiena', 'Badia al Pino': 'Civitella in Val di Chiana', 'Rigutino': 'Arezzo' };
  const scarica = {}, file = f => scarica[f] ||= fetch(base + f + '.json').then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }).catch(e => { delete scarica[f]; throw e; });
  let stanza = null, prov = null, comune = null, indice = null, voci = [], su = -1, giro = 0, scelte = 0, ultimo = '';

  /* ---------- Quello che si legge e quello che passa al modulo ---------- */
  const scritta = (a, b) => { nome.textContent = a; frase.textContent = b; };
  const racconta = scritto => {
    const c = comune || scritto; avanti.hidden = !c; box.classList.toggle('scelta', !!(c || prov)); indietro.hidden = !prov;
    if (comune) scritta(comune, titolo(prov) + '. La copertura cambia da una via all\'altra: con l\'indirizzo controlliamo quali reti arrivano proprio alla tua sede.');
    else if (scritto) scritta(scritto, 'Non lo troviamo sulla mappa, ma va bene lo stesso: lasciaci l\'indirizzo completo e controlliamo.');
    else if (prov) scritta(titolo(prov), 'Adesso tocca il tuo comune.');
    else scritta(...iniziale);
    if (c && modulo) { modulo.elements.comune.value = scritto || comune; modulo.elements.provincia.value = comune ? prov : ''; }
    if (!modulo) avanti.href = avanti.getAttribute('href').replace(/(\?[^#]*)?#/, () => (c ? '?comune=' + encodeURIComponent(scritto || comune) + (comune ? '&provincia=' + prov : '') : '') + '#');
  };
  const titolo = s => province.get(s).dataset.titolo;

  /* ---------- Disegno piatto, quando il 3D non c'è ---------- */
  const disegna = d => { const vecchia = piana.querySelector('[data-provincia]'); if (vecchia) vecchia.remove(); piana.classList.toggle('dentro', !!d); if (!d) return; const n = 'http://www.w3.org/2000/svg', s = document.createElementNS(n, 'svg'); s.dataset.provincia = d.sigla; s.setAttribute('viewBox', `-12 -12 ${d.largo + 24} ${d.alto + 24}`); s.setAttribute('aria-hidden', 'true'); s.append(...d.comuni.map(c => { const p = document.createElementNS(n, 'path'); p.dataset.comune = c[0]; p.setAttribute('d', c[5]); const t = document.createElementNS(n, 'title'); t.textContent = c[0]; p.append(t); return p; })); piana.append(s); accendi(); };
  const accendi = () => piana.querySelectorAll('path').forEach(p => p.classList.toggle('on', p.dataset.comune ? p.dataset.comune === comune : p.dataset.sigla === prov));

  /* ---------- Scelte ---------- */
  const mostra = () => { if (stanza) { stanza.scena.provincia(prov); stanza.scena.scegli(comune); stanza.aggiorna(); } accendi(); };
  const vai = async (s, c = null, scritto = '') => {
    prov = s; comune = c; const io = ++giro; racconta(scritto); mostra(); if (!s) { disegna(null); return; }
    try { const d = await file(s); if (io !== giro) return; disegna(d); if (stanza) { stanza.scena.apri(d); stanza.scena.scegli(comune); stanza.aggiorna(); stanza.aggiorna(); } }
    catch (e) { if (io === giro && !comune) frase.textContent = 'I comuni non si caricano: scrivi il tuo qui sopra e continua lo stesso.'; }
  };
  const scegliComune = (c, scritto = '') => { comune = c; racconta(scritto); mostra(); };
  const tocca = id => { chiudi(); scelte++; if (prov && !province.has(id)) { campo.value = id; scegliComune(id); } else if (!prov && province.has(id)) { campo.value = ''; vai(id); } };
  /* Da tastiera il cursore torna sul campo; col dito no, si aprirebbe la tastiera del telefono */
  indietro.addEventListener('click', e => { scelte++; campo.value = ''; vai(null); if (!e.detail) campo.focus({ preventScroll: true }); });
  piana.addEventListener('click', e => { const p = e.target.closest('path'); if (p) tocca(p.dataset.comune || p.dataset.sigla); });

  /* ---------- Cerca mentre scrivi ---------- */
  const pronto = () => file('comuni').then(d => {
    if (indice) return; const t = []; for (const s in d) for (const n of d[s]) { const [it, ...x] = n.split('/'); t.push({ n: it, s, k: liscia(it), x: x[0] || '' }); if (x[0]) t.push({ n: it, s, k: liscia(x[0]), x: x[0] }); }
    for (const a in altri) t.push({ n: altri[a], s: 'AR', k: liscia(a), scritto: a }); indice = t;
  });
  /* Prima il nome esatto, poi chi comincia così, poi chi ha una parola che comincia così; i nomi corti prima */
  const cerca = q => { q = liscia(q); if (!indice || q.length < 2) return []; const visti = new Set(), a = [], b = [], c = [], pq = corta(q).split(' '); for (const v of indice) { const i = v.k.indexOf(q); if (i === 0) a.push(v); else if (i > 0 && v.k[i - 1] === ' ') b.push(v); else if (pq.length > 1) { const pv = v.k.split(' '); if (pq.every(p => pv.some(w => w.startsWith(p)))) c.push(v); } } const ord = (x, y) => (y.k === q) - (x.k === q) || x.k.length - y.k.length || x.k.localeCompare(y.k); return [...a.sort(ord), ...b.sort(ord), ...c.sort(ord)].filter(v => { const k = v.n + v.s; if (visti.has(k)) return false; visti.add(k); return true; }).slice(0, 6); };
  const chiudi = () => { lista.hidden = true; su = -1; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant'); };
  const segna = i => { su = i; [...lista.children].forEach((l, k) => l.setAttribute('aria-selected', k === i)); if (i >= 0) campo.setAttribute('aria-activedescendant', 'm-voce-' + i); else campo.removeAttribute('aria-activedescendant'); };
  const apriLista = () => { voci = cerca(campo.value); if (!voci.length) { chiudi(); return; } lista.replaceChildren(...voci.map((v, i) => { const l = document.createElement('li'), p = document.createElement('span'); l.id = 'm-voce-' + i; l.setAttribute('role', 'option'); l.append(v.scritto ? `${v.scritto} (${v.n})` : v.x ? `${v.n} / ${v.x}` : v.n); p.textContent = province.get(v.s).dataset.nome; l.append(p); return l; })); lista.hidden = false; campo.setAttribute('aria-expanded', 'true'); segna(-1); };
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prendi = v => { scelte++; campo.value = ultimo = v.scritto || v.n; chiudi(); if (matchMedia('(max-width:1060px)').matches && document.activeElement === campo) { campo.blur(); palco.parentElement.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' }); } if (v.s === prov) scegliComune(v.n, v.scritto); else vai(v.s, v.n, v.scritto); };
  /* Invio sceglie il primo della lista (se due comuni si chiamano uguale la lista resta aperta). Uscendo dal campo: se il nome è di un comune solo si va lì, altrimenti lo teniamo scritto com'è */
  const conferma = async () => { const s = campo.value.trim(); if (!s) { if (comune || !avanti.hidden) { comune = null; racconta(''); mostra(); } return; } if (s === comune || s === ultimo && comune) return; const io = ++scelte; try { await pronto(); } catch (e) { } if (io !== scelte) return; const k = liscia(s), precisi = (indice || []).filter(v => v.k === k), uguali = precisi.length ? precisi : (indice || []).filter(v => corta(v.k) === corta(k)); const v = uguali.find(x => x.s === prov) || uguali[0]; if (v) prendi(v); else { chiudi(); comune = null; racconta(s); mostra(); } };
  for (const [a, v] of [['role', 'combobox'], ['aria-autocomplete', 'list'], ['aria-expanded', 'false'], ['aria-controls', 'm-lista']]) campo.setAttribute(a, v);
  campo.addEventListener('focus', () => pronto().catch(() => { }));
  campo.addEventListener('input', () => { if (indice) apriLista(); else pronto().then(apriLista).catch(() => { }); });
  campo.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (lista.hidden) apriLista(); if (!voci.length || lista.hidden) return; e.preventDefault(); segna((su + (e.key === 'ArrowDown' ? 1 : -1) + voci.length + (su < 0 && e.key === 'ArrowUp' ? 1 : 0)) % voci.length); }
    else if (e.key === 'Enter') { e.preventDefault(); if (!lista.hidden && su >= 0) prendi(voci[su]); else if (!lista.hidden) { if (voci[1] && voci[1].k === voci[0].k) segna(0); else prendi(voci[0]); } else conferma(); }
    else if (e.key === 'Escape' && !lista.hidden) { e.preventDefault(); chiudi(); }
  });
  /* pointerdown e non click: il campo perde il cursore prima del click */
  lista.addEventListener('pointerdown', e => e.preventDefault()); lista.addEventListener('click', e => { const l = e.target.closest('li'); if (l) prendi(voci[[...lista.children].indexOf(l)]); });
  campo.addEventListener('blur', () => { chiudi(); conferma(); });

  /* Dopo il salto al modulo il cursore è già sull'indirizzo */
  avanti.addEventListener('click', e => { const v = document.getElementById('v-indirizzo'); if (!v) return; e.preventDefault(); document.getElementById('richiesta').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }); v.focus({ preventScroll: true }); });
  /* Arrivi dalla home con il comune già scritto */
  const q = new URLSearchParams(location.search), dato = q.get('comune'), sigla = q.get('provincia');
  if (dato) { campo.value = dato.slice(0, 80); if (province.has(sigla)) prov = sigla; pronto().catch(() => { }).then(() => { const s = liscia(dato), v = (indice || []).find(x => x.k === s && x.s === sigla) || (indice || []).find(x => x.k === s); prov = null; if (v) prendi(v); else racconta(campo.value); }); if (location.hash === '#richiesta') addEventListener('load', () => setTimeout(() => document.getElementById('v-indirizzo')?.focus({ preventScroll: true }), 60)); }

  if (window.STANZA) STANZA.apri(palco, 'pagine/mappa', { segue: .15 }).then(s => {
    if (!s) return; stanza = s; box.classList.add('tre-d'); palco.addEventListener('spenta', () => { stanza = null; box.classList.remove('tre-d'); });
    s.aggiorna(); if (prov) vai(prov, comune, campo.value !== comune ? campo.value : ''); 
    /* Un tocco sceglie, trascinando si gira la mappa; in verticale la pagina scorre come sempre */
    let giu = null, mosso = 0, gira = 0; const t = s.tela;
    t.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY, g: gira }; mosso = 0; });
    t.addEventListener('pointermove', e => {
      if (giu) { mosso = Math.max(mosso, Math.hypot(e.clientX - giu.x, e.clientY - giu.y)); if (mosso > 7) { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); t.classList.add('gira'); gira = Math.max(-1.1, Math.min(1.1, giu.g - (e.clientX - giu.x) / t.clientWidth * 2.6)); s.v.giro = gira; s.aggiorna(); return; } }
      if (e.pointerType === 'mouse') { const n = s.scena.sotto(s.v); s.scena.punta(n); t.classList.toggle('su', !!n); s.aggiorna(); }
    });
    const lascia = () => { giu = null; t.classList.remove('gira'); };
    t.addEventListener('pointerup', () => { if (giu && mosso <= 7) { const n = s.scena.sotto(s.v); if (n) { s.scena.punta(null); tocca(n); } } lascia(); });
    t.addEventListener('pointercancel', lascia); t.addEventListener('pointerleave', () => { s.scena.punta(null); s.aggiorna(); });
  });
})();
