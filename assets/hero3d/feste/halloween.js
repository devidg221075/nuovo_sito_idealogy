/* Halloween (30 e 31 ottobre): tre fantasmini simpatici scrivono gli auguri; davanti alla porta la zucca grande accesa, il gatto nero e due bambini in maschera con il cestino dei dolcetti; luna arancione e foglie. */
'use strict';
HERO.feste.halloween = ({ R, TAU, fra, scegli, officina, C, lucido, bulbo, AX, AZ, ay, alt, torri }) => {
  const { BIANCO, NERO, ORO, LEGNO, VIOLA } = C, L = [1, -1], BUIO = [.07, .05, .12, .04], ACIDO = [.40, .95, .30, .5];

  const volo = officina();
  { const S = volo, V = [.86, .89, 1, .40], g = [-.2, .5, 0, 3];
    /* Il lenzuolo, in piedi: testa tonda, orlo a onde che resta indietro. Il musetto è da tutti e due i lati, così si vede all'andata e al ritorno */
    S.pelle((u, v) => { const a = u * TAU, f = Math.min(1, v / .36), q = Math.max(0, v - .36) / .64, r = .82 * Math.sin(f * Math.PI / 2) + q * .20 + Math.max(0, q - .35) * .20 * Math.sin(a * 7); return [Math.cos(a) * r - q * q * 1.05, 1.75 + .82 * Math.cos(f * Math.PI / 2) - q * 1.75 + (q > .9 ? .16 * Math.sin(a * 7) : 0), Math.sin(a) * r]; }, 56, 22, (u, v) => [V[0], V[1], V[2], V[3] - v * .14], g, -1);
    const su = (l, gradi, y, r, a, b, c) => { const f = gradi * Math.PI / 180; S.uovo(Math.cos(f) * r, y, l * Math.sin(f) * r, a, b, a, c, undefined, 0, 12, 9); };
    for (const l of L) { for (const d of [36, 82]) { su(l, d, 1.86, .76, .12, .20, NERO); su(l, d + 3, 1.95, .86, .04, .06, [1, 1, 1, 1.2]); } su(l, 59, 1.48, .78, .10, .14, NERO); su(l, 59, 1.42, .84, .06, .05, [1, .40, .46, .4]); for (const d of [16, 102]) su(l, d, 1.56, .77, .10, .07, [1, .45, .55, .4]);
      S.asta([.34, 1.18, l * .74], [.86, 1.42, l * 1.02], .20, .13, V, undefined, 12); S.uovo(.89, 1.44, l * 1.04, .14, .14, .14, V); }
    /* Il lanternino a zucca */
    for (const l of L) { S.asta([.94, 1.40, l * 1.06], [.96, 1.08, l * 1.08], .015, .015, NERO); S.uovo(.96, .88, l * 1.08, .22, .19, .22, [1, .46, .06, 1.1], undefined, 0, 14, 10); }
  }

  const cortile = officina();
  { const Q = cortile, x = AX - .1, z = AZ - .2, y = alt(x, z) - .15;
    Q.zucca(x, y, z, 2.65, { viso: true, gira: -.18 }); bulbo([x, y + 2.0, z + 2.4], 9, 5.8, [.62, .30, .05]);
    [[-3.3, 1.5, .82, true, .1, .6], [-4.6, .7, .56, false, 0, 0], [-2.6, 2.7, .54, false, 0, 0], [2.6, 2.1, .74, true, -.3, 1], [-8.0, -.7, .72, true, .35, .3]].forEach(([a, b, r, viso, gira, ghigno]) => { const px = x + a, pz = z + b, py = alt(px, pz) - .05; Q.zucca(px, py, pz, r, { viso, gira, ghigno, c: viso ? undefined : scegli([[.95, .46, .08, .14], [.86, .30, .04, .12], [.92, .80, .58, .16]]) }); if (viso) bulbo([px, py + r * .8, pz + r], r * 3, 6, [.50, .24, .04]); });
    /* Il gatto nero, sulla zucca grande */
    { const a = x + .85, b = z + .5, c = y + 4.12, M = lucido([.05, .04, .08, .03]), g = [a - .5, c + .2, 0, 4]; Q.uovo(a, c + .55, b, .42, .66, .38, M, undefined, .06, 18, 12); Q.uovo(a + .04, c + 1.36, b + .10, .40, .36, .35, M, undefined, 0, 18, 12); for (const l of L) { Q.asta([a + .04 + l * .22, c + 1.58, b + .08], [a + .04 + l * .30, c + 1.98, b + .06], .15, .01, M, undefined, 8); Q.uovo(a + .04 + l * .16, c + 1.42, b + .40, .10, .11, .06, [1, .82, .12, 1.7]); Q.uovo(a + .04 + l * .16, c + 1.42, b + .455, .025, .085, .02, NERO); Q.asta([a + l * .15, c + .5, b + .28], [a + l * .16, c + .02, b + .38], .10, .08, M); for (let i = 0; i < 3; i++) Q.asta([a + .04 + l * .10, c + 1.27 + i * .03, b + .42], [a + .04 + l * .56, c + 1.20 + i * .08, b + .40], .010, .006, BIANCO, undefined, 4); } Q.uovo(a + .04, c + 1.29, b + .45, .05, .035, .04, [1, .46, .52, .3]); Q.filo([[a - .30, c + .16, b - .1], [a - .86, c + .20, b - .1], [a - 1.12, c + .62, b - .1], [a - .90, c + 1.06, b - .1], [a - 1.02, c + 1.36, b - .1]], t => .10 - .03 * t, M, g, 9); Q.anello(a + .04, c + 1.02, b + .06, .27, .045, VIOLA, [.1, 1, 0]); Q.uovo(a + .06, c + .95, b + .34, .07, .07, .05, lucido(ORO)); }
    /* I bambini in maschera: la strega e il vampiro */
    const cestino = (px, py, pz) => { Q.uovo(px, py - .34, pz, .30, .25, .30, [1, .44, .05, .5], undefined, 0, 14, 9); Q.filo([[px - .26, py - .22, pz], [px, py + .02, pz], [px + .26, py - .22, pz]], .02, NERO); for (let i = 0; i < 6; i++) Q.uovo(px + fra(-.17, .17), py - .12, pz + fra(-.14, .14), .07, .06, .07, scegli([[1, .3, .5, .4], [.4, .9, 1, .4], [1, .9, .3, .4]]), undefined, 0, 7, 5); };
    { const a = x - 5.3, b = z - 1.6, c = alt(a, b), s = 1.62; Q.persona({ x: a, y: c, z: b, s, gira: .28, maglia: [.36, .12, .62, .16], gonna: [.30, .09, .54, .14], calzoni: [.12, .62, .26, .14], capelli: [.95, .42, .08, .10], lunghi: true, mani: [[-.52, 1.98, .18], [.46, 1.18, .34]] }); const H = [a - .01, c + 2.02 * s, b - .02]; Q.asta([H[0], H[1] - .06, H[2]], [H[0], H[1] + .02, H[2]], .64, .60, BUIO, undefined, 26, true); Q.filo([H, [H[0] + .02, H[1] + .55, H[2]], [H[0] + .10, H[1] + .98, H[2]], [H[0] + .34, H[1] + 1.22, H[2]]], t => .36 * (1 - t) + .02, BUIO, undefined, 16); Q.anello(H[0], H[1] + .10, H[2], .345, .055, ACIDO, [0, 1, 0]); Q.filo([[a + .62, c + 1.28 * s - .05, b + .34 * s], [a + .62, c + 1.18 * s, b + .34 * s]], .02, NERO); cestino(a + .86, c + 1.10 * s, b + .44); }
    { const a = x - 6.7, b = z - .9, c = alt(a, b), s = 1.46; Q.persona({ x: a, y: c, z: b, s, gira: .4, maglia: [.95, .95, 1, .2], calzoni: BUIO, capelli: [.06, .05, .08, .02], mani: [[-.66, 1.36, .16], [.62, 1.56, .22]] }); for (const l of L) Q.lastra([[a + l * .10, c + 1.56 * s, b - .12], [a + l * .98, c + (l > 0 ? 1.56 : 1.36) * s, b + .10], [a + l * .92, c + .62 * s, b - .02], [a + l * .60, c + .42 * s, b - .16], [a + l * .10, c + .36 * s, b - .28]], [.72, .05, .10, .16], [a, c + 2, l, 4], [0, 0, 1]); for (const l of L) Q.lastra([[a + l * .04, c + 1.56 * s, b - .06], [a + l * .30, c + 1.92 * s, b - .10], [a + l * .34, c + 1.60 * s, b + .02]], BUIO, undefined, [0, 0, 1]); Q.scatola(a + .06, c + 1.50 * s, b + .30, .10, .045, .03, ROSSO_()); }
    function ROSSO_() { return [.9, .06, .08, .3]; }
    /* Un lampione storto con la ragnatela e le lanterne fra le case */
    const lx = x - 3.5, lz = z - 2.4, ly = alt(lx, lz); Q.filo([[lx, ly - .1, lz], [lx + .08, ly + 2.2, lz], [lx - .10, ly + 3.8, lz], [lx + .30, ly + 4.7, lz], [lx + .86, ly + 4.7, lz]], .08, BUIO, undefined, 8); Q.uovo(lx + .92, ly + 4.2, lz, .26, .32, .26, [.55, 1, .34, 1.4], [lx + .9, ly + 4.7, 0, 4]); bulbo([lx + .92, ly + 4.2, lz], 3.0, 6, [.22, .50, .12]);
    Q.festone([-12, alt(-12, 13) + 4.6, 13], [3.2, alt(3.2, 17) + 4.8, 17], [[1, .44, .05, .3], [.46, .13, .82, .3], [.36, .85, .26, .3]], 22, .5, .08); Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 4.4 : 0)), torri.palazzo, [[1, .44, .05, .3], [.46, .13, .82, .3]], 20, .55, .10);
  }

  return {
    volo, cortile, lunga: 4.8, aggancio: 1.6, coda: 1.7, largo: 1.06, dritto: .7, copie: [[0, 0, 0, 1, 0], [-3.0, 1.7, -1.2, .66, 1.7], [-2.9, -1.5, 1.2, .56, 3.3]],
    tinte: { or1: [.105, .070, .270], or2: [.255, .110, .300], zenit: [.034, .026, .125], tram: [1, .40, .14, .40], largoT: 3.4, lunaC: [1.10, .62, .24], tetti: [.14, .09, .20, .35], nebbia: 1.5 },
    luci: [[1, .46, .06], [.62, .26, 1], [.42, 1, .30]], lanterne: [[1, .50, .10], [.60, .28, 1]], punta: [1, .60, .24],
    lettere: [[1, .66, .16], [1, .92, .56]], scia: { tipo: 0, colori: [[.62, .32, 1], [.34, .90, .30], [1, .56, .16]], cade: -.10, larga: 1.0, grana: 1.0, fitta: 150 }
  };
};
HERO.feste.halloween.stagione = 'autunno';
HERO.feste.halloween.campagna = { libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
