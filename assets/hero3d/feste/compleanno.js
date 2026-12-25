/* Il compleanno di Idealogy (22 aprile, nata nel 2011): un drone porta il regalo e scrive quanti anni sono; davanti alla porta la torta blu e gialla con il simbolo e una candelina per ogni anno; fuochi e coriandoli nei colori del marchio. */
'use strict';
HERO.feste.compleanno = ({ R, TAU, fra, scegli, officina, C, lucido, bulbo, fuoco, AX, AZ, ay, alt, torri }) => {
  const { ORO, BIANCO, CREMA, ROSSO } = C, L = [1, -1], NOTTE = [.07, .13, .48, .12], VIVO = [.16, .34, .98, .18], SOLE = [1, .72, .14, .24], CIELO = [.42, .70, 1, .22], COL = [SOLE, VIVO, BIANCO, CIELO], ANNI = Math.max(1, parseInt(CALENDARIO.festa.righe[0]) || 1);
  const pacco = (O, x, y, z, a, h, c, n, gira = 0, g) => { O.scatola(x, y + h, z, a, h, a, c, g, gira); O.scatola(x, y + h, z, a * 1.015, h * 1.012, a * .17, n, g, gira); O.scatola(x, y + h, z, a * .17, h * 1.012, a * 1.015, n, g, gira); O.scatola(x, y + h * 2, z, a * 1.09, h * .14, a * 1.09, c, g, gira); for (const l of L) O.uovo(x + l * a * .30, y + h * 2.14 + a * .20, z, a * .33, a * .19, a * .13, n, g, l * .5, 12, 8); O.uovo(x, y + h * 2.14 + a * .10, z, a * .13, a * .12, a * .13, n, g, 0, 10, 7); };

  const volo = officina();
  { const S = volo, GUSCIO = lucido([.92, .94, 1, .22]), SCURO = lucido([.10, .13, .26, .10]);
    S.uovo(0, 1.6, 0, .82, .34, .62, GUSCIO, undefined, 0, 22, 14); S.uovo(-.05, 1.78, 0, .55, .24, .42, lucido(VIVO), undefined, 0, 18, 10); S.uovo(.66, 1.58, 0, .22, .22, .36, SCURO); for (const l of L) { S.uovo(.84, 1.62, l * .15, .06, .10, .085, [.55, .85, 1, 2.2]); }
    for (const a of L) for (const b of L) { const mx = a * 1.18, mz = b * 1.10; S.asta([a * .45, 1.62, b * .38], [mx, 1.76, mz], .085, .06, GUSCIO); S.asta([mx, 1.66, mz], [mx, 1.96, mz], .13, .11, SCURO, undefined, 12, true); S.uovo(mx, 1.60, mz, .05, .05, .05, a > 0 ? [1, .8, .3, 3] : [1, .2, .2, 3]);
      for (let k = 0; k < 2; k++) { const f = k * Math.PI, d = [Math.cos(f), Math.sin(f)], n = [-d[1], d[0]], P = (r, w) => [mx + d[0] * r + n[0] * w, 2.0 + w * .12, mz + d[1] * r + n[1] * w]; S.lastra([P(.04, -.05), P(.35, -.11), P(.86, -.05), P(.86, .05), P(.35, .08), P(.04, .05)], [.75, .86, 1, .5], [mx, mz, 23 + a * 2 + b, 6], [0, 1, 0]); } }
    for (const l of L) { S.filo([[-.30, 1.36, l * .34], [-.36, 1.04, l * .44], [.42, 1.04, l * .44], [.36, 1.36, l * .34]], .03, SCURO); S.asta([-.02, 1.34, l * .22], [0, .52, l * .10], .012, .012, BIANCO); }
    pacco(S, 0, -.62, 0, .56, .50, lucido(SOLE), VIVO, .3, [0, 1.35, 0, 4]);
  }

  const cortile = officina();
  { const Q = cortile, x = AX, z = AZ, y = ay + .15;
    Q.asta([x, y - .3, z], [x, y + .12, z], 3.05, 3.05, lucido(BIANCO), undefined, 44, true);
    const piani = [[2.62, 1.75, .12, lucido(VIVO)], [1.95, 1.45, 1.87, lucido(CREMA)], [1.28, 1.20, 3.32, lucido(SOLE)]];
    for (const [r, h, y0, c] of piani) { Q.asta([x, y + y0, z], [x, y + y0 + h, z], r, r, c, undefined, 48, true); Q.anello(x, y + y0 + h, z, r - .02, .12, BIANCO, [0, 1, 0], undefined, 44, 7); for (let i = 0, n = Math.round(r * 13); i < n; i++) { const a = i / n * TAU, l = fra(.12, .46); Q.uovo(x + Math.cos(a) * r, y + y0 + h - l * .55, z + Math.sin(a) * r, .13, l, .10, BIANCO, undefined, 0, 8, 7); } for (let i = 0, n = Math.round(r * 9); i < n; i++) { const a = i / n * TAU; Q.uovo(x + Math.cos(a) * (r + .06), y + y0 + .10, z + Math.sin(a) * (r + .06), .15, .13, .15, c === piani[1][3] ? VIVO : SOLE, undefined, 0, 9, 6); } }
    /* Il simbolo di Idealogy sul piano di sotto, i pallini su quello di mezzo */
    for (const [a, b] of [[0, 2], [-1, 1], [0, 1], [1, 1], [-1.9, 0], [-.95, 0], [.95, 0], [1.9, 0], [-1, -1], [0, -1], [1, -1], [0, -2]]) { const f = Math.PI / 2 - .12 - a * .135; Q.uovo(x + Math.cos(f) * 2.62, y + .86 + b * .245, z + Math.sin(f) * 2.62, .125, .125, .08, [1, .80, .24, .9], undefined, 0, 12, 8); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; Q.cuore(x + Math.cos(a) * 1.96, y + 2.42, z + Math.sin(a) * 1.96, .17, .08, i % 2 ? ROSSO : VIVO, undefined, 14, 4); }
    /* Una candelina per ogni anno: prima in cima, poi sul piano di mezzo */
    for (let i = 0; i < ANNI; i++) { const su = i < 10, n = su ? Math.min(10, ANNI) : ANNI - 10, a = ((su ? i : i - 10) + .5) / n * TAU + (su ? 0 : .2), r = su ? .92 : 1.62, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, py = y + (su ? 4.52 : 3.32), c = COL[i % 2]; for (let k = 0; k < 4; k++) Q.asta([px, py + k * .19, pz], [px, py + (k + 1) * .19, pz], .075, .075, k % 2 ? BIANCO : c, undefined, 9, k === 3); Q.uovo(px, py + .93, pz, .055, .13, .055, [1, .76, .32, 3], undefined, 0, 8, 7); bulbo([px, py + .95, pz], 1.0, 5.6 + i * .09, [1, .60, .20]); }
    /* Chi festeggia e i regali */
    const gente = [[-5.5, -1.9, 1.72, .35, SOLE, [.30, .16, .08, .05], false, VIVO, [[-.52, 2.05, .16], [.46, 2.12, .16]]], [-4.2, -1.0, 1.62, .05, VIVO, [.16, .09, .06, .04], true, SOLE, [[-.30, 1.50, .42], [.02, 1.52, .44]]], [-6.9, -1.2, 1.66, .5, [.92, .94, 1, .2], [.52, .30, .12, .06], true, ROSSO, [[-.42, 1.98, .20], [.50, 1.20, .26]]]];
    for (const [a, b, s, gira, maglia, capelli, lunghi, cono, mani] of gente) { const px = x + a, pz = z + b; Q.persona({ x: px, y: alt(px, pz) - .02, z: pz, s, gira, maglia, capelli, lunghi, cono, mani }); }
    [[-3.3, 1.7, .52, .46, ROSSO, BIANCO, .3], [-4.4, 1.2, .40, .34, SOLE, VIVO, -.4], [-2.9, 2.6, .36, .30, CIELO, SOLE, .7], [2.7, 2.0, .46, .40, VIVO, SOLE, .2]].forEach(([a, b, l, h, c, n, r]) => pacco(Q, x + a, alt(x + a, z + b), z + b, l, h, lucido(c), n, r));
    /* Bandierine e palloncini nei colori del marchio */
    const F = [SOLE, VIVO, BIANCO]; Q.festone(torri.pieve, torri.campanile.map((v, i) => v - (i === 1 ? 4.2 : 0)), F, 9, .55, .12); Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 4.4 : 0)), torri.palazzo, F, 20, .55, .10); Q.festone([-11, alt(-11, 13) + 4.6, 13], [3.4, alt(3.4, 17) + 4.8, 17], F, 20, .5, .08);
    [[.2, 0, SOLE], [-.55, .5, VIVO], [.8, .45, BIANCO], [.1, 1.0, CIELO], [-.8, 1.3, SOLE], [.75, 1.5, VIVO]].forEach(([a, b, c], i) => { const px = x - 7.6 + a, pz = z - 2.2, py = alt(px, pz) + 5.0 + b, g = [x - 7.4, py - 4.4, i, 4]; Q.uovo(px, py, pz + (i % 2) * .4, .52, .62, .52, lucido(c), g, 0, 16, 11); Q.filo([[px, py - .62, pz + (i % 2) * .4], [x - 7.4, py - 4.2 - b, pz]], .014, BIANCO, g); });
  }
  const G = [1, .72, .20], B = [.35, .60, 1], W = [1, .94, .80];
  [[-15, 27, -20, .2, 4.6, 7, G, W], [3, 31, -26, 1.3, 5.2, 8, B, W], [17, 26, -22, 2.4, 4.8, 7, G, B], [-4, 35, -30, 3.3, 5.6, 9, W, G], [26, 32, -30, .9, 5.4, 8, B, G]].forEach(f => fuoco(...f));

  return {
    volo, cortile, lunga: 4.4, aggancio: 1.1, coda: .4, largo: .92, dritto: .9,
    tinte: { or1: [.110, .150, .420], or2: [.235, .225, .480], zenit: [.040, .058, .200], tram: [1, .72, .30, .45], largoT: 4 },
    luci: [[1, .72, .16], [.24, .48, 1], [1, .94, .80]], lanterne: [[1, .74, .22], [.30, .55, 1]], punta: [1, .84, .46],
    lettere: [[1, .74, .20], [1, .93, .62]], scia: { tipo: 4, colori: [G, B, W], cade: .4, larga: 1.3, grana: 1.0, fitta: 110 },
    aria: { tipo: 2, quanti: 700, colori: [G, [.24, .44, 1], [.95, .96, 1], [.5, .78, 1]], vento: [1.1, 2.1, .3], grana: [.20, .15], lati: 22, da: 4, luce: 1.1 }
  };
};
HERO.feste.compleanno.stagione = 'primavera';
HERO.feste.compleanno.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
