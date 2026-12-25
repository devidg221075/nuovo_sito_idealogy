/* Immacolata (8 dicembre): un angelo con la stella scrive gli auguri, dodici stelle d'oro girano sopra il campanile, nevica; davanti alla porta la famiglia che quel giorno, per tradizione, fa l'albero di Natale. Azzurro, bianco e oro. */
'use strict';
HERO.feste.immacolata = ({ V, R, TAU, fra, scegli, morbido, officina, C, lucido, bulbo, AX, AZ, ay, alt }) => {
  const { ORO, BIANCO, LEGNO, PELLE, ROSSO } = C, L = [1, -1], CELESTE = [.38, .62, 1, .26], stella = (O, x, y, z, r, s, c, g) => O.sagoma(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i / 10 * TAU, k = i % 2 ? r * .44 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), z, s, c, g, r * .08);

  const volo = officina();
  { const S = volo, ala = [.42, 3.4, 0, 5], PIUMA = [.95, .97, 1, .44];
    /* La veste lunga che scende all'indietro */
    S.pelle((u, v) => { const a = u * TAU, r = .24 + v * .52 + (v > .8 ? .05 * Math.sin(a * 7) : 0); return [.10 - v * v * 1.75 + Math.cos(a) * r * .82, 1.95 - v * 1.75, Math.sin(a) * r]; }, 34, 14, (u, v) => v > .93 ? [1, .76, .28, .5] : [.92, .95, 1, .34 + .04 * Math.sin(u * TAU * 7)], [.1, .35, 0, 3], 1); S.uovo(.10, 1.98, 0, .25, .32, .28, [.92, .95, 1, .34]); S.asta([-.16, 1.72, 0], [.34, 1.72, 0], .012, .012, ORO); S.anello(.08, 1.74, 0, .275, .035, CELESTE, [.12, 1, 0]);
    /* Braccia in avanti con la stella */
    for (const l of L) { S.asta([.14, 2.14, l * .24], [.52, 2.06, l * .24], .12, .15, [.92, .95, 1, .34], undefined, 11); S.asta([.52, 2.06, l * .24], [.84, 2.24, l * .10], .075, .06, PELLE); S.uovo(.88, 2.26, l * .08, .07, .07, .07, PELLE); } stella(S, 1.18, 2.42, 0, .42, .09, [1, .80, .30, 2.0]);
    S.uovo(.22, 2.56, 0, .25, .28, .24, PELLE, undefined, 0, 18, 12); S.uovo(.15, 2.63, 0, .27, .26, .27, [.92, .66, .24, .16], undefined, .2, 18, 12); S.uovo(-.02, 2.34, 0, .20, .30, .22, [.92, .66, .24, .16], undefined, -.2); for (const l of L) { S.uovo(.43, 2.58, l * .09, .02, .035, .025, [.05, .04, .08, 0]); S.uovo(.41, 2.49, l * .14, .02, .03, .04, [1, .46, .42, .2]); } S.filo([[.435, 2.45, -.06], [.455, 2.43, 0], [.435, 2.45, .06]], .012, [.75, .16, .16, .1], undefined, 5); S.anello(.12, 3.0, 0, .27, .032, [1, .82, .36, 2.0], [.25, 1, 0]);
    /* Ali di piume */
    for (const l of L) for (const [n, len, y0, c] of [[8, 1.75, 0, PIUMA], [6, 1.10, .05, [.80, .88, 1, .40]]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), a = .25 + t * 1.15, z0 = .16 + t * .10, k = len * (1 - t * .42), e = [-.12 - Math.cos(a) * .0 - Math.sin(a) * k * .62, 2.05 + y0 + Math.cos(a) * k * .55 + .10, l * (z0 + Math.cos(a) * k * .75 + .15)], b = [-.12, 2.05 + y0 - t * .25, l * z0], w = .15; S.lastra([b, [b[0] + (e[0] - b[0]) * .6 + w, b[1] + (e[1] - b[1]) * .6 + w * .4, b[2] + (e[2] - b[2]) * .6], e, [b[0] + (e[0] - b[0]) * .6 - w, b[1] + (e[1] - b[1]) * .6 - w * .4, b[2] + (e[2] - b[2]) * .6]], c, ala, V.norm([.5, .5, l * -.5])); }
  }

  const cortile = officina();
  { const Q = cortile, x = AX + .4, z = AZ - .5, y = alt(x, z) - .1;
    /* L'abete: cinque piani di rami con la neve sulle punte */
    Q.asta([x, y, z], [x, y + 1.3, z], .34, .30, LEGNO, undefined, 12); const piani = [[2.75, 1.0, 2.3], [2.35, 2.3, 2.1], [1.90, 3.6, 1.9], [1.42, 4.8, 1.7], [.92, 5.9, 1.6]]; for (const [r, h, a] of piani) { Q.pelle((u, v) => { const f = u * TAU, k = r * v * (1 + (v > .5 ? .10 * Math.sin(f * 11 + h) * (v - .5) * 2 : 0)); return [x + Math.cos(f) * k, y + h + a * (1 - v) - (v > .9 ? .10 * Math.abs(Math.sin(f * 5.5 + h)) : 0), z + Math.sin(f) * k]; }, 44, 9, (u, v) => v > .86 ? [.86, .92, 1, .22] : [.05 + .05 * v, .27 + .12 * v, .16 + .05 * v, .07], undefined, 1); }
    const inPiano = (i, f, v = .84) => { const [r, h, a] = piani[i]; return [x + Math.cos(f) * r * v, y + h + a * (1 - v) + .06, z + Math.sin(f) * r * v]; }, PAL = [lucido([1, .70, .20, .4]), lucido([.36, .60, 1, .34]), lucido([.94, .96, 1, .34])];
    for (let i = 0; i < 5; i++) for (let k = 0, n = [15, 13, 10, 7, 4][i]; k < n; k++) { const f = k / n * TAU + i * .7; if (i === 3 && Math.cos(f) < -.2) continue; const p = inPiano(i, f, .90); Q.uovo(p[0], p[1] - .10, p[2], .17, .17, .17, PAL[(k + i) % 3], undefined, 0, 11, 8); } for (let k = 0; k < 95; k++) { const t = k / 95, f = t * TAU * 6.5, i = Math.min(4, Math.floor(t * 5)), p = inPiano(i, f, .95 - (t * 5 - i) * .55); bulbo([p[0], p[1] + .05, p[2]], .40, 6 + t * 2.4, k % 3 ? [.62, .46, .18] : [.24, .40, .62]); }
    /* La scala con chi mette la stella */
    const A = [x - 3.0, alt(x - 3.0, z + 1.3), z + 1.3], B = [x - .9, y + 6.2, z + .7]; for (const l of L) Q.asta([A[0], A[1], A[2] + l * .36], [B[0], B[1], B[2] + l * .30], .06, .06, LEGNO); for (let i = 1; i < 16; i++) { const p = A.map((v, k) => v + (B[k] - v) * i / 16); Q.asta([p[0], p[1], p[2] - .35], [p[0], p[1], p[2] + .35], .045, .045, LEGNO, undefined, 6); }
    { const p = A.map((v, k) => v + (B[k] - v) * .50); Q.persona({ x: p[0] - .10, y: p[1] + .05, z: p[2] + .05, s: 1.62, gira: 1.05, maglia: [.20, .40, .92, .16], calzoni: [.20, .18, .26, .06], capelli: [.18, .10, .06, .04], mani: [[-.10, 2.08, .52], [.20, 2.10, .52]] }); stella(Q, p[0] + 1.02, p[1] + .05 + 2.36 * 1.62, p[2] + .62, .52, .10, [1, .80, .30, 1.8]); bulbo([p[0] + 1.02, p[1] + 2.4 * 1.62, p[2] + .8], 2.4, 5.8, [.50, .34, .10]); }
    /* La mamma con una palla e il bambino davanti alla scatola */
    { const a = AX - 4.9, b = AZ - 1.4, c = alt(a, b); Q.persona({ x: a, y: c, z: b, s: 1.76, gira: .75, maglia: [.92, .94, 1, .2], gonna: [.22, .36, .72, .14], capelli: [.50, .26, .10, .06], lunghi: true, mani: [[-.30, 1.02, .30], [.26, 1.62, .54]] }); const m = [a + (.26 * Math.cos(.75) + .54 * Math.sin(.75)) * 1.76, c + 1.62 * 1.76, b + (.54 * Math.cos(.75) - .26 * Math.sin(.75)) * 1.76]; Q.uovo(m[0], m[1] - .30, m[2], .24, .24, .24, PAL[0], undefined, 0, 14, 10); }
    { const a = AX - 6.4, b = AZ - .7, c = alt(a, b); Q.persona({ x: a, y: c, z: b, s: 1.16, gira: .6, maglia: [.90, .14, .16, .18], calzoni: [.18, .24, .48, .07], capelli: [.24, .13, .07, .04], mani: [[-.40, 1.96, .22], [.44, 1.98, .22]] }); const q = AX - 5.4, w = AZ + .4, e = alt(q, w); Q.scatola(q, e + .34, w, .72, .34, .50, [.70, .50, .30, .10]); for (const l of L) Q.lastra([[q - .72, e + .68, w + l * .50], [q + .72, e + .68, w + l * .50], [q + .72, e + .84, w + l * .86], [q - .72, e + .84, w + l * .86]], [.78, .58, .36, .12], undefined, [0, 1, 0]); for (let i = 0; i < 12; i++) Q.uovo(q - .52 + (i % 4) * .34, e + .74, w - .28 + Math.floor(i / 4) * .28, .16, .16, .16, PAL[i % 3], undefined, 0, 10, 7); }
  }

  return {
    volo, cortile, neve: 1, lunga: 4.4, aggancio: 2.3, coda: .5, largo: 1.0, dritto: 1,
    tinte: { or1: [.110, .165, .430], or2: [.215, .270, .540], zenit: [.040, .062, .200], tram: [.70, .82, 1, .34], largoT: 4 },
    luci: [[1, .80, .36], [.46, .70, 1], [.94, .96, 1]], lanterne: [[1, .80, .40], [.52, .74, 1]], punta: [1, .90, .66],
    lettere: [[1, .82, .40], [.92, .96, 1]], scia: { tipo: 4, colori: [[1, .82, .40], [.62, .80, 1], [1, .96, .86]], cade: .3, larga: 1.1, grana: .85, fitta: 120 },
    aria: { tipo: 5, quanti: 1000, colori: [[.92, .95, 1], [.80, .88, 1], [1, 1, 1], [.86, .92, 1]], vento: [.8, 2.2, .3], grana: [.08, .14], lati: 16, quasi: .55, da: 0 },
    /* La corona di dodici stelle sopra il campanile */
    luciVive({ t, punta, pieno, punti }) { const d = [], a = morbido(t, 6.2, 8.6); if (a <= 0) return; for (let i = 0; i < 12; i++) { const f = i / 12 * TAU + t * .16, r = 3.0 * (.4 + .6 * a), v = a * (.80 + .25 * Math.sin(t * 2.2 + i * 1.9)); d.push(punta[0] + Math.cos(f) * r, punta[1] + .2 + Math.sin(f) * r * .30, punta[2] + Math.sin(f) * r, .62, v * .80, v * .58, v * .20, 0); } punti(d, 4); }
  };
};
