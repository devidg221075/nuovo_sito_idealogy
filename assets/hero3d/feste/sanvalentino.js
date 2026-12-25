/* San Valentino (13 e 14 febbraio): una mongolfiera a forma di cuore con due innamorati scrive gli auguri; davanti alla porta l'albero dei cuori e una panchina; sul campanile un cuore che gira. */
'use strict';
HERO.feste.sanvalentino = ({ R, TAU, fra, scegli, officina, C, lucido, bulbo, AX, AZ, ay, alt, torri }) => {
  const { ROSSO, ROSA, FUCSIA, ORO, BIANCO, LEGNO } = C, CARMINIO = [.90, .04, .12, .20], CIPRIA = [1, .62, .70, .20], ROSE = [CARMINIO, ROSA, [1, .20, .34, .20], CIPRIA], L = [1, -1];

  const volo = officina();
  { const S = volo; S.cuore(0, 4.75, 0, 1.95, .95, u => Math.floor(u * 14) % 2 ? lucido([.93, .04, .13, .30]) : lucido([1, .50, .60, .30]), undefined, 56, 14);
    S.cuore(0, 4.80, .93, .52, .12, lucido([1, .90, .92, .5]), undefined, 26, 6);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) S.asta([a * .46, 1.0, b * .36], [a * .85, 3.62, b * .42], .018, .018, ORO); S.anello(0, 3.02, 0, .30, .05, ORO, [0, 1, 0]); S.uovo(0, 2.55, 0, .11, .24, .11, [1, .70, .28, 2.6]); S.asta([0, 2.2, 0], [0, 2.36, 0], .09, .06, ORO);
    /* La cesta */
    S.asta([0, .16, 0], [0, .98, 0], .46, .62, (u) => Math.floor(u * 16) % 2 ? LEGNO : [.58, .36, .18, .07], undefined, 16); S.uovo(0, .16, 0, .46, .06, .46, LEGNO); S.anello(0, .98, 0, .62, .07, [.70, .44, .22, .1], [0, 1, 0]); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; S.cuore(Math.cos(a) * .64, .72, Math.sin(a) * .64, .11, .05, ROSE[i % 4], undefined, 14, 4); }
    /* I due innamorati */
    S.persona({ x: -.23, y: -.02, z: .04, s: .92, gira: .25, maglia: [.16, .32, .95, .16], mani: [[-.46, 1.90, .14], [.30, 1.10, .22]] }); S.persona({ x: .25, y: -.10, z: .06, s: .88, gira: -.30, maglia: ROSA, capelli: [.42, .18, .08, .06], lunghi: true, mani: [[-.26, 1.12, .24], [.34, 1.22, .20]] });
  }

  const cortile = officina();
  { const Q = cortile, z = AZ, y = ay;
    /* L'albero dei cuori */
    Q.filo([[AX, y - .2, z], [AX - .12, y + 1.3, z], [AX + .08, y + 2.6, z], [AX, y + 3.6, z]], t => .50 - .22 * t, LEGNO, undefined, 11); for (const l of L) { Q.filo([[AX + .04 * l, y + 2.5, z], [AX + l * .9, y + 3.9, z + .1], [AX + l * 1.7, y + 5.4, z]], t => .20 - .12 * t, LEGNO, undefined, 8); Q.filo([[AX, y + 3.2, z], [AX + l * .5, y + 4.6, z - .3], [AX + l * .8, y + 6.2, z - .2]], t => .15 - .09 * t, LEGNO, undefined, 7); }
    for (let i = 0, n = 0; i < 900 && n < 120; i++) { const f = R() * TAU, k = Math.pow(R(), .42), a = Math.sin(f) ** 3, b = (13 * Math.cos(f) - 5 * Math.cos(2 * f) - 2 * Math.cos(3 * f) - Math.cos(4 * f)) / 16, px = AX + a * k * 3.05, py = y + 5.7 + b * k * 3.05, pz = z + (R() - .5) * 1.9 * Math.sqrt(1 - k * k * .7), s = fra(.30, .52); Q.cuore(px, py, pz, s, s * .42, lucido(scegli(ROSE)), [px, py + s * 1.6, R() * 6, 4], 14, 4); n++; }
    /* La panchina con la coppia e il lampione */
    const bx = AX - 5.5, bz = AZ - 1.8, by = alt(bx, bz) + .05, FERRO = [.10, .11, .20, .05];
    for (let i = 0; i < 3; i++) Q.scatola(bx, by + 1.18, bz - .24 + i * .30, 1.65, .05, .12, [.62, .24, .20, .08]); for (let i = 0; i < 2; i++) Q.scatola(bx, by + 1.66 + i * .36, bz - .50 - i * .06, 1.65, .13, .045, [.62, .24, .20, .08]); for (const l of L) { Q.scatola(bx + l * 1.35, by + .58, bz + .02, .07, .60, .42, FERRO); Q.asta([bx + l * 1.35, by + 1.15, bz - .46], [bx + l * 1.35, by + 2.2, bz - .60], .06, .05, FERRO); }
    Q.persona({ x: bx - .46, y: by - .05, z: bz, s: 1.36, gira: .35, seduta: true, maglia: [.95, .95, .98, .16], calzoni: [.20, .26, .50, .06], mani: [[-.34, 1.02, .34], [.44, 1.44, .02]] }); Q.persona({ x: bx + .50, y: by - .05, z: bz, s: 1.28, gira: -.32, seduta: true, maglia: CARMINIO, calzoni: CARMINIO, gonna: CARMINIO, capelli: [.12, .07, .05, .03], lunghi: true, mani: [[-.20, 1.06, .36], [.50, 1.60, .30]] });
    { const hx = bx + 1.28, hy = by + 1.98, hz = bz + .20; Q.filo([[hx, hy, hz], [hx + .10, hy + 1.2, hz], [hx + .06, hy + 2.3, hz]], .018, BIANCO, [hx, hy, 0, 4]); Q.cuore(hx + .06, hy + 3.05, hz, .74, .36, lucido([1, .10, .22, .4]), [hx, hy, 0, 4], 30, 9); }
    const lx = bx - 2.6, lz = bz - .1, ly = alt(lx, lz); Q.asta([lx, ly - .1, lz], [lx, ly + 3.5, lz], .11, .07, FERRO); Q.uovo(lx, ly + .06, lz, .26, .16, .26, FERRO); Q.uovo(lx, ly + 3.78, lz, .25, .30, .25, [1, .84, .52, 1.8]); Q.asta([lx, ly + 4.02, lz], [lx, ly + 4.24, lz], .30, .05, FERRO, undefined, 12); bulbo([lx, ly + 3.8, lz], 2.1, 6, [.75, .46, .18]);
    /* Rose rosse nel prato */
    for (let i = 0; i < 40; i++) { const a = R() * TAU, r = fra(1.4, 3.4), px = AX - 1.6 + Math.cos(a) * r * 1.5, pz = AZ - .6 + Math.sin(a) * r * .8, py = alt(px, pz), h = fra(.35, .7); Q.asta([px, py, pz], [px, py + h, pz], .03, .025, [.10, .34, .14, .05], undefined, 5); Q.uovo(px, py + h + .08, pz, .15, .15, .15, scegli([CARMINIO, ROSA, CARMINIO]), undefined, 0, 9, 6); }
    /* Il cuore sul campanile */
    const [tx, ty, tz] = torri.campanile; Q.cuore(tx, ty + 2.35, tz, 1.55, .70, lucido([1, .05, .14, .55]), [tx, tz, .85, 6], 44, 12); bulbo([tx, ty + 2.3, tz], 9, 6, [.62, .06, .16]);
  }

  return {
    volo, cortile, lunga: 6.3, aggancio: 6.7, coda: .2, dritto: .9, largo: .95,
    tinte: { or1: [.225, .125, .345], or2: [.540, .235, .400], zenit: [.062, .042, .190], tram: [1, .40, .50, .55], largoT: 3, chioma: [.10, .05, .12, .4], tetti: [.26, .11, .19, .40], nebbia: .8 },
    luci: [[1, .10, .24], [1, .50, .60], [1, .16, .34]], lanterne: [[1, .16, .32]],
    lettere: [[1, .56, .62], [1, .92, .88]], scia: { tipo: 1, colori: [[1, .08, .22], [1, .40, .56], [1, .70, .72]], cade: -.12, larga: 1.5, y: .8, grana: 1.25, fitta: 60, vive: 3.4 },
    aria: { tipo: 1, quanti: 420, colori: [[1, .12, .26], [1, .42, .56], [1, .66, .70], [.92, .06, .18]], vento: [.5, -1.3, .2], grana: [.30, .34], lati: 34, quasi: .85, da: 4, luce: 1.1 }
  };
};
