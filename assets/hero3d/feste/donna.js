/* 8 marzo: le mimose. Tre rondini portano un rametto e scrivono gli auguri; davanti alla porta una grande mimosa e una bicicletta con il cestino fiorito; nei campi alberi gialli e margherite. */
'use strict';
HERO.feste.donna = ({ R, TAU, fra, scegli, officina, C, lucido, bulbo, AX, AZ, ay, alt }) => {
  const { ORO, BIANCO, LEGNO, FOGLIA } = C, MIMOSA = [[1, .78, .08, .34], [1, .86, .24, .36], [.98, .66, .04, .30]], VERDE = [.30, .50, .22, .10], L = [1, -1];
  /* Un rametto: il gambo si piega in giù e le palline stanno a grappolo */
  const ramo = (O, x, y, z, lungo, verso, g, n = 34) => { const P = t => [x + verso * lungo * t, y - lungo * .42 * t * t, z + Math.sin(t * 3) * .05], p = []; for (let i = 0; i <= 7; i++) p.push(P(i / 7)); O.filo(p, t => .035 - .02 * t, VERDE, g, 5); for (let i = 0; i < n; i++) { const t = .18 + .82 * i / n, b = P(t), a = R() * TAU, r = fra(.08, .26) * (1.15 - t * .4) * lungo / 1.4; O.uovo(b[0] + Math.cos(a) * r, b[1] - .06 + Math.sin(a) * r * .8, b[2] + Math.sin(a * 2.3) * r, .085, .085, .085, MIMOSA[i % 3], g, 0, 8, 6); if (i % 4 === 0) O.lastra([b, [b[0] + Math.cos(a) * .34, b[1] + Math.sin(a) * .22 + .04, b[2] + .05], [b[0] + Math.cos(a + .3) * .30, b[1] + Math.sin(a + .3) * .22, b[2] - .05]], VERDE, g); } };

  const volo = officina();
  { const S = volo, BLU = lucido([.10, .16, .46, .12]), PETTO = [.98, .93, .84, .20], GOLA = [.78, .20, .08, .16], ala = [.62, 9, 0, 5];
    S.uovo(0, 1, 0, .78, .25, .24, BLU, undefined, .10, 20, 12); S.uovo(.10, .90, 0, .62, .19, .20, PETTO, undefined, .12, 18, 10); S.uovo(.68, 1.13, 0, .25, .22, .21, BLU, undefined, 0, 16, 10); S.uovo(.76, 1.05, 0, .17, .13, .15, GOLA); S.asta([.90, 1.12, 0], [1.10, 1.09, 0], .055, .008, [.08, .07, .09, 0], undefined, 8); for (const l of L) { S.uovo(.80, 1.18, l * .15, .035, .035, .025, [.02, .02, .03, 0]); S.uovo(.81, 1.195, l * .165, .010, .010, .008, [1, 1, 1, 1]); }
    for (const l of L) { S.pelle((u, v) => { const t = u, corda = .52 * Math.pow(1 - t, .55) + .03, x0 = .26 - t * t * 1.15 + .18 * Math.sin(t * 3.1); return [x0 - v * corda, 1.10 + .10 * Math.sin(t * 2.2), l * (.10 + t * 1.95)]; }, 14, 4, (u, v) => v > .75 ? [.05, .08, .26, .08] : BLU, ala, l); S.lastra([[-.62, .98, l * .02], [-.98, .97, l * .10], [-1.72, .96, l * .42], [-1.04, .97, l * .02]], BLU, [-.6, .35, 0, 3], [0, 1, 0]); }
    ramo(S, 1.08, 1.06, 0, 1.15, -.72, [1.1, 1.06, 0, 4], 26);
  }

  const cortile = officina();
  { const Q = cortile, x = AX, y = ay, z = AZ;
    /* La mimosa grande */
    Q.filo([[x, y - .2, z], [x + .10, y + 1.2, z], [x - .08, y + 2.4, z]], t => .42 - .12 * t, LEGNO, undefined, 11); const nuvole = [[0, 6.6, 0, 1.75], [-1.75, 5.5, .2, 1.45], [1.75, 5.4, .1, 1.5], [-.9, 4.35, .7, 1.2], [1.0, 4.2, .7, 1.2], [.1, 7.9, -.1, 1.05], [-2.6, 4.4, .1, .95], [2.7, 4.3, 0, .95], [0, 5.2, 1.0, 1.35]];
    for (const [a, b, c] of nuvole) Q.filo([[x - .06, y + 2.2, z], [x + a * .45, y + 2.4 + (b - 2.4) * .55, z + c * .4], [x + a * .9, y + b - .3, z + c * .8]], t => .22 - .16 * t, LEGNO, undefined, 7);
    nuvole.forEach(([a, b, c, r], k) => { const g = [x, y + 2, k, 4]; Q.uovo(x + a, y + b, z + c, r * .74, r * .64, r * .74, [.66, .50, .05, .16], undefined, 0, 12, 8); for (let i = 0; i < 110; i++) { const f = R() * TAU, h = R() * 2 - 1, q = Math.sqrt(1 - h * h), s = fra(.78, 1.06) * r; Q.uovo(x + a + Math.cos(f) * q * s, y + b + h * s * .86, z + c + Math.sin(f) * q * s, ...Array(3).fill(fra(.11, .21)), MIMOSA[i % 3], undefined, 0, 7, 5); } for (let i = 0; i < 16; i++) { const f = R() * TAU, h = R() * 1.4 - .9, s = r * 1.05, p = [x + a + Math.cos(f) * s, y + b + h * s * .8, z + c + Math.sin(f) * s]; Q.lastra([p, [p[0] + Math.cos(f) * .5 + .08, p[1] - .28, p[2] + Math.sin(f) * .4], [p[0] + Math.cos(f) * .5 - .08, p[1] - .34, p[2] + Math.sin(f) * .4]], VERDE, g); } });
    /* La bicicletta con il cestino */
    const bx = x - 5.9, bz = z - 1.7, by = alt(bx, bz) + .02, F = lucido([.10, .62, .60, .18]), N = [.08, .08, .11, .04], CR = lucido([.80, .82, .90, .10]), r = .92, A = [bx - 1.35, by + r, bz], B = [bx + 1.35, by + r, bz];
    for (const w of [A, B]) { Q.anello(...w, r - .06, .065, N, [0, 0, 1], undefined, 36, 7); Q.anello(...w, r - .16, .028, CR, [0, 0, 1], undefined, 30, 5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; Q.asta(w, [w[0] + Math.cos(a) * (r - .16), w[1] + Math.sin(a) * (r - .16), w[2]], .010, .010, CR, undefined, 4); } Q.asta([w[0], w[1], w[2] - .10], [w[0], w[1], w[2] + .10], .09, .09, CR, undefined, 10, true); }
    const sella = [bx - .72, by + 2.10, bz], mov = [bx - .22, by + .86, bz], sterzo = [bx + 1.02, by + 1.98, bz]; Q.filo([sterzo, [bx + .52, by + 1.12, bz], mov], .062, F, undefined, 9); Q.filo([[bx + .98, by + 1.78, bz], [bx + .30, by + .98, bz], mov], .045, F, undefined, 8); Q.asta(mov, sella, .055, .05, F); Q.asta(mov, A, .05, .04, F); Q.asta([sella[0] + .10, sella[1] - .34, bz], A, .045, .035, F); Q.asta(B, [sterzo[0] - .06, sterzo[1] + .30, bz], .045, .05, F); Q.asta(sella, [sella[0], sella[1] + .06, bz], .05, .05, CR); Q.uovo(sella[0] - .06, sella[1] + .14, bz, .34, .10, .19, [.46, .24, .12, .08]);
    Q.filo([[sterzo[0] - .38, sterzo[1] + .52, bz - .52], [sterzo[0] - .06, sterzo[1] + .58, bz - .30], [sterzo[0] - .04, sterzo[1] + .42, bz], [sterzo[0] - .06, sterzo[1] + .58, bz + .30], [sterzo[0] - .38, sterzo[1] + .52, bz + .52]], .036, CR, undefined, 7); for (const l of L) Q.asta([sterzo[0] - .38, sterzo[1] + .52, bz + l * .52], [sterzo[0] - .62, sterzo[1] + .50, bz + l * .52], .055, .055, [.46, .24, .12, .08]);
    Q.asta([mov[0], mov[1], bz + .10], [mov[0] + .28, mov[1] - .30, bz + .14], .03, .03, CR); Q.scatola(mov[0] + .30, mov[1] - .32, bz + .24, .13, .03, .10, N); Q.anello(mov[0], mov[1], bz + .08, .20, .025, CR); Q.asta([bx - .1, by + .80, bz + .06], [bx + .28, by, bz + .42], .03, .03, CR);
    { const cx = sterzo[0] + .56, cy = sterzo[1] + .04; Q.asta([cx, cy - .32, bz], [cx, cy + .26, bz], .30, .46, u => Math.floor(u * 14) % 2 ? [.66, .42, .20, .1] : [.80, .56, .30, .12], undefined, 14, true); for (let i = 0; i < 9; i++) ramo(Q, cx, cy + .26, bz + (i % 3 - 1) * .16, fra(.75, 1.15), i % 2 ? .85 : -.75, undefined, 13); for (let i = 0; i < 30; i++) { const a = R() * TAU, k = R() * .46; Q.uovo(cx + Math.cos(a) * k, cy + .34 + (1 - k) * fra(.2, .7), bz + Math.sin(a) * k, .10, .10, .10, MIMOSA[i % 3], undefined, 0, 8, 6); } }
  }

  return {
    volo, cortile, lunga: 6.4, aggancio: 1.8, coda: 1.1, largo: 1.25, copie: [[0, 0, 0, 1, 0], [-2.7, .95, -1.2, .74, 1.7], [-3.1, -.75, 1.1, .66, 3.1]],
    tinte: { or1: [.215, .175, .390], or2: [.470, .330, .400], zenit: [.052, .058, .200], tram: [1, .74, .40, .55], largoT: 3, luna: [0, 0, 1, 0], falce: 0, prato: [.085, .190, .110, .85], campi: [.42, .32, .050, .60], tetti: [.26, .16, .15, .40], nebbia: .7 },
    luci: [[1, .74, .12], [.72, .46, 1], [1, .84, .36]], lanterne: [[1, .74, .16]], punta: [1, .84, .42],
    lettere: [[1, .72, .10], [1, .90, .42]], scia: { tipo: 5, colori: [[1, .74, .06], [1, .86, .26], [.94, .62, .04]], cade: .42, larga: 1.1, grana: .62, fitta: 110 },
    aria: { tipo: 5, quanti: 620, colori: [[1, .76, .08], [1, .86, .28], [.96, .64, .04], [1, .92, .55]], vento: [1.3, 1.1, .3], grana: [.13, .12], lati: 16, da: 3 }
  };
};
HERO.feste.donna.stagione = 'primavera';
HERO.feste.donna.campagna = { chiome: [[.98, .74, .08], [1, .84, .22], [.92, .66, .06], [.40, .56, .18]], senzaVento: true, senzaUccelli: true, prati: [1, 1, 1, 0] };
