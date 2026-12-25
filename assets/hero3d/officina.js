/* Officina 3D delle pagine interne: oggetti smussati, ombre morbide, riflessi sul pavimento, vetro, schermi con testi veri e fili di luce.
   Ogni pagina ha la sua scena in pagine/<nome>.js, scritta con i pezzi di pezzi.js:
   HERO.scene.nome = gl => HERO.officina(gl, o => { …costruisce…; return t => { …anima… }; }, { opzioni }); */
'use strict';
(() => {
  const { V, lim, rnd } = HERO, TAU = Math.PI * 2;
  /* Tempi: esce veloce e si posa piano; «molla» supera di poco e torna */
  HERO.posa = (x, a = 0, b = 1) => { const t = lim((x - a) / (b - a)); return 1 - (1 - t) ** 4; };
  HERO.molla = (x, a = 0, b = 1) => { const t = lim((x - a) / (b - a)) - 1; return 1 + 2.2 * t ** 3 + 1.2 * t ** 2; };
  const colori = {}; HERO.tinta = h => colori[h] ||= (h.length === 4 && (h = h.replace(/\w/g, '$&$&')), [1, 3, 5]).map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
  /* Colori del marchio per i materiali */
  HERO.C = { notte: '#101840', scuro: '#1C2760', medio: '#2B3C92', blu: '#3D6BF5', chiaro: '#7F98F5', pallido: '#C5D0FF', bianco: '#F3F5FF', sole: '#F2C94C', ambra: '#E0A92E', verde: '#22A559', rosso: '#D9402F', nero: '#070B22' };

  class Nodo {
    constructor(d) { this.p = [0, 0, 0]; this.r = [0, 0, 0]; this.s = 1; this.figli = []; this.visto = true; if (d) Object.assign(this, d); }
    metti(x, y, z) { this.p = [x, y, z]; return this; }
    ruota(x, y, z) { this.r = [x, y, z]; return this; }
    scala(s) { this.s = s; return this; }
    mette(...n) { for (const x of n.flat(9)) if (x) this.figli.push(x); return this; }
    /* Compare al secondo t0, arrivando da un punto spostato di «da» */
    nasce(t0, dur = .8, da = [0, -.25, 0]) { this.nato = { t0, dur, da }; return this; }
    tutti(f) { f(this); for (const x of this.figli) x.tutti(f); return this; }
  }

  /* ---------- Forme ---------- */
  const indicizza = (P, M, I) => [new Float32Array(P), M, new Uint32Array(I)];
  /* Scatola smussata: ogni punto sa a quale spigolo appartiene, così lo smusso resta uguale a ogni misura */
  const scatola = () => {
    const n = 5, P = [], I = [], righe = []; let k = 0;
    for (let h = 0; h < 2; h++) for (let i = 0; i <= n; i++) {
      const f = (h ? 0 : -Math.PI / 2) + i / n * Math.PI / 2, riga = []; righe.push(riga);
      for (let q = 0; q < 4; q++) for (let j = 0; j <= n; j++) { const a = (q + j / n) * Math.PI / 2, m = (q + .5) * Math.PI / 2; P.push(Math.sign(Math.cos(m)), h ? 1 : -1, Math.sign(Math.sin(m)), Math.cos(f) * Math.cos(a), Math.sin(f), Math.cos(f) * Math.sin(a), 0, 0); riga.push(k++); }
    }
    for (let i = 0; i < righe.length - 1; i++) for (let j = 0; j < righe[0].length; j++) { const l = righe[0].length, a = righe[i][j], b = righe[i][(j + 1) % l], c = righe[i + 1][j], d = righe[i + 1][(j + 1) % l]; I.push(a, c, b, b, c, d); }
    const u = righe[righe.length - 1], g = righe[0], s = n + 1; I.push(u[0], u[2 * s], u[s], u[0], u[3 * s], u[2 * s], g[0], g[s], g[2 * s], g[0], g[2 * s], g[3 * s]);
    return indicizza(P, [3, 3, 2], I);
  };
  /* Lastra: rettangolo con gli angoli tondi e uno spessore, per schermi, cartellini, tasti */
  const lastra = () => {
    const n = 9, m = 4, P = [], I = [], prof = []; for (let i = 0; i <= m; i++) prof.push([-1, -Math.PI / 2 + i / m * Math.PI / 2]); for (let i = 0; i <= m; i++) prof.push([1, i / m * Math.PI / 2]);
    const giro = 4 * (n + 1); for (const [z, f] of prof) for (let q = 0; q < 4; q++) for (let j = 0; j <= n; j++) { const a = (q + j / n) * Math.PI / 2, k = (q + .5) * Math.PI / 2; P.push(Math.sign(Math.cos(k)), Math.sign(Math.sin(k)), z, Math.cos(f) * Math.cos(a), Math.cos(f) * Math.sin(a), Math.sin(f), Math.cos(a), Math.sin(a)); }
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < giro; j++) { const a = i * giro + j, b = i * giro + (j + 1) % giro; I.push(a, b, a + giro, b, b + giro, a + giro); }
    const u = (prof.length - 1) * giro; for (let j = 1; j < giro - 1; j++) I.push(u, u + j, u + j + 1, 0, j + 1, j); return indicizza(P, [3, 3, 2], I);
  };
  /* Cilindro smussato (anche cono, sfera, disco) */
  const tornio = () => {
    const n = 9, S = 56, P = [], I = [], prof = [[-1, 0, -1, 0]];
    for (let i = 0; i <= n; i++) { const f = -Math.PI / 2 + i / n * Math.PI / 2; prof.push([-1, Math.cos(f), Math.sin(f), 1]); } for (let i = 0; i <= n; i++) { const f = i / n * Math.PI / 2; prof.push([1, Math.cos(f), Math.sin(f), 1]); } prof.push([1, 0, 1, 0]);
    for (const [sy, nr, ny, q] of prof) for (let j = 0; j <= S; j++) { const a = j / S * TAU; P.push(Math.cos(a), Math.sin(a), sy, nr, ny, q, 0, 0); }
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, c = a + S + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
    return indicizza(P, [3, 3, 2], I);
  };
  /* Curva morbida che passa per i punti dati */
  HERO.curva = (g, n = 16) => { const o = []; for (let i = 0; i < g.length - 1; i++) { const a = g[Math.max(0, i - 1)], b = g[i], c = g[i + 1], d = g[Math.min(g.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(g[g.length - 1].slice()); return o; };
  const tubo = (via, raggio, lati = 12, chiuso = false) => {
    const P = [], I = [], n = via.length; let s = 0, su = [0, 1, 0]; const R = typeof raggio === 'function' ? raggio : () => raggio;
    let tot = 0; for (let i = 1; i < n; i++) tot += Math.hypot(...V.sub(via[i], via[i - 1]));
    for (let i = 0; i < n; i++) {
      const a = via[chiuso ? (i - 1 + n - 1) % (n - 1) : Math.max(0, i - 1)], b = via[chiuso ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1)], t = V.norm(V.sub(b, a)); if (Math.abs(V.dot(su, t)) > .95) su = Math.abs(t[0]) < .8 ? [1, 0, 0] : [0, 0, 1];
      const x = V.norm(V.cross(t, su)), y = V.cross(x, t); su = y; if (i) s += Math.hypot(...V.sub(via[i], via[i - 1])); const r = R(tot ? s / tot : 0);
      for (let j = 0; j <= lati; j++) { const f = j / lati * TAU, N = [0, 1, 2].map(k => x[k] * Math.cos(f) + y[k] * Math.sin(f)); P.push(...via[i].map((v, k) => v + N[k] * r), ...N, s, j / lati); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < lati; j++) { const a = i * (lati + 1) + j, c = a + lati + 1; I.push(a, a + 1, c, a + 1, c + 1, c); }
    if (!chiuso) for (const [i, v] of [[0, -1], [n - 1, 1]]) { const k = P.length / 8, a = via[Math.max(0, i - 1)], b = via[Math.min(n - 1, i + 1)], t = V.norm(V.sub(b, a)).map(q => q * v); P.push(...via[i], ...t, i ? s : 0, 0); for (let j = 0; j <= lati; j++) { const q = (i * (lati + 1) + j) * 8; P.push(P[q], P[q + 1], P[q + 2], ...t, i ? s : 0, 0); if (j) I.push(k, k + j, k + j + 1); } }
    return [...indicizza(P, [3, 3, 2], I), s];
  };
  /* Dal tracciato di un disegno SVG ai punti del contorno */
  HERO.sagoma = (d, { w = 1, n = 120, cx = null, cy = null } = {}) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(), o = []; for (let i = 0; i < n; i++) { const q = p.getPointAtLength(L * i / n); o.push([q.x, q.y]); }
    const x = o.map(q => q[0]), y = o.map(q => q[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y), k = w / (x1 - x0), X = cx ?? (x0 + x1) / 2, Y = cy ?? (y0 + y1) / 2; return o.map(q => [(q[0] - X) * k, (Y - q[1]) * k]);
  };
  const area = c => { let s = 0; for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const triangola = c => {
    const I = [], v = c.map((_, i) => i), croce = (a, b, d) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); let giri = 0;
    while (v.length > 3 && giri++ < 9000) { let ok = false; for (let i = 0; i < v.length; i++) { const p = v[(i + v.length - 1) % v.length], q = v[i], r = v[(i + 1) % v.length], a = c[p], b = c[q], d = c[r]; if (croce(a, b, d) <= 1e-10) continue; const pari = (e, f) => Math.abs(e[0] - f[0]) + Math.abs(e[1] - f[1]) < 1e-7; if (v.some(k => { const e = c[k]; return !pari(e, a) && !pari(e, b) && !pari(e, d) && croce(a, b, e) > -1e-10 && croce(b, d, e) > -1e-10 && croce(d, a, e) > -1e-10; })) continue; I.push(p, q, r); v.splice(i, 1); ok = true; break; } if (!ok) { v.splice(0, 1); } }
    if (v.length === 3) I.push(...v); return I;
  };
  /* Sagoma con spessore e bordo smussato; «fori» sono contorni interni */
  const estruso = (contorno, sp, sm, fori = []) => {
    const X = contorno.map(p => p[0]), Y = contorno.map(p => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), lx = Math.max(...X) - x0, ly = Math.max(...Y) - y0, uv = (x, y) => [(x - x0) / lx, (y - y0) / ly];
    const P = [], I = [], anelli = [contorno, ...fori].map((c, i) => (area(c) > 0) === (i === 0) ? c : c.slice().reverse()), dentro = [];
    for (const c of anelli) {
      const n = c.length, nn = c.map((p, i) => { const a = c[(i + n - 1) % n], b = c[(i + 1) % n], f = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; }; return [f(a, p), f(p, b)]; });
      const mm = nn.map(([a, b]) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1, k = Math.min(1.6, 1 / Math.max(.4, (a[0] * x + a[1] * y) / l)); return [x / l, y / l, k]; });
      const S = 4, prof = []; for (let i = 0; i <= S; i++) { const f = i / S * Math.PI / 2; prof.push([Math.sin(f), Math.cos(f), 1]); } for (let i = 0; i <= S; i++) { const f = i / S * Math.PI / 2; prof.push([Math.cos(f), Math.sin(f), -1]); }
      /* prof: quanto sporge di lato, quanto guarda avanti, lato davanti o dietro */
      const base = P.length / 8, spigolo = nn.map(([a, b]) => a[0] * b[0] + a[1] * b[1] < .72);
      for (const [lato, av, z] of prof) for (let i = 0; i < n; i++) for (let q = 0; q < 2; q++) { const N = spigolo[i] ? nn[i][q] : mm[i], M = mm[i]; const x = c[i][0] - M[0] * M[2] * sm * (1 - lato), y = c[i][1] - M[1] * M[2] * sm * (1 - lato); P.push(x, y, z * (sp / 2 - sm + sm * av), N[0] * lato, N[1] * lato, z * av, ...uv(x, y)); }
      for (let r = 0; r < prof.length - 1; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = base + (r * n + i) * 2 + 1, b = base + (r * n + j) * 2, e = a + n * 2, f = b + n * 2; I.push(a, e, b, b, e, f); }
      dentro.push(c.map((p, i) => [p[0] - mm[i][0] * mm[i][2] * sm, p[1] - mm[i][1] * mm[i][2] * sm]));
    }
    /* I fori si collegano al bordo con un taglio, poi si divide in triangoli */
    let c = dentro[0].slice(); for (const f of dentro.slice(1)) { let m = [1e9, 0, 0]; c.forEach((a, i) => f.forEach((b, j) => { const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (d < m[0]) m = [d, i, j]; })); c = [...c.slice(0, m[1] + 1), ...f.slice(m[2]), ...f.slice(0, m[2] + 1), ...c.slice(m[1])]; }
    const T = triangola(c); for (const z of [1, -1]) { const b = P.length / 8; for (const p of c) P.push(p[0], p[1], z * sp / 2, 0, 0, z, ...uv(p[0], p[1])); for (let i = 0; i < T.length; i += 3) z > 0 ? I.push(b + T[i], b + T[i + 1], b + T[i + 2]) : I.push(b + T[i], b + T[i + 2], b + T[i + 1]); }
    return indicizza(P, [3, 3, 2], I);
  };
  /* Tanti blocchi in un pezzo solo, appoggiati a terra e senza la faccia di sotto (la mappa d'Italia): [{ c: contorno, fori, h: altezza, sm: smusso }].
     Lo smusso si stringe da solo dove il bordo è frastagliato; se il disegno si accavalla lo stesso si riprova più stretto. «gonfia» allarga un filo il contorno */
  const blocco = ({ c, h, sm, fori = [] }, gonfia, P, I) => {
    const giri = [c, ...fori].map((a, i) => (area(a) > 0) === (i === 0) ? a : a.slice().reverse()).map(a => { const n = a.length, lati = a.map((p, i) => { const q = a[(i + 1) % n], x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1e-9; return [y / l, -x / l, l]; }); return { a, n, lati, m: a.map((_, i) => { const u = lati[(i + n - 1) % n], v = lati[i], x = u[0] + v[0], y = u[1] + v[1], l = Math.hypot(x, y) || 1, k = Math.min(1.6, 1 / Math.max(.4, (u[0] * x + u[1] * y) / l)); return [x / l, y / l, k, Math.min(1, .42 * Math.min(u[2], v[2]) / (sm * k)), u[0] * v[0] + u[1] * v[1] < .72]; }) }; });
    const spinto = (g, d) => g.a.map((p, i) => { const m = g.m[i], q = m[2] * (gonfia - d * m[3]); return [p[0] + m[0] * q, p[1] + m[1] * q]; });
    const chiudi = d => { const L = giri.map(g => spinto(g, d)); let t = L[0].slice(), vera = Math.abs(area(L[0])); for (const f of L.slice(1)) { vera -= Math.abs(area(f)); let m = [1e9, 0, 0]; t.forEach((a, i) => f.forEach((b, j) => { const e = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (e < m[0]) m = [e, i, j]; })); t = [...t.slice(0, m[1] + 1), ...f.slice(m[2]), ...f.slice(0, m[2] + 1), ...t.slice(m[1])]; } const T = triangola(t); let somma = 0; for (let i = 0; i < T.length; i += 3) somma += Math.abs(area([t[T[i]], t[T[i + 1]], t[T[i + 2]]])); return { t, T, male: Math.abs(somma / (vera || 1) - 1) }; };
    let quanto = 1, su = chiudi(sm); for (const q of [.5, .2, 0]) { if (su.male < .01) break; const x = chiudi(sm * q); if (x.male < su.male) { su = x; quanto = q; } }
    for (const g of giri) {
      const base = P.length / 8, righe = [[0, 1, 1], [.707, .707, 1], [1, 0, 1], [1, 0, 0]];
      for (const [lato, av, alto] of righe) { const L = spinto(g, sm * quanto * (1 - lato)); for (let i = 0; i < g.n; i++) for (let q = 0; q < 2; q++) { const m = g.m[i], N = m[4] ? g.lati[q ? i : (i + g.n - 1) % g.n] : m; P.push(L[i][0], L[i][1], alto ? h - sm * quanto * (1 - av) : 0, N[0] * lato, N[1] * lato, av, 0, 0); } }
      for (let r = 0; r < righe.length - 1; r++) for (let i = 0; i < g.n; i++) { const j = (i + 1) % g.n, a = base + (r * g.n + i) * 2 + 1, b = base + (r * g.n + j) * 2, e = a + g.n * 2, f = b + g.n * 2; I.push(a, e, b, b, e, f); }
    }
    const b = P.length / 8; for (const p of su.t) P.push(p[0], p[1], h, 0, 0, 1, 0, 0); for (const i of su.T) I.push(b + i);
    return su.male;
  };
  /* Dai disegni della pagina alle forme: tracciato SVG (in movimenti relativi, chiuso con z) → contorni con i loro buchi, grande S volte; «dentro» dice se un punto sta nel contorno */
  HERO.contorni = (d, cx, cy, S) => { const L = []; let segno = 0; for (const s of d.split('z')) { if (!s) continue; const n = s.match(/-?\d+/g).map(Number), a = []; let x = n[0], y = n[1], ar = 0; a.push([(x - cx) * S, (cy - y) * S]); for (let i = 2; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; a.push([(x - cx) * S, (cy - y) * S]); } a.forEach((p, i) => { const q = a[(i + 1) % a.length]; ar += p[0] * q[1] - q[0] * p[1]; }); segno ||= Math.sign(ar); if (Math.sign(ar) === segno || !L.length) L.push({ c: a, fori: [], area: Math.abs(ar) / 2 }); else L[L.length - 1].fori.push(a); } return L; };
  HERO.dentro = (x, y, a) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) c = !c; return c; };
  const mosaico = (pezzi, { gonfia = 0 } = {}) => { const P = [], I = []; for (const p of pezzi) blocco(p, gonfia, P, I); return indicizza(P, [3, 3, 2], I); };
  HERO.blocco = blocco; /* per le prove */
  /* Solido di rivoluzione: il profilo [raggio, altezza] gira attorno all'asse */
  const rivolto = prof => { const P = [], I = [], S = 56, n = prof.length; for (let i = 0; i < n; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; for (let j = 0; j <= S; j++) { const f = j / S * TAU, c = Math.cos(f), s = Math.sin(f); P.push(prof[i][0] * c, prof[i][1], prof[i][0] * s, y / l * c, -x / l, y / l * s, 0, 0); } } for (let i = 0; i < n - 1; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, c = a + S + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } return indicizza(P, [3, 3, 2], I); };
  /* Corpo scolpito: dal centro si va in ogni direzione fino alla superficie descritta da «d» (distanza) */
  const scolpito = (d, centro, rmax, n) => {
    const P = [], I = [], A = n * 2, e = .004;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= A; j++) { const f = -Math.PI / 2 + i / n * Math.PI, a = j / A * TAU, u = [Math.cos(f) * Math.cos(a), Math.sin(f), Math.cos(f) * Math.sin(a)]; let r = rmax; for (let k = 0; k < 60; k++) { const q = d(centro[0] + u[0] * r, centro[1] + u[1] * r, centro[2] + u[2] * r); r -= q * .8; if (Math.abs(q) < .0008 || r < .01) break; } const p = centro.map((c, k) => c + u[k] * r); P.push(...p, ...V.norm([d(p[0] + e, p[1], p[2]) - d(p[0] - e, p[1], p[2]), d(p[0], p[1] + e, p[2]) - d(p[0], p[1] - e, p[2]), d(p[0], p[1], p[2] + e) - d(p[0], p[1], p[2] - e)]), 0, 0); }
    for (let i = 0; i < n; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, c = a + A + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } return indicizza(P, [3, 3, 2], I);
  };

  /* ---------- Colori e luci ---------- */
  const LUCI = `
    uniform vec3 occhio;uniform mat4 vpL;uniform highp sampler2DShadow buia;uniform vec4 lp[6];uniform vec3 lc[6];uniform float ora;
    const vec3 SOLE=vec3(-.507,.676,.535);
    vec3 lin(vec3 c){return pow(c,vec3(2.2));}
    vec3 srg(vec3 c){return pow(max(c,0.),vec3(.4545));}
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float ombra(vec3 p,float r){vec4 q=vpL*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;
      float a=hash(gl_FragCoord.xy)*6.283,o=0.;for(int i=0;i<12;i++){float f=float(i)*2.4+a,g=sqrt((float(i)+.5)/12.)*r;o+=texture(buia,vec3(s.xy+vec2(cos(f),sin(f))*g,s.z-.0025));}return o/12.;}
    /* Lo studio che si specchia negli oggetti: una finestra di luce davanti, una striscia blu dietro, una calda in basso */
    vec3 studio(vec3 d,float r){vec3 c=mix(vec3(.006,.010,.040),vec3(.030,.052,.210),smoothstep(-.7,.9,d.y));
      vec3 z=SOLE,x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);float f=dot(d,z);vec2 q=vec2(dot(d,x),dot(d,y))/max(f,.02);float s=mix(.03,.75,r);
      c+=vec3(.92,.96,1.)*smoothstep(.50+s,.50-s,abs(q.x))*smoothstep(.34+s,.34-s,abs(q.y))*step(.02,f)*mix(2.3,.55,r);
      float b=dot(d,normalize(vec3(.80,.18,-.62)));c+=vec3(.10,.24,1.)*smoothstep(mix(.90,.35,r),1.,b)*mix(2.6,.8,r);
      c+=vec3(1.,.62,.14)*smoothstep(mix(.93,.5,r),1.,dot(d,normalize(vec3(-.86,-.12,-.42))))*mix(1.2,.4,r);return c;}
    vec3 punti(vec3 p,vec3 n,float avvolge){vec3 c=vec3(0);for(int i=0;i<6;i++){vec3 l=lp[i].xyz-p;float d2=dot(l,l);c+=lc[i]*max((dot(n,normalize(l))+avvolge)/(1.+avvolge),0.)/(1.+d2*lp[i].w);}return c;}`;
  const VS = `
    layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 c;layout(location=3) in vec4 A;layout(location=4) in vec4 B;layout(location=5) in vec4 C;layout(location=6) in vec4 S;layout(location=7) in vec4 K;layout(location=8) in vec4 M;layout(location=9) in vec4 T;
    uniform mat4 vp;uniform highp int forma;uniform highp float specchio;out vec3 P,N,Nl;invariant gl_Position;out vec2 U;flat out vec4 k,m,t;
    void main(){vec3 p=a,n=b;U=c;
      if(forma==1){p=a*(S.xyz-S.w)+b*S.w;U=p.xy/(2.*S.xy)+.5;}
      if(forma==2){float y=a.z*(S.y-S.w)+b.y*S.w,q=b.z*(S.x-S.w)+b.x*S.w,f=mix(1.,S.z,y/S.y*.5+.5);p=vec3(a.x*q*f,y,a.y*q*f);n=normalize(vec3(a.x*b.x,b.y+b.x*S.x*(1.-S.z)/(2.*S.y),a.y*b.x));U=vec2(p.x,-p.z)/(2.*S.x)+.5;}
      if(forma==3){float s=min(S.z,min(S.w,.010+.28*S.z)),l=length(b.xy);p=vec3(a.xy*(S.xy-S.w)+c*(S.w-s+s*l),a.z*(S.z-s)+b.z*s);U=p.xy/(2.*S.xy)+.5;}
      Nl=n;vec4 q=vec4(p,1.);P=vec3(dot(A,q),dot(B,q),dot(C,q));N=vec3(dot(A.xyz,n),dot(B.xyz,n),dot(C.xyz,n));k=K;m=M;t=T;vec3 w=P;if(specchio>0.)w.y=-w.y;gl_Position=vp*vec4(w,1.);}`;
  const FS = LUCI + `
    in vec3 P,N,Nl;in vec2 U;flat in vec4 k,m,t;out vec4 o;uniform sampler2D atl;uniform float specchio;uniform highp int vetro,forma;
    void main(){
      if(specchio>0.&&P.y<0.)discard;
      vec3 n=normalize(N),v=normalize(occhio-P);if(dot(n,v)<0.&&vetro==1)n=-n;vec3 base=k.rgb,luce=vec3(0);float r=m.x,met=m.y,op=m.w;int tipo=int(m.z+.5);float opaco=0.;
      if(tipo==1){if(U.x>t.x||U.x<m.w-1.)discard;float f=fract(U.x*t.y-ora*t.z+t.w),q=pow(f,7.);luce=base*k.a*(.22+q*2.6+smoothstep(.12,0.,t.x-U.x)*2.);base*=.3;}
      else if(tipo==2){bool avanti=forma==2?Nl.y>.6:Nl.z>.6;if(avanti){vec4 q=texture(atl,mix(t.xy,t.zw,vec2(U.x,1.-U.y)));vec3 g=lin(q.rgb/max(q.a,.01));base=mix(base,g,q.a);luce=g*q.a*k.a;opaco=q.a*(1.-step(.8,k.a));}}
      else if(tipo==3){vec4 q=texture(atl,mix(t.xy,t.zw,vec2(U.x,1.-U.y)));float a=q.a*op*(Nl.z>.6?1.:0.)*(specchio>0.?.22*exp(-P.y*1.1):1.);if(a<.01)discard;o=vec4(srg(lin(q.rgb/max(q.a,.01))*base*(.9+k.a))*a,a);return;}
      else luce=base*k.a;
      float nv=max(dot(n,v),.001),fr=pow(1.-nv,5.),nl=dot(n,SOLE),om=ombra(P+n*.034,.0065),terra=.45+.55*smoothstep(-.1,1.1,P.y);
      vec3 F0=mix(vec3(.045),base,met),F=F0+(max(vec3(1.-r),F0)-F0)*fr,R=reflect(-v,n);
      vec3 dif=vec3(1.,.985,.95)*1.42*max(nl*.86+.14,0.)*mix(1.,om,smoothstep(-.1,.25,nl));
      dif+=mix(vec3(.020,.032,.115),vec3(.115,.160,.400),n.y*.5+.5)*terra;
      dif+=vec3(.10,.22,.95)*max(dot(n,normalize(vec3(.75,.25,-.61))),0.)*.95;dif+=punti(P,n,.35);
      vec3 h=normalize(SOLE+v);float a=max(r*r,.012),nh=max(dot(n,h),0.),d=nh*nh*(a*a-1.)+1.,sp=a*a/(3.1416*d*d);
      vec3 s=studio(R,r)*F*(.35+.65*terra)*mix(1.,1.5,met)+vec3(1.)*min(sp,14.)*max(nl,0.)*om*F*.55+punti(P,R,0.)*F*.6;s*=1.-.85*opaco;
      vec3 c=base*(1.-met)*dif+s+luce;
      if(vetro==1){float al=clamp(op+fr*.55+max(max(s.r,s.g),s.b)*.35,0.,1.);vec3 g=srg(base*dif*op+s+luce);o=vec4(g*max(al,op)*(specchio>0.?.25*exp(-P.y*1.1):1.),al*(specchio>0.?.25*exp(-P.y*1.1):1.));return;}
      c=srg(c);if(specchio>0.){float q=specchio*exp(-max(P.y,0.)*1.05);o=vec4(c,q);return;}o=vec4(c,op);}`;

  HERO.officina = (gl, monta, opz = {}) => {
    const O = { largo: 3.7, alto: 3, mira: [0, 1.25, 0], giro: -.42, alza: .24, fov: 24, fine: 6, terra: true, bagliore: .55, soglia: .97, dondola: .16, polvere: 1, ombraR: 3.6, tel: 1, ...opz };
    const forme = [], radice = new Nodo(), luci = [], AT = opz.atlante || 2048, atl = document.createElement('canvas'); atl.width = atl.height = AT; const x2 = atl.getContext('2d', { willReadFrequently: false }); let ax = 4, ay = 4, ah = 0;
    const forma = (g, tipo) => {
      const [dati, mis, ind] = g, vao = gl.createVertexArray(), ib = gl.createBuffer(), vb = gl.createBuffer(), eb = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, dati, gl.STATIC_DRAW);
      let q = 0; mis.forEach((m, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, m, gl.FLOAT, false, 32, q * 4); q += m; });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 0; i < 7; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 112, i * 16); gl.vertexAttribDivisor(3 + i, 1); } gl.bindVertexArray(null);
      const f = { vao, ib, vb, eb, n: ind.length, tipo, dati: new Float32Array(28 * 32), pieni: [], vetri: [] }; forme.push(f); return f;
    };
    const FS1 = forma(scatola(), 1), FS2 = forma(tornio(), 2), FS3 = forma(lastra(), 3), gia = {};
    /* Materiale: colore, r = ruvido, m = metallo, e = luce propria, op = trasparenza */
    const pezzo = (f, mis, c = '#ffffff', { r = .38, m = 0, e = 0, op = 1, tipo = 0, t = [0, 0, 0, 0] } = {}) => new Nodo({ f, mis, c: HERO.tinta(c), ru: r, me: m, e, op, tipo, t: t.slice() });
    const o = {
      Nodo, radice, C: HERO.C, rnd: rnd(opz.seme || 7),
      gruppo: (...n) => new Nodo().mette(...n),
      metti: (...n) => { radice.mette(...n); return n[0]; },
      box: (w, h, d, c, q = {}) => pezzo(FS1, [w / 2, h / 2, d / 2, Math.min(q.sm ?? .06, Math.min(w, h, d) / 2)], c, q),
      cil: (r, h, c, q = {}) => pezzo(FS2, [r, h / 2, q.cima ?? 1, Math.min(q.sm ?? .04, h / 2, r)], c, q),
      sfera: (r, c, q = {}) => pezzo(FS2, [r, r, 1, r], c, q),
      tubo: (via, r, c, q = {}) => { const g = tubo(via, r, q.lati, q.chiuso), n = pezzo(forma(g, 0), [1, 1, 1, 0], c, q); n.lungo = g[3]; return n; },
      toro: (R, r, c, q = {}) => { const a0 = q.da ?? 0, a1 = q.a ?? TAU, v = [], k = 72; for (let i = 0; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; v.push([Math.cos(a) * R, Math.sin(a) * R, 0]); } return o.tubo(v, r, c, { lati: 16, chiuso: a1 - a0 > 6.28, ...q }); },
      /* Filo di luce: «arriva» da 0 a 1 lo fa comparire, la luce corre da sola; «lascia» da 0 a 1 lo spegne a partire dalla coda */
      filo: (via, c = HERO.C.sole, { r = .022, e = 2.2, ogni = 1.6, vel = .55, fase = 0, n = 14, liscio = true } = {}) => { const g = o.tubo(liscio ? HERO.curva(via, n) : via, r, c, { lati: 8, e, tipo: 1, t: [99, 1 / ogni, vel, fase] }); g.arriva = k => { g.t[0] = k >= 1 ? 99 : k * g.lungo; g.visto = k > 0; return g; }; g.lascia = k => { g.op = 1 + k * g.lungo; if (k >= 1) g.visto = false; return g; }; g.senzaOmbra = true; return g; },
      estrudi: (s, sp, c, q = {}) => pezzo(q.nome && gia[q.nome] || (gia[q.nome || Symbol()] = forma(estruso(s, sp, q.sm ?? Math.min(.05, sp / 2), q.fori), 0)), [1, 1, 1, 0], c, q),
      mosaico: (pezzi, c, q = {}) => pezzo(forma(mosaico(pezzi, q), 0), [1, 1, 1, 0], c, q),
      /* Butta via le forme fatte apposta (mosaico, filo, tubo) quando non servono più */
      libera: n => n.tutti(x => { const i = forme.indexOf(x.f); if (i < 3 || x.f.tieni) return; forme.splice(i, 1); gl.deleteVertexArray(x.f.vao); for (const b of ['ib', 'vb', 'eb']) gl.deleteBuffer(x.f[b]); }),
      rivolgi: (prof, c, q = {}) => pezzo(forma(rivolto(prof), 0), [1, 1, 1, 0], c, q),
      scolpisci: (d, c, q = {}) => pezzo(q.nome && gia[q.nome] || (gia[q.nome || Symbol()] = forma(scolpito(d, q.centro || [0, 0, 0], q.rmax || 2, q.n || 40), 0)), [1, 1, 1, 0], c, q),
      copia: n => { const k = new Nodo(n); k.p = n.p.slice(); k.r = n.r.slice(); k.figli = n.figli.map(o.copia); if (n.t) k.t = n.t.slice(); if (n.c) k.c = n.c.slice(); return k; },
      /* Riquadro disegnato (testi, icone, schermi): torna le coordinate da dare a uno «schermo» */
      disegno: (w, h, f) => { if (ax + w > AT - 4) { ax = 4; ay += ah + 6; ah = 0; } const X = ax, Y = ay; x2.save(); x2.translate(X, Y); x2.beginPath(); x2.rect(0, 0, w, h); x2.clip(); x2.textBaseline = 'middle'; f(x2, w, h); x2.restore(); ax += w + 6; ah = Math.max(ah, h); return [X / AT, Y / AT, (X + w) / AT, (Y + h) / AT]; },
      lastra: (w, h, d, raggio, c, q = {}) => pezzo(FS3, [w / 2, h / 2, d / 2, Math.min(raggio, w / 2, h / 2)], c, q),
      schermo: (w, h, d, raggio, c, t, q = {}) => o.lastra(w, h, d, raggio, c, { e: .55, r: .3, ...q, tipo: 2, t }),
      /* Scritta sospesa, senza fondo */
      scritta: (w, h, t, q = {}) => { const n = pezzo(FS3, [w / 2, h / 2, .004, .001], q.c || '#ffffff', { op: .999, ...q, tipo: 3, t }); n.senzaOmbra = true; return n; },
      luce: (p, c, forza = 1, cade = 1.4) => { const l = { p: p.slice(), c: HERO.tinta(c), forza, cade }; luci.push(l); return l; }
    };
    HERO.pezzi && HERO.pezzi(o);
    const anima = monta(o) || (() => { });

    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atl); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    { const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); } atl.width = atl.height = 1;
    /* Un riquadro già disegnato si può rifare mentre la scena gira (la piantina e il segnale di pagine/wifi.js) */
    o.ridisegna = (t, f) => { const [X, Y, X1, Y1] = t.map(v => Math.round(v * AT)), c = document.createElement('canvas'), w = c.width = X1 - X, h = c.height = Y1 - Y, x = c.getContext('2d'); x.textBaseline = 'middle'; f(x, w, h); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); };
    const SM = 1024, buia = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, buia); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, buia, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const corpo = HERO.programma(gl, VS, FS), scuro = HERO.programma(gl, VS, 'in vec3 P;in vec2 U;flat in vec4 m,t;uniform float specchio;void main(){if(int(m.z+.5)==1&&U.x>t.x||specchio>0.&&P.y<0.)discard;}');
    const pav = HERO.programma(gl, 'uniform mat4 vp;uniform vec3 c0;out vec3 P;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;P=vec3(p.x*15.+c0.x,0.,p.y*15.+c0.z);gl_Position=vp*vec4(P,1.);}', LUCI + `
      in vec3 P;out vec4 o;uniform vec3 c0;uniform float onda,entra;
      void main(){float d=length((P.xz-c0.xz)*vec2(.92,1.)),via=exp(-d*d*.030)*entra,om=ombra(P,.011);vec2 q=P.xz/.30,f=fract(q)-.5;float px=fwidth(q.x)+fwidth(q.y),g=smoothstep(.075+px*.7,.075-px*.2,length(f));
        float w=exp(-pow((d-onda)*1.5,2.))*step(.01,onda);vec3 c=mix(vec3(.13,.17,.42),vec3(.98,.80,.30),clamp(w*1.2,0.,1.))*g*(.52+w*.9)*via;
        vec3 l=vec3(0);for(int i=0;i<6;i++){vec3 r=lp[i].xyz-P;l+=lc[i]*max(normalize(r).y,0.)/(1.+dot(r,r)*lp[i].w);}c+=srg(l*(.05+g*.55))*via*.75;
        o=vec4(c,(1.-om)*.62*exp(-d*d*.05)*entra);}`);
    const sfondo = HERO.programma(gl, 'out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p*2.-1.;gl_Position=vec4(u,.9999,1.);}', 'in vec2 u;out vec4 o;uniform vec3 c;uniform float asp;void main(){vec2 d=(u-c.xy)*vec2(asp,1.);o=vec4(vec3(.043,.067,.188)+vec3(.085,.15,.50)*exp(-dot(d,d)*.95)*.46*c.z,1.);}');
    const R = rnd(5), pd = []; for (let i = 0; i < 150; i++) pd.push((R() - .5) * 11, R() * 5.4 - .4, -4.2 + R() * 8.6, R(), R(), R()); const polvere = HERO.maglia(gl, new Float32Array(pd), [3, 3]);
    const aria = HERO.programma(gl, `layout(location=0) in vec3 aP;layout(location=1) in vec3 s;uniform mat4 vp;uniform float ora,px,z0;uniform vec3 c0;out vec3 C;out float A;void main(){vec3 p=aP+floor((c0-aP)/11.+.5)*vec3(11.,0.,11.)+vec3(sin(ora*.11+s.x*30.),cos(ora*.13+s.y*30.),sin(ora*.09+s.z*30.))*.4;vec4 c=vp*vec4(p,1.);gl_Position=c;float k=abs(c.w-z0)/z0*4.;float z=2.+k*5.;gl_PointSize=z*px*4.3/c.w;A=.30/(1.+k*k*2.4)*(.6+.4*sin(ora*.7+s.x*40.));C=s.y<.3?vec3(1.,.80,.22):mix(vec3(.24,.40,1.),vec3(.8,.87,1.),s.z*.6);}`,
      'in vec3 C;in float A;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);o=vec4(C*A*smoothstep(1.,.72,d)*(.7+.3*smoothstep(.4,.95,d)),1.);}');
    const vuoto = gl.createVertexArray();

    /* Posizione di ogni pezzo nel mondo, poi i dati vanno alla scheda grafica in un colpo solo */
    const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    const visita = (n, m, t) => {
      if (!n.visto) return; let q = 1, [px, py, pz] = n.p; if (n.nato) { const { t0, dur, da } = n.nato; if (t < t0) return; q = Math.max(.001, HERO.molla(t, t0, t0 + dur)); const e = 1 - HERO.posa(t, t0, t0 + dur); px += da[0] * e; py += da[1] * e; pz += da[2] * e; }
      const cx = Math.cos(n.r[0]), sx = Math.sin(n.r[0]), cy = Math.cos(n.r[1]), sy = Math.sin(n.r[1]), cz = Math.cos(n.r[2]), sz = Math.sin(n.r[2]), s = n.s, a = (s.length ? s[0] : s) * q, b = (s.length ? s[1] : s) * q, c = (s.length ? s[2] : s) * q; if (!a) return;
      const l0 = (cy * cz + sy * sx * sz) * a, l1 = (-cy * sz + sy * sx * cz) * b, l2 = sy * cx * c, l4 = cx * sz * a, l5 = cx * cz * b, l6 = -sx * c, l8 = (-sy * cz + cy * sx * sz) * a, l9 = (sy * sz + cy * sx * cz) * b, l10 = cy * cx * c;
      const w = new Array(12); for (let i = 0; i < 12; i += 4) { const x = m[i], y = m[i + 1], z = m[i + 2]; w[i] = x * l0 + y * l4 + z * l8; w[i + 1] = x * l1 + y * l5 + z * l9; w[i + 2] = x * l2 + y * l6 + z * l10; w[i + 3] = x * px + y * py + z * pz + m[i + 3]; }
      n.w = w; if (n.f) (n.op < 1 ? n.f.vetri : n.f.pieni).push(n); for (const x of n.figli) visita(x, w, t);
    };
    const carica = () => { for (const f of forme) { const L = [...f.pieni, ...f.vetri]; if (!L.length) continue; if (f.dati.length < L.length * 28) f.dati = new Float32Array(L.length * 56); let i = 0; const d = f.dati; for (const n of L) { d.set(n.w, i); d.set(n.mis, i + 12); d.set(n.c, i + 16); d[i + 19] = n.e; d[i + 20] = n.ru; d[i + 21] = n.me; d[i + 22] = n.tipo; d[i + 23] = n.op; d.set(n.t, i + 24); i += 28; } gl.bindBuffer(gl.ARRAY_BUFFER, f.ib); gl.bufferData(gl.ARRAY_BUFFER, d.subarray(0, i), gl.DYNAMIC_DRAW); } };
    const passa = (prog, valori, vetri) => { prog.usa(valori); for (const f of forme) { const n = vetri ? f.vetri.length : f.pieni.length; if (!n || prog === scuro && f.pieni[0].senzaOmbra || valori.specchio && f.pieni[0].senzaSpecchio) continue; gl.bindVertexArray(f.vao); if (vetri) { gl.bindBuffer(gl.ARRAY_BUFFER, f.ib); for (let i = 0; i < 7; i++) gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 112, i * 16 + f.pieni.length * 112); } prog.usa({ forma: f.tipo }); gl.drawElementsInstanced(gl.TRIANGLES, f.n, gl.UNSIGNED_INT, 0, n); if (vetri) for (let i = 0; i < 7; i++) gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 112, i * 16); } };

    /* Da dove si vedono le ombre: segue il punto inquadrato, a scatti di un puntino per non farle tremare */
    const giroS = V.norm([-.507, .676, .535]), S0 = O.ombraR, luceDa = c => { const z = giroS, x = V.norm(V.cross([0, 1, 0], z)), y = V.cross(z, x), D = 9, q = 2 * S0 / SM, m = new Float32Array(16); [x, y].forEach((a, i) => { for (let k = 0; k < 3; k++) m[k * 4 + i] = a[k] / S0; m[12 + i] = -Math.round(V.dot(a, c) / q) * q / S0; }); for (let k = 0; k < 3; k++) m[k * 4 + 2] = -z[k] / D; m[14] = V.dot(z, c) / D; m[15] = 1; return m; }; let vL = luceDa(O.mira);
    const dito = { p: [0, 0, 0], c: HERO.tinta(HERO.C.sole), forza: 0, cade: 1.1 };
    return {
      fine: O.fine,
      disegna(t, vista, post) {
        /* «riprende»: la scena decide a ogni istante dove guarda la camera (per esempio seguendo lo scorrimento) */
        if (opz.riprende) { Object.assign(O, opz.riprende(t, vista)); vL = luceDa(O.mira); }
        const Q = vista.quadro, ora = vista.orologio || t, asp = vista.aspetto, tan = Math.tan(O.fov * Math.PI / 360), h = Q.pieno ? .87 : Math.min(1.02, Q.h * 1.16), w = Q.pieno ? .94 : Math.min(1, Q.w * 1.12);
        const z = Math.max(O.alto / (2 * tan * h), O.largo / (2 * tan * asp * w)) * (Q.pieno ? O.tel : 1) + 1.1, arrivo = 1 - HERO.posa(t, 0, 2.2);
        const g = O.giro + Math.sin(ora * .31) * O.dondola + vista.px * .30 + arrivo * .55, a = Math.max(.02, O.alza + Math.sin(ora * .23 + 1) * .025 + vista.py * .10 + arrivo * .10), M = O.mira;
        const cam = HERO.camera([M[0] + Math.sin(g) * Math.cos(a) * z, M[1] + Math.sin(a) * z, M[2] + Math.cos(g) * Math.cos(a) * z], M, O.fov, asp, Q.pieno ? 0 : Q.x, Q.pieno ? 0 : Q.y, .3, 80);
        for (const f of forme) { f.pieni.length = 0; f.vetri.length = 0; }
        /* Il mouse sul pavimento: ci porta una luce */
        { const nx = (vista.mx - cam.sx) * cam.tan * asp, ny = (vista.my - cam.sy) * cam.tan, d = [0, 1, 2].map(k => cam.x[k] * nx + cam.y[k] * ny - cam.z[k]), k = d[1] < -.02 ? (cam.pos[1] - .5) / -d[1] : z; dito.p = [0, 1, 2].map(i => cam.pos[i] + d[i] * Math.min(k, z * 1.25)); dito.p[1] = Math.max(.35, dito.p[1]); dito.forza = vista.dentro * 1.5; }
        const cz = { t, dt: vista.dt || .016, ora, cam, giro: g, alza: a, tel: Q.pieno && asp < 1.15, mouse: [vista.px, vista.py], dentro: vista.dentro, dito: dito.p, onda: 0 }; anima(t, cz); o.sospesi.forEach((n, i) => o.galleggia(n, ora, i)); visita(radice, I, t); carica();
        const lp = new Float32Array(24), lc = new Float32Array(18);[dito, ...luci].slice(0, 6).forEach((l, i) => { lp.set([...l.p, l.cade], i * 4); lc.set(l.c.map(c => c * l.forza), i * 3); });
        const comuni = { ora, vpL: vL, lp, lc, occhio: cam.pos, buia: 3, atl: 2 };
        gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null);
        passa(scuro, { vp: vL, specchio: 0 });
        post.inizia(); gl.bindTexture(gl.TEXTURE_2D, buia); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex); gl.activeTexture(gl.TEXTURE0);
        gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vuoto); sfondo.usa({ c: [cam.sx, cam.sy + .05, HERO.morbido(t, 0, 1.4)], asp }); gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (O.terra) {
          gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST);
          gl.colorMask(false, false, false, false); passa(scuro, { vp: cam.m, specchio: 1 }); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); passa(corpo, { ...comuni, vp: cam.m, specchio: .30, vetro: 0 }); gl.depthFunc(gl.LESS);
          gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); passa(corpo, { vetro: 1 }, true); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.depthMask(false); gl.bindVertexArray(vuoto); pav.usa({ ...comuni, vp: cam.m, c0: M, onda: cz.onda || Math.max(0, (t - .1) * 3.2 % (t < 4 ? 1e9 : 26)), entra: HERO.morbido(t, 0, 1.2) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
        }
        gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); passa(corpo, { ...comuni, vp: cam.m, specchio: 0, vetro: 0 });
        gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); passa(corpo, { vetro: 1 }, true);
        if (O.polvere) { gl.blendFunc(gl.ONE, gl.ONE); aria.usa({ vp: cam.m, c0: opz.riprende ? M : [0, 0, 0], ora, px: post.h / 300, z0: z }); polvere.disegna(gl.POINTS); } gl.depthMask(true);
        post.finisci({ forza: O.bagliore, soglia: O.soglia, ora, velo: Q.pieno || Q.libero ? [0, .5, .5, 0] : [Math.max(.05, (Q.x + 1) / 2 - Q.w * .95), (Q.x + 1) / 2 - Q.w * .45, .5, .82] });
      }
    };
  };
})();
