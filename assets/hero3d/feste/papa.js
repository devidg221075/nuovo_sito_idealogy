/* Festa del papà (19 marzo): un papà con il figlio sulle spalle fa volare un aquilone con i baffi, che scrive gli auguri. Un filo di luce lega sempre la mano del bambino all'aquilone. */
'use strict';
HERO.feste.papa = ({ V, R, TAU, fra, officina, C, lucido, AX, AZ, ay, alt }) => {
  const { ROSSO, GIALLO, ORO, BLU, BIANCO, LEGNO, ARANCIO, TURCHESE } = C, L = [1, -1], NOTTE = [.10, .14, .34, .06];

  const volo = officina();
  { const S = volo, P = { su: [.35, 3.25, 0], giu: [-.35, -.55, 0], avanti: [1.62, 1.92, 0], dietro: [-1.55, 1.62, 0], cuore: [.12, 1.90, .26] }, tela = (a, b, c) => { const n = 7; for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { const Q = (u, v) => { const k = 1 - u - v, p = [0, 1, 2].map(m => a[m] * u + b[m] * v + P.cuore[m] * k); p[2] -= .10 * Math.sin(Math.PI * Math.min(1, u + v)) * .5; return p; }, q = [Q(i / n, j / n), Q((i + 1) / n, j / n), Q(i / n, (j + 1) / n)]; const m = V.norm(V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0]))), z = m[2] < 0 ? m.map(k => -k) : m; S.tri(q, [z, z, z], c, [0, 0, 0, 0]); if (j < n - i - 1) S.tri([q[1], Q((i + 1) / n, (j + 1) / n), q[2]], [z, z, z], c, [0, 0, 0, 0]); } };
    tela(P.su, P.avanti, lucido(BLU)); tela(P.avanti, P.giu, lucido(GIALLO)); tela(P.giu, P.dietro, lucido(BLU)); tela(P.dietro, P.su, lucido(GIALLO)); S.filo([P.su, P.avanti, P.giu, P.dietro, P.su], .045, BIANCO, undefined, 7); S.filo([P.su, P.cuore.map((v, i) => v + (i === 2 ? .03 : 0)), P.giu], .035, LEGNO); S.filo([P.dietro, P.cuore.map((v, i) => v + (i === 2 ? .03 : 0)), P.avanti], .035, LEGNO);
    /* Occhi e baffi */
    for (const l of L) { S.uovo(.16 + l * .34, 2.18 + l * .04, .30, .17, .21, .07, BIANCO); S.uovo(.21 + l * .32, 2.18 + l * .04, .37, .08, .11, .04, [.04, .04, .07, 0]); S.uovo(.24 + l * .32, 2.23 + l * .04, .41, .026, .03, .015, [1, 1, 1, 1]); const b = []; for (let i = 0; i <= 8; i++) { const t = i / 8; b.push([.10 + l * (.06 + t * .82), 1.66 + l * .06 - .10 * Math.sin(t * 3.0) + Math.max(0, t - .7) * .75, .32 - t * .12]); } S.filo(b, t => .055 + .11 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (1 - t * .5), [.20, .11, .06, .04], undefined, 9); }
    /* La coda con i fiocchi */
    const c = []; for (let i = 0; i <= 26; i++) { const t = i / 26; c.push([-.35 - t * 4.4, -.55 - Math.sin(t * 2.2) * .85 + .18 * Math.sin(t * 9), .10 * Math.sin(t * 8)]); } const g = [-.35, .75, 0, 3]; S.filo(c, .028, BIANCO, g, 5); [4, 8, 12, 16, 20, 24].forEach((k, i) => { const p = c[k], n = [ROSSO, GIALLO, TURCHESE, ARANCIO, BLU, ROSSO][i]; for (const l of L) S.lastra([[p[0], p[1], p[2] + .04], [p[0] + .10, p[1] + l * .42, p[2] + .06], [p[0] - .30, p[1] + l * .34, p[2] + .02]], n, g, [0, 0, 1]); S.uovo(...p, .07, .07, .07, n, g, 0, 8, 6); });
  }

  const cortile = officina(), px = AX - 1.5, pz = AZ - 1.5, py = alt(px, pz) - .02, s = 2.55, MANO = [px + .66, py + 5.92, pz + .42];
  { const Q = cortile;
    Q.persona({ x: px, y: py, z: pz, s, gira: -.30, maglia: [.13, .34, .72, .14], calzoni: NOTTE, capelli: [.17, .10, .06, .04], baffi: true, mani: [[-.24, 1.70, .26], [.24, 1.70, .26]] });
    /* Il bambino sulle spalle: gambe intorno al collo, braccio alzato con il rocchetto */
    const b = 1.42, bx = px, by = py + 1.40 * s, bz = pz - .16, giro = -.30; for (const l of L) { Q.asta([bx + l * .30, by + .55, bz + .05], [bx + l * .46, by + .20, bz + .55], .19, .16, [.86, .30, .10, .12]); Q.asta([bx + l * .46, by + .20, bz + .55], [bx + l * .42, by - .62, bz + .74], .15, .11, [.86, .30, .10, .12]); Q.uovo(bx + l * .42, by - .72, bz + .86, .15, .12, .24, BIANCO); }
    Q.persona({ x: bx, y: by - .72, z: bz, s: b, gira: giro, maglia: GIALLO, calzoni: [.86, .30, .10, .12], scarpe: [.86, .30, .10, .12], capelli: [.36, .20, .09, .05], seduta: false, mani: [[-.42, 1.78, .30], [((MANO[0] - bx) * Math.cos(giro) - (MANO[2] - bz) * Math.sin(giro)) / b, (MANO[1] - by + .72) / b, ((MANO[0] - bx) * Math.sin(giro) + (MANO[2] - bz) * Math.cos(giro)) / b]] });
    Q.asta([MANO[0] - .16, MANO[1], MANO[2]], [MANO[0] + .16, MANO[1], MANO[2]], .13, .13, ROSSO, undefined, 12, true);
    /* Un cane che guarda in su, un pallone e una cassetta degli attrezzi */
    const dx = AX - 4.7, dz = AZ - 1.6, dy = alt(dx, dz), PELO = [.76, .48, .24, .10], CH = [.96, .88, .76, .14]; Q.uovo(dx, dy + .78, dz, .44, .74, .42, PELO, undefined, -.18); Q.uovo(dx + .12, dy + .70, dz + .24, .27, .52, .24, CH); Q.uovo(dx + .22, dy + 1.72, dz + .02, .40, .37, .35, PELO, undefined, .3); Q.uovo(dx + .56, dy + 1.80, dz + .02, .25, .16, .18, CH, undefined, .35); Q.uovo(dx + .79, dy + 1.92, dz + .02, .07, .06, .07, [.05, .04, .05, 0]); for (const l of L) { Q.uovo(dx + .36, dy + 1.92, dz + l * .24 + .04, .045, .055, .035, [.04, .03, .04, 0]); Q.uovo(dx + .02, dy + 1.72, dz + l * .36, .12, .32, .09, [.52, .30, .14, .07], undefined, .25); Q.asta([dx + .30, dy + .80, dz + l * .18], [dx + .42, dy + .10, dz + l * .20], .12, .10, PELO); Q.uovo(dx + .50, dy + .08, dz + l * .20, .18, .09, .12, CH); Q.uovo(dx - .10, dy + .26, dz + l * .34, .40, .24, .17, PELO); } Q.filo([[dx - .36, dy + .28, dz], [dx - .76, dy + .42, dz], [dx - .96, dy + .84, dz]], t => .10 - .04 * t, PELO, [dx - .3, dy + .3, 0, 4], 8); Q.anello(dx + .14, dy + 1.38, dz + .02, .27, .05, ROSSO, [.2, 1, 0]);
    const kx = AX - 6.3, kz = AZ - 1.4, ky = alt(kx, kz) + .42; Q.uovo(kx, ky, kz, .44, .44, .44, (u, v) => (Math.floor(u * 6) + Math.floor(v * 4)) % 2 ? lucido(BIANCO) : lucido([.10, .24, .80, .16]), undefined, .3, 18, 12);
  }

  return {
    volo, cortile, lunga: 7.4, aggancio: 3.2, coda: .6, largo: 1.12, dritto: .8,
    tinte: { or1: [.165, .215, .460], or2: [.390, .370, .580], zenit: [.045, .070, .225], tram: [1, .72, .42, .48], largoT: 3.4, luna: [0, 0, 1, 0], falce: 0, nebbia: .7 },
    luci: [[.30, .55, 1], [1, .74, .20]], lanterne: [[.34, .60, 1], [1, .76, .24]], punta: [.78, .88, 1],
    lettere: [[1, .72, .18], [1, .90, .50]], scia: { tipo: 4, colori: [[1, .80, .24], [.44, .68, 1], [1, .94, .7]], cade: .2, larga: 1.2, y: 1.2, grana: .9, fitta: 90 },
    /* Il filo: dalla mano del bambino all'aquilone, sempre teso */
    luciVive({ t, Q, punti }) { if (!Q.vola) return; const K = Q.rotto(t), k = Q.sc, B = [K[0], K[1] - 1.4 * k, K[2]], n = 170, d = []; for (let i = 0; i <= n; i++) { const u = i / n, p = V.tra(MANO, B, u), corre = Math.exp(-Math.pow((u - t * .5 % 1) * 14, 2)); d.push(p[0], p[1] - Math.sin(u * Math.PI) * 1.5, p[2], .13 + corre * .16, .42 + corre, .46 + corre * .8, .62 + corre * .3, 0); } punti(d, 0); }
  };
};
HERO.feste.papa.stagione = 'primavera';
HERO.feste.papa.campagna = { senzaUccelli: true, libera: (x, z) => !(x > 4 && x < 16 && z > 15 && z < 25) };
