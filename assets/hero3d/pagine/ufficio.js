/* Costruiscilo in 3D: ogni scelta fatta nella pagina compare nella stanza. I posti si aggiungono uno per uno, la stanza si allarga e la camera si allontana.
   Espone: imposta(scelte, novita) · indica(id) · gira(dx, dy) · foto(largo, alto) · stato(). È un disegno illustrativo: non è la pianta di un posto vero.
   Le scelte: tipo (studio con la libreria, negozio con merce e scaffali, azienda) · persone, telefoni, sedi (numeri) · centralino, ia, backup, server, casa, cassa, wifi (sì o no). */
'use strict';
HERO.scene.ufficio = gl => {
  const { V, lim, tra, morbido } = HERO, PI = Math.PI, MAX = 30, SEDI = 6, FOV = 26, YS = 1.15, PIANI = [[3, 3], [5, 3], [3, 3], [4, 3], [3, 3], [4, 3]], F = .11, H = 1.30, PX = 1.80, PZ = 2.72;
  const S = { tipo: 'studio', persone: 4, telefoni: 2, sedi: 0, centralino: false, ia: false, backup: false, server: false, casa: false, cassa: false, wifi: false }, DAVANTI = ['cassa', 'ia', 'wifi'];

  /* Tutto si muove con delle molle: si dice dove andare (a) e il valore (x) ci arriva da solo */
  const molle = [], molla = (x = 0, f = 105, z = 12.5) => { const m = { x, v: 0, a: x, f, z }; molle.push(m); return m; }, piana = x => molla(x, 52, 14.4);
  const muovi = dt => { if (!dt) { for (const m of molle) { m.x = m.a; m.v = 0; } return; } const n = Math.ceil(dt / .012), h = dt / n; for (let i = 0; i < n; i++) for (const m of molle) { m.v += ((m.a - m.x) * m.f - m.v * m.z) * h; m.x += m.v * h; } };

  const W = piana(5), D = piana(3.3), ZR = piana(-1), FONDO = piana(0);
  const posti = Array.from({ length: MAX }, () => ({ k: molla(), x: piana(0), z: piana(0), tel: molla(), lato: 1 })), tappeti = Array.from({ length: MAX / 2 }, () => ({ k: piana(0), x: piana(0), z: piana(0) })), righe = [0, 1, 2].map(() => ({ x: piana(0), z: piana(0), k: piana(0) }));
  const cose = {}; for (const id of ['centralino', 'ia', 'backup', 'server', 'casa', 'cassa', 'wifi']) cose[id] = { k: molla(), x: piana(0), da: -99 }; const sedi = Array.from({ length: SEDI }, () => molla());
  const parete = molla(1), negozio = () => S.tipo === 'negozio', fuori = () => negozio() ? .85 : 0; /* i negozi sono più bassi dei palazzi: un po' più in là, o li copre il muro */ const cam = { giro: -.50, alza: .50 }, vuole = { giro: -.50, alza: .50 }; let adesso = 0, passo = 0, posa = 0, mosso = false, indicata = null, ultima = null, quando = -99;

  /* Quante scrivanie in fila e quante file, per ogni numero di isole da due */
  const GRIGLIA = [[1, 1], [2, 1], [3, 1], [2, 2], [3, 2], [3, 2], [4, 2], [4, 2], [3, 3], [5, 2], [4, 3], [4, 3], [5, 3], [5, 3], [5, 3]];
  const pianta = () => {
    const n = Math.min(MAX, Math.max(1, S.persone)), isole = Math.ceil(n / 2), [col, file] = GRIGLIA[isole - 1], dav = DAVANTI.filter(k => S[k]), w = Math.max(col * PX + 1.45, dav.length * 2.05 + .5, 3.5), d = file * PZ + .45 + (dav.length ? 1.95 : 0);
    W.a = w; D.a = d; ZR.a = -d / 2 + .55; const x0 = .40, z0 = -d / 2 + .22 + PZ / 2, xi = i => x0 + (i % col - (col - 1) / 2) * PX, zi = i => z0 + (i / col | 0) * PZ;
    posti.forEach((p, i) => { const q = i >> 1, solo = i === n - 1 && !(i & 1), c = i < n; p.k.a = c ? 1 : 0; if (c) { p.lato = i & 1 ? -1 : 1; const X = xi(q), Z = zi(q) + (solo ? .12 : p.lato * .335); if (p.k.x < .02) { p.x.x = X; p.z.x = Z; } p.x.a = X; p.z.a = Z; } p.tel.a = c && i < S.telefoni ? 1 : 0; });
    tappeti.forEach((p, i) => { const c = i < isole; p.k.a = c ? 1 : 0; if (c) { if (p.k.x < .02) { p.x.x = xi(i); p.z.x = zi(i); } p.x.a = xi(i); p.z.a = zi(i); } });
    righe.forEach((r, i) => { const c = i < file; r.k.a = c ? 1 : 0; r.z.a = z0 + Math.min(i, file - 1) * PZ; r.x.a = xi(Math.min(isole, (i + 1) * col) - 1 - (c ? 0 : i * col)) || x0; }); FONDO.a = z0 + (file - 1) * PZ;
    dav.forEach((k, i) => { const X = (i - (dav.length - 1) / 2) * Math.min(2.6, (w - .3) / dav.length) + .05; if (cose[k].k.x < .02) cose[k].x.x = X; cose[k].x.a = X; }); for (const k in cose) cose[k].k.a = S[k] ? 1 : 0; sedi.forEach((m, i) => m.a = i < S.sedi ? 1 : 0);
  };
  /* La camera: si prendono i punti estremi di tutto quello che c'è in quel momento e ci si mette alla distanza giusta, da qualsiasi lato si guardi */
  const nuvolaX = () => .35 - lim(cose.server.k.x) * (.75 + W.x * .16), serverX = () => Math.max(W.x / 2 - .7, 1.9);
  const occhio = { m: [0, .5, 0], z: 14 }, punti = () => {
    const w = W.x / 2, d = D.x / 2, P = [], n = (x, a, b) => Math.max(a, Math.min(b, x)), piu = (k, x, y, z) => { k = lim(k); if (k > .01) P.push(V.tra([n(x, -w, w), n(y, 0, F + H), n(z, -d, d)], [x, y, z], k)); };
    for (const x of [-w - .1, w + .1]) for (const z of [-d - .1, d + .1]) P.push([x, 0, z], [x, F + H, z]); P.push([-w - 1.7, 0, ZR.x]); if (negozio()) P.push([-.9, F + H + .62, -d], [.9, F + H + .62, -d]);
    const c = id => cose[id].k.x, zc = Math.max(d - .85, ZR.x + 1.9), xs = serverX(), larga = 1 + Math.min(.55, W.x * .045);
    for (const [x, y, z] of [[-1.15, 0, .95], [1.15, 0, .95], [-1.15, 0, -.95], [0, 1.9, -.2]]) piu(c('casa'), -w - 1.4 + x, y, zc + z); for (const x of [-1.3, 1.3]) piu(c('server'), xs + x, YS + 1.75, -d - 1.1); piu(c('backup'), -w - 1.55, .5, ZR.x - 1.35);
    for (const [x, y] of [[-1, 0], [1, 0], [0, .65]]) piu(c('centralino'), nuvolaX() + x * larga, H + 1.7 + (negozio() ? .62 : 0) + y * larga, -d + Math.min(1.5, D.x * .42)); piu(c('ia'), cose.ia.x.x, F + 1.9, d - 1); piu(c('wifi'), cose.wifi.x.x, F + 1.6, d - 1);
    sedi.forEach((m, i) => { const x = w + 1.05 + fuori() + (i % 2) * 1.62, z = -d + .75 + (i >> 1) * 1.95; piu(m.x, x + .7, 0, z + .65); piu(m.x, x + .5, negozio() ? 1.45 : 1.15 + PIANI[i][0] * .30, z); }); return P;
  };
  const inquadra = (g, a, asp) => {
    const P = punti(), tan = Math.tan(FOV * PI / 360), e = [Math.sin(g) * Math.cos(a), Math.sin(a), Math.cos(g) * Math.cos(a)], r = [Math.cos(g), 0, -Math.sin(g)], u = V.cross(e, r), stretta = asp < 1.25, mx = posa ? .90 * Math.min(1, posa / asp) : stretta ? .93 : .88, sopra = gl.canvas.clientWidth < 620 ? 0 : 64 / (gl.canvas.clientHeight || 600), su = (stretta ? .84 : .90) - sopra, giu = stretta ? .72 : .76, my = posa ? .84 * Math.min(1, asp / posa) : (su + giu) / 2, cy = posa ? 0 : (su - giu) / 2; let { m, z } = occhio;
    for (let i = 0; i < 9; i++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of P) { const v = V.sub(p, m), q = 1 / (Math.max(.5, z - V.dot(e, v)) * tan), x = V.dot(r, v) * q / asp, y = V.dot(u, v) * q; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const kx = (x0 + x1) / 2 * z * tan * asp, ky = ((y0 + y1) / 2 - cy) * z * tan; m = [0, 1, 2].map(i => m[i] + r[i] * kx + u[i] * ky); z = Math.max(11.5, z * Math.max((x1 - x0) / 2 / mx, (y1 - y0) / 2 / my)); }
    const t = lim((.5 - m[1]) / e[1], -5, 5); occhio.m = m = m.map((v, i) => v + e[i] * t); occhio.z = z -= t; return { mira: m, giro: g, alza: a, alto: 0, largo: (z - 1.1) * 2 * tan * asp * .94 };
  };
  const ripresa = (t, vista) => {
    const dt = passo = vista.dt || 0; muovi(dt); if (!mosso && dt) vuole.giro = -.50 + Math.sin(adesso * .22) * .20; const k = dt ? 1 - Math.exp(-dt * 9) : 1; cam.giro += (vuole.giro - cam.giro) * k; cam.alza += (vuole.alza - cam.alza) * k; return inquadra(cam.giro, cam.alza, vista.aspetto || 1.4);
  };
  pianta(); muovi(0);

  let ultimo = null; const scena = HERO.officina(gl, o => {
    const { C, metti, gruppo } = o, tinta = HERO.tinta, rosso = tinta('#FF4A36'), sole = tinta(C.sole), chiaro = tinta(C.chiaro), gira = [];
    const dice = (id, s, q) => { const n = o.nome(s, { fondo: '#080D2A', c: '#fff', ...q }); n.ru = 1; n.e = .75; n.id = id; n.v = 0; n.vuole = 1; n.visto = false; gira.push(n); metti(n); return n; };
    /* Un cavo di luce dritto, che si può stendere tra due punti qualsiasi */
    const cavo = (c, r = .014, { e = 2.0, ogni = .8, vel = 1.1 } = {}) => { const g = gruppo(), n = o.box(1, r * 2, r * 2, c, { sm: r * .9, e }); n.tipo = 1; n.senzaOmbra = true; g.mette(n); g.n = n; g.stendi = (a, b, k = 1) => { const d = V.sub(b, a), L = Math.hypot(...d); g.visto = k > .02 && L > .02; if (!g.visto) return g; g.p = V.tra(a, b, .5); g.r = [0, Math.atan2(-d[2], d[0]), Math.asin(lim(d[1] / L, -1, 1))]; n.mis = [L / 2, r, r, r * .9]; n.t = [k >= .99 ? 99 : k, L / ogni, vel, 0]; return g; }; metti(g); return g; };

    /* ---------- La stanza ---------- */
    const base = o.lastra(1, 1, .10, .22, '#16205E', { r: .5 }).metti(0, .05, 0).ruota(-PI / 2, 0, 0), piano = o.lastra(1, 1, .02, .16, '#263791', { r: .40 }).metti(0, .10, 0).ruota(-PI / 2, 0, 0); metti(base, piano);
    const muri = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(n => { const g = gruppo(), m = o.box(1, H, .1, '#3247A6', { sm: .03, r: .6 }).metti(0, H / 2, 0), f = o.box(1, .035, .11, '#9DB2FF', { sm: .012, e: .9 }).metti(0, H + .01, 0); g.mette(m, f); g.n = n; g.m = m; g.riga = f; g.k = 1; g.vetri = []; metti(g); return g; });
    const vetro = () => gruppo(o.lastra(1.02, .60, .03, .05, C.scuro, { r: .4 }), o.lastra(.94, .52, .035, .035, '#86A0FF', { e: .42, r: .15 }).metti(0, 0, .004)); for (const [i, n] of [[0, 6], [3, 5], [2, 5]]) for (let k = 0; k < n; k++) { const v = vetro().metti(0, .74, .055); muri[i].vetri.push(v); muri[i].mette(v); }
    /* Contro la parete di fondo: gli scaffali del negozio con la tenda e l'insegna, oppure la libreria dello studio */
    const fondo = muri[0], mensole = { negozio: [], studio: [] }, ripiani = y => y.map(v => o.box(1.06, .035, .24, '#F3F5FF', { sm: .01, r: .45 }).metti(0, v, .12)), tenda = [], M = ['#F2C94C', '#F3F5FF', '#22A559', '#8FA6FF', '#FF7A59', '#3D6BF5'];
    for (let i = 0; i < 8; i++) {
      const a = gruppo(o.box(1.06, .74, .02, '#26357F', { sm: .005 }).metti(0, .52, .012), ripiani([.17, .52])), b = gruppo(o.box(1.10, 1.02, .02, '#26357F', { sm: .005 }).metti(0, .60, .012), ripiani([.12, .46, .80, 1.12]), [-1, 1].map(l => o.box(.035, 1.04, .24, '#F3F5FF', { sm: .01, r: .45 }).metti(l * .54, .62, .12)));
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { const c = M[(k * 2 + r + i) % 6], x = -.42 + k * .21, y = [.19, .54][r], h = .15 + (k * 5 + i * 3 + r) % 4 * .03; a.mette((k + r + i) % 3 ? o.box(.16, h, .15, c, { sm: .02, r: .45 }).metti(x, y + h / 2, .12) : gruppo(o.cil(.055, h * .8, c, { sm: .02, r: .3 }).metti(0, h * .4, 0), o.cil(.022, h * .3, '#F3F5FF', { sm: .008 }).metti(0, h * .92, 0)).metti(x, y, .12)); }
      for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { if ((k * 3 + r * 5 + i * 2) % 8 === 7) continue; b.mette(o.box(.092, .27, .19, M[[0, 5, 1, 5, 3, 1, 5, 2, 3][(k + r * 4 + i * 2) % 9]], { sm: .012, r: .55 }).metti(-.44 + k * .11, .14 + r * .34 + .135, .12)); }
      mensole.negozio.push(a); mensole.studio.push(b); fondo.mette(a, b);
    }
    for (let i = 0; i < 36; i++) { const c = i % 2 ? '#F3F5FF' : C.sole, n = gruppo(o.lastra(.30, .42, .035, .008, c, { r: .55 }).metti(0, -.07, .17).ruota(-1.02, 0, 0), o.cil(.15, .035, c, { sm: .008, r: .55 }).metti(0, -.19, .345).ruota(PI / 2, 0, 0)); tenda.push(n); fondo.mette(n); }
    const insegna = o.stampa(1.80, .36, .09, .08, C.notte, (x, w, h) => o.testo(x, 'IL TUO NEGOZIO', w / 2, h / 2, 60, 800, C.sole, 'center'), { e: 1.1 }).metti(0, H + .38, .04); fondo.mette(insegna);
    const marchio = gruppo(o.simbolo(.26, { e: .9 })); metti(marchio);

    /* ---------- Una scrivania: piano, schermo, persona, telefono o cuffie ---------- */
    const finestra = f => o.immagine(.68, .42, (x, w, h) => { x.fillStyle = '#0E1A55'; x.fillRect(0, 0, w, h); f(x, w, h); }), barra = (x, s) => { x.fillStyle = C.blu; x.fillRect(0, 0, 400, 30); o.testo(x, s, 12, 16, 17, 700, '#fff'); };
    const VIDEO = [
      finestra((x, w, h) => { barra(x, 'Gestionale'); for (let i = 0; i < 4; i++) { o.tondo(x, 14, 44 + i * 23, 70, 13, 6, '#4A62D6'); o.tondo(x, 94, 44 + i * 23, 60 + (i * 37) % 60, 13, 6, i === 1 ? C.sole : '#8FA6FF'); } }),
      finestra((x, w, h) => { barra(x, 'Report'); [38, 62, 50, 78, 66].forEach((a, i) => o.tondo(x, 24 + i * 38, h - 12 - a, 24, a, 5, i === 3 ? C.sole : '#7F98F5')); }),
      finestra((x, w, h) => { barra(x, 'In chiamata'); x.fillStyle = C.verde; x.beginPath(); x.arc(w / 2, 86, 32, 0, 7); x.fill(); o.icona(x, 'tel', w / 2, 86, 34, '#fff', 2.2); }),
      finestra((x, w, h) => { barra(x, 'Email'); for (let i = 0; i < 4; i++) { x.fillStyle = i ? '#7F98F5' : C.sole; x.beginPath(); x.arc(24, 52 + i * 24, 7, 0, 7); x.fill(); o.tondo(x, 42, 46 + i * 24, 150 - (i * 31) % 50, 12, 6, i ? '#3E55C0' : '#EEF1FF'); } })];
    const fisso = () => gruppo(gruppo(o.lastra(.30, .25, .05, .035, '#F3F5FF', { r: .35 }), o.lastra(.075, .23, .05, .03, C.notte, { r: .4 }).metti(-.095, 0, .035), o.lastra(.14, .075, .012, .012, '#8FB0FF', { e: 1.3 }).metti(.055, .065, .028), o.lastra(.14, .095, .014, .015, C.scuro).metti(.055, -.045, .026)).ruota(-PI / 2 + .45, 0, 0).metti(0, .075, 0), o.box(.24, .06, .12, C.scuro, { sm: .02 }).metti(0, .03, -.05));
    const arco = o.toro(.205, .020, '#F3F5FF', { da: -.05, a: PI + .05, r: .28 }), cuffie = () => gruppo(o.copia(arco), ...[-1, 1].map(l => o.cil(.075, .06, C.sole, { sm: .025, r: .4 }).metti(l * .205, -.01, 0).ruota(0, 0, PI / 2)), o.sfera(.026, C.sole, { e: .4 }).metti(-.10, -.11, .20)).metti(0, .85, 0);
    /* La merce sul tavolo di un negozio: maglie piegate davanti, scatole e bottiglie sul rialzo */
    const COLORI = [C.sole, '#F3F5FF', C.verde, '#8FA6FF', '#FF7A59', C.blu], oggetto = (k, c, h) => k ? gruppo(o.cil(.058, h * .74, c, { sm: .02, r: .3 }).metti(0, h * .37, 0), o.cil(.024, h * .30, '#F3F5FF', { sm: .008 }).metti(0, h * .86, 0)) : o.box(.19, h, .15, c, { sm: .02, r: .45 }).metti(0, h / 2, 0);
    const espone = (g, i) => { const c = k => COLORI[(k + i * 2) % 6]; g.mette(o.box(1.44, .50, .50, '#3D55B8', { sm: .03, r: .5 }).metti(0, .29, 0), o.box(1.36, .20, .24, '#8E9FE0', { sm: .02, r: .5 }).metti(-.06, .73, -.16)); for (let k = 0; k < 6; k++) g.mette(gruppo(oggetto((k + i) % 3 === 1, c(k), .17 + (k * 7 + i * 3) % 4 * .035)).metti(-.66 + k * .24, .83, -.16)); for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - (k + i) % 2; j++) g.mette(o.box(.26, .045, .20, c(k * 2 + j + 1), { sm: .018, r: .7 }).metti(-.64 + k * .34, .655 + j * .05, .16)); };
    const TINTE = [C.sole, C.blu, '#8FA6FF', '#F3F5FF', C.verde, C.blu, C.sole, '#8FA6FF'];
    posti.forEach((p, i) => {
      const g = p.g = gruppo(), alto = .60, vid = o.schermo(.68, .42, .012, .03, '#0E1A55', VIDEO[(i * 3 + (i >> 2)) % 4], { e: .95 }).metti(0, .37, .024);
      g.mette(o.lastra(1.62, .64, .06, .06, '#F3F5FF', { r: .42 }).metti(0, alto, 0).ruota(-PI / 2, 0, 0), ...[-1, 1].map(l => o.box(.05, alto - .02, .50, '#8E9FE0', { sm: .015, r: .5 }).metti(l * .74, alto / 2, 0)));
      p.comp = gruppo(); p.merce = gruppo(); g.mette(p.comp, p.merce); espone(p.merce, i); p.comp.mette(gruppo(o.lastra(.74, .48, .035, .04, C.notte, { r: .3 }).metti(0, .37, 0), vid, o.box(.06, .16, .04, '#C6CEEC', { sm: .015, m: .5 }).metti(0, .08, -.02), o.lastra(.26, .16, .02, .03, '#C6CEEC', { m: .5 }).metti(0, .01, 0).ruota(-PI / 2, 0, 0)).metti(-.10, alto + .03, -.13), o.lastra(.46, .14, .02, .03, '#C6CEEC', { r: .5 }).metti(-.10, alto + .04, .19).ruota(-PI / 2, 0, 0));
      if (i % 3 === 1) p.comp.mette(o.cil(.045, .10, C.sole, { sm: .015, cima: 1.1 }).metti(-.62, alto + .08, .08)); if (i % 4 === 2) p.comp.mette(o.cil(.05, .09, '#F3F5FF', { sm: .015, cima: 1.2 }).metti(-.64, alto + .075, -.14), o.sfera(.085, '#2FA765', { r: .8 }).metti(-.64, alto + .19, -.14));
      p.video = vid; p.lui = new o.Nodo({ s: .86 }).mette(o.omino(TINTE[(i * 5 + (i >> 3)) % 8])); p.lui.metti(-.10, 0, .66); p.cuf = cuffie(); p.lui.mette(p.cuf); p.fisso = fisso().metti(.52, alto + .03, .06); g.mette(p.lui, p.fisso); g.visto = false; metti(g);
    });
    tappeti.forEach(p => { p.g = o.lastra(1.70, 2.30, .02, .16, '#2F43A8', { r: .85 }).ruota(-PI / 2, 0, 0); metti(p.g); });

    /* ---------- La linea: la fibra entra, passa dal router e arriva a ogni isola ---------- */
    const angolo = gruppo(o.box(.62, .46, .46, '#F3F5FF', { sm: .04, r: .4 }).metti(0, .23, 0), o.lastra(.50, .34, .02, .03, '#D5DDF8').metti(0, .23, .232)), router = new o.Nodo({ s: .46 }).mette(o.router()).metti(0, .46, .02); angolo.mette(router); metti(angolo);
    const pozzo = c => gruppo(o.cil(.30, .06, '#33479F', { sm: .02, r: .5 }).metti(0, .03, 0), o.cil(.17, .03, c, { sm: .01, e: 1.0 }).metti(0, .07, 0)), pF = pozzo(C.sole), pB = pozzo(C.chiaro); metti(pF, pB);
    const fibra = cavo(C.sole, .024, { ogni: .55, vel: 1.4 }), riserva = cavo(C.chiaro, .024, { ogni: .55, vel: 1.0 }), dorsale = cavo(C.sole, .013), rami = righe.map(() => cavo(C.sole, .013)), stop = o.sfera(.075, '#FF4A36', { e: 3 }); metti(stop);
    const nFibra = dice('fibra', 'Fibra'), nRotta = dice('fibra', 'Fibra interrotta', { fondo: '#86180C', c: '#fff' }), nRis = dice('backup', 'Linea di backup'), nLavora = dice('backup', 'Si continua a lavorare', { fondo: '#0A5C2D', c: '#fff' });

    /* ---------- Quello che si può aggiungere ---------- */
    const G = {}; for (const id in cose) { G[id] = gruppo(); G[id].visto = false; metti(G[id]); } const pedana = (w, d) => o.lastra(w, d, .09, .16, '#1D2A70', { r: .42 }).metti(0, .045, 0).ruota(-PI / 2, 0, 0);
    /* Centralino: la nuvola sopra l'ufficio, un filo per ogni persona */
    const nuv = o.nuvola(.92); G.centralino.mette(nuv, o.bollo('tel', C.sole, C.notte, .20, { e: .6 }).metti(0, -.02, .50)); const raggi = posti.map(() => cavo(C.chiaro, .0065, { e: 1.3, ogni: .9, vel: 1.2 })), salita = cavo(C.chiaro, .014, { ogni: .6 }), nCen = dice('centralino', 'Centralino in cloud');
    /* Idealogylogòs all'ingresso, che saluta */
    const rob = o.robot(); G.ia.mette(new o.Nodo({ s: .50 }).mette(rob), o.box(1.10, .40, .34, '#F3F5FF', { sm: .05, r: .4 }).metti(0, .20, .52), o.simbolo(.10, { e: .7 }).metti(0, .20, .70)); const nIA = dice('ia', 'Idealogylogòs'), ciao = o.fumetto(1.36, .46, '#F3F5FF', (x, w, h) => { o.testo(x, 'Buongiorno!', w / 2, h / 2 - 22, 34, 700, C.nero, 'center'); o.testo(x, 'Come posso aiutarti?', w / 2, h / 2 + 24, 30, 700, C.nero, 'center'); }, { sp: .08, e: .2 }); metti(ciao);
    /* Cassa e POS */
    const paga = o.immagine(.40, .26, (x, w, h) => { x.fillStyle = '#0E1A55'; x.fillRect(0, 0, w, h); o.testo(x, 'Cassa', w / 2, 26, 22, 700, '#fff', 'center'); o.tondo(x, 18, 48, w - 36, 26, 8, C.sole); }), fatto = o.spunta(.15); G.cassa.mette(o.box(1.50, .62, .50, '#4A62D6', { sm: .04, r: .5 }).metti(0, .31, 0), o.box(1.60, .06, .60, '#F3F5FF', { sm: .02, r: .4 }).metti(0, .65, 0), gruppo(o.lastra(.46, .32, .05, .04, C.notte, { r: .3 }), o.schermo(.40, .26, .012, .02, '#0E1A55', paga, { e: .9 }).metti(0, 0, .028)).metti(-.36, .90, 0).ruota(-.12, 0, 0), o.box(.05, .10, .05, '#C6CEEC', { sm: .01 }).metti(-.36, .72, -.03),
      gruppo(o.lastra(.20, .34, .05, .035, '#F3F5FF', { r: .32 }), o.lastra(.15, .11, .012, .012, '#8FB0FF', { e: 1.2 }).metti(0, .085, .028), ...[0, 1, 2, 3, 4, 5].map(i => o.lastra(.038, .028, .012, .008, C.scuro).metti(-.05 + i % 3 * .05, -.02 - (i / 3 | 0) * .05, .028))).metti(.32, .84, .10).ruota(-.55, 0, 0), fatto.metti(.32, 1.24, .10)); const nCas = dice('cassa', 'Cassa e POS');
    /* Wi-Fi per i clienti */
    const palo = gruppo(o.cil(.17, .04, '#C6CEEC', { sm: .015, m: .4 }).metti(0, .02, 0), o.cil(.022, 1.10, '#C6CEEC', { sm: .01, m: .4 }).metti(0, .57, 0), o.sfera(.055, C.sole, { e: 1.6 }).metti(0, 1.14, 0)), archi = [.16, .28, .40].map(R => o.toro(R, .020, C.sole, { da: PI * .25, a: PI * .75, e: 1 }).metti(0, 1.16, 0)), testa = gruppo(...archi); G.wifi.mette(palo, testa, ...[[-.52, C.verde, .5], [.50, '#F3F5FF', -.5]].map(([x, c, r]) => { const g = new o.Nodo({ s: .82 }).mette(o.omino(c), o.lastra(.13, .24, .03, .03, C.notte, { r: .2 }).metti(0, .52, .34).ruota(-.5, 0, 0), o.lastra(.11, .20, .008, .02, '#8FB0FF', { e: 1.2 }).metti(0, .528, .357).ruota(-.5, 0, 0)); return g.metti(x, 0, .10).ruota(0, r, 0); })); const nWifi = dice('wifi', 'Wi-Fi clienti');
    /* Chi lavora da casa */
    const casa = o.casa(); casa.accendi(1); const lei = new o.Nodo({ s: .82 }).mette(o.omino(C.blu), cuffie()).metti(.95, .09, .62).ruota(0, .3, 0); G.casa.mette(pedana(2.3, 1.9), gruppo(casa).metti(-.12, .09, -.18), lei, o.albero(.6).metti(-.92, .09, .62)); const fCasa = cavo(C.sole, .016), nCasa = dice('casa', 'Da casa');
    /* Il datacenter (esterno, in Italia) */
    const racks = [-.52, .52].map(x => o.rack(7).metti(x, .09, 0)); G.server.mette(pedana(2.5, 1.3), ...racks); const fSer = cavo(C.sole, .016), nSer = dice('server', 'Datacenter in Italia');
    /* Le altre sedi */
    const palazzi = PIANI.map(([p, c], i) => { const b = o.palazzo(p, c, { d: .72, c: i % 2 ? '#3D55B8' : '#4A62D6' }), g = gruppo(pedana(1.35, 1.25), b.metti(0, .09, -.05)); g.b = b; g.visto = false; g.alto = b.alto + .1; g.filo = cavo(C.sole, .016); g.nomi = [dice('sedi', 'Sede ' + (i + 2)), dice('sedi', 'Negozio ' + (i + 2))];
      const strisce = [0, 1, 2, 3, 4].map(k => o.lastra(.20, .34, .03, .006, k % 2 ? '#F3F5FF' : C.sole, { r: .55 }).metti(-.40 + k * .20, .60, .44).ruota(-1.02, 0, 0)); g.bott = gruppo(o.box(1.0, .84, .70, i % 2 ? '#3D55B8' : '#4A62D6', { sm: .03, r: .55 }).metti(0, .42, 0), o.box(1.08, .06, .78, '#7F98F5', { sm: .02 }).metti(0, .86, 0), o.lastra(.52, .36, .02, .03, '#FFE2A0', { e: .95, r: .2 }).metti(-.17, .30, .352), o.lastra(.24, .46, .02, .03, '#FFE2A0', { e: .75, r: .2 }).metti(.30, .26, .352), strisce).metti(0, .09, -.05); g.mette(g.bott); metti(g); return g; });

    const eco = o.cerchi(2, 1.1, C.sole, .014).ruota(PI / 2, 0, 0); metti(eco); const LS = o.luce([0, 2.2, 0], C.blu, .7, .25), LN = o.luce([0, 1, 0], C.sole, 0, .9);
    HERO.espone && HERO.espone({
      imposta(n, novita = null) { for (const k in cose) if (n[k] && !S[k]) cose[k].da = adesso; if (n.tipo !== S.tipo && adesso) { for (const p of posti) if (p.k.a) p.k.x = Math.min(p.k.x, .55); parete.x = .35; } Object.assign(S, n); S.telefoni = Math.min(S.telefoni, S.persone); pianta(); if (novita) { ultima = novita; quando = adesso; } },
      indica(id) { indicata = id; }, gira(dx, dy) { mosso = true; vuole.giro -= dx; vuole.alza = lim(vuole.alza + dy, .16, 1.15); },
      /* Una foto dell'ufficio finito, larga «forma» volte la sua altezza: si disegna apposta, anche se in quel momento la stanza non è sullo schermo */
      foto(largo, alto) { if (!ultimo) return ''; const [t, vista, post] = ultimo, v = { ...vista, dt: 1.2 }, tela = gl.canvas, c = document.createElement('canvas'); posa = largo / alto; for (let i = 0; i < 3; i++) scena.disegna(t, v, post); c.width = largo; c.height = alto; const q = Math.max(largo / tela.width, alto / tela.height), w = largo / q, h = alto / q; c.getContext('2d').drawImage(tela, (tela.width - w) / 2, (tela.height - h) / 2, w, h, 0, 0, largo, alto); posa = 0; scena.disegna(t, { ...vista, dt: vista.dt || 0 }, post); return c.toDataURL('image/jpeg', .86); },
      stato: () => ({ ...S, giro: cam.giro, larga: W.x, profonda: D.x, visti: posti.filter(p => p.k.x > .5).length, fermo: molle.every(m => Math.abs(m.a - m.x) < .01) })
    });

    return (t, cz) => {
      const { ora } = cz, tel = gl.canvas.clientWidth < 620, w = W.x, d = D.x, faccia = [-cz.alza, cz.giro, 0], k = passo ? 1 - Math.exp(-passo * 8) : 1, dir = [Math.sin(cz.giro), Math.cos(cz.giro)], grande = (tel ? 12.5 : 14) * 2 * occhio.z * Math.tan(FOV * PI / 360) / (.1 * (gl.canvas.clientHeight || 600)); adesso = ora;
      base.mis = [w / 2 + .14, d / 2 + .14, .05, .22]; piano.mis = [w / 2, d / 2, .01, .12];
      for (const m of muri) { const lungo = m.n[0] ? d : w; m.k += ((m.n[0] * dir[0] + m.n[1] * dir[1] < -.10 ? 1 : .06) - m.k) * k; m.p = [m.n[0] * w / 2, F, m.n[1] * d / 2]; m.r = [0, m.n[0] ? -m.n[0] * PI / 2 : m.n[1] > 0 ? PI : 0, 0]; m.s = [1, m.k, 1]; m.m.mis = [lungo / 2 + .05, H / 2, .05, .03]; m.riga.mis = [lungo / 2 + .055, .0175, .055, .012]; const q = Math.min(m.vetri.length, Math.max(1, Math.floor((lungo - .5) / 1.55))), salta = m.n[1] < 0 ? 0 : -1; m.vetri.forEach((v, i) => { v.visto = i < q && m.k > .4 && i !== salta && (m !== fondo || S.tipo === 'azienda'); v.p[0] = (i - (q - 1) / 2) * (lungo - .3) / q; }); }
      { const su = fondo.k > .4, n = Math.min(8, Math.max(1, Math.floor((w - 1.35) / 1.14))), spazio = (w - 1.35) / n, st = Math.min(36, Math.round(w / .30)), pk = Math.max(.01, parete.x); for (const t in mensole) mensole[t].forEach((g, i) => { g.visto = su && t === S.tipo && i < n; g.p[0] = -w / 2 + 1.20 + (i + .5) * spazio; g.s = [pk, pk, 1]; }); tenda.forEach((g, i) => { g.visto = su && negozio() && i < st; g.p = [(i + .5 - st / 2) * w / st, H + .10, .02]; g.s = [w / st / .30, pk, pk]; }); insegna.visto = su && negozio(); insegna.s = pk; }
      marchio.visto = muri[1].k > .5 || muri[3].k > .5; marchio.p = [0, F + .72, d / 2 - .10]; marchio.r = [0, PI, 0]; marchio.s = muri[1].k;

      /* Scrivanie e persone */
      const tutti = Math.min(MAX, S.persone); posti.forEach((p, i) => {
        const g = p.g, s = Math.max(0, p.k.x); g.visto = s > .02; if (!g.visto) { raggi[i].visto = false; return; } g.p = [p.x.x, F + .02 + Math.max(0, 1 - s) * .5, p.z.x]; g.s = s; g.r = [0, p.lato > 0 ? 0 : PI, 0]; const tel = lim(p.tel.x, 0, 1.2); p.fisso.s = tel; p.fisso.visto = tel > .02;
        const c = S.centralino && !(i < S.telefoni); const allaCassa = !i && negozio() && S.cassa; p.comp.visto = !negozio(); p.merce.visto = negozio(); p.lui.p[0] = tra(p.lui.p[0], allaCassa ? (cose.cassa.x.x + .30 - p.x.x) / Math.max(.2, s) : -.10, k); p.lui.p[2] = tra(p.lui.p[2], allaCassa ? (d / 2 - 1.62 - p.z.x) / Math.max(.2, s) : .66, k); p.cuf.s = tra(p.cuf.s, c ? 1 : .001, k); p.cuf.visto = p.cuf.s > .03; p.lui.p[1] = Math.abs(Math.sin(ora * 1.1 + i * 1.9)) * .018; p.lui.r[1] = PI + Math.sin(ora * .5 + i * 2.3) * .22; p.video.e = .85 + .12 * Math.sin(ora * 1.7 + i * 2);
      });
      tappeti.forEach(p => { p.g.visto = p.k.x > .03; p.g.s = [p.k.x, p.k.x, 1]; p.g.p = [p.x.x, F + .005, p.z.x]; });

      /* La linea. Con il backup, ogni tanto la fibra si ferma e subentra l'altra: gli schermi non si spengono mai */
      const zr = ZR.x, xr = -w / 2 + .55, kB = lim(cose.backup.k.x), q = (ora - cose.backup.da - 2.6) % 15, ferma = !posa && passo > 0 && S.backup && ora - cose.backup.da > 2.6 && q < 5.2, xp = -w / 2 - 1.35, xb = xp + .1, zb = zr - 1.35, qui = [xr, F + .30, zr];
      angolo.p = [xr, F, zr]; router.figli[0].led.forEach((l, i) => l.e = .5 + 1.8 * (Math.sin(ora * (3 + i) + i * 2) > -.2)); pF.p = [xp, 0, zr]; pB.p = [xb, 0, zb]; pB.s = Math.max(.001, kB); pB.visto = kB > .02;
      fibra.stendi([xp, .09, zr], qui, ferma ? .34 : 1); fibra.n.c = ferma ? rosso : sole; pF.figli[1].c = ferma ? rosso : sole; stop.visto = ferma; stop.p = V.tra([xp, .09, zr], qui, .36); stop.s = 1 + .3 * Math.sin(ora * 9); riserva.stendi([xb, .09, zb], qui, kB); riserva.n.e = ferma ? 3.6 : .9; riserva.n.t[2] = ferma ? 1.8 : .5;
      dorsale.stendi([xr, F + .035, zr], [xr, F + .035, Math.max(FONDO.x, zr + .1)]); rami.forEach((r, i) => r.stendi([xr, F + .035, righe[i].z.x], [righe[i].x.x, F + .035, righe[i].z.x], righe[i].k.x));
      const linea = ferma ? chiaro : sole; for (const c of [dorsale, ...rami]) c.n.c = linea;

      /* Cose aggiunte: arrivano dall'alto e si posano */
      for (const id in cose) { const x = Math.max(0, cose[id].k.x), g = G[id]; g.visto = x > .02; g.s = x; g.p[1] = F + Math.max(0, 1 - x) * .8; }
      const zd = d / 2 - 1.0; for (const id of DAVANTI) { G[id].p[0] = cose[id].x.x; G[id].p[2] = zd; }
      const yN = H + 1.70 + (negozio() ? .62 : 0) + Math.sin(ora * .8) * .04, zN = -d / 2 + Math.min(1.5, d * .42), xN = nuvolaX(), kC = lim(cose.centralino.k.x); G.centralino.p = [xN, yN + (1 - kC) * 1.2, zN]; G.centralino.r = [0, cz.giro * .8, 0]; G.centralino.s = kC * (1 + Math.min(.55, w * .045)); salita.stendi(qui, [xN - .2, yN - .30, zN], kC);
      posti.forEach((p, i) => { if (!p.g.visto) return; const a = p.lato, t2 = i < S.telefoni ? [p.x.x + a * .52, F + .74, p.z.x + a * .06] : [p.x.x + a * p.lui.p[0], F + .98, p.z.x + a * p.lui.p[2]]; raggi[i].stendi([xN, yN - .34, zN], t2, kC * lim(p.k.x)); });
      rob.vivi(ora, { mouse: [cz.mouse[0] * .5 - cz.giro * .5, cz.mouse[1]], dentro: 0 }); rob.braccia[0].r = [0, 0, -.2 - .5 * morbido(Math.sin(ora * .9), .3, 1) * (1 + .4 * Math.sin(ora * 9))];
      const kI = lim(cose.ia.k.x), par = tel || posa ? 0 : kI * (Math.sin(ora * .55) > -.2 ? 1 : 0); ciao.v = tra(ciao.v || 0, par, k); ciao.visto = ciao.v > .03; ciao.s = ciao.v * grande * .85; ciao.p = [cose.ia.x.x + .55 * dir[1] * ciao.s, F + 1.36 + .28 * ciao.s, zd - .55 * dir[0] * ciao.s]; ciao.r = faccia;
      const cq = (ora * .28) % 1; fatto.s = Math.max(.001, morbido(cq, .45, .52) * (1 - morbido(cq, .88, .95))); fatto.visto = fatto.s > .02; fatto.r = [0, cz.giro, 0]; testa.r = [0, cz.giro, 0]; archi.forEach((n, i) => n.e = .15 + 1.8 * Math.max(0, Math.sin(ora * 3 - i * .9)));
      const xc = -w / 2 - 1.40, zc = d / 2 - .85; G.casa.p = [xc, G.casa.p[1] - F, Math.max(zc, zr + 1.9)]; fCasa.stendi([xc + .9, .11, G.casa.p[2]], [xr, F + .035, Math.min(G.casa.p[2], Math.max(FONDO.x, zr + .1))], lim(cose.casa.k.x));
      const xs = serverX(), zs = -d / 2 - 1.1, ys = YS + Math.sin(ora * .7 + 2) * .05; G.server.p = [xs, G.server.p[1] - F + ys, zs]; racks.forEach((r, i) => r.vivi(ora + i)); fSer.stendi([xs - 1.0, ys + .12, zs + .3], [xr + .15, F + .55, zr], lim(cose.server.k.x));
      palazzi.forEach((g, i) => { const x = Math.max(0, sedi[i].x); g.visto = x > .02; g.filo.visto = false; const bott = negozio(), nome = g.nomi[+bott]; g.nomi[+!bott].on = false; nome.on = x > .5; g.b.visto = !bott; g.bott.visto = bott; if (!g.visto) return; g.s = x; g.p = [w / 2 + 1.05 + fuori() + (i % 2) * 1.62, (1 - Math.min(1, x)) * .9, -d / 2 + .75 + (i >> 1) * 1.95]; g.b.accendi(lim(x), ora + i * 3); g.filo.stendi([g.p[0], .11, g.p[2] + .52], [w / 2 - .05, .16, g.p[2] + .52], lim(x)); nome.dove = [g.p[0], (bott ? 1.05 : g.alto) + .28, g.p[2]]; });

      /* Cartellini: sul computer restano, sul telefono si vede solo l'ultima cosa aggiunta */
      const asp = gl.canvas.clientWidth / (gl.canvas.clientHeight || 1), tan = Math.tan(FOV * PI / 360), occ = cz.cam.pos, avanti = V.norm(V.sub(occhio.m, occ)), destra = [dir[1], 0, -dir[0]];
      /* Ogni cartellino resta grande uguale, vicino o lontano, non esce mai dal riquadro e sta davanti ai muri: si avvicina alla camera e si rimpicciolisce di altrettanto */
      const messi = [], sistema = n => { const v = V.sub(n.dove, occ), z = Math.max(1, V.dot(v, avanti)), g = grande * z / occhio.z, mezzo = z * tan * asp, q = n.larga * g / 2, x = lim(V.dot(v, destra), q - mezzo * .96, mezzo * .96 - q), sposta = x - V.dot(v, destra), alto = V.cross(avanti, destra).map(a => -a), y = V.dot(v, alto), r = { x: x / z, y: y / z, q: q / z, h: .118 * g / z };
        /* Due cartellini uno sull'altro: il secondo sale quanto basta */
        for (let i = 0; i < 4; i++) for (const p of messi) if (Math.abs(p.x - r.x) < p.q + r.q && Math.abs(p.y - r.y) < p.h + r.h) r.y = p.y + (p.h + r.h) * 1.02; messi.push(r); n.su = tra(n.su || 0, r.y * z - y, k); n.s = n.v * g * .42 * (n.id === indicata ? 1.22 : 1); n.p = v.map((a, i) => occ[i] + (a + destra[i] * sposta + alto[i] * n.su) * .42); n.r = faccia; };
      const lato = (n, p, da) => { const q = n.larga * grande / 2 - da; n.dove = [p[0] + dir[1] * q, p[1], p[2] - dir[0] * q]; }; lato(nFibra, [xp, .34 + .12 * grande, zr], .32); lato(nRotta, [xp, .34 + .12 * grande, zr], .32); lato(nLavora, [xr, F + .95 + .14 * grande, zr], .25); lato(nRis, [xb, .34 + .12 * grande, zb], .32); nCen.dove = [xN, yN + .84 * (1 + w * .03), zN]; nIA.dove = [cose.ia.x.x, F + .20, zd + .95]; nCas.dove = [cose.cassa.x.x, F + .20, zd + .95]; nWifi.dove = [cose.wifi.x.x, F + .20, zd + .95]; nCasa.dove = [xc - .1, .22, G.casa.p[2] + 1.0]; nSer.dove = [xs, ys + 1.95, zs];
      nFibra.vuole = ferma ? 0 : 1; nRotta.vuole = ferma ? 1 : 0; nRis.vuole = ferma ? 0 : 1; nLavora.vuole = ferma ? 1 : 0; const fresca = ora - quando < 4.5 ? ultima : null;
      for (const n of gira) { const c = n.id === 'fibra' ? 1 : n.id === 'sedi' ? (n.on ? 1 : 0) : S[n.id] ? 1 : 0, solo = !tel || !posa && (n === nRotta || n === nLavora || n.id === fresca || n.id === indicata) ? 1 : 0; n.v = tra(n.v, c * n.vuole * solo * morbido(t, 1, 1.8), k); n.visto = n.v > .03; if (!n.visto) continue; sistema(n); }
      const casaDi = { persone: posti[Math.max(0, tutti - 1)], telefoni: posti[Math.max(0, S.telefoni - 1)] }, pu = ultima && (casaDi[ultima] ? [casaDi[ultima].x.x, casaDi[ultima].z.x] : ultima === 'sedi' ? [palazzi[Math.max(0, S.sedi - 1)].p[0], palazzi[Math.max(0, S.sedi - 1)].p[2]] : G[ultima] ? [G[ultima].p[0], G[ultima].p[2]] : null), v = ora - quando; eco.visto = !!pu && v < 1.8; if (eco.visto) { eco.p = [pu[0], F + .05, pu[1]]; eco.vivi(v * 1.4, 1 - morbido(v, .9, 1.8)); LN.p = [pu[0], 1.1, pu[1]]; } LN.forza = eco.visto ? 1.6 * (1 - morbido(v, .4, 1.8)) : 0; LS.p = [0, 2.4, 0];
    };
  }, { largo: 8, alto: 5, mira: [0, .8, 0], giro: cam.giro, alza: cam.alza, dondola: 0, fov: FOV, ombraR: 10, bagliore: .46, polvere: 1, seme: 31, fine: 6, riprende: ripresa });
  const disegna = scena.disegna; return { ...scena, disegna(t, vista, post) { ultimo = [t, vista, post]; disegna(t, vista, post); } };
};
