/* San Donato, patrono di Arezzo (la sera del 6 e il 7 agosto): i fuochi sopra la città, il grande cero dell'offerta davanti alla porta e il calice di vetro del santo, ricomposto con l'oro; chi guarda sta con il naso all'insù. */
'use strict';
HERO.feste.sandonato = ({ R, TAU, fra, officina, C, lucido, bulbo, fuoco, AX, AZ, ay, alt, torri }) => {
  const { ORO, BIANCO, PIETRA, ROSSO } = C, L = [1, -1], cortile = officina();
  { const Q = cortile, x = AX + .3, z = AZ - .4, y = alt(x, z) - .05;
    /* Il cero: base di pietra, fasce d'oro, ghirlanda che sale, fiamma */
    for (const [r, h, y0] of [[2.1, .30, 0], [1.6, .30, .30], [1.15, .34, .60]]) Q.asta([x, y + y0 - .1, z], [x, y + y0 + h, z], r, r, PIETRA, undefined, 32, true); Q.asta([x, y + .9, z], [x, y + 7.1, z], .60, .54, [1, .93, .78, .22], undefined, 30, true); for (const h of [1.25, 3.1, 4.95, 6.7]) { Q.anello(x, y + h, z, .60, .085, lucido(ORO), [0, 1, 0], undefined, 32, 8); Q.anello(x, y + h + .20, z, .585, .04, ROSSO, [0, 1, 0], undefined, 32, 6); }
    for (let i = 0; i < 74; i++) { const t = i / 74, a = t * TAU * 3.2, p = [x + Math.cos(a) * .70, y + 1.3 + t * 5.3, z + Math.sin(a) * .70]; Q.uovo(...p, .15, .13, .15, i % 4 === 0 ? [.88, .10, .14, .2] : i % 4 === 2 ? [1, .78, .24, .24] : [.20, .46, .18, .09], undefined, 0, 8, 6); }
    Q.asta([x, y + 7.1, z], [x, y + 7.32, z], .04, .04, [.2, .12, .08, 0]); Q.uovo(x, y + 7.72, z, .22, .50, .22, [1, .66, .18, 2.6], undefined, 0, 14, 11); Q.uovo(x, y + 7.60, z + .10, .11, .26, .13, [1, .92, .66, 3.2]); bulbo([x, y + 7.7, z], 5.2, 5.6, [.85, .46, .14]); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, px = x + Math.cos(a) * 1.85, pz = z + Math.sin(a) * 1.85; Q.asta([px, y + .30, pz], [px, y + .72, pz], .08, .075, [1, .93, .78, .3], undefined, 9, true); Q.uovo(px, y + .84, pz, .05, .11, .05, [1, .76, .32, 3], undefined, 0, 7, 6); bulbo([px, y + .86, pz], .8, 5.8 + i * .06, [.95, .56, .20]); }
    /* Il calice di vetro con le crepe d'oro */
    const cx = AX - 4.4, cz = AZ - 1.4, cy = alt(cx, cz), V = lucido([.42, .74, 1, .55]), O1 = [1, .80, .32, 1.6], coppa = v => [.16 + 1.0 * Math.pow(Math.sin(Math.min(1, v * 1.02) * Math.PI / 2), .8), 2.75 + v * 1.55]; for (const [r, h, y0] of [[.95, .8, 0], [.78, .16, .8]]) Q.asta([cx, cy + y0 - .1, cz], [cx, cy + y0 + h, cz], r, r * .96, PIETRA, undefined, 26, true);
    Q.asta([cx, cy + .98, cz], [cx, cy + 1.10, cz], .72, .62, V, undefined, 28, true); Q.asta([cx, cy + 1.10, cz], [cx, cy + 1.5, cz], .50, .13, V, undefined, 22); Q.asta([cx, cy + 1.5, cz], [cx, cy + 2.78, cz], .12, .15, V, undefined, 16); Q.uovo(cx, cy + 2.05, cz, .26, .20, .26, lucido(ORO), undefined, 0, 18, 10); Q.pelle((u, v) => { const [r, h] = coppa(v), a = u * TAU; return [cx + Math.cos(a) * r, cy + h, cz + Math.sin(a) * r]; }, 36, 12, V, undefined, 1); Q.anello(cx, cy + 4.3, cz, 1.15, .05, lucido(ORO), [0, 1, 0], undefined, 36, 6);
    for (const [a0, r0, dir] of [[1.0, .1, 1], [1.55, .05, -1], [2.1, .15, 1], [1.3, .5, -1], [1.85, .45, 1], [.6, .3, 1], [2.5, .4, -1]]) { const p = []; let a = a0; for (let i = 0; i <= 5; i++) { const v = Math.min(1, r0 + i * .12), [r, h] = coppa(v); a += dir * (i % 2 ? .16 : -.05); p.push([cx + Math.cos(a) * (r + .02), cy + h, cz + Math.sin(a) * (r + .02)]); } Q.filo(p, .028, O1, undefined, 5); } bulbo([cx, cy + 3.5, cz], 4.4, 6, [.22, .36, .56]);
    /* Chi guarda i fuochi, di spalle e con il dito verso il cielo */
    for (const [a, b, s, gira, maglia, capelli, lunghi, mani] of [[-7.4, -.9, 1.80, 2.55, [.22, .44, .92, .16], [.20, .11, .06, .04], false, [[-.40, .92, .06], [.52, 2.16, .22]]], [-6.3, -.4, 1.70, 2.75, [.92, .24, .30, .16], [.46, .24, .10, .06], true, [[-.30, 1.10, .30], [.38, .92, .08]]], [-5.4, .5, 1.14, 2.6, [1, .76, .16, .2], [.30, .16, .08, .05], false, [[-.50, 2.02, .16], [.50, 2.06, .16]]]]) { const px = AX + a, pz = AZ + b; Q.persona({ x: px, y: alt(px, pz) - .02, z: pz, s, gira, maglia, capelli, lunghi, mani }); }
    const F = [[.88, .10, .14, .2], [1, .76, .20, .24], [.95, .95, .98, .2]]; Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 4.4 : 0)), torri.palazzo, F, 20, .55, .10); Q.festone([-12, alt(-12, 13) + 4.6, 13], [3.2, alt(3.2, 17) + 4.8, 17], F, 22, .5, .08);
  }
  /* I fuochi sono i veri protagonisti: più luminosi, più grandi e più fitti che nelle altre feste */
  const G = [1.9, 1.25, .36], K = [1.9, .40, .48], B = [.58, 1.05, 1.9], V = [.54, 1.7, .80], W = [1.7, 1.55, 1.25], P = [1.4, .62, 1.8];
  [[-11, 28, -22, 0, 3.0, 9, G, W, 0], [5, 35, -30, .5, 3.4, 12, K, G, 0], [17, 25, -22, 1.0, 3.2, 9, B, W, 0], [-3, 38, -36, 1.5, 3.7, 14, G, K, 2], [27, 30, -28, 2.0, 3.5, 11, V, W, 0], [12, 22, -20, 2.5, 3.3, 8, P, B, 0], [30, 22, -24, .8, 3.6, 8, K, W, 0], [-9, 24, -18, 1.8, 3.1, 7, B, V, 0], [20, 37, -38, 2.7, 3.8, 14, W, P, 2], [36, 34, -34, 1.3, 3.4, 11, G, B, 0]].forEach(f => fuoco(...f));

  return {
    cortile, sorge: true, dura: 2.6, fuochiDa: 5.4, fuochiGrana: 1.7, fuochiCoda: 4,
    tinte: { or1: [.125, .135, .360], or2: [.330, .215, .360], zenit: [.034, .046, .165], tram: [1, .60, .34, .44], largoT: 3.2, luna: [0, 0, 1, 0], falce: 0, nebbia: .8 },
    luci: [[1, .76, .24], [1, .24, .26], [1, .92, .74]], lanterne: [[1, .62, .22]], punta: [1, .86, .54],
    lettere: [[1, .74, .24], [1, .94, .68]], aria: { tipo: 0, quanti: 360, colori: [[1, .70, .28], [1, .84, .50]], vento: [.3, -1.0, .1], grana: [.14, .16], lati: 18, da: 5.5, luce: .8 }
  };
};
HERO.feste.sandonato.stagione = 'estate';
HERO.feste.sandonato.campagna = { senzaVento: true, senzaPalloni: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
