/* Pasqua (sabato e domenica): all'alba una colomba con il ramoscello d'ulivo scrive gli auguri e le campane suonano (cerchi di luce dal campanile); nel prato l'uovo grande, le uova colorate, un coniglio e un pulcino. */
'use strict';
HERO.feste.pasqua = ({ V, R, TAU, fra, lim, morbido, officina, C, lucido, AX, AZ, ay, alt, torri }) => {
  const { ROSSO, ROSA, ORO, GIALLO, TURCHESE, VIOLA, VERDE, BIANCO, ARANCIO, FOGLIA } = C, L = [1, -1];

  const volo = officina(); volo.colomba();

  const cortile = officina();
  { const Q = cortile, x = AX, z = AZ, y = ay + .1;
    /* L'uovo: fasce, zig zag e pallini */
    const profilo = v => { const t = v * Math.PI; return [Math.sin(t) * (2.45 + .42 * Math.cos(t) * -1), 3.35 + Math.cos(t) * 3.30]; }, FONDO = lucido([.46, .16, .86, .18]), zig = (u, v) => { const k = Math.abs((u * 14) % 1 - .5) * 2; return v; };
    Q.pelle((u, v) => { const [r, h] = profilo(v), a = u * TAU; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; }, 56, 40, (u, v) => { const k = Math.abs((u * 14) % 1 - .5) * 2; if (Math.abs(v - .5) < .035) return lucido(ORO.map((q, i) => i === 3 ? .34 : q)); const a = v - .30 - k * .045, b = v - .70 + k * .045; if (Math.abs(a) < .028) return lucido([1, .74, .10, .3]); if (Math.abs(b) < .028) return lucido([1, .74, .10, .3]); if (v < .16) return lucido([1, .36, .56, .22]); if (v > .86) return lucido([1, .36, .56, .22]); return v > .37 && v < .63 ? lucido([.10, .60, .70, .2]) : FONDO; }, undefined, -1);
    for (const [v, n, s, c] of [[.42, 16, .17, BIANCO], [.58, 16, .17, BIANCO], [.22, 11, .15, GIALLO], [.79, 11, .15, GIALLO]]) for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU, [r, h] = profilo(v); Q.uovo(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r, s, s, s, lucido(c), undefined, 0, 10, 7); }
    /* Uova nel prato */
    [[-3.0, .9, .62, [1, .42, .60, .2], .5], [-4.3, .3, .50, [.10, .66, .74, .2], -.4], [-3.9, 1.3, .42, [1, .76, .16, .24], .9], [-2.5, 1.9, .46, [.24, .68, .30, .2], -.7], [2.6, 2.2, .55, [1, .50, .12, .22], .3], [-6.9, -.9, .48, [.52, .26, .92, .2], .6], [-7.4, -.1, .40, [1, .42, .60, .2], -.5]].forEach(([a, b, s, c, p], i) => { const px = x + a, pz = z + b; Q.uovo(px, alt(px, pz) + s * .86, pz, s * .78, s, s * .78, (u, v) => (i % 2 ? Math.floor(v * 9) % 3 === 1 : (Math.floor(u * 8) + Math.floor(v * 6)) % 3 === 0) ? lucido(BIANCO) : lucido(c), undefined, p, 22, 16); });
    /* Il coniglio con il cestino */
    const cx = x - 5.2, cz = z - 2.1, cy = alt(cx, cz), P = [.93, .90, .94, .20], R1 = [1, .62, .70, .24]; Q.uovo(cx, cy + 1.0, cz, .88, 1.05, .80, P, undefined, 0, 20, 14); Q.uovo(cx, cy + .95, cz + .34, .58, .78, .52, BIANCO); Q.uovo(cx, cy + 2.42, cz + .06, .70, .64, .62, P, undefined, 0, 20, 14); for (const l of L) { const g = [cx + l * .28, cy + 2.8, l, 4]; Q.uovo(cx + l * .38, cy + 3.62, cz - .02, .19, .92, .13, P, g, -l * .16, 14, 12); Q.uovo(cx + l * .38, cy + 3.60, cz + .10, .10, .70, .06, R1, g, -l * .16, 12, 10); Q.uovo(cx + l * .25, cy + 2.52, cz + .62, .095, .13, .06, [.06, .04, .08, 0]); Q.uovo(cx + l * .22, cy + 2.57, cz + .67, .03, .035, .02, [1, 1, 1, 1]); Q.uovo(cx + l * .17, cy + 2.24, cz + .60, .18, .14, .14, BIANCO); Q.uovo(cx + l * .42, cy + 2.24, cz + .50, .12, .09, .07, R1); Q.uovo(cx + l * .52, cy + .22, cz + .62, .32, .20, .50, P); Q.uovo(cx + l * .52, cy + .22, cz + 1.08, .16, .13, .06, R1); Q.asta([cx + l * .68, cy + 1.62, cz + .15], [cx + l * .52, cy + 1.20, cz + .78], .21, .16, P); for (let i = 0; i < 3; i++) Q.asta([cx + l * .24, cy + 2.24 + i * .03, cz + .68], [cx + l * .82, cy + 2.14 + i * .10, cz + .66], .012, .006, BIANCO, undefined, 4); }
    Q.uovo(cx, cy + 2.36, cz + .72, .09, .07, .06, R1); Q.asta([cx, cy + 1.86, cz], [cx, cy + 1.98, cz], .50, .46, lucido(TURCHESE), undefined, 18); for (const l of L) Q.uovo(cx + l * .24, cy + 1.86, cz + .54, .24, .15, .09, lucido(TURCHESE), undefined, l * .3); Q.uovo(cx, cy + 1.86, cz + .60, .09, .09, .07, ORO);
    Q.asta([cx, cy + .62, cz + 1.0], [cx, cy + 1.08, cz + 1.0], .38, .54, u => Math.floor(u * 14) % 2 ? [.66, .42, .20, .1] : [.82, .58, .32, .12], undefined, 14, true); Q.anello(cx, cy + 1.08, cz + 1.0, .53, .05, [.66, .42, .20, .1], [0, 1, 0]); [[-.24, .1, ROSA], [.22, .12, GIALLO], [0, -.18, TURCHESE], [.02, .26, VERDE], [-.05, .02, VIOLA]].forEach(([a, b, c]) => Q.uovo(cx + a, cy + 1.22, cz + 1.0 + b, .19, .24, .19, lucido(c)));
    /* Il pulcino nel guscio */
    const ux = x - 3.4, uz = z - 1.3, uy = alt(ux, uz), G = [1, .80, .16, .26]; Q.pelle((u, v) => { const a = u * TAU, t = Math.PI * (.52 + .48 * (1 - v)) , r = Math.sin(t) * .60, h = .72 + Math.cos(t) * .72 + (v > .99 ? (Math.floor(u * 18) % 2 ? .16 : -.02) : 0); return [ux + Math.cos(a) * r, uy + h, uz + Math.sin(a) * r]; }, 36, 8, lucido([.98, .94, .88, .2]), undefined, -1); Q.uovo(ux, uy + .92, uz, .50, .50, .48, G, [.05, 3, 0, 9]); Q.uovo(ux, uy + 1.55, uz + .02, .37, .35, .35, G, [.05, 3, 0, 9]); for (const l of L) { Q.uovo(ux + l * .14, uy + 1.62, uz + .33, .045, .06, .03, [.05, .04, .05, 0], [.05, 3, 0, 9]); Q.uovo(ux + l * .48, uy + 1.0, uz + .05, .10, .24, .20, [1, .72, .10, .24], [.05, 3, 0, 9], l * .5); } Q.asta([ux, uy + 1.52, uz + .34], [ux, uy + 1.49, uz + .52], .075, .01, ARANCIO, [.05, 3, 0, 9], 8);
  }

  const torre = torri.campanile;
  return {
    volo, cortile, lunga: 6.2, aggancio: 2.4, coda: 1.2, largo: 1.18,
    tinte: { or1: [.265, .215, .440], or2: [.560, .370, .460], zenit: [.060, .075, .235], tram: [1, .74, .46, .62], largoT: 2.4, luna: [0, 0, 1, 0], falce: 0, nebbia: .8 },
    luci: [[1, .80, .36], [1, .52, .66], [.40, .80, .86]], lanterne: [[1, .78, .36]], punta: [1, .90, .66],
    lettere: [[1, .76, .26], [1, .93, .62]], scia: { tipo: 0, colori: [[1, .86, .50], [1, 1, .92], [.72, 1, .62]], cade: .3, larga: 1.3 },
    /* Le campane: cerchi di luce che si allargano dal campanile */
    luciVive({ t, punti }) { const d = [], da = 5.8; if (t < da) return; for (let k = 0; k < 4; k++) { const f = ((t - da) * .30 + k / 4) % 1; if ((t - da) * .30 < 1 - k / 4 && f < k / 4 && k) continue; const r = 1.2 + f * 13, a = Math.pow(1 - f, 1.6) * lim(f * 8) * .34, n = 130; for (let i = 0; i < n; i++) { const g = i / n * TAU; d.push(torre[0] + Math.cos(g) * r, torre[1] - 5.6 + f * 1.6, torre[2] + Math.sin(g) * r, .34, a, a * .82, a * .46, 0); } } punti(d, 0); }
  };
};
HERO.feste.pasqua.stagione = 'primavera';
HERO.feste.pasqua.campagna = { libera: (x, z, fiore) => fiore || !(x > 0 && x < 16 && z > 15 && z < 27) };
