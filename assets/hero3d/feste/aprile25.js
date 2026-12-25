/* 25 aprile, festa della Liberazione: tre colombe scrivono gli auguri lasciando una scia verde, bianca e rossa; il tricolore sulle torri e davanti alla porta, un prato di papaveri. */
'use strict';
HERO.feste.aprile25 = ({ R, TAU, fra, officina, C, lucido, AX, AZ, ay, alt, torri }) => {
  const { BIANCO } = C, L = [1, -1], V3 = [.03, .52, .22, .22], W3 = [.96, .96, .98, .28], R3 = [.84, .06, .09, .22], tre = u => u < 1 / 3 ? V3 : u < 2 / 3 ? W3 : R3;
  const volo = officina(); volo.colomba({ ramo: true });

  const cortile = officina();
  { const Q = cortile;
    Q.bandiera(torri.pieve[0], torri.pieve[1], torri.pieve[2], 3.6, 3.3, 2.1, tre, { amp: .2, r: .07 }); Q.bandiera(torri.palazzo[0], torri.palazzo[1], torri.palazzo[2], 2.1, 2.4, 1.5, tre, { amp: .2, r: .07 }); Q.bandiera(-1.2, alt(-1.2, -2.6) + 9.2, -2.6, 2.6, 2.6, 1.7, tre, { amp: .18 });
    /* Il pennone */
    const px = AX + 1.3, pz = AZ - .4, py = alt(px, pz); for (const [r, h, y0] of [[1.15, .28, 0], [.85, .28, .28], [.55, .30, .56]]) Q.asta([px, py + y0 - .1, pz], [px, py + y0 + h, pz], r, r, C.PIETRA, undefined, 26, true); Q.bandiera(px, py + .8, pz, 8.8, 5.4, 3.4, tre, { l: -1, r: .12, amp: .26, U: 26, W: 10, asta: lucido([.86, .88, .95, .14]) });
    /* Una famiglia con le bandierine */
    const mano = (a, b, s, gira, m) => { const x = AX + a, z = AZ + b, co = Math.cos(gira), si = Math.sin(gira); return [x + (m[0] * co + m[2] * si) * s, alt(x, z) + m[1] * s, z + (m[2] * co - m[0] * si) * s]; };
    for (const [a, b, s, gira, maglia, capelli, lunghi, gonna, mani, f] of [[-4.7, -1.4, 1.82, .15, [.93, .94, 1, .18], [.62, .60, .60, .08], false, null, [[-.40, .92, .10], [.48, 2.05, .22]], .95], [-6.2, -1.7, 1.70, .30, R3, [.30, .15, .07, .05], true, [.20, .24, .46, .08], [[-.50, 2.02, .20], [.42, .90, .10]], -.95], [-3.5, -.7, 1.22, 0, V3, [.22, .12, .06, .04], false, null, [[-.44, 1.96, .18], [.46, 2.06, .20]], .8]]) { const x = AX + a, z = AZ + b; Q.persona({ x, y: alt(x, z) - .02, z, s, gira, maglia, capelli, lunghi, gonna, mani }); const m = mano(a, b, s, gira, mani[f > 0 ? 1 : 0]); Q.bandiera(m[0], m[1] - .25, m[2], 1.55, Math.abs(f), Math.abs(f) * .66, tre, { l: Math.sign(f), r: .028, amp: .14, U: 9, W: 4 }); }
    /* Papaveri grandi in primo piano */
    for (let i = 0; i < 64; i++) { const x = AX - fra(-2.4, 9.6), z = AZ + fra(-.4, 3.4), y = alt(x, z), h = fra(.55, 1.15), g = [x, y, i, 4], d = fra(.20, .32); Q.filo([[x, y, z], [x + .05, y + h * .6, z], [x + .02, y + h, z]], .022, [.18, .42, .16, .08], g, 5); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + i; Q.uovo(x + Math.cos(a) * d * .62, y + h + .05, z + Math.sin(a) * d * .62, d * .62, d * .34, d * .62, k % 2 ? [.90, .07, .05, .20] : [.76, .04, .05, .18], g, 0, 9, 6); } Q.uovo(x, y + h + .10, z, d * .30, d * .28, d * .30, [.08, .06, .10, .02], g, 0, 8, 6); }
    Q.festone([-12, alt(-12, 13) + 4.6, 13], [3.2, alt(3.2, 17) + 4.8, 17], [V3, W3, R3], 24, .5, .08); Q.festone(torri.campanile.map((v, i) => v - (i === 1 ? 4.4 : 0)), torri.palazzo, [V3, W3, R3], 21, .55, .10);
  }

  return {
    volo, cortile, lunga: 6.2, aggancio: 1.4, coda: 1.1, largo: 1.14, copie: [[0, .1, 0, 1, 0], [-1.9, 1.75, -.9, .80, 1.3], [-2.1, -1.55, .9, .80, 2.6]],
    tinte: { or1: [.185, .220, .470], or2: [.450, .390, .560], zenit: [.050, .078, .250], tram: [1, .78, .58, .50], largoT: 2.8, luna: [0, 0, 1, 0], falce: 0, nebbia: .7 },
    luci: [[.12, .85, .34], [1, .95, .88], [1, .14, .14]], lanterne: [[1, .86, .62]], punta: [1, .96, .86],
    lettere: [[1, .80, .40], [1, .96, .82]], scia: { tipo: 0, fila: true, colori: [[.62, .62, .60], [.06, .72, .26], [.86, .07, .09]], cade: .1, larga: .62, y: 0, grana: 1.35, fitta: 150, vive: 2.7 },
    aria: { tipo: 3, quanti: 420, colori: [[.90, .08, .08], [.96, .16, .12], [.84, .05, .10], [1, .30, .22]], vento: [1.9, 1.0, .3], grana: [.18, .16], lati: 20, da: 3 }
  };
};
HERO.feste.aprile25.stagione = 'primavera';
HERO.feste.aprile25.campagna = { senzaVento: true, senzaUccelli: true, libera: (x, z) => !(x > 2 && x < 16 && z > 15 && z < 25) };
