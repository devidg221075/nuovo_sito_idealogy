/* Capodanno (30 e 31 dicembre, 1° gennaio): sul campanile un orologio che arriva a mezzanotte; in piazza i numeri luminosi dell'anno, che a mezzanotte cambiano (il 1° gennaio sono già quelli nuovi); si brinda, salta il tappo, un razzo scrive gli auguri e partono i fuochi. Oro e blu notte.
   L'anno lo decide calendario.js: qui non c'è niente da aggiornare. */
'use strict';
HERO.feste.capodanno = ({ R, TAU, lim, morbido, officina, C, lucido, bulbo, fuoco, AX: PX, AZ, alt, torri }) => {
  /* Tutto un po' più a sinistra del posto d'onore: così l'ultima cifra sta nello schermo anche sui portatili */
  const AX = PX - 1.7;
  const { ORO, BIANCO, ROSSO } = C, L = [1, -1], MEZZANOTTE = 6.2, NOTTE = [.07, .13, .48, .14], VIVO = [.16, .34, .98, .18], ACCESO = [1, .74, .26, 1.5], VETRO = lucido([.74, .84, 1, .40]), SPUMANTE = [1, .80, .34, .9];
  const nuovo = CALENDARIO.festa.righe[1], vigilia = CALENDARIO.oggi.slice(5) > '06-30', vecchio = String(nuovo - 1), sposta = (x, y, z, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1]; }, ruota = (x, y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, x, y, z, 1]; };

  let bocca, scintille;

  /* Le cifre: il percorso del tubo luminoso, larghe 1 e alte 2, con lo zero in basso al centro */
  const arco = (cx, cy, rx, ry, da, a, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const f = (da + (a - da) * i / n) / 360 * TAU; return [cx + Math.cos(f) * rx, cy + Math.sin(f) * ry]; });
  const sei = [[.36, 1.98], [.10, 1.84], [-.16, 1.56], [-.36, 1.20], [-.48, .82], ...arco(0, .55, .5, .55, 170, -190, 26)];
  const CIFRE = [arco(0, 1, .5, 1, 90, 450, 30), [[-.30, 1.60], [.08, 2], [.08, 0]], [...arco(0, 1.48, .5, .52, 170, -35), [-.5, 0], [.5, 0]], [...arco(0, 1.5, .46, .5, 150, -80), ...arco(0, .52, .5, .52, 80, -150)], [[.22, 0], [.22, 2], [-.5, .58], [.52, .58]], [[.42, 2], [-.34, 2], [-.42, 1.10], ...arco(0, .62, .5, .62, 125, -150)], sei, [[-.5, 2], [.5, 2], [-.14, 0]], [...arco(0, 1.5, .42, .5, -90, 270, 24), ...arco(0, .5, .5, .5, 90, 450, 26)], sei.map(([a, b]) => [-a, 2 - b])];
  const K = 1.42, cifra = n => { const O = officina(), p = CIFRE[n].map(([a, b]) => [a * K, b * K + .24, 0]); O.filo(p.map(([a, b]) => [a, b, -.16]), .25, lucido([.62, .40, .10, .20]), undefined, 10); for (const [a, b] of p) O.uovo(a, b, -.16, .25, .25, .25, lucido([.62, .40, .10, .20]), undefined, 0, 8, 6); O.filo(p, .15, ACCESO, undefined, 10); for (const [a, b, c] of p) O.uovo(a, b, c, .15, .15, .15, ACCESO, undefined, 0, 9, 7); return O; };
  const NX = i => AX - 4.15 + i * 1.92, NZ = AZ - .9, ny = Math.max(...[-8, -4, 0, 3].map(a => alt(AX + a, NZ))) + 2.35, numeri = [...nuovo].map((n, i) => ({ x: NX(i), ora: cifra(+n), prima: vigilia && vecchio[i] !== n ? cifra(+vecchio[i]) : null }));

  /* L'orologio: quadrante fermo, lancette che si muovono */
  const ox = torri.campanile[0] + .07, oy = torri.campanile[1] - 6.35, oz = torri.campanile[2] + 1.42, corta = officina(), lunga = officina();
  for (const [O, l, r, z] of [[corta, .84, .15, .16], [lunga, 1.22, .11, .22]]) { O.lastra([[-r, -.22, z], [r, -.22, z], [r * 1.25, l * .72, z], [0, l, z], [-r * 1.25, l * .72, z]], [.015, .02, .07, 0], undefined, [0, 0, 1]); }

  const cortile = officina();
  { const Q = cortile;
    Q.asta([ox, oy, oz - .30], [ox, oy, oz + .04], 1.62, 1.62, lucido(ORO), undefined, 44, true); Q.asta([ox, oy, oz], [ox, oy, oz + .09], 1.42, 1.42, [.78, .66, .44, .22], undefined, 44, true); Q.anello(ox, oy, oz + .06, 1.50, .13, lucido(ORO), [0, 0, 1], undefined, 44, 8);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, s = Math.sin(a), c = Math.cos(a), g = i % 3 ? .10 : .22, w = i % 3 ? .035 : .06; Q.lastra([[ox + s * 1.30 - c * w, oy + c * 1.30 + s * w, oz + .11], [ox + s * 1.30 + c * w, oy + c * 1.30 - s * w, oz + .11], [ox + s * (1.30 - g) + c * w, oy + c * (1.30 - g) - s * w, oz + .11], [ox + s * (1.30 - g) - c * w, oy + c * (1.30 - g) + s * w, oz + .11]], NOTTE, undefined, [0, 0, 1]); } Q.uovo(ox, oy, oz + .26, .17, .17, .07, lucido(ORO)); bulbo([ox, oy, oz - .4], 7.5, 5.2, [.34, .24, .09]);
    /* Il palco: alto, così su ogni schermo si vedono numeri e persone; davanti due file di lampadine e il drappo blu e oro */
    const cx = AX - 3.1, cz = AZ - .55, m = 6.6, e = 1.75; Q.scatola(cx, ny - 2.6, cz, m, 2.6, e, lucido(NOTTE)); Q.scatola(cx, ny + .02, cz, m + .10, .07, e + .10, lucido(ORO));
    Q.pelle((u, v) => [cx - m + u * m * 2, ny - .22 - v * (1.05 + .38 * Math.abs(Math.sin(u * Math.PI * 9))), cz + e + .10 + .07 * Math.sin(u * TAU * 27) * v], 162, 5, (u, v) => v > .8 ? [1, .74, .24, .40] : [.10, .19, .62, .20], undefined, -1);
    for (let i = 0; i <= 36; i++) { const x = cx - m + i / 36 * m * 2; Q.uovo(x, ny - .14, cz + e + .14, .07, .07, .05, [1, .82, .42, 1.8], undefined, 0, 7, 5); bulbo([x, ny - .14, cz + e + .22], .34, 5.2 + i * .03, [.85, .56, .20]); }
    /* Il fondale scuro dietro ai numeri, con la cornice d'oro: così l'anno si legge anche quando la città è tutta accesa */
    const fx = (NX(0) + NX(3)) / 2, fl = 3.95, fh = 3.5, fz = NZ - .62; Q.scatola(fx, ny + fh / 2, fz, fl, fh / 2, .08, [.030, .050, .170, .06]); for (const [x0, y0, x1, y1] of [[-fl, 0, -fl, fh], [-fl, fh, fl, fh], [fl, fh, fl, 0]]) Q.asta([fx + x0, ny + y0, fz + .10], [fx + x1, ny + y1, fz + .10], .09, .09, lucido(ORO), undefined, 10, true);
    /* Il brindisi */
    const mano = (p, [a, b, c]) => { const co = Math.cos(p.gira), si = Math.sin(p.gira); return [p.x + (a * co + c * si) * p.s, p.y + b * p.s, p.z + (c * co - a * si) * p.s]; };
    const calice = ([x, y, z], k = 1) => { Q.asta([x, y - .16 * k, z], [x, y + .10 * k, z], .02 * k, .02 * k, VETRO, undefined, 7); Q.asta([x, y - .18 * k, z], [x, y - .15 * k, z], .11 * k, .10 * k, VETRO, undefined, 12, true); Q.asta([x, y + .08 * k, z], [x, y + .22 * k, z], .04 * k, .105 * k, SPUMANTE, undefined, 12); Q.asta([x, y + .22 * k, z], [x, y + .50 * k, z], .105 * k, .115 * k, SPUMANTE, undefined, 12, true); Q.asta([x, y + .50 * k, z], [x, y + .60 * k, z], .115 * k, .11 * k, VETRO, undefined, 12); };
    const gente = [
      { a: -8.15, b: -1.2, s: 1.74, gira: .50, maglia: NOTTE, calzoni: [.10, .11, .20, .05], capelli: [.18, .10, .06, .04], cono: [1, .72, .14, .3], mani: [[-.10, 1.46, .44], [.24, 1.62, .46]], bottiglia: true },
      { a: -6.9, b: -.6, s: 1.66, gira: .10, maglia: [.78, .06, .10, .18], gonna: [.78, .06, .10, .16], capelli: [.52, .30, .12, .06], lunghi: true, mani: [[-.34, .98, .16], [.34, 2.14, .22]], beve: 1 },
      { a: -5.7, b: -1.0, s: 1.76, gira: -.35, maglia: [.92, .94, 1, .20], calzoni: [.12, .16, .34, .06], capelli: [.10, .07, .06, .03], baffi: true, mani: [[-.38, 2.12, .20], [.36, .98, .16]], beve: 0 },
      { a: -9.15, b: .35, s: 1.14, gira: .25, maglia: VIVO, capelli: [.30, .16, .08, .05], cono: [.94, .20, .30, .3], mani: [[-.44, 1.96, .20], [.46, 2.02, .20]], stellina: true }
    ];
    for (const p of gente) { p.x = AX + p.a; p.z = AZ + p.b; p.y = ny + .08; Q.persona(p); if (p.beve !== undefined) calice(mano(p, p.mani[p.beve]), 1.25);
      if (p.bottiglia) { const m0 = mano(p, [-.12, 1.40, .46]), m1 = mano(p, [.34, 1.98, .60]), d = [0, 1, 2].map(i => m1[i] - m0[i]), P = k => [0, 1, 2].map(i => m0[i] + d[i] * k), V1 = lucido([.05, .26, .13, .10]); Q.asta(P(-.10), P(.55), .165, .165, V1, undefined, 16, true); Q.asta(P(.55), P(.76), .165, .07, V1, undefined, 16); Q.asta(P(.76), P(1), .07, .065, lucido(ORO), undefined, 12, true); Q.asta(P(.12), P(.42), .172, .172, [1, .90, .66, .24], undefined, 16); bocca = [P(1.02), d.map(v => v / Math.hypot(...d))]; }
      if (p.stellina) { const q = mano(p, p.mani[0]); scintille = [q[0] - .12, q[1] + .62, q[2] + .04]; Q.asta(q, scintille, .014, .012, [.60, .60, .66, .1], undefined, 5); }
    }
    const F = [[1, .76, .20, .28], [.94, .95, 1, .22], VIVO]; Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 3.6 : 0)), torri.palazzo, F, 20, .55, .10); Q.festone([-12, alt(-12, 13) + 4.6, 13], [3.2, alt(3.2, 17) + 4.8, 17], F, 22, .5, .08);
  }

  /* Il razzo che scrive gli auguri */
  const volo = officina();
  { const S = volo, B = lucido(VIVO), O = lucido(ORO); S.asta([-1.30, 1, 0], [.95, 1, 0], .46, .46, (u) => (u * 6 % 1) < .5 ? O : B, undefined, 36, true); for (const x of [-1.24, -.20, .88]) S.anello(x, 1, 0, .47, .07, lucido(BIANCO), [1, 0, 0], undefined, 32, 7); S.pelle((u, v) => { const r = .50 * Math.pow(1 - v, .72), f = u * TAU; return [.95 + v * 1.25, 1 + Math.cos(f) * r, Math.sin(f) * r]; }, 32, 12, lucido([.90, .10, .16, .24]), undefined, -1); S.uovo(2.20, 1, 0, .09, .09, .09, ACCESO);
    S.asta([.30, .47, 0], [-3.30, .47, 0], .055, .045, C.LEGNO, undefined, 8, true); for (let i = 0; i < 4; i++) { const f = i / 4 * TAU + TAU / 8, c = Math.cos(f), s = Math.sin(f); S.lastra([[-.55, 1 + c * .44, s * .44], [-1.30, 1 + c * .44, s * .44], [-1.62, 1 + c * .98, s * .98], [-1.25, 1 + c * .90, s * .90]], lucido(ROSSO), undefined, [0, -s, c]); }
    for (const [x, a, r, c] of [[-1.80, .70, .34, [1, .46, .10, 2.2]], [-1.62, .44, .22, [1, .86, .46, 3]]]) S.uovo(x, 1, 0, a, r, r, c, [.05, 21, 0, 9], 0, 14, 10); }

  const G = [1.8, 1.20, .36], W = [1.6, 1.5, 1.3], B = [.52, .95, 1.9], K1 = [1.9, .42, .50], V = [.50, 1.6, .80], P = [1.35, .62, 1.8];
  [[-13, 27, -22, 0, 3.0, 9, G, W, 0], [4, 25, -30, .5, 3.3, 8, B, W, 0], [16, 23, -24, .9, 3.1, 8, G, W, 0], [28, 25, -26, 1.4, 3.4, 10, K1, G, 0], [-20, 33, -34, 1.7, 3.7, 12, B, W, 2], [10, 21, -20, 2.1, 3.2, 7, V, W, 0], [22, 19, -20, 2.5, 3.0, 7, P, W, 0], [36, 30, -34, .7, 3.6, 11, G, W, 2], [-7, 21, -16, 2.7, 3.3, 6, K1, W, 0]].forEach(f => fuoco(...f));

  return {
    volo, cortile, neve: 1, lunga: 4.9, aggancio: 1, coda: 1.9, largo: .76, dritto: .75, dura: 2.2, fuochiDa: MEZZANOTTE, fuochiGrana: 1.5, fuochiCoda: 4,
    tinte: { or1: [.105, .135, .390], or2: [.250, .200, .430], zenit: [.030, .044, .165], tram: [1, .72, .34, .34], largoT: 3.6, luna: [0, 0, 1, 0], falce: 0, nebbia: .85 },
    luci: [[1, .76, .26], [1, .95, .82], [.34, .56, 1]], lanterne: [[1, .78, .34]], punta: [1, .88, .56],
    lettere: [[1, .76, .24], [1, .95, .72]], scia: { tipo: 0, colori: [[1, .70, .24], [1, .90, .60], [1, .50, .16]], cade: .5, larga: .9, grana: 1.5, fitta: 200 },
    aria: { tipo: 2, quanti: 620, colori: [[1, .74, .22], [.94, .95, 1], [.30, .50, 1], [1, .86, .50]], vento: [1.0, 2.0, .3], grana: [.18, .14], lati: 20, da: MEZZANOTTE + .3, luce: 1.05 },
    solidi({ ora: t, pezzo }) {
      /* Un quarto d'ora in pochi secondi, poi le lancette restano su mezzanotte */
      const m = vigilia ? 1 - morbido(t, 1.4, MEZZANOTTE) : 0, a = m * TAU / 4; pezzo(lunga, ruota(ox, oy, oz, a)); pezzo(corta, ruota(ox, oy, oz, a / 12));
      for (const [i, n] of numeri.entries()) { const g = n.prima ? morbido(t, MEZZANOTTE + .10 + i * .06, MEZZANOTTE + 1.10 + i * .06) : 1; pezzo(g < .5 ? n.prima : n.ora, sposta(n.x, ny, NZ, g < .5 ? g * Math.PI : (g - 1) * Math.PI)); }
    },
    /* Lo spumante che schizza e la stellina del bambino */
    luciVive({ t, punti }) {
      const d = [], h = n => { const v = Math.sin(n * 91.7) * 4375.5; return v - Math.floor(v); };
      if (t > MEZZANOTTE) { const [o, v] = bocca, forza = .35 + .65 * Math.exp(-(t - MEZZANOTTE) * .35), passo = .012, n0 = Math.floor(t / passo); for (let j = 0; j < 90; j++) { const i = n0 - j, q = t - i * passo; if (i * passo < MEZZANOTTE || q > 1.05) continue; const k = (3.6 + h(i) * 2.6) * forza, l = Math.pow(1 - q / 1.05, 1.2) * (.5 + .5 * h(i + 5)); d.push(o[0] + (v[0] + (h(i + 1) - .5) * .42) * k * q, o[1] + (v[1] + (h(i + 2) - .5) * .30) * k * q - 4.2 * q * q, o[2] + (v[2] + (h(i + 3) - .5) * .42) * k * q, .16 + .14 * h(i + 4), l * 1.0, l * .82, l * .48, 0); } }
      { const a = morbido(t, 3.4, 4.4), [x, y, z] = scintille, n0 = Math.floor(t * 26); if (a > 0) { d.push(x, y, z, .95, a * 1.1, a * .82, a * .42, 0); for (let j = 0; j < 44; j++) { const s = n0 - j % 4, q = (t * 26 - s) / 4, f = h(s * 7 + j) * TAU, e = h(s * 3 + j * 5) * 2 - 1, r = (.12 + .62 * q) * (.55 + .6 * h(j + s)), c = Math.sqrt(1 - e * e), l = a * (1 - q) * 1.1; if (l > .02) d.push(x + Math.cos(f) * c * r, y + e * r - q * q * .12, z + Math.sin(f) * c * r, .13, l, l * .82, l * .46, 0); } } }
      if (d.length) punti(d, 0);
    }
  };
};
HERO.feste.capodanno.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 0 && x < 16 && z > 15 && z < 25) };
