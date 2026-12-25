/* Festa della mamma (seconda domenica di maggio): tre farfalle scrivono gli auguri con una scia di petali e cuori; davanti alla porta l'arco di rose con la mamma e il suo bambino. */
'use strict';
HERO.feste.mamma = ({ R, TAU, fra, scegli, officina, C, lucido, AX, AZ, ay, alt }) => {
  const { ROSA, ORO, BIANCO, LEGNO, GIALLO } = C, L = [1, -1], ROSE = [[1, .24, .42, .20], [1, .46, .60, .22], [.92, .10, .28, .18], [1, .72, .78, .24]], VERDE = [.18, .44, .18, .08];
  const rosa = (O, x, y, z, s, c, g) => { O.uovo(x, y, z, s, s * .86, s, c, g, 0, 10, 7); const k = c.map((v, i) => i < 3 ? v * .72 : v); O.anello(x, y + s * .30, z + s * .55, s * .42, s * .13, k, [0, .5, 1], g, 10, 4); O.uovo(x, y + s * .42, z + s * .72, s * .22, s * .20, s * .18, k, g, 0, 7, 5); };
  const foglia = (O, p, a, s, g) => O.lastra([p, [p[0] + Math.cos(a) * s * .6 - Math.sin(a) * s * .28, p[1] + Math.sin(a) * s * .5 + s * .12, p[2] + .06], [p[0] + Math.cos(a) * s, p[1] + Math.sin(a) * s * .8, p[2] + .03], [p[0] + Math.cos(a) * s * .6 + Math.sin(a) * s * .28, p[1] + Math.sin(a) * s * .5 - s * .12, p[2] + .06]], scegli([VERDE, [.26, .54, .22, .10], [.14, .36, .16, .07]]), g, [0, .3, 1]);

  const volo = officina();
  { const S = volo, ala = [.80, 7.2, 0, 5], BORDO = [.26, .05, .20, .10], su = (x, z, k = 0) => [x, 1 + z * .42 + k, z];
    S.uovo(0, 1, 0, .62, .11, .12, [.24, .12, .22, .08], undefined, .05); S.uovo(.58, 1.06, 0, .15, .14, .14, [.24, .12, .22, .08]); for (const l of L) { S.filo([[.66, 1.14, l * .05], [.90, 1.42, l * .16], [1.02, 1.62, l * .26]], .016, BORDO, undefined, 5); S.uovo(1.03, 1.64, l * .26, .045, .045, .045, ORO); S.uovo(.68, 1.09, l * .09, .035, .045, .03, [1, 1, 1, .5]); }
    /* Ali: contorno scuro, colore che sfuma, macchie chiare */
    const alaDi = (P, c1, c2, l) => { const n = P.length, cx = P.reduce((a, p) => a + p[0], 0) / n, cz = P.reduce((a, p) => a + p[1], 0) / n, at = (k, i, h) => { const p = P[(i + n) % n]; const q = su(cx + (p[0] - cx) * k, cz + (p[1] - cz) * k, h); return [q[0], q[1], q[2] * l]; }; for (const [k0, k1, c, h] of [[1, .84, BORDO, 0], [.84, .5, c1, .012], [.5, 0, c2, .012]]) for (let i = 0; i < n; i++) S.quad([at(k0, i, h), at(k0, i + 1, h), at(k1, i + 1, h), at(k1, i, h)], Array(4).fill([0, .9, l * -.4]), c, ala); for (let i = 1; i < n; i += 2) { const q = at(.91, i, .03); S.uovo(...q, .06, .02, .06, BIANCO, ala, 0, 7, 5); } };
    const curva = (a, b, r1, r2, gira) => Array.from({ length: 16 }, (_, i) => { const f = i / 16 * TAU, x = Math.cos(f) * r1 * (1 + .18 * Math.cos(f)), z = Math.sin(f) * r2; return [a + x * Math.cos(gira) - z * Math.sin(gira), b + x * Math.sin(gira) + z * Math.cos(gira)]; });
    for (const l of L) { alaDi(curva(.42, 1.02, 1.08, .62, 1.12), [1, .42, .10, .30], [1, .76, .22, .40], l); alaDi(curva(-.46, .72, .78, .50, 2.25), [1, .26, .48, .28], [1, .60, .70, .36], l); }
  }

  const cortile = officina();
  { const Q = cortile, x = AX - .2, z = AZ - .3, y = alt(x, z) - .1, r = 2.35, h = 3.5, A = t => { const s = h / (2 * h + Math.PI * r); if (t < s) return [x - r, y + t / s * h, z]; if (t > 1 - s) return [x + r, y + (1 - t) / s * h, z]; const f = Math.PI * (1 - (t - s) / (1 - 2 * s)); return [x + Math.cos(f) * r, y + h + Math.sin(f) * r, z]; };
    for (const l of L) { const p = []; for (let i = 0; i <= 34; i++) { const a = A(i / 34); p.push([a[0], a[1], a[2] + l * .34]); } Q.filo(p, .07, BIANCO, undefined, 7); } for (let i = 1; i < 34; i += 2) { const a = A(i / 34); Q.asta([a[0], a[1], a[2] - .34], [a[0], a[1], a[2] + .34], .04, .04, BIANCO, undefined, 5); }
    for (let i = 0; i < 190; i++) { const t = R(), a = A(t), f = R() * TAU, k = fra(.12, .52), p = [a[0] + Math.cos(f) * k, a[1] + Math.sin(f) * k, a[2] + fra(-.35, .62)]; if (i % 3 < 2) rosa(Q, ...p, fra(.17, .32), scegli(ROSE)); foglia(Q, [p[0] + .1, p[1] - .1, p[2] - .05], R() * TAU, fra(.35, .6)); foglia(Q, [p[0] - .1, p[1], p[2] - .1], R() * TAU, fra(.3, .5)); }
    /* Il cuore appeso */
    { const g = [x, y + h + r, 0, 4]; Q.asta([x, y + h + r, z], [x, y + h + r - 1.05, z], .02, .02, BIANCO, g, 5); Q.cuore(x, y + h + r - 1.45, z, .62, .30, lucido([1, .12, .28, .40]), g, 30, 9); }
    /* La mamma accoglie il bambino con il mazzo di rose */
    Q.persona({ x: x + .52, y, z: z + .30, s: 1.92, gira: -.75, maglia: [1, .70, .76, .20], gonna: [.86, .16, .36, .16], calzoni: C.PELLE, scarpe: [.70, .10, .26, .12], capelli: [.34, .16, .08, .05], lunghi: true, mani: [[-.16, 1.08, .66], [.30, 1.02, .62]] });
    const bx = x - 1.0, bz = z + 1.0, by = alt(bx, bz), bs = 1.26, bg = 1.0; Q.persona({ x: bx, y: by, z: bz, s: bs, gira: bg, maglia: [.24, .46, .96, .18], calzoni: [.16, .22, .46, .07], capelli: [.40, .22, .09, .06], mani: [[-.14, 1.62, .56], [.16, 1.62, .56]] });
    { const m = [bx + Math.sin(bg) * .62 * bs, by + 1.74 * bs, bz + Math.cos(bg) * .62 * bs]; Q.asta([m[0], m[1] - .34, m[2]], [m[0], m[1] + .10, m[2]], .07, .24, [.94, .96, 1, .22], undefined, 12); for (let i = 0; i < 13; i++) { const a = i * 2.4, k = Math.sqrt(i / 13) * .30; rosa(Q, m[0] + Math.cos(a) * k, m[1] + .26 - k * .3, m[2] + Math.sin(a) * k, .12, ROSE[i % 4]); } }
    /* Cespugli di rose e una lettera con il cuore */
    for (const [a, b, s] of [[-5.2, -1.6, 1.0], [-7.2, -1.0, .8], [-3.9, .9, .62], [2.9, 1.6, .7]]) { const px = AX + a, pz = AZ + b, py = alt(px, pz); Q.uovo(px, py + .62 * s, pz, 1.0 * s, .82 * s, .8 * s, [.16, .38, .16, .07], undefined, 0, 16, 10); for (let i = 0; i < 34; i++) { const f = R() * TAU, v = R() * 1.3 - .3, q = Math.sqrt(Math.max(0, 1 - v * v)); if (i % 5 < 3) rosa(Q, px + Math.cos(f) * q * s, py + (.62 + v * .82) * s, pz + Math.sin(f) * q * .8 * s, fra(.16, .27) * (.6 + s * .4), scegli(ROSE)); else foglia(Q, [px + Math.cos(f) * q * s, py + (.62 + v * .8) * s, pz + Math.sin(f) * q * .8 * s], R() * TAU, .4 * s); } }
    { const a = AX - 6.2, b = AZ + .2, c = alt(a, b) + .95, W = 1.05, H = .72; Q.scatola(a, c, b, W, H, .06, lucido([1, .95, .88, .22])); Q.lastra([[a - W, c + H, b + .08], [a, c - .10, b + .11], [a + W, c + H, b + .08]], [.96, .84, .80, .20], undefined, [0, 0, 1]); Q.cuore(a, c + .02, b + .18, .25, .10, lucido([1, .10, .26, .4]), undefined, 18, 5); }
  }

  return {
    volo, cortile, lunga: 4.6, aggancio: 1.6, coda: .4, largo: 1.04, copie: [[0, 0, 0, 1, 0], [-2.5, 1.3, -.8, .66, 1.9], [-2.2, -1.1, .9, .56, 3.4]],
    tinte: { or1: [.205, .145, .385], or2: [.470, .250, .400], zenit: [.062, .062, .225], tram: [1, .56, .60, .56], largoT: 2.8, luna: [0, 0, 1, 0], falce: 0, nebbia: .7 },
    luci: [[1, .30, .46], [1, .78, .50], [1, .60, .70]], lanterne: [[1, .50, .56]], punta: [1, .80, .82],
    lettere: [[1, .76, .36], [1, .94, .74]], scia: { tipo: 3, colori: [[.90, .30, .44], [.86, .50, .56], [.90, .68, .44]], cade: .45, larga: 1.2, grana: .82, fitta: 80, vive: 2.8 },
    aria: { tipo: 3, quanti: 520, colori: [[1, .46, .58], [1, .70, .76], [.95, .26, .42], [1, .86, .86]], vento: [1.4, 1.1, .3], grana: [.18, .16], lati: 20, da: 3 }
  };
};
HERO.feste.mamma.stagione = 'primavera';
HERO.feste.mamma.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
