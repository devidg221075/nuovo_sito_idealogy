/* Wi-Fi aziendale: la stima. Solo conti, niente pagina: com'è fatto ogni piano, quanto segnale fermano i muri, quanti apparati servono e dove.
   È una stima dichiarata come tale nella pagina: i numeri definitivi li dà Idealogy dopo il controllo.
   Da dove vengono i numeri:
   - «area» è la copertura dichiarata dal produttore (controllata a dicembre 2026; marca e modelli stanno solo in lib/apparati.php, che il browser non legge). Su quella si tara la partenza del segnale;
   - quanto ferma ogni tipo di muro (in decibel, a 5 GHz) è il valore medio che si usa in progettazione: un muro vero può fare di più o di meno;
   - persone per apparato (GENTE) è una regola pratica di Idealogy, da rivedere con l'esperienza.
   Misure in metri. Le y crescono verso chi guarda. Un piano: { mq, n, w, d, stanze: [{x,y,w,h}], porte, punti, pc, fumo, radio: [[x,y]], spessi: [[x1,y1,x2,y2]], ap: { tipo, posti: [[x,y]] } se li ha messi una persona } */
'use strict';
window.WIFI = (() => {
  const MURI = { cartongesso: { nome: 'Cartongesso', db: 4 }, mattone: { nome: 'Mattoni', db: 9 }, vetro: { nome: 'Vetro', db: 5 }, pietra: { nome: 'Pietra o muri antichi', db: 18 }, cemento: { nome: 'Cemento armato', db: 22 } };
  const SOFFITTI = { normale: { nome: 'Normale', h: 2.8 }, contro: { nome: 'Controsoffitto', h: 2.7 }, travi: { nome: 'Travi a vista', h: 3.2 }, alto: { nome: 'Alto, oltre 4 metri', h: 6 } };
  const APPARATI = { lite: { nome: 'Da interni', area: 115 }, lr: { nome: 'Potenziato', area: 160 }, fuori: { nome: 'Da esterni', area: 465 } };
  const SPESSO = 18, BUONO = -67, DEBOLE = -75, CADE = 35, GENTE = 35, VICINO = 6, LARGO = 1.2, MAX = 22;
  const lim = (x, a, b) => Math.min(b, Math.max(a, x)), dec = x => Math.round(x * 10) / 10;
  /* Al bordo dell'area dichiarata, con poco più di una parete leggera di mezzo, il segnale è ancora buono */
  const parte = a => BUONO + CADE * Math.log10(Math.hypot(Math.sqrt(a.area / Math.PI), 1.7)) + 5;

  /* Le stanze quando il cliente dà solo metri quadri e numero: corridoio al centro e stanze sui due lati, larghezze diverse */
  const disponi = (mq, n, seme = 1, metri = null) => {
    /* Con i metri di ogni stanza le proporzioni sono quelle vere, e il corridoio si aggiunge */
    if (metri) { n = metri.length; mq = metri.reduce((a, b) => a + b, 0) * (n < 4 ? 1 : 1.18); }
    const forma = lim(1.25 + n * .06, 1.3, 2.6), w = dec(Math.sqrt(mq * forma)), d = dec(mq / w), stanze = [], porte = []; let s = seme * 7919;
    const caso = () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }, fila = (quante, y, h, porta, da = 0) => { const pesi = Array.from({ length: quante }, (_, i) => metri ? metri[da + i] : .78 + caso() * .62), tot = pesi.reduce((a, b) => a + b, 0); let x = 0; pesi.forEach((p, i) => { const l = i === quante - 1 ? w - x : dec(w * p / tot); stanze.push({ x: dec(x), y: dec(y), w: dec(l), h: dec(h) }); if (porta !== null) porte.push([dec(x + l / 2), porta, 0]); x += l; }); };
    if (n < 4) { fila(n, 0, d, null); stanze.slice(1).forEach(r => porte.push([r.x, dec(d * .62), 1])); porte.push([dec(stanze[0].w / 2), d, 0]); }
    else { const c = lim(d * .15, 1.2, 2.2), su = Math.ceil(n / 2), tot = v => v.reduce((a, b) => a + b, 0), h1 = (d - c) * (metri ? lim(tot(metri.slice(0, su)) / tot(metri), .25, .75) : .52); fila(su, 0, h1, dec(h1)); fila(n - su, h1 + c, d - h1 - c, dec(h1 + c), su); }
    return { w, d, stanze, porte, mq: Math.round(mq) };
  };
  /* Quanto è grande quello che c'è: le stanze disegnate, oppure tutto il piano. Mentre si disegna («foglio») conta tutto il foglio */
  const ingombro = p => { if (!p.disegnato || p.foglio || !p.stanze.length) return [0, 0, p.w, p.d]; const X = p.stanze.flatMap(r => [r.x, r.x + r.w]), Y = p.stanze.flatMap(r => [r.y, r.y + r.h]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  const dentro = (p, x, y) => p.disegnato ? p.stanze.some(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) : x >= 0 && y >= 0 && x <= p.w && y <= p.d;

  /* Le pareti da disegnare: i lati delle stanze, uniti quando due stanze hanno lo stesso muro */
  const pareti = p => {
    const righe = {}, metti = (o, q, a, b) => { const k = o + Math.round(q / .3); (righe[k] ||= { o, q, pezzi: [] }).pezzi.push([a, b]); };
    for (const r of p.stanze) { metti('h', r.y, r.x, r.x + r.w); metti('h', r.y + r.h, r.x, r.x + r.w); metti('v', r.x, r.y, r.y + r.h); metti('v', r.x + r.w, r.y, r.y + r.h); }
    if (!p.disegnato) { metti('h', 0, 0, p.w); metti('h', p.d, 0, p.w); metti('v', 0, 0, p.d); metti('v', p.w, 0, p.d); }
    const o = [], [x0, y0, x1, y1] = ingombro(p);
    for (const r of Object.values(righe)) {
      r.pezzi.sort((a, b) => a[0] - b[0]); const uniti = []; for (const [a, b] of r.pezzi) { const u = uniti[uniti.length - 1]; if (u && a <= u[1] + .3) u[1] = Math.max(u[1], b); else uniti.push([a, b]); }
      const fuori = r.o === 'h' ? Math.abs(r.q - y0) < .3 || Math.abs(r.q - y1) < .3 : Math.abs(r.q - x0) < .3 || Math.abs(r.q - x1) < .3;
      for (let [a, b] of uniti) { const buchi = (p.porte || []).filter(q => q[2] === (r.o === 'h' ? 0 : 1) && Math.abs((q[2] ? q[0] : q[1]) - r.q) < .3).map(q => q[2] ? q[1] : q[0]).filter(q => q > a + .5 && q < b - .5).sort((x, y) => x - y); for (const q of buchi) { if (q - .45 - a > .05) o.push({ o: r.o, q: r.q, a, b: q - .45, fuori }); a = q + .45; } if (b - a > .05) o.push({ o: r.o, q: r.q, a, b, fuori }); }
    }
    return o;
  };

  /* Quanto segnale fermano i muri tra due punti. Dal terzo muro in poi contano meno: il segnale passa anche da porte e corridoi */
  const PESO = [1, 1, .8, .6, .5], somma = v => v.reduce((t, x, i) => t + x * (PESO[i] ?? .4), 0);
  const ostacoli = (p, db) => {
    const h = [], v = []; for (const r of p.stanze) { h.push([r.y, r.x, r.x + r.w], [r.y + r.h, r.x, r.x + r.w]); v.push([r.x, r.y, r.y + r.h], [r.x + r.w, r.y, r.y + r.h]); }
    const lato = p.stanze.length ? 0 : Math.sqrt(p.w * p.d / Math.max(1, p.n));
    return (x0, y0, x1, y1) => {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < .05) return 0; const t = [];
      if (lato) { if (p.n > 1) for (let k = lato * .6; k < L; k += lato * 1.25) t.push([k, db]); }
      else { if (Math.abs(dy) > 1e-6) for (const [q, a, b] of h) { const f = (q - y0) / dy; if (f > 0 && f < 1) { const x = x0 + dx * f; if (x >= a && x <= b) t.push([f * L, db]); } } if (Math.abs(dx) > 1e-6) for (const [q, a, b] of v) { const f = (q - x0) / dx; if (f > 0 && f < 1) { const y = y0 + dy * f; if (y >= a && y <= b) t.push([f * L, db]); } } }
      for (const [a, b, c, d] of p.spessi || []) { const ex = c - a, ey = d - b, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) continue; const f = ((a - x0) * ey - (b - y0) * ex) / D, g = ((a - x0) * dy - (b - y0) * dx) / D; if (f > 0 && f < 1 && g >= 0 && g <= 1) t.push([f * L, SPESSO]); }
      if (!t.length) return 0; t.sort((a, b) => a[0] - b[0]); const u = []; let dove = -9; for (const [k, x] of t) { if (k - dove < .35) u[u.length - 1] = Math.max(u[u.length - 1], x); else { u.push(x); dove = k; } } return somma(u);
    };
  };
  const perde = (o, a, b, alto) => CADE * Math.log10(Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1], alto))) + o(a[0], a[1], b[0], b[1]);

  /* Quanti apparati per un piano e dove: si aggiungono uno alla volta dove servono di più, poi si spostano per coprire meglio, poi si prova a farne a meno */
  const piazza = (p, amb, gente, tipo, conto) => {
    const { C, P, M } = conto, nP = P.length, P0 = parte(APPARATI[tipo]), scelti = [], vale = (quali, basta) => { let s = 0, c = 0; for (let i = 0; i < nP; i++) { let m = -200; for (const q of quali) { const x = M[q * nP + i]; if (x > m) m = x; } m += P0; if (m >= BUONO) { c++; s += 1; } s += .18 * lim((m + 80) / 30, 0, 1); } return basta ? c / nP : s; };
    const aggiungi = () => { let meglio = -1, k = -1; for (let q = 0; q < C.length; q++) { if (scelti.includes(q)) continue; const v = vale([...scelti, q]); if (v > meglio) { meglio = v; k = q; } } if (k >= 0) scelti.push(k); return k >= 0; };
    const sposta = quali => { for (let g = 0; g < 2; g++) for (let i = 0; i < quali.length; i++) { let m = vale(quali), k = quali[i]; for (let q = 0; q < C.length; q++) { if (quali.includes(q)) continue; const prova = quali.slice(); prova[i] = q; const v = vale(prova); if (v > m + .01) { m = v; k = q; } } quali[i] = k; } return quali; };
    let prima = 0; while (scelti.length < MAX) { aggiungi(); const c = vale(scelti, true); if (c >= .95 || c - prima < .012 && scelti.length > 1) break; prima = c; }
    sposta(scelti); const ok = Math.min(.95, vale(scelti, true)); while (scelti.length > 1) { let k = 0, m = -1; for (let i = 0; i < scelti.length; i++) { const v = vale(scelti.filter((_, j) => j !== i)); if (v > m) { m = v; k = i; } } const meno = sposta(scelti.filter((_, j) => j !== k)); if (vale(meno, true) < ok - .005) break; scelti.splice(0, scelti.length, ...meno); }
    const minimo = Math.min(MAX, Math.ceil(gente / GENTE)); if (scelti.length < minimo) { while (scelti.length < minimo && aggiungi()); sposta(scelti); }
    return { tipo, ap: scelti.map(q => C[q].map(dec)), copre: vale(scelti, true) };
  };
  const griglia = (p, passo) => { const [x0, y0, x1, y1] = ingombro(p), nx = Math.max(1, Math.round((x1 - x0) / passo)), ny = Math.max(1, Math.round((y1 - y0) / passo)), o = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * (x1 - x0) / nx, y = y0 + (j + .5) * (y1 - y0) / ny; if (dentro(p, x, y)) o.push([x, y]); } return o; };
  const ambiente = S => ({ db: MURI[S.muri].db, alto: SOFFITTI[S.soffitto].h - 1.1 });
  const piano = (p, amb, gente) => {
    const [x0, y0, x1, y1] = ingombro(p), mq = (x1 - x0) * (y1 - y0), P = griglia(p, Math.max(.7, Math.sqrt(mq / 420))), o = ostacoli(p, amb.db); if (!P.length) return { tipo: 'lite', ap: [], copre: 1, vicini: 0 };
    const vicini = ap => ap.filter(q => (p.punti || []).some(k => Math.hypot(k[0] - q[0], k[1] - q[1]) <= VICINO)).length;
    /* Messi a mano: si guarda solo quanto coprono */
    if (p.ap) { const { tipo, posti } = p.ap, P0 = parte(APPARATI[tipo]); return { tipo, ap: posti, mano: true, vicini: vicini(posti), copre: P.filter(q => posti.some(a => P0 - perde(o, a, q, amb.alto) >= BUONO)).length / P.length }; }
    /* Al soffitto non si montano addosso a un sensore o a un altro apparato radio */
    const pieni = [...(p.fumo || []), ...(p.radio || [])], tutti = griglia(p, Math.max(.75, Math.sqrt(mq / 190))), lontani = tutti.filter(c => pieni.every(q => Math.hypot(q[0] - c[0], q[1] - c[1]) >= LARGO)),
      /* …e nemmeno a cavallo di una parete */
      staccati = lontani.filter(([x, y]) => p.stanze.every(r => { const dx = Math.min(Math.abs(x - r.x), Math.abs(x - r.x - r.w)), dy = Math.min(Math.abs(y - r.y), Math.abs(y - r.y - r.h)); return !(dx < .45 && y > r.y - .4 && y < r.y + r.h + .4 || dy < .45 && x > r.x - .4 && x < r.x + r.w + .4); })), C = staccati.length > 3 ? staccati : lontani.length ? lontani : tutti, M = new Float32Array(P.length * C.length);
    C.forEach((c, i) => P.forEach((q, j) => { M[i * P.length + j] = -perde(o, c, q, amb.alto); })); const conto = { C, P, M }, a = piazza(p, amb, gente, 'lite', conto), b = piazza(p, amb, gente, 'lr', conto), r = b.ap.length < a.ap.length || b.ap.length === a.ap.length && a.copre < .93 && b.copre > a.copre + .02 ? b : a;
    return { ...r, vicini: vicini(r.ap) };
  };
  /* Il segnale punto per punto, per colorare il pavimento */
  const mappa = (p, amb, r, n = 72) => { const [x0, y0, x1, y1] = ingombro(p), o = ostacoli(p, amb.db), P0 = parte(APPARATI[r.tipo]), v = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = [x0 + (i + .5) * (x1 - x0) / n, y0 + (j + .5) * (y1 - y0) / n]; let m = -120; for (const a of r.ap) m = Math.max(m, P0 - perde(o, a, q, amb.alto)); v[j * n + i] = dentro(p, ...q) ? m : NaN; } return v; };

  const area = p => p.disegnato ? p.stanze.reduce((t, r) => t + r.w * r.h, 0) : p.mq;
  /* Mette insieme i piani: quanti apparati, di che modello, quanti fuori */
  const riassumi = (S, amb, piani) => {
    const quanti = k => piani.reduce((t, r) => t + (r.tipo === k ? r.ap.length : 0), 0), n = piani.reduce((t, r) => t + r.ap.length, 0);
    return { piani, amb, n, fino: n + Math.max(1, Math.ceil(n * .2)), lite: quanti('lite'), lr: quanti('lr'), fuori: S.fuori ? Math.min(8, Math.ceil(S.fuori / APPARATI.fuori.area)) : 0, vicini: piani.reduce((t, r) => t + r.vicini, 0) };
  };
  return { MURI, SOFFITTI, APPARATI, BUONO, DEBOLE, disponi, ingombro, dentro, pareti, piano, mappa, ambiente, area, riassumi, dec, lim };
})();
