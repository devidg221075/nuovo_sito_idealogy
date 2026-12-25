/* La Befana, solo il 6 gennaio. Si carica insieme a natale.js e prende il posto di Babbo Natale: vola sulla scopa con il sacco dei dolci,
   scrive «Buona Befana» nel cielo e gira intorno alla città. Davanti alla porta, al posto del pupazzo di neve, il filo con le calze.
   I colori sono i suoi: viola, oro e arancio (natale.js le passa il viola al posto del rosso). Il giorno lo decide la pagina (index.html, script sotto la prima slide). Per vederla in ogni momento: ?natale=befana */
'use strict';
HERO.befana = (officina, { alt, AX, AZ, tinte }) => {
  const { ROSSO: VIOLA, SCURO, BIANCO, PELLE, DORO, NERO, BLU } = tinte, LEGNO = [.46, .27, .13, .06], PAGLIA = [.93, .68, .26, .12], PAGLIA2 = [.78, .52, .18, .08], GONNA = [.10, .40, .30, .12], SCIALLE = [1, .44, .08, .16], CAPELLI = [.82, .84, .90, .12], SACCO = [.60, .36, .17, .07], VERDE = [.14, .66, .36, .16], SCARPA = [.24, .13, .08, .04], ROSA = [1, .48, .42, .10], LUME = [1, .78, .36, 2.4];
  /* Quello che sta dietro sventola: g = [da dove comincia, quanto, fase, 3] */
  const vento = (x, k = 1, f = 0) => [x, k, f, 3];

  const volo = officina();
  { const S = volo, L = [1, -1];
    /* Scopa: manico, saggina, legature e un lumino appeso davanti */
    S.asta([-1.35, .66, 0], [2.05, 1.02, 0], .055, .045, LEGNO); S.uovo(2.06, 1.02, 0, .06, .055, .055, LEGNO);
    { const g = vento(-1.3, .55); S.asta([-1.22, .675, 0], [-1.62, .63, 0], .12, .23, PAGLIA2, g, 12); S.asta([-1.62, .63, 0], [-2.62, .50, 0], .23, .44, PAGLIA, g, 14); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .16 + .27 * ((i * 7 % 10) / 10); S.asta([-1.6, .63 + Math.sin(a) * r * .5, Math.cos(a) * r * .5], [-2.72 - (i % 5) * .06, .49 + Math.sin(a) * r * 1.12, Math.cos(a) * r * 1.12], .035, .012, i % 3 ? PAGLIA : PAGLIA2, g, 5); } S.asta([-1.30, .667, 0], [-1.38, .658, 0], .155, .175, VIOLA, undefined, 12); S.asta([-1.52, .642, 0], [-1.60, .634, 0], .215, .235, VIOLA, g, 12); }
    S.asta([1.86, 1.0, 0], [1.86, .82, 0], .012, .012, DORO); S.asta([1.86, .82, 0], [1.86, .72, 0], .03, .13, DORO, undefined, 8); S.uovo(1.86, .60, 0, .095, .125, .095, LUME); S.asta([1.86, .48, 0], [1.86, .44, 0], .12, .12, DORO, undefined, 8);
    /* Gonna con le toppe, calze a righe e scarpe rotte */
    S.uovo(.02, .98, 0, .56, .40, .47, GONNA, undefined, -.10, 16, 10); S.asta([-.05, 1.02, 0], [-.62, .74, 0], .44, .30, GONNA, vento(-.05, .5, 1), 14); S.asta([-.60, .75, 0], [-.68, .71, 0], .305, .30, VIOLA, vento(-.05, .5, 1), 14);
    for (const l of L) { S.scatola(.12, .98, l * .455, .11, .10, .02, l > 0 ? DORO : VIOLA); S.scatola(-.22, .86, l * .40, .09, .08, .03, l > 0 ? VIOLA : DORO);
      const A = [.36, .86, l * .20], B = [.80, .62, l * .25], C = [.92, .20, l * .26], V = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); for (let i = 0; i < 4; i++) { S.asta(V(A, B, i / 4), V(A, B, (i + 1) / 4), .115 - i * .005, .11 - i * .005, i % 2 ? BIANCO : VIOLA, undefined, 9); S.asta(V(B, C, i / 4), V(B, C, (i + 1) / 4), .098 - i * .006, .092 - i * .006, i % 2 ? VIOLA : BIANCO, undefined, 9); } S.uovo(...B, .11, .10, .10, BIANCO);
      S.uovo(1.02, .12, l * .26, .24, .105, .115, SCARPA); S.uovo(.90, .19, l * .26, .125, .10, .12, SCARPA); S.uovo(1.25, .17, l * .26, .06, .07, .07, SCARPA); S.uovo(1.02, .225, l * .26, .035, .035, .06, DORO); }
    /* Busto e scialle con la frangia */
    S.uovo(.10, 1.40, 0, .36, .44, .36, SCURO); S.asta([.13, 1.78, 0], [-.02, 1.20, 0], .20, .50, SCIALLE, undefined, 18); S.asta([-.02, 1.21, 0], [-.03, 1.17, 0], .505, .505, DORO, undefined, 18); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; S.uovo(-.05 + Math.cos(a) * .50, 1.10 - Math.cos(a) * -.12, Math.sin(a) * .50, .03, .07, .03, DORO); }
    S.asta([-.10, 1.50, 0], [-.70, 1.20, 0], .34, .04, SCIALLE, vento(-.1, 1, 2), 12);
    /* Il viso: naso lungo, occhiali, un gran sorriso */
    S.uovo(.36, 2.02, 0, .235, .26, .225, PELLE, undefined, 0, 14, 10); S.uovo(.47, 1.83, 0, .115, .09, .10, PELLE); S.asta([.54, 2.02, 0], [.80, 1.93, 0], .085, .055, PELLE, undefined, 9); S.asta([.79, 1.935, 0], [.85, 1.83, 0], .056, .03, PELLE, undefined, 8); S.uovo(.70, 2.00, .05, .024, .024, .024, SCURO);
    S.filo([[.52, 1.93, -.115], [.565, 1.885, -.06], [.58, 1.87, 0], [.565, 1.885, .06], [.52, 1.93, .115]], .017, SCURO); for (const l of L) { S.uovo(.545, 2.075, l * .095, .045, .052, .040, BIANCO); S.uovo(.583, 2.07, l * .097, .020, .028, .020, NERO); S.uovo(.50, 1.96, l * .15, .05, .045, .045, ROSA); const giro = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.2832; giro.push([.595 - Math.abs(Math.cos(a)) * .012, 2.065 + Math.sin(a) * .078, l * .10 + Math.cos(a) * .078]); } S.filo(giro, .010, DORO); S.asta([.575, 2.07, l * .178], [.36, 2.09, l * .235], .010, .010, DORO); S.uovo(.50, 2.215, l * .10, .075, .055, .10, CAPELLI); S.uovo(.45, 2.10, l * .195, .06, .13, .05, CAPELLI); }
    S.uovo(.52, 2.17, .075, .03, .014, .05, CAPELLI); S.uovo(.52, 2.17, -.075, .03, .014, .05, CAPELLI);
    /* Fazzoletto viola a pallini d'oro, annodato sotto il mento */
    S.uovo(.265, 2.09, 0, .285, .30, .275, VIOLA, undefined, .16, 18, 12); S.asta([.06, 2.06, 0], [-.42, 1.92, 0], .22, .03, VIOLA, vento(.05, 1.1), 12); S.uovo(.47, 1.735, 0, .075, .06, .085, VIOLA); for (const l of L) { S.asta([.46, 1.74, l * .03], [.56, 1.50, l * .14], .055, .075, VIOLA); S.asta([.36, 1.98, l * .235], [.46, 1.76, l * .08], .06, .05, VIOLA); }
    for (const [u, v] of [[.4, .5], [1.3, .75], [2.2, .55], [3.14, .8], [4.1, .55], [5, .78], [5.9, .5], [2.7, 1.25], [3.6, 1.25], [1.75, 1.3], [4.55, 1.3], [.95, .25], [3.9, .2]]) { const s = Math.sin(v), n = [Math.cos(u) * s, Math.cos(v), Math.sin(u) * s]; S.uovo(.262 + n[0] * .278, 2.092 + n[1] * .293, n[2] * .268, .036, .036, .036, DORO); }
    /* Una mano sul manico, l'altra saluta */
    S.asta([.20, 1.58, -.30], [.62, 1.26, -.34], .125, .10, SCIALLE); S.asta([.62, 1.26, -.34], [1.02, .98, -.10], .10, .07, SCURO); S.uovo(1.05, .93, -.05, .09, .085, .10, PELLE);
    { const g = [.0, 1.54, 1, 2]; S.asta([.0, 1.54, .32], [-.16, 1.88, .56], .13, .10, SCIALLE, g); S.asta([-.16, 1.88, .56], [-.20, 2.16, .62], .08, .065, SCURO, g); S.uovo(-.20, 2.25, .64, .08, .095, .05, PELLE, g); for (const k of [-.05, 0, .05]) S.asta([-.20 + k, 2.30, .64], [-.20 + k * 1.6, 2.41, .66], .022, .018, PELLE, g); }
    /* Il sacco: caramelle, bastoncini di zucchero e una calza che spunta */
    S.uovo(-.62, 1.34, 0, .42, .50, .40, SACCO, undefined, .18, 14, 10); S.asta([-.70, 1.74, 0], [-.76, 1.94, 0], .20, .29, SACCO, undefined, 14); S.asta([-.69, 1.73, 0], [-.70, 1.78, 0], .215, .215, DORO, undefined, 14); S.scatola(-.62, 1.30, .385, .11, .11, .03, VIOLA); S.asta([-.45, 1.62, .22], [.10, 1.72, .22], .035, .035, SACCO);
    for (const [x, z, c] of [[-.92, .10, VIOLA], [-.62, -.14, BLU], [-.80, -.10, DORO], [-.66, .13, VERDE], [-.78, .18, BIANCO]]) { S.uovo(x, 1.99, z, .085, .075, .075, c); S.asta([x + .07, 2.0, z], [x + .15, 2.03, z], .015, .05, c); S.asta([x - .07, 2.0, z], [x - .15, 1.98, z], .015, .05, c); }
    for (const [x, z, v] of [[-.90, -.08, 1], [-.58, .05, -1]]) { const p = [[x, 1.9, z], [x, 2.05, z], [x, 2.2, z], [x, 2.33, z], [x + v * .06, 2.41, z], [x + v * .15, 2.40, z], [x + v * .19, 2.31, z]]; for (let i = 0; i < 6; i++) S.asta(p[i], p[i + 1], .034, .034, i % 2 ? VIOLA : BIANCO); }
    /* Due calze appese alla scopa */
    for (const [x, z, c] of [[-.98, .10, VIOLA], [-1.14, -.12, SCIALLE]]) { const g = vento(9, .035, x * 9); S.asta([x, .70, z], [x, .56, z], .012, .012, DORO, g); S.asta([x, .57, z], [x, .47, z], .125, .12, BIANCO, g, 10); S.asta([x, .47, z], [x, .17, z], .10, .09, c, g, 10); S.uovo(x + .07, .12, z, .18, .095, .095, c, g); S.uovo(x + .21, .125, z, .06, .07, .075, BIANCO, g); }
  }

  /* Davanti alla porta: due pali, il filo con le calze piene, il mucchietto di carbone dolce e il cestino */
  const calze = C => {
    const xa = AX - 8.0, xb = AX - 3.4, z = AZ + 1.7, ya = alt(xa, z), yb = alt(xb, z), H = 3.5, filo = u => { const k = u * 2 - 1; return [xa + (xb - xa) * u, ya + (yb - ya) * u + H - .15 - .34 * (1 - k * k), z]; }, tubo = []; for (let i = 0; i <= 12; i++) tubo.push(filo(i / 12));
    for (const [x, y] of [[xa, ya], [xb, yb]]) { C.asta([x, y - .2, z], [x, y + H, z], .12, .09, LEGNO); C.uovo(x, y + H + .1, z, .17, .17, .17, DORO); C.uovo(x, y + .04, z, .42, .16, .42, [.80, .87, 1, .06]); } C.filo(tubo, .032, DORO);
    [[.12, VIOLA, DORO], [.31, SCIALLE, BIANCO], [.5, DORO, VIOLA], [.69, VERDE, BIANCO], [.88, VIOLA, SCIALLE]].forEach(([u, c, d], i) => { const [x, y] = filo(u), g = [x, y, i * 1.3, 4], s = i % 2 ? .92 : 1.06; C.asta([x, y + .06, z], [x, y - .14, z], .05, .05, LEGNO, g); C.asta([x, y - .12, z], [x, y - .42 * s, z], .33 * s, .31 * s, BIANCO, g, 14); C.asta([x, y - .42 * s, z], [x, y - 1.34 * s, z], .27 * s, .25 * s, c, g, 14); C.asta([x, y - .74 * s, z], [x, y - .92 * s, z], .272 * s, .268 * s, d, g, 14); C.uovo(x + .19 * s, y - 1.44 * s, z, .47 * s, .26 * s, .26 * s, c, g); C.uovo(x + .54 * s, y - 1.43 * s, z, .15 * s, .20 * s, .20 * s, d, g); C.uovo(x - .10, y - .06, z + .06, .13, .13, .13, d, g); C.uovo(x + .13, y - .04, z - .04, .14, .14, .14, i % 2 ? VIOLA : VERDE, g); C.asta([x + .02, y - .1, z - .08], [x + .05, y + .34, z - .10], .035, .035, BIANCO, g); C.uovo(x + .05, y + .40, z - .10, .15, .15, .05, i % 2 ? DORO : VIOLA, g); });
    const cx = AX - 5.7, cz = AZ + 3.0, cy = alt(cx, cz); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .62 * Math.sqrt(i / 22), s = .15 + (i * 5 % 7) * .016; C.scatola(cx + Math.cos(a) * r, cy + .12 + .34 * (1 - r / .62), cz + Math.sin(a) * r, s, s * .8, s, i % 5 === 2 ? DORO : [.09, .09, .13, .02]); }
    const bx = AX - 7.4, bz = AZ + 3.0, by = alt(bx, bz); C.asta([bx, by, bz], [bx, by + .55, bz], .44, .58, PAGLIA2, undefined, 14); C.asta([bx, by + .52, bz], [bx, by + .62, bz], .61, .61, PAGLIA, undefined, 14); [VIOLA, VERDE, DORO, BLU, BIANCO, VIOLA, DORO].forEach((c, i) => { const a = i * .9, r = i ? .34 : 0; C.uovo(bx + Math.cos(a) * r, by + .70 + (i ? 0 : .14), bz + Math.sin(a) * r, .2, .18, .2, c); });
  };
  return { volo, calze };
};
