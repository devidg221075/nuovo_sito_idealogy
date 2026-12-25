/* 2 giugno, festa della Repubblica: sei aerei in formazione scrivono gli auguri con il fumo tricolore; davanti alla porta la grande coccarda e un bersagliere che suona; bandiere sulle torri. */
'use strict';
HERO.feste.giugno2 = ({ R, TAU, fra, officina, C, lucido, bulbo, AX, AZ, ay, alt, torri }) => {
  const { ORO, BIANCO, NERO } = C, L = [1, -1], V3 = [.03, .52, .22, .22], W3 = [.96, .96, .98, .28], R3 = [.84, .06, .09, .22], TRE = [V3, W3, R3], tre = u => u < 1 / 3 ? V3 : u < 2 / 3 ? W3 : R3;

  const volo = officina();
  { const S = volo, BLU = lucido([.05, .12, .46, .14]), CH = lucido([.90, .92, .98, .20]);
    S.uovo(-.1, 1, 0, 2.05, .27, .27, BLU, undefined, 0, 24, 12); S.asta([1.55, 1, 0], [2.45, .97, 0], .165, .02, CH, undefined, 14); S.uovo(.80, 1.20, 0, .56, .17, .16, lucido([.55, .80, 1, .5])); S.uovo(-.2, .86, 0, 1.4, .16, .20, CH); S.asta([-1.85, 1, 0], [-2.25, 1, 0], .17, .13, NERO, undefined, 14); S.uovo(-2.26, 1, 0, .04, .10, .10, [1, .75, .40, 2.5]);
    const ala = (p, c, n = [0, 1, 0]) => S.lastra(p, c, undefined, n); for (const l of L) { const A = (x, z, k = 0) => [x, .98 + k + z * .05, l * z]; ala([A(.55, .18), A(-.55, 1.50), A(-1.10, 1.50), A(-.95, .18)], BLU); TRE.forEach((c, i) => ala([A(-.55 - i * .14, 1.50 + i * .17, .01), A(-.69 - i * .14, 1.67 + i * .17, .01), A(-1.16 - i * .04, 1.67 + i * .17, .01), A(-1.10 - i * .04, 1.50 + i * .17, .01)], c)); S.asta(A(-.35, 1.98), A(-1.55, 1.98), .07, .05, CH); ala([[-1.45, 1.08, l * .12], [-1.95, 1.12, l * .78], [-2.25, 1.12, l * .78], [-2.05, 1.08, l * .12]], BLU); }
    S.lastra([[-1.05, 1.18, 0], [-1.75, 2.05, 0], [-2.20, 2.05, 0], [-2.05, 1.12, 0]], BLU, undefined, [0, 0, 1]); TRE.forEach((c, i) => S.lastra([[-1.62 - i * .155, 1.72, .02], [-1.75 - i * .15, 1.96, .02], [-1.90 - i * .15, 1.96, .02], [-1.775 - i * .155, 1.72, .02]], c, undefined, [0, 0, 1]));
  }

  const cortile = officina();
  { const Q = cortile;
    for (const [t, a, w] of [[torri.pieve, 3.6, 3.3], [torri.palazzo, 2.1, 2.4]]) Q.bandiera(t[0], t[1], t[2], a, w, w * .64, tre, { amp: .2, r: .07 }); Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 4.4 : 0)), torri.palazzo, TRE, 21, .55, .10); Q.festone(torri.pieve, torri.campanile.map((v, i) => v - (i === 1 ? 4.2 : 0)), TRE, 9, .55, .12); Q.festone([-12, alt(-12, 13) + 4.6, 13], [3.2, alt(3.2, 17) + 4.8, 17], TRE, 24, .5, .08);
    /* La coccarda: tre giri di nastro a pieghe, verde al centro */
    const x = AX - .1, z = AZ - .2, y = alt(x, z) + 4.35, giro = (r0, r1, c, zz, n) => Q.pelle((u, v) => { const a = u * TAU, r = r0 + (r1 - r0) * v; return [x + Math.cos(a) * r, y + Math.sin(a) * r, zz + Math.cos(a * n) * .16 * v]; }, n * 6, 2, (u, v) => { const k = .84 + .22 * Math.cos(u * TAU * n + .8); return [c[0] * k, c[1] * k, c[2] * k, c[3]]; });
    giro(1.45, 2.75, R3, z - .1, 26); giro(.70, 1.85, W3, z + .22, 20); giro(0, 1.02, V3, z + .52, 14); Q.uovo(x, y, z + .66, .30, .30, .14, lucido(ORO)); Q.asta([x, y - 5.0, z - .35], [x, y - 1.0, z - .35], .12, .10, lucido([.86, .88, .95, .14])); for (const [r, h] of [[1.2, .2], [.8, .45]]) Q.asta([x, y - 4.5, z - .35], [x, y - 4.4 + h, z - .35], r, r, C.PIETRA, undefined, 26, true);
    for (const l of L) TRE.forEach((c, i) => { const g = [x, y - 1.6, i + l, 4], a = l * (.55 + i * .30); Q.quad([[x + a - .15, y - 1.9, z + .02 + i * .02], [x + a + .15, y - 1.9, z + .02 + i * .02], [x + a + l * .75 + .15, y - 4.0 + i * .15, z + .22], [x + a + l * .75 - .15, y - 4.0 + i * .15, z + .22]], Array(4).fill([0, 0, 1]), c, g); });
    /* Il bersagliere con il cappello piumato e la tromba */
    const bx = AX - 4.4, bz = AZ - 1.4, by = alt(bx, bz) - .02, s = 1.95, gira = .55, T = ([a, b, c]) => [bx + (a * Math.cos(gira) + c * Math.sin(gira)) * s, by + b * s, bz + (c * Math.cos(gira) - a * Math.sin(gira)) * s], DIV = [.10, .15, .34, .08]; Q.persona({ x: bx, y: by, z: bz, s, gira, maglia: DIV, calzoni: DIV, capelli: [.14, .08, .05, .03], scarpe: NERO, allegra: false, mani: [[-.02, 1.72, .52], [.18, 1.66, .46]] });
    { const p = T([0, 2.0, -.02]); Q.uovo(p[0], p[1], p[2], .235 * s, .15 * s, .235 * s, NERO); Q.uovo(p[0], p[1] - .05 * s, p[2], .38 * s, .025 * s, .38 * s, NERO); for (let i = 0; i < 26; i++) { const a = [fra(.10, .36), fra(1.72, 2.14), fra(-.26, .16)], q = T(a); Q.uovo(...q, .035 * s, fra(.10, .19) * s, .035 * s, i % 4 ? [.04, .10, .10, .06] : [.05, .24, .20, .12], [q[0], q[1] + .3, i, 4], fra(-.7, -.1), 7, 6); } Q.filo([T([.0, 1.80, .24]), T([.02, 1.78, .60]), T([.04, 1.80, .98])], .028 * s, lucido(ORO), undefined, 9); Q.asta(T([.04, 1.80, .96]), T([.06, 1.83, 1.24]), .035 * s, .17 * s, lucido(ORO), undefined, 18); const c = T([.03, 1.74, .55]); Q.anello(c[0], c[1], c[2], .13 * s, .022 * s, lucido(ORO), [Math.cos(gira), 0, -Math.sin(gira)], undefined, 20, 6); for (let i = 0; i < 4; i++) Q.uovo(...T([0, 1.42 - i * .11, .175]), .025 * s, .025 * s, .015 * s, ORO, undefined, 0, 7, 5); }
    /* Chi guarda, con le bandierine */
    for (const [a, b, q, gi, maglia, capelli, lunghi, l] of [[-6.4, -1.9, 1.72, .35, W3, [.40, .20, .08, .05], true, -1], [-7.5, -1.1, 1.20, .30, V3, [.20, .11, .06, .04], false, -1]]) { const px = AX + a, pz = AZ + b, py = alt(px, pz), m = [l * .48, 2.05, .20]; Q.persona({ x: px, y: py, z: pz, s: q, gira: gi, maglia, capelli, lunghi, mani: l < 0 ? [m, [.42, .92, .10]] : [[-.42, .92, .10], m] }); Q.bandiera(px + (m[0] * Math.cos(gi) + m[2] * Math.sin(gi)) * q, py + m[1] * q - .25, pz + (m[2] * Math.cos(gi) - m[0] * Math.sin(gi)) * q, 1.5, .95, .62, tre, { l, r: .028, amp: .14, U: 9, W: 4 }); }
  }

  return {
    volo, cortile, lunga: 8.4, aggancio: 1.2, coda: 2.4, largo: 1.42, dritto: .5, copie: [[2.0, 0, 0, 1, 0], [-1.3, 2.0, -1.2, 1, 0], [-1.3, -2.0, 1.2, 1, 0], [-1.6, 0, -2.6, .9, 0], [-4.9, 2.0, -3.8, .9, 0], [-4.9, -2.0, -1.4, .9, 0]],
    tinte: { or1: [.165, .225, .500], or2: [.430, .400, .600], zenit: [.046, .080, .270], tram: [1, .80, .58, .46], largoT: 3, luna: [0, 0, 1, 0], falce: 0, nebbia: .6 },
    luci: [[.12, .85, .34], [1, .95, .88], [1, .14, .14]], lanterne: [[1, .86, .62]], punta: [1, .96, .86],
    lettere: [[1, .80, .40], [1, .96, .82]], scia: { tipo: 0, fila: true, colori: [[.60, .60, .58], [.06, .70, .24], [.86, .07, .09]], cade: .02, larga: .5, y: 0, grana: 2.2, fitta: 165, vive: 2.5 },
    aria: { tipo: 2, quanti: 420, colori: [[.10, .72, .30], [.95, .95, .96], [.90, .10, .12], [.95, .95, .96]], vento: [1.0, 1.9, .3], grana: [.17, .13], lati: 18, da: 5 }
  };
};
HERO.feste.giugno2.stagione = 'primavera';
HERO.feste.giugno2.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
