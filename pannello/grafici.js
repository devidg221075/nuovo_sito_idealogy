/* Pannello Idealogy: grafici e pezzetti di pagina. Niente librerie e niente innerHTML con testi arrivati da fuori: ogni nodo si crea con h(). */
'use strict';
window.PN = window.PN || {};
(() => {
  /* h('p.nota', { title: '…', onclick: f }, 'testo', altroNodo) */
  const h = (nome, attr, ...figli) => {
    const [tag, ...classi] = nome.split('.'), e = document.createElement(tag || 'div'); if (classi.length) e.className = classi.join(' ');
    if (attr && (typeof attr !== 'object' || attr instanceof Node || Array.isArray(attr))) { figli.unshift(attr); attr = null; }
    for (const [k, v] of Object.entries(attr || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'files') e[k] = v; else if (k === 'class') e.className += ' ' + v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (const f of figli.flat(9)) if (f !== null && f !== undefined && f !== false && f !== '') e.append(f);
    return e;
  };
  const NS = 'http://www.w3.org/2000/svg', svg = (tag, attr = {}, ...figli) => { const e = document.createElementNS(NS, tag); for (const k in attr) e.setAttribute(k, attr[k]); e.append(...figli.flat()); return e; };

  const DISEGNI = {
    posta: 'M3 6h18v12H3zM3 7l9 6 9-6', grafico: 'M4 20V10M10 20V4M16 20v-8M21 20H3', euro: 'M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9', wifi: 'M12 20v-4M8 20h8M8.5 12.5a5 5 0 0 1 7 0M5.5 9.5a9.2 9.2 0 0 1 13 0M2.5 6.5a13.4 13.4 0 0 1 19 0',
    scudo: 'M12 2.8 20 6v5.6c0 4.6-3.2 8-8 9.6-4.8-1.6-8-5-8-9.6V6zM8.6 12l2.4 2.4 4.6-4.8', megafono: 'M4 10v4h3l8 4.5v-13L7 10zM18.5 9.5a4 4 0 0 1 0 5', pronte: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5', ingranaggio: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3', esci: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9',
    telefono: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z', cerca: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21', piu: 'M12 5v14M5 12h14', indietro: 'M15 5l-7 7 7 7', graffetta: 'M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8',
    x: 'M6 6l12 12M18 6L6 18', nota: 'M5 4h14v11l-5 5H5zM14 20v-5h5', spunta: 'M5 12.5l4.5 4.5L19 7', riapri: 'M4 12a8 8 0 1 1 2.5 5.8M4 12V7M4 12h5', matita: 'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4', cestino: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', scarica: 'M12 4v11M7 11l5 5 5-5M5 20h14', cubo: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  };
  const ico = (nome, m = 20) => svg('svg', { width: m, height: m, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, svg('path', { d: DISEGNI[nome] }));

  const N = new Intl.NumberFormat('it-IT', { useGrouping: 'always' }), n = x => N.format(x), n1 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format;
  const giorno = s => new Date(s.slice(0, 10) + 'T12:00:00'), data = (s, o = { day: 'numeric', month: 'short' }) => giorno(s).toLocaleDateString('it-IT', o), ora = s => s.slice(11, 16);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const quando = s => { const d = Math.round((giorno(PN.oggi || iso(new Date())) - giorno(s)) / 864e5); return d === 0 ? 'oggi, ' + ora(s) : d === 1 ? 'ieri, ' + ora(s) : data(s, giorno(s).getFullYear() === new Date().getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }); };

  /* I cinque puntini: quanti giorni lavorativi restano */
  const restano = r => r.stato === 'chiusa' || r.stato === 'spam' ? r.stato : r.stato === 'risposta' ? 'risposta' : r.restano < 0 ? `scaduta da ${-r.restano} ${r.restano === -1 ? 'giorno' : 'giorni'}` : r.restano === 0 ? 'scade oggi' : `${r.restano} ${r.restano === 1 ? 'giorno' : 'giorni'}`;
  const puntini = r => h('span.gg', { class: r.stato !== 'aperta' ? 'ok' : r.restano < 0 ? 'no' : '', 'aria-hidden': 'true' }, Array.from({ length: 5 }, (_, i) => h('i', { class: r.stato === 'aperta' && i < r.restano ? 'si' : '' })));

  /* Una barra per giorno (o settimana, o mese). Una sola tinta: è una sola cosa. Col mouse, col dito o con la tastiera si leggono i numeri */
  const barre = (voci, { detto, alto = 230 }) => {
    const box = h('div.graf', { style: `min-height:${alto}px` }), fumo = h('div.fumetto', { hidden: true }), sotto = 26, sx = 40, H = alto, max = Math.max(1, ...voci.map(v => v.v)), p10 = 10 ** Math.floor(Math.log10(max / 3 || 1)), passo = Math.max(1, [1, 2, 5, 10].map(k => k * p10).find(k => max / k <= 4) || p10 * 10), cima = Math.ceil(max / passo) * passo, y = v => 10 + (H - sotto - 10) * (1 - v / cima);
    let L = 0, su = -1, b = [], largo = 1;
    const mostra = i => { if (i === su) return; b[su]?.classList.remove('su'); su = i; if (i < 0) { fumo.hidden = true; return; } b[i].classList.add('su'); const v = voci[i]; fumo.replaceChildren(h('b', v.nome), ...v.righe.flatMap(r => [r, h('br')]).slice(0, -1)); fumo.hidden = false; const m = Math.min(L / 2, fumo.offsetWidth / 2); fumo.style.left = `${Math.min(L - m, Math.max(m, sx + (i + .5) * largo))}px`; fumo.style.top = `${y(v.v) - 8}px`; };
    const disegna = () => {
      const s = svg('svg', { viewBox: `0 0 ${L} ${H}`, height: H, role: 'img', 'aria-label': detto }); largo = (L - sx) / voci.length; su = -1; fumo.hidden = true;
      for (let v = 0; v <= cima; v += passo) { s.append(svg('line', { class: 'gr', x1: sx, x2: L, y1: y(v), y2: y(v) })); const t = svg('text', { x: sx - 10, y: y(v) + 4, 'text-anchor': 'end' }); t.textContent = n(v); s.append(t); }
      const ogni = Math.max(1, Math.ceil(voci.length / Math.max(2, Math.floor((L - sx) / 74)))); b = voci.map((v, i) => {
        const x = sx + i * largo, w = Math.min(38, Math.max(2, largo * .72)), a = y(v.v), r = Math.min(4, w / 2, H - sotto - a), bx = x + (largo - w) / 2;
        const p = svg('path', { class: 'ba', d: v.v ? `M${bx} ${H - sotto}V${a + r}Q${bx} ${a} ${bx + r} ${a}H${bx + w - r}Q${bx + w} ${a} ${bx + w} ${a + r}V${H - sotto}Z` : '' }); s.append(p);
        if (i % ogni === 0) { const t = svg('text', { x: x + largo / 2, y: H - 6, 'text-anchor': 'middle' }); t.textContent = v.sotto; s.append(t); } return p;
      });
      const area = svg('rect', { class: 'area', x: sx, y: 0, width: L - sx, height: H, tabindex: 0, role: 'img', 'aria-label': 'Usa le frecce per leggere i numeri uno per uno' }), dove = e => mostra(Math.min(voci.length - 1, Math.max(0, Math.floor((e.clientX - s.getBoundingClientRect().left - sx) / largo))));
      area.addEventListener('pointermove', dove); area.addEventListener('pointerdown', dove); area.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mostra(-1); }); area.addEventListener('blur', () => mostra(-1)); area.addEventListener('focus', () => { if (area.matches(':focus-visible')) mostra(voci.length - 1); });
      area.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); mostra(Math.min(voci.length - 1, Math.max(0, (su < 0 ? voci.length : su) + (e.key === 'ArrowLeft' ? -1 : 1)))); } });
      s.append(area); box.replaceChildren(s, fumo);
    };
    /* Si ridisegna alla larghezza vera: le scritte restano leggibili anche sul telefono */
    new ResizeObserver(() => { const w = Math.round(box.clientWidth); if (w && w !== L) { L = w; disegna(); } }).observe(box); return box;
  };
  /* Elenco con barra dietro: [nome, valore, dettaglio facoltativo] */
  const elenco = (righe, { quante = 8, vuoto = 'Ancora niente in questo periodo.', totale } = {}) => {
    if (!righe.length) return h('p.vuoto-qui', vuoto);
    const max = Math.max(...righe.map(r => r[1])), tot = totale || righe.reduce((t, r) => t + r[1], 0), ul = h('ul.barre'), metti = r => ul.append(h('li', h('i', { style: `width:${Math.max(1.5, r[1] / max * 100)}%` }), h('span', { title: r[0] }, r[0], r[2] ? h('small', r[2]) : ''), h('b', n(r[1]), h('small', ` ${tot ? Math.round(r[1] / tot * 100) : 0}%`))));
    righe.slice(0, quante).forEach(metti); if (righe.length <= quante) return ul;
    const b = h('button.come-link.piu', { type: 'button', onclick: () => { righe.slice(quante).forEach(metti); b.remove(); } }, `Mostra tutte (${righe.length})`); return h('div', ul, b);
  };
  Object.assign(PN, { h, svg, ico, n, n1, data, ora, iso, giorno, quando, restano, puntini, barre, elenco });
})();
