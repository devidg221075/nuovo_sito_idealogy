/* Carnevale (da giovedì a martedì grasso): Arlecchino appeso ai palloncini scrive gli auguri e lancia coriandoli; davanti alla porta il carro con la testa del Jolly; bandierine e lucine di tutti i colori. */
'use strict';
HERO.feste.carnevale = ({ R, TAU, officina, C, lucido, AX, AZ, ay, alt, torri }) => {
  const { ROSSO, FUCSIA, ARANCIO, GIALLO, ORO, VERDE, TURCHESE, BLU, VIOLA, BIANCO, NERO, PELLE, LEGNO } = C, FESTA = [ROSSO, GIALLO, VERDE, BLU, FUCSIA, ARANCIO, TURCHESE, VIOLA], L = [1, -1], vento = (x, k = 1, f = 0) => [x, k, f, 3];

  /* ── Arlecchino ── */
  const volo = officina();
  { const S = volo, ABITO = [ROSSO, GIALLO, VERDE, BLU], mano = [.30, 3.05, .0];
    /* I palloncini, con i fili raccolti nella mano */
    [[.1, 5.6, 0, FUCSIA], [-.75, 5.35, .35, GIALLO], [.9, 5.3, .3, TURCHESE], [-.35, 6.35, -.3, VERDE], [.65, 6.25, -.25, ARANCIO], [-1.25, 5.95, -.35, BLU], [1.35, 6.0, -.2, ROSSO], [.15, 6.95, .2, VIOLA], [-.85, 6.95, .15, ROSSO], [.95, 6.95, .25, GIALLO]].forEach(([x, y, z, c], i) => { const g = [.10, 1.7, i * 1.1, 9]; S.uovo(x, y, z, .46, .56, .46, lucido(c), g, 0, 18, 12); S.asta([x, y - .54, z], [x, y - .64, z], .03, .09, c, g); S.filo([[x, y - .62, z], [x * .55 + mano[0] * .45, 4.3 + y * .05, z * .5], mano], .013, BIANCO); });
    /* Braccio alzato, l'altro lancia i coriandoli */
    S.asta([.12, 2.10, -.26], [.32, 2.62, -.16], .12, .10, ROSSO); S.asta([.32, 2.62, -.16], mano, .10, .08, GIALLO); S.uovo(...mano, .10, .11, .10, BIANCO);
    S.asta([.05, 2.08, .28], [-.34, 1.92, .60], .12, .10, VERDE); S.asta([-.34, 1.92, .60], [-.72, 2.18, .72], .10, .075, BLU); S.uovo(-.80, 2.24, .75, .10, .10, .10, BIANCO); for (let i = 0; i < 14; i++) S.scatola(-1.0 - R() * .7, 2.35 + R() * .7, .7 + (R() - .5) * .7, .045, .045, .012, FESTA[i % 8], [.12, 3, i, 9]);
    /* Corpo a losanghe, colletto, cintura */
    S.losanghe((u, v) => { const t = v * Math.PI, r = Math.sin(t) * .39; return [Math.cos(u * TAU) * r + .02, 1.62 + Math.cos(t) * .62, Math.sin(u * TAU) * r]; }, 12, 10, ABITO, undefined, [.02, 1.62, 0]);
    S.anello(.0, 1.34, 0, .37, .045, NERO, [0, 1, 0]); S.scatola(.38, 1.34, 0, .03, .07, .09, ORO);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; S.asta([.05, 2.16, 0], [.05 + Math.cos(a) * .42, 2.12 + (i % 2) * .07, Math.sin(a) * .42], .05, .13, i % 2 ? BIANCO : [.86, .88, 1, .16], undefined, 6); }
    /* Gambe: scalcia nell'aria */
    const gamba = (z, k, f) => { const g = [-.02, 1.15, f, 1], A = [-.02, 1.15, z], B = [k ? .42 : -.34, .62, z * 1.1], D = [k ? .12 : -.86, .16, z * 1.1]; const tubo = (P, Q, r0, r1, s) => S.losanghe((u, v) => { const p = P.map((q, i) => q + (Q[i] - q) * v), r = r0 + (r1 - r0) * v; return [p[0] + Math.cos(u * TAU) * r, p[1] + (k ? .3 : -.3) * Math.cos(u * TAU) * r, p[2] + Math.sin(u * TAU) * r]; }, 6, 6, s ? [GIALLO, BLU, ROSSO, VERDE] : ABITO, g, P.map((q, i) => (q + Q[i]) / 2)); tubo(A, B, .19, .13, 0); tubo(B, D, .13, .085, 1); S.uovo(D[0] + .10, D[1] - .04, D[2], .20, .085, .10, NERO, g); S.uovo(D[0] + .10, D[1] + .06, D[2], .07, .07, .09, ROSSO, g); };
    gamba(-.17, true, 0); gamba(.19, false, 2.4);
    /* Viso con la mezza maschera nera, cappello bianco a due punte con il pompon */
    S.uovo(.10, 2.50, 0, .25, .28, .24, PELLE, undefined, 0, 18, 12); S.uovo(.155, 2.55, 0, .225, .13, .222, NERO, undefined, -.12, 18, 10); S.uovo(.35, 2.47, 0, .07, .055, .055, NERO); for (const l of L) { S.uovo(.355, 2.575, l * .085, .035, .045, .038, BIANCO); S.uovo(.385, 2.572, l * .088, .014, .020, .016, NERO); S.uovo(.25, 2.40, l * .16, .04, .04, .04, [1, .46, .42, .12]); }
    S.filo([[.28, 2.40, -.12], [.325, 2.355, -.05], [.33, 2.345, 0], [.325, 2.355, .05], [.28, 2.40, .12]], .016, ROSSO);
    S.pelle((u, v) => { const a = u * TAU, r = (1 - v) * .30, p = Math.abs(Math.sin(a)); return [.04 + Math.cos(a) * r * .8, 2.66 + v * .30 - p * p * .03 * (1 - v), Math.sin(a) * r * (1 + .55 * p)]; }, 20, 6, BIANCO, undefined, 1); S.anello(.04, 2.66, 0, .27, .035, ROSSO, [0, 1, 0]); S.uovo(.04, 2.98, 0, .075, .075, .075, ROSSO);
    /* Mantello corto al vento */
    S.asta([-.08, 2.05, 0], [-.92, 1.55, 0], .26, .42, FUCSIA, vento(-.08, .8, 1), 14); S.asta([-.92, 1.55, 0], [-.99, 1.51, 0], .425, .43, ORO, vento(-.08, .8, 1), 14);
  }

  /* ── In piazza: il carro con la testa del Jolly ── */
  const cortile = officina();
  { const Q = cortile, y = ay + .25, z = AZ;
    Q.scatola(AX, y + 1.15, z, 2.7, .62, 1.5, FUCSIA); Q.scatola(AX, y + 1.82, z, 2.85, .09, 1.62, ORO); Q.scatola(AX, y + .52, z, 2.85, .09, 1.62, ORO);
    for (let i = 0; i < 9; i++) Q.scatola(AX - 2.4 + i * .6, y + 1.15, z + 1.51, .15, .55, .03, i % 2 ? GIALLO : TURCHESE); for (let i = 0; i < 9; i++) Q.uovo(AX - 2.6 + i * .65, y + 1.84, z + 1.64, .11, .11, .11, [1, .9, .55, 1.6], undefined, 0, 8, 6);
    for (const x of [-1.8, 1.8]) for (const l of L) { Q.asta([AX + x, y + .45, z + l * 1.55], [AX + x, y + .45, z + l * 1.75], .55, .55, VIOLA, undefined, 20, true); Q.anello(AX + x, y + .45, z + l * 1.75, .52, .07, ORO); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; Q.asta([AX + x, y + .45, z + l * 1.77], [AX + x + Math.cos(a) * .48, y + .45 + Math.sin(a) * .48, z + l * 1.77], .04, .04, GIALLO); } }
    /* Collare a ventaglio */
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, c = FESTA[i % 8]; Q.asta([AX, y + 2.35, z], [AX + Math.cos(a) * 2.0, y + 2.15 + (i % 2) * .18, z + Math.sin(a) * 1.5], .18, .46, c, undefined, 8); Q.uovo(AX + Math.cos(a) * 2.2, y + 2.05 + (i % 2) * .18, z + Math.sin(a) * 1.65, .15, .15, .15, ORO, undefined, 0, 10, 7); }
    /* La testa: dondola piano */
    const g = [AX, y + 2.3, 0, 4], H = [AX, y + 4.15, z]; Q.uovo(...H, 1.45, 1.62, 1.35, [1, .86, .74, .16], g, 0, 28, 18); Q.uovo(H[0], H[1] - .15, z + 1.42, .22, .20, .26, lucido(ROSSO), g);
    for (const l of L) { Q.uovo(H[0] + l * .52, H[1] + .30, z + 1.10, .33, .38, .22, BIANCO, g); Q.uovo(H[0] + l * .50, H[1] + .27, z + 1.29, .14, .18, .08, lucido(NERO), g); Q.uovo(H[0] + l * .47, H[1] + .34, z + 1.36, .04, .05, .03, [1, 1, 1, .9], g); Q.uovo(H[0] + l * .92, H[1] - .35, z + .95, .27, .24, .16, [1, .42, .50, .2], g); Q.filo([[H[0] + l * .22, H[1] + .92, z + 1.14], [H[0] + l * .40, H[1] + 1.03, z + 1.06], [H[0] + l * .62, H[1] + 1.02, z + .98], [H[0] + l * .84, H[1] + .84, z + .92]], .055, VIOLA, g, 8);
      Q.uovo(H[0] + l * .52, H[1] + .30, z + .98, .43, .52, .24, TURCHESE, g); }
    { const b = []; for (let i = 0; i <= 12; i++) { const k = i / 6 - 1; b.push([H[0] + k * .80, H[1] - .92 + k * k * .46, z + Math.sqrt(Math.max(.1, 1.18 - k * k * .52)) + .02]); } Q.filo(b, i => .05 + .11 * Math.sin(i * Math.PI), ROSSO, g, 10); Q.filo(b.slice(3, 10).map(p => [p[0], p[1] + .05, p[2] + .09]), i => .02 + .045 * Math.sin(i * Math.PI), BIANCO, g, 8); }
    /* Il cappello a cinque punte con i sonagli */
    [[-1, .15, FUCSIA], [1, .15, TURCHESE], [-.5, 1, GIALLO], [.55, 1, VIOLA], [0, 1.35, VERDE]].forEach(([a, b, c], i) => { const p = []; for (let k = 0; k <= 9; k++) { const t = k / 9, giu = Math.max(0, t - .55); p.push([H[0] + a * (.55 + t * 1.75), H[1] + 1.05 + b * t * 1.75 + (1 - b) * Math.sin(t * 2.6) * .75 - giu * giu * (b > .9 ? 1.2 : 2.6), z - .15 + (i % 2 ? .22 : 0)]); } Q.filo(p, t => .62 * (1 - t) + .13, c, g, 12); Q.uovo(...p[9], .26, .26, .26, lucido(ORO), g); });
    Q.anello(H[0], H[1] + .98, z, 1.18, .17, ORO, [0, 1, 0], g, 32, 8);
    /* Bandierine fra le torri e dalla porta al carro */
    Q.festone(torri.pieve, torri.campanile.map((v, i) => v - (i === 1 ? 4.2 : 0)), FESTA, 9, .55, .12); Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 4.4 : 0)), torri.palazzo, FESTA, 20, .55, .10);
    Q.festone([-13, alt(-13, 12) + 4.6, 12], [1.5, alt(1.5, 17) + 4.8, 17], FESTA, 20, .55, .08); Q.festone([1.5, alt(1.5, 17) + 4.8, 17], [18.5, alt(18.5, 10) + 5.2, 10], FESTA, 22, .55, .08);
    /* Un mucchio di coriandoli e la trombetta */
    const cx = AX - 5.4, cz = AZ + 1.8, cy = alt(cx, cz); for (let i = 0; i < 90; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 1.6; Q.scatola(cx + Math.cos(a) * r, cy + .08 + (1 - r / 1.6) * .75 * R(), cz + Math.sin(a) * r, .13, .13, .03, FESTA[i % 8], undefined, R() * 3); }
    Q.asta([cx - .2, cy + 1.0, cz + .3], [cx + 1.3, cy + 1.75, cz + .5], .09, .13, ORO, undefined, 12); Q.asta([cx + 1.3, cy + 1.75, cz + .5], [cx + 2.0, cy + 2.10, cz + .6], .13, .50, ORO, undefined, 16);
  }

  const T = c => c.slice(0, 3);
  return {
    volo, cortile, lunga: 6.2, aggancio: 7.3, coda: .8, largo: .95, dritto: .85,
    tinte: { or1: [.150, .105, .36], or2: [.360, .165, .440], zenit: [.048, .036, .180], tram: [1, .36, .66, .42], largoT: 4 },
    luci: [[1, .10, .42], [1, .70, .16], [.10, .80, .85], [.25, .90, .30], [1, .36, .06]], lanterne: [[1, .10, .42], [1, .70, .16], [.10, .80, .85]], punta: [1, .62, .86],
    lettere: [[1, .52, .16], [1, .90, .52]], scia: { tipo: 2, colori: FESTA.map(T), cade: .55, larga: 1.6, y: 2.4, grana: .75 },
    aria: { tipo: 2, quanti: 900, colori: [T(FUCSIA), T(GIALLO), T(TURCHESE), [.3, .85, .3]], vento: [1.2, 2.2, .3], grana: [.20, .16], lati: 24, da: 3, luce: 1.15 }
  };
};
