/* Ognissanti (1° novembre): una sera raccolta. Le lanterne di carta salgono piano dalla città, le luci compongono gli auguri; davanti alla porta un albero d'oro, i crisantemi e le lanterne. Niente personaggi. */
'use strict';
HERO.feste.ognissanti = ({ V, R, TAU, fra, scegli, lim, morbido, officina, C, lucido, bulbo, AX, AZ, ay, alt }) => {
  const { PIETRA, LEGNO, FOGLIA } = C, L = [1, -1], cortile = officina();
  { const Q = cortile, x = AX + .5, z = AZ - .5, y = alt(x, z) - .1, D = k => [.62 + .40 * k, .36 + .40 * k, .04 + .12 * k, .10 + .14 * k];
    /* L'albero d'oro */
    Q.filo([[x, y - .2, z], [x - .10, y + 1.8, z], [x + .10, y + 3.6, z]], t => .50 - .16 * t, LEGNO, undefined, 12); for (const [a, b, c] of [[-1.8, 5.2, .1], [1.8, 5.3, 0], [.2, 6.4, -.2]]) Q.filo([[x + .04, y + 3.0, z], [x + a * .5, y + 4.1, z + c], [x + a, y + b, z + c]], t => .24 - .13 * t, LEGNO, undefined, 8);
    for (const [a, b, c, r] of [[0, 6.9, -.1, 2.0], [-1.9, 5.9, 0, 1.55], [1.9, 5.9, 0, 1.55], [-.6, 5.3, .7, 1.4], [.9, 5.2, .6, 1.3], [.1, 8.2, -.2, 1.25], [-2.8, 4.9, 0, .95], [2.8, 4.9, 0, .95]]) Q.chioma(x + a, y + b, z + c, r, D); for (let i = 0; i < 150; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 4.4, px = x + Math.cos(a) * r - .6, pz = z + Math.sin(a) * r * .75 + .4, d = fra(.10, .18), f = R() * TAU; Q.lastra([[px, alt(px, pz) + .06, pz], [px + Math.cos(f) * d, alt(px, pz) + .10, pz + Math.sin(f) * d], [px + Math.cos(f + .7) * d * 1.5, alt(px, pz) + .07, pz + Math.sin(f + .7) * d * 1.5], [px + Math.cos(f + 1.4) * d, alt(px, pz) + .09, pz + Math.sin(f + 1.4) * d]], D(R()), undefined, [0, 1, 0]); }
    /* Lanterne appese ai rami e per terra */
    const lanterna = (a, b, c, s, g) => { Q.asta([a, b, c], [a, b + .10 * s, c], .30 * s, .30 * s, [.10, .09, .12, .05], g, 6, true); Q.asta([a, b + .10 * s, c], [a, b + .80 * s, c], .22 * s, .22 * s, [1, .66, .24, 1.25], g, 6); for (let i = 0; i < 6; i++) { const f = i / 6 * TAU; Q.asta([a + Math.cos(f) * .24 * s, b + .08 * s, c + Math.sin(f) * .24 * s], [a + Math.cos(f) * .24 * s, b + .82 * s, c + Math.sin(f) * .24 * s], .022 * s, .022 * s, [.10, .09, .12, .05], g, 5); } Q.asta([a, b + .80 * s, c], [a, b + 1.12 * s, c], .34 * s, .05 * s, [.10, .09, .12, .05], g, 6); Q.anello(a, b + 1.20 * s, c, .08 * s, .02 * s, [.10, .09, .12, .05], [0, 0, 1], g, 12, 5); bulbo([a, b + .45 * s, c], 2.3 * s, 5.8 + R(), [.80, .44, .14]); };
    for (const [a, h, l] of [[-1.5, 4.6, 1.3], [1.6, 4.5, 1.0], [-2.7, 4.3, .7]]) { const g = [x + a, y + h, a, 4]; Q.asta([x + a, y + h, z + .8], [x + a, y + h - l + .2, z + .8], .012, .012, [.10, .09, .12, .05], g, 4); lanterna(x + a, y + h - l - .95, z + .8, .95, g); }
    for (const [a, b, s] of [[-3.3, .6, 1.3], [-4.3, 1.5, .95], [-7.4, -.8, 1.15], [2.6, 1.7, 1.1]]) lanterna(AX + a, alt(AX + a, AZ + b), AZ + b, s);
    /* I crisantemi: vasi di cotto e fiori fitti di petali */
    const fiore = (a, b, c, s, t) => { for (const [n, r, h, k] of [[9, .92, 0, .78], [7, .60, .24, .92], [4, .28, .42, 1.06]]) for (let i = 0; i < n; i++) { const f = i / n * TAU + h * 3; Q.uovo(a + Math.cos(f) * r * s, b + h * s * .7, c + Math.sin(f) * r * s, s * .33, s * .22, s * .33, [t[0] * k, t[1] * k, t[2] * k, t[3]], undefined, 0, 6, 4); } }, T = [[1, .78, .22, .26], [.96, .94, .90, .24], [.72, .34, .80, .22], [.86, .30, .16, .22]];
    for (const [a, b, s, t] of [[-5.3, -1.4, 1.15, 1], [-6.3, -.2, .95, 0], [-4.4, -.3, .95, 2], [-5.3, 1.2, .85, 3], [-3.5, -1.9, .85, 0]]) { const px = AX + a, pz = AZ + b, py = alt(px, pz) - .02; Q.asta([px, py, pz], [px, py + .80 * s, pz], .40 * s, .58 * s, [.60, .30, .18, .08], undefined, 20); Q.anello(px, py + .80 * s, pz, .58 * s, .07 * s, [.66, .34, .20, .08], [0, 1, 0]); Q.uovo(px, py + 1.10 * s, pz, .74 * s, .52 * s, .70 * s, FOGLIA, undefined, 0, 14, 9); for (let i = 0; i < 19; i++) { const f = i * 2.4, k = Math.sqrt(i / 19) * .82 * s; fiore(px + Math.cos(f) * k, py + (1.62 - Math.pow(k / s, 2) * .62) * s, pz + Math.sin(f) * k, .23 * s, T[t]); } }
  }
  /* Le lanterne di carta che salgono: ognuna ha il suo posto, la sua partenza e il suo passo */
  const LV = Array.from({ length: 46 }, (_, i) => ({ x: fra(-24, 24), z: fra(-24, 12), k: R(), f: R() * TAU, v: fra(.55, 1.05), g: fra(.9, 1.8) }));
  return {
    cortile, sorge: true, dura: 2.8,
    tinte: { or1: [.120, .125, .320], or2: [.330, .225, .330], zenit: [.036, .046, .155], tram: [1, .62, .32, .46], largoT: 3.2, luna: [0, 0, 1, 0], falce: 0, nebbia: 1.25 },
    luci: [[.90, .58, .22]], lanterne: [[1, .60, .24]], punta: [1, .82, .52], lettere: [[1, .74, .34], [1, .92, .70]],
    aria: { tipo: 6, quanti: 200, colori: [[.86, .58, .10], [.92, .70, .20], [.70, .40, .08], [.96, .78, .30]], vento: [.9, .9, .2], grana: [.20, .16], lati: 20, da: 3 },
    luciVive({ t, punti }) { const d = []; for (const c of LV) { const eta = (t - 5.6 + c.k * 34) * c.v, giro = 30, q = ((eta % giro) + giro) % giro, a = morbido(t, 5.4 + c.k * 3, 7.4 + c.k * 3) * lim(q / 3) * lim((giro - q) / 7) * (.80 + .20 * Math.sin(t * (4 + c.k * 3) + c.f)); if (a < .02) continue; const y = alt(c.x, c.z) + 5 + q * 1.05, x = c.x + Math.sin(t * .28 + c.f) * 1.3, z = c.z; d.push(x, y, z, 2.3 * c.g, a * .95, a * .50, a * .15, 0, x, y - .16 * c.g, z, .80 * c.g, a * 1.5, a * .98, a * .44, 0); } punti(d, 0); }
  };
};
HERO.feste.ognissanti.stagione = 'autunno';
HERO.feste.ognissanti.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
