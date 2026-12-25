/* Pasquetta (lunedì): la gita fuori porta. Una piccola auto rossa carica di ceste vola e scrive gli auguri; davanti alla porta il picnic sotto l'albero, con la tovaglia a quadri, l'altalena e il pallone. */
'use strict';
HERO.feste.pasquetta = ({ R, TAU, fra, scegli, officina, C, lucido, bulbo, AX, AZ, ay, alt }) => {
  const { ROSSO, GIALLO, ORO, TURCHESE, VERDE, BIANCO, NERO, LEGNO, ARANCIO, BLU, CREMA } = C, L = [1, -1], VIMINI = [.80, .56, .30, .12], VIMINI2 = [.64, .41, .19, .10], quadri = (u, v, n = 9) => (Math.floor(u * n) + Math.floor(v * n)) % 2 ? [.88, .08, .08, .18] : [.97, .95, .92, .2];
  const cesto = (O, x, y, z, s, g) => { O.asta([x, y, z], [x, y + .42 * s, z], .34 * s, .46 * s, u => Math.floor(u * 14) % 2 ? VIMINI : VIMINI2, g, 14, true); O.anello(x, y + .42 * s, z, .46 * s, .045 * s, VIMINI2, [0, 1, 0], g, 22, 6); const m = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; m.push([x + Math.cos(a) * .44 * s, y + .42 * s + Math.sin(a) * .55 * s, z]); } O.filo(m, .035 * s, VIMINI2, g, 6); };

  const volo = officina();
  { const S = volo, V1 = lucido([.90, .07, .06, .22]), TETTO = lucido([.98, .92, .80, .24]), VETRO = lucido([.52, .76, 1, .42]), CR = lucido([.84, .86, .92, .16]), arco = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const f = a + (b - a) * i / n; return [cx + Math.cos(f) * r, cy + Math.sin(f) * r]; });
    /* Carrozzeria e abitacolo */
    S.sagoma([[1.88, .52], [1.94, .86], [1.76, 1.12], [1.30, 1.28], [.86, 1.34], [-1.10, 1.36], [-1.62, 1.22], [-1.90, .92], [-1.90, .52], [-1.55, .42], [1.55, .42]], 0, .82, V1, undefined, .16);
    S.sagoma([[.98, 1.28], [.52, 2.00], [.20, 2.14], [-.72, 2.14], [-1.16, 1.90], [-1.48, 1.28]], 0, .70, TETTO, undefined, .15); for (const l of L) { S.lastra([[.80, 1.36, l * .715], [.42, 1.94, l * .715], [-.10, 1.98, l * .715], [-.10, 1.36, l * .715]], VETRO, undefined, [0, 0, l]); S.lastra([[-.22, 1.36, l * .715], [-.22, 1.98, l * .715], [-.70, 1.98, l * .715], [-1.02, 1.80, l * .715], [-1.26, 1.36, l * .715]], VETRO, undefined, [0, 0, l]); S.scatola(0, 1.12, l * .83, 1.72, .025, .02, CR); S.scatola(-.02, 1.02, l * .835, .11, .025, .025, CR); }
    S.lastra([[.99, 1.34, .56], [.99, 1.34, -.56], [.60, 1.94, -.50], [.60, 1.94, .50]], VETRO, undefined, [.85, .5, 0]);
    for (const l of L) { S.uovo(1.78, .96, l * .56, .16, .17, .17, lucido([1, .93, .68, 2.2])); S.anello(1.80, .96, l * .56, .17, .03, CR, [1, .15, 0]); S.uovo(-1.88, .92, l * .58, .06, .12, .09, [1, .10, .06, 1.4]); for (const x of [1.18, -1.18]) { S.pelle((u, v) => [x + Math.cos(u * Math.PI) * (.50 - .05 * v), .46 + Math.sin(u * Math.PI) * (.52 - .05 * v), l * (.66 + v * .24)], 14, 2, V1, undefined, l); const g = [x, .42, 9, 8]; S.anello(x, .42, l * .80, .29, .125, NERO, [0, 0, 1], undefined, 26, 9); S.asta([x, .42, l * .74], [x, .42, l * .91], .19, .17, CR, g, 14, true); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; S.uovo(x + Math.cos(a) * .11, .42 + Math.sin(a) * .11, l * .92, .03, .03, .015, NERO, g, 0, 7, 5); } } S.uovo(.92, 1.50, l * .94, .05, .09, .11, CR); }
    S.asta([1.98, .58, -.72], [1.98, .58, .72], .07, .07, CR, undefined, 9); S.asta([-1.98, .58, -.72], [-1.98, .58, .72], .07, .07, CR, undefined, 9); S.cuore(1.96, .84, 0, .09, .04, CR, undefined, 14, 4);
    /* Chi guida saluta, accanto c'è chi ride */
    S.uovo(.20, 1.66, .34, .17, .20, .17, C.PELLE); S.uovo(.15, 1.75, .34, .19, .15, .18, [.22, .12, .06, .04]); S.uovo(-.52, 1.64, .30, .16, .19, .16, C.PELLE); S.uovo(-.57, 1.70, .28, .20, .20, .18, [.60, .30, .10, .06]);
    { const g = [.78, 1.42, 1, 2]; S.asta([.10, 1.42, .74], [.06, 1.96, 1.02], .075, .06, TURCHESE, g); S.uovo(.05, 2.05, 1.05, .08, .09, .06, C.PELLE, g); }
    /* Sul portapacchi: cesta, coperta a quadri arrotolata, pallone, ombrellone chiuso */
    for (const z of [-.5, .5]) S.asta([-1.05, 2.26, z], [.45, 2.26, z], .035, .035, CR); for (const x of [-.95, -.30, .35]) { S.asta([x, 2.26, -.5], [x, 2.26, .5], .03, .03, CR); for (const l of L) S.asta([x, 2.12, l * .5], [x, 2.26, l * .5], .03, .03, CR); }
    cesto(S, -.02, 2.28, .10, .92); S.uovo(-.12, 2.76, .12, .17, .14, .12, [.78, .48, .18, .12]); S.asta([.10, 2.66, .02], [.24, 3.12, -.04], .07, .05, lucido([.12, .36, .16, .12]), undefined, 9, true); S.asta([-.72, 2.42, -.44], [-.72, 2.42, .44], .19, .19, (u) => quadri(u, .1, 10), undefined, 16, true); S.asta([-1.10, 2.36, -.36], [.62, 2.36, -.36], .07, .11, u => Math.floor(u * 6) % 2 ? GIALLO : BLU, undefined, 12, true); S.uovo(-1.00, 2.52, .24, .20, .20, .20, (u, v) => (Math.floor(u * 6) + Math.floor(v * 4)) % 2 ? BIANCO : NERO, undefined, .3, 14, 10);
  }

  const cortile = officina();
  { const Q = cortile, x = AX, z = AZ, y = ay;
    /* L'albero con l'altalena */
    Q.filo([[x + .6, y - .2, z - .4], [x + .5, y + 1.6, z - .4], [x + .65, y + 3.4, z - .4]], t => .52 - .16 * t, LEGNO, undefined, 11); Q.filo([[x + .6, y + 3.3, z - .4], [x - 1.0, y + 4.5, z - .2], [x - 2.9, y + 4.75, z]], t => .26 - .13 * t, LEGNO, undefined, 9); Q.filo([[x + .6, y + 3.2, z - .4], [x + 1.8, y + 4.6, z - .4]], t => .24 - .1 * t, LEGNO, undefined, 8);
    for (const [a, b, c, r] of [[.6, 6.6, -.4, 2.0], [-1.3, 5.9, -.3, 1.5], [2.3, 5.6, -.3, 1.45], [-2.6, 5.4, -.1, 1.05], [.3, 5.4, .5, 1.5], [1.4, 7.7, -.4, 1.2], [-.7, 7.4, -.4, 1.25]]) { Q.chioma(x + a, y + b, z + c, r, k => [.13 + .30 * k, .34 + .34 * k, .12 + .12 * k, .07 + .05 * k]); for (let i = 0; i < 9; i++) { const f = R() * TAU, h = R() * 1.2 - .5; Q.uovo(x + a + Math.cos(f) * r * .96, y + b + h * r * .7, z + c + Math.abs(Math.sin(f)) * r * .96, .12, .12, .12, [1, .78, .88, .3], undefined, 0, 7, 5); } }
    { const sx = x - 2.25, sy = y + 4.65, sz = z + .02, g = [sx, sy, 0, 4]; for (const l of L) Q.asta([sx + l * .42, sy, sz], [sx + l * .42, sy - 3.35, sz + .1], .028, .028, [.86, .78, .62, .12], g, 5); Q.scatola(sx, sy - 3.38, sz + .1, .58, .055, .26, [.66, .34, .14, .1], g); Q.persona({ x: sx, y: sy - 4.42, z: sz + .08, s: 1.12, seduta: true, maglia: GIALLO, calzoni: BLU, capelli: [.44, .20, .07, .05], lunghi: true, mani: [[-.40, 1.72, .04], [.40, 1.72, .04]], g }); }
    /* La tovaglia, stesa sul prato */
    const tx = x - 4.9, tz = z - 1.4, W = 2.5, D = 1.35, su = (a, b) => alt(a, b) + .10; Q.pelle((u, v) => { const a = tx + (u - .5) * 2 * W, b = tz + (v - .5) * 2 * D; return [a, su(a, b) + .02 * Math.sin(u * 14) * Math.sin(v * 9), b]; }, 20, 12, (u, v) => (Math.floor(u * 20) + Math.floor(v * 12)) % 2 ? [.88, .08, .08, .20] : [.98, .96, .93, .22], undefined, -1);
    const posa = (a, b) => [tx + a, su(tx + a, tz + b) + .02, tz + b]; cesto(Q, ...posa(-1.5, -.5), 1.55); { const [a, b, c] = posa(-1.5, -.5); Q.asta([a - .3, b + .5, c], [a + .15, b + 1.45, c + .05], .12, .10, [.86, .56, .24, .14], undefined, 9, true); Q.asta([a + .32, b + .5, c + .1], [a + .42, b + 1.12, c + .1], .13, .13, lucido([.12, .38, .18, .14]), undefined, 11, true); Q.asta([a + .42, b + 1.12, c + .1], [a + .46, b + 1.42, c + .1], .055, .05, lucido([.12, .38, .18, .14]), undefined, 9, true); }
    /* Colomba, salame, pecorino, baccelli, bicchieri, uova sode, chitarra */
    { const [a, b, c] = posa(.15, -.15); Q.asta([a, b, c], [a, b + .05, c], .62, .66, lucido(BIANCO), undefined, 24, true); Q.uovo(a, b + .26, c, .30, .22, .52, [.78, .44, .14, .14]); Q.uovo(a, b + .26, c, .55, .19, .22, [.78, .44, .14, .14]); for (let i = 0; i < 22; i++) Q.uovo(a + (R() - .5) * .8, b + .42 + R() * .05, c + (R() - .5) * .5, .035, .03, .035, [1, .95, .84, .3], undefined, 0, 6, 4); }
    { const [a, b, c] = posa(1.35, .35); Q.scatola(a, b + .05, c, .58, .05, .34, [.66, .42, .20, .1]); Q.asta([a - .42, b + .22, c - .05], [a + .18, b + .22, c + .05], .14, .13, [.56, .10, .10, .12], undefined, 12, true); for (let i = 0; i < 3; i++) Q.asta([a + .26 + i * .09, b + .20 - i * .035, c + .06], [a + .30 + i * .09, b + .20 - i * .035, c + .06], .13, .13, [.70, .16, .14, .14], undefined, 12, true); }
    { const [a, b, c] = posa(1.75, -.7); Q.asta([a, b, c], [a, b + .34, c], .40, .40, [.94, .82, .50, .16], undefined, 20, true); for (let i = 0; i < 2; i++) { const [p, q, r] = posa(.95 + i * .34, -.95 + i * .1); Q.asta([p, q, r], [p, q + .34, r], .09, .11, lucido([.62, .08, .16, .3]), undefined, 10, true); } }
    for (let i = 0; i < 4; i++) { const [a, b, c] = posa(-.45 + i * .22, .85); Q.uovo(a, b + .12, c, .10, .13, .10, lucido([[1, .52, .66, .2], [.3, .72, .8, .2], [1, .82, .3, .2], [.5, .78, .4, .2]][i])); }
    const px = tx - 3.0, pz = tz + .5; Q.uovo(px, alt(px, pz) + .42, pz, .42, .42, .42, (u, v) => (Math.floor(u * 6) + Math.floor(v * 4)) % 2 ? BIANCO : NERO, undefined, .4, 18, 12);
    /* Bandierine dall'albero alle case */
    const F = [ROSSO, GIALLO, VERDE, TURCHESE, ARANCIO]; Q.festone([x - .2, y + 5.0, z], [3.4, alt(3.4, 17.5) + 5.0, 17.5], F, 15, .46, .09); Q.festone([3.4, alt(3.4, 17.5) + 5.0, 17.5], [-9, alt(-9, 15) + 4.6, 15], F, 16, .46, .08);
  }

  return {
    volo, cortile, lunga: 6.6, aggancio: 3.3, coda: 1.9, dritto: .55, largo: 1.05,
    tinte: { or1: [.220, .300, .560], or2: [.400, .430, .620], zenit: [.050, .095, .290], tram: [1, .82, .54, .42], largoT: 2.6, luna: [0, 0, 1, 0], falce: 0, prato: [.080, .225, .115, .90], campi: [.34, .24, .060, .5], nebbia: .55 },
    luci: [[1, .20, .12], [1, .80, .22], [.24, .80, .40], [.20, .70, .84]], lanterne: [[1, .80, .30]], punta: [1, .94, .74],
    lettere: [[1, .74, .20], [1, .92, .54]], scia: { tipo: 5, colori: [[.92, .94, 1], [1, .97, .90], [.80, .86, .96]], cade: -.10, larga: .8, y: -2.6, grana: 1.5, fitta: 60, vive: 2.0 }
  };
};
HERO.feste.pasquetta.stagione = 'primavera';
HERO.feste.pasquetta.campagna = { chiome: [[.36, .66, .24], [.26, .54, .20], [.98, .72, .82], [.98, .92, .96], [.46, .70, .28]], libera: (x, z, fiore) => !(x > 2 && x < 16 && z > 15 && z < 25) };
