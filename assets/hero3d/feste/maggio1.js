/* 1° maggio, festa del lavoro: chi porta la fibra. Un tecnico con il casco vola su una bobina e srotola il cavo di luce che scrive gli auguri; davanti alla porta il furgone, il palo e un collega sulla scala; garofani rossi. */
'use strict';
HERO.feste.maggio1 = ({ R, TAU, fra, officina, C, lucido, bulbo, AX, AZ, ay, alt }) => {
  const { ORO, BIANCO, NERO, LEGNO, GIALLO } = C, L = [1, -1], VIVO = [.14, .30, .90, .16], SOLE = [1, .72, .12, .26], ALTA = [1, .42, .05, .26], BLU = [.10, .17, .42, .08], CASCO = lucido([1, .74, .08, .30]), FERRO = lucido([.74, .78, .88, .10]);

  const volo = officina();
  { const S = volo, cy = .86, g = [0, cy, 3.4, 8], LIN = lucido([.20, .36, .95, .18]);
    for (let i = 0; i < 7; i++) S.anello(0, cy, -.51 + i * .17, .56, .10, i % 2 ? [1, .72, .16, .7] : [1, .82, .32, 1.0], [0, 0, 1], undefined, 26, 6);
    for (const l of L) { S.asta([0, cy, l * .60], [0, cy, l * .72], .86, .86, LIN, undefined, 32, true); S.anello(0, cy, l * .66, .86, .065, SOLE, [0, 0, 1], undefined, 32, 6); S.asta([0, cy, l * .70], [0, cy, l * .78], .17, .15, FERRO, undefined, 14, true); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; S.uovo(Math.cos(a) * .52, cy + Math.sin(a) * .52, l * .725, .13, .13, .03, SOLE, g, 0, 12, 7); } }
    /* Il tecnico, seduto sulla bobina: una mano avanti, l'altra saluta */
    const s = 1.72, y = 1.66 - s * .80; S.persona({ x: -.10, y, z: 0, s, gira: 1.05, seduta: true, maglia: ALTA, calzoni: BLU, capelli: [.18, .10, .06, .04], casco: CASCO, mani: [[-.50, 2.02, .26], [.34, 1.24, .50]] }); S.anello(-.10, y + s * 1.20, 0, .42, .045, [.95, .97, .80, .7], [0, 1, 0]);
    /* Il cavo che si srotola */
    S.filo([[-.1, cy - .60, 0], [-.7, cy - .66, 0], [-1.3, cy - .52, 0], [-1.9, cy - .30, 0]], .06, [1, .84, .40, 1.8], [-.3, .5, 0, 3], 8);
  }

  const cortile = officina();
  { const Q = cortile;
    /* Il palo con la cassetta e i cavi di luce verso la città */
    const px = AX + .9, pz = AZ - .3, py = alt(px, pz) - .1; Q.asta([px, py, pz], [px, py + 9.4, pz], .24, .17, LEGNO, undefined, 14, true); for (const h of [8.7, 7.7]) { Q.scatola(px, py + h, pz, 1.45, .10, .10, LEGNO); for (const a of [-1.25, -.7, .7, 1.25]) { Q.asta([px + a, py + h + .1, pz], [px + a, py + h + .28, pz], .05, .05, FERRO); Q.uovo(px + a, py + h + .36, pz, .11, .13, .11, lucido([.50, .82, 1, .5])); } }
    Q.scatola(px - .10, py + 5.9, pz + .30, .42, .55, .22, lucido([.86, .88, .94, .14])); Q.scatola(px - .10, py + 5.9, pz + .53, .30, .40, .02, SOLE); for (let i = 0; i < 4; i++) { const p = [px - .28 + i * .12, py + 5.62, pz + .58]; Q.uovo(...p, .035, .035, .03, [.4, 1, .5, 3]); } bulbo([px - .1, py + 5.9, pz + .7], 1.6, 6, [.7, .5, .15]);
    [[-1.25, 8.7, 6.5, 12.2, 5.6], [-.7, 7.7, 2.0, 16.4, 5.0], [1.25, 8.7, 16.5, 10.5, 5.8]].forEach(([a, h, x2, z2, y2], k) => { const A = [px + a, py + h + .46, pz], B = [x2, alt(x2, z2) + y2, z2], p = []; for (let i = 0; i <= 18; i++) { const t = i / 18; p.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - Math.sin(t * Math.PI) * 1.1, A[2] + (B[2] - A[2]) * t]); if (i % 2) bulbo(p[i], .42, 5.4 + (1 - t) * 1.6 + k * .2, i % 4 === 1 ? [1, .72, .20] : [.40, .65, 1]); } Q.filo(p, .035, [1, .80, .34, 1.0], undefined, 5); });
    /* La scala e il collega */
    const A = [px - 2.5, py + .1, pz + .7], B = [px - .42, py + 6.6, pz + .45], sc = (t, l) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t + l * .36]; for (const l of L) Q.asta(sc(0, l), sc(1, l), .06, .06, FERRO); for (let i = 1; i < 17; i++) Q.asta(sc(i / 17, -1), sc(i / 17, 1), .04, .04, FERRO, undefined, 6);
    Q.persona({ x: px - 1.62, y: py + 2.45, z: pz + .72, s: 1.66, gira: .95, maglia: ALTA, calzoni: BLU, capelli: [.30, .16, .08, .05], casco: lucido([.95, .96, 1, .3]), mani: [[-.18, 1.66, .56], [.20, 2.02, .60]] }); Q.anello(px - 1.62, py + 2.45 + 1.66 * 1.20, pz + .72, .40, .045, [.95, .97, .80, .6], [0, 1, 0]);
    /* Il furgone con la scala sul tetto e il simbolo sulla fiancata */
    const x = AX - 5.7, z = AZ - 2.0, y = alt(x, z) + .1, k = 1.18, P = a => a.map(([p, q]) => [x + p * k, y + q * k]), VET = lucido([.50, .74, 1, .5]), D = .86 * k;
    Q.sagoma(P([[2.42, .48], [2.46, 1.10], [2.02, 1.42], [1.42, 2.28], [1.10, 2.42], [-2.26, 2.46], [-2.44, 2.24], [-2.44, .48]]), z, D, lucido(VIVO), undefined, .14); Q.scatola(x, y + 1.02 * k, z, 2.40 * k, .10 * k, D + .015, SOLE);
    for (const l of L) { Q.lastra(P([[1.86, 1.44], [1.36, 2.14], [.72, 2.18], [.72, 1.44]]).map(p => [...p, z + l * (D + .012)]), VET, undefined, [0, 0, l]); Q.uovo(x + 2.36 * k, y + .92 * k, z + l * .58 * k, .10, .15, .17, [1, .92, .66, 2.4]); Q.uovo(x - 2.44 * k, y + 1.0 * k, z + l * .66 * k, .05, .20, .09, [1, .12, .08, 1.6]); for (const a of [1.42, -1.42]) { Q.anello(x + a * k, y + .44 * k, z + l * .78 * k, .33 * k, .14 * k, NERO, [0, 0, 1], undefined, 26, 9); Q.asta([x + a * k, y + .44 * k, z + l * .72 * k], [x + a * k, y + .44 * k, z + l * .90 * k], .21 * k, .19 * k, FERRO, undefined, 14, true); } }
    Q.lastra([[2.10, 1.44, .70], [2.10, 1.44, -.70], [1.50, 2.24, -.64], [1.50, 2.24, .64]].map(([a, b, c]) => [x + a * k + .02, y + b * k + .02, z + c * k]), VET, undefined, [.8, .6, 0]);
    for (const [a, b] of [[0, 2], [-1, 1], [0, 1], [1, 1], [-1.9, 0], [-.95, 0], [.95, 0], [1.9, 0], [-1, -1], [0, -1], [1, -1], [0, -2]]) Q.uovo(x - .95 * k + a * .21, y + 1.74 * k + b * .205, z + D + .02, .085, .085, .03, [1, .80, .24, .9], undefined, 0, 12, 7);
    for (const l of L) Q.asta([x - 2.1 * k, y + 2.62 * k, z + l * .34], [x + 1.0 * k, y + 2.62 * k, z + l * .34], .05, .05, FERRO); for (let i = 0; i < 9; i++) Q.asta([x - 2.0 * k + i * .42, y + 2.62 * k, z - .34], [x - 2.0 * k + i * .42, y + 2.62 * k, z + .34], .035, .035, FERRO, undefined, 6); Q.uovo(x + 1.2 * k, y + 2.56 * k, z, .20, .16, .20, [1, .60, .10, 2.2]); bulbo([x + 1.2 * k, y + 2.62 * k, z], 1.8, 5.6, [.9, .5, .1]);
    /* Coni, cassetta degli attrezzi, bobina a terra */
    for (const [a, b] of [[-2.5, .6], [-1.6, 1.6], [2.3, 1.4]]) { const cx = AX + a, cz = AZ + b, cy = alt(cx, cz); Q.scatola(cx, cy + .06, cz, .34, .05, .34, ALTA); Q.asta([cx, cy + .08, cz], [cx, cy + 1.0, cz], .25, .05, (u) => ALTA, undefined, 14, true); Q.asta([cx, cy + .42, cz], [cx, cy + .66, cz], .172, .118, BIANCO, undefined, 14); }
    { const cx = AX - 3.4, cz = AZ + .1, cy = alt(cx, cz); Q.scatola(cx, cy + .30, cz, .62, .27, .30, lucido([.86, .10, .08, .16])); Q.scatola(cx, cy + .60, cz, .64, .05, .32, lucido([.70, .07, .06, .14])); Q.filo([[cx - .3, cy + .64, cz], [cx - .3, cy + .86, cz], [cx + .3, cy + .86, cz], [cx + .3, cy + .64, cz]], .035, NERO); }
    /* Garofani rossi */
    for (let i = 0; i < 46; i++) { const a = AX - fra(-2.6, 9.4), b = AZ + fra(.6, 3.4), c = alt(a, b), h = fra(.5, .95), g = [a, c, i, 4]; Q.asta([a, c, b], [a, c + h, b], .025, .02, [.20, .44, .22, .08], g, 5); Q.asta([a, c + h - .06, b], [a, c + h + .10, b], .05, .07, [.22, .48, .24, .08], g, 7); for (let k = 0; k < 7; k++) { const f = k / 7 * TAU + i; Q.uovo(a + Math.cos(f) * .11, c + h + .17 + (k % 2) * .06, b + Math.sin(f) * .11, .10, .09, .10, k % 2 ? [.92, .08, .10, .2] : [.76, .04, .08, .18], g, 0, 7, 5); } }
  }

  return {
    volo, cortile, lunga: 4.8, aggancio: 1.9, coda: 1.7, largo: .98, dritto: .8,
    tinte: { or1: [.150, .205, .470], or2: [.420, .365, .520], zenit: [.045, .070, .235], tram: [1, .74, .44, .50], largoT: 3, luna: [0, 0, 1, 0], falce: 0, nebbia: .7 },
    luci: [[1, .22, .14], [1, .74, .20], [.30, .55, 1]], lanterne: [[1, .74, .24]], punta: [1, .86, .54],
    lettere: [[1, .74, .20], [1, .93, .60]], scia: { tipo: 0, colori: [[1, .78, .26], [1, .90, .56], [.46, .70, 1]], cade: .12, larga: .40, y: -.0, grana: 1.15, fitta: 170 },
    aria: { tipo: 3, quanti: 260, colori: [[.92, .10, .12], [1, .30, .28], [.80, .06, .10], [1, .56, .50]], vento: [1.5, 1.0, .3], grana: [.14, .12], lati: 16, da: 4 }
  };
};
HERO.feste.maggio1.stagione = 'primavera';
HERO.feste.maggio1.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
