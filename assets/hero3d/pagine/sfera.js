/* Idealogylogòs dal vivo: una sfera di punti con dentro il simbolo Idealogy.
   Ascolta: i punti si increspano a ogni tasto · pensa: la sfera si apre in tre anelli che girano · parla: i dodici punti del simbolo diventano un'onda di voce.
   Dalla pagina: scena.stato('fermo' | 'ascolta' | 'pensa' | 'parla'), scena.tocco(forza), scena.voce(quanto). */
'use strict';
HERO.scene.sfera = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { lim, posa, tinta } = HERO, PI = Math.PI, Y = 1.46, RB = .70, N = 264, punto = (x, y, z) => Math.hypot(x, y, z) - 1;
  const cuore = gruppo().metti(0, Y, 0).nasce(.1, 1.2, [0, -.5, 0]); metti(cuore);
  const palla = o.sfera(RB, '#2348DC', { r: .20, e: .08 }); cuore.mette(palla);

  /* Il guscio: ogni punto ha un posto sulla sfera e un posto su uno dei tre anelli */
  const guscio = gruppo(), punti = [], acceso = tinta(C.sole); cuore.mette(guscio);
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, k = Math.sqrt(1 - y * y), c = [C.blu, C.chiaro, C.blu, '#DDE6FF', C.sole, C.chiaro, C.blu][i % 7];
    const p = o.scolpisci(punto, c, { nome: 'punto-logos', rmax: 1.4, n: 9, e: .5, r: .35 }); p.d = [Math.cos(a) * k, y, Math.sin(a) * k]; p.g = i % 3; p.a = Math.floor(i / 3) / Math.floor(N / 3) * PI * 2; p.k = .75 + o.rnd() * .5; p.senzaOmbra = true; p.c0 = tinta(c); punti.push(p); guscio.mette(p);
  }
  const ASSI = [[.30, 0], [1.25, .5], [-1.15, -.45]].map(([x, z]) => { const cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z); return (a, r) => { const u = Math.cos(a) * r, w = Math.sin(a) * r, y1 = -sx * w, z1 = cx * w; return [u * cz - y1 * sz, u * sz + y1 * cz, z1]; }; });

  /* Il simbolo: dodici punti che stanno sempre girati verso chi guarda */
  const faccia = gruppo(), L0 = .40, rp = .066, segni = o.PUNTI.map(([x, y], i) => ({ x: x * L0, y: y * L0, i })).sort((a, b) => a.x - b.x || a.y - b.y); cuore.mette(faccia);
  segni.forEach((q, i) => { q.n = o.cil(rp, rp * 2, C.sole, { sm: rp, r: .26, e: .55 }); q.X = (i - 5.5) * .093; q.f = i * .83; faccia.mette(q.n); });

  const base = gruppo(o.toro(.62, .012, C.sole, { e: 1.2 }).ruota(PI / 2, 0, 0)).metti(0, .02, 0); metti(base);
  const L = o.luce([0, Y, 1.3], C.blu, 1, .7), L2 = o.luce([0, .35, 0], C.sole, .5, 1.1);

  /* Stati: ognuno sale e scende piano, così si passa dall'uno all'altro senza scatti */
  const k = { ascolta: 0, pensa: 0, parla: 0 }, onde = []; let modo = 'fermo', forza = 0, giro = 0, svelto = 0, ultima = -9, adesso = 0;
  const io = { stato(x) { if (x === modo) return; if (x === 'parla' || x === 'pensa') io.tocco(x === 'parla' ? 1.3 : .8); modo = x; }, tocco(f = .5) { onde.push({ t: adesso, f }); if (onde.length > 7) onde.shift(); if (f > .7) ultima = adesso; }, voce(f) { forza = Math.min(1, forza + f); }, chi: () => modo }; HERO.espone && HERO.espone(io);

  return (t, cz) => {
    const { ora, dt } = cz, v = (x, m) => x + (m - x) * (1 - Math.exp(-dt * 4.2)); adesso = ora;
    for (const n in k) k[n] = v(k[n], modo === n ? 1 : 0); forza = Math.max(0, forza - dt * .9);
    const en = k.parla * (.45 + .55 * forza), ps = k.pensa * k.pensa * (3 - 2 * k.pensa); svelto = v(svelto, .16 + k.ascolta * .10 + k.pensa * 1.5 + k.parla * .22); giro += dt * svelto;
    const s = Math.sin, c = Math.cos, g = cz.giro, davanti = [s(g) * c(cz.alza), s(cz.alza), c(g) * c(cz.alza)], cg = c(giro), sg = s(giro), nasce = posa(t, .3, 1.7);
    for (const p of punti) {
      const d = p.d, x = d[0] * cg + d[2] * sg, y = d[1], z = d[2] * cg - d[0] * sg, fr = x * davanti[0] + y * davanti[1] + z * davanti[2], ang = Math.acos(lim(fr * .5 + .5) * 2 - 1);
      /* Onde che partono da davanti e girano dietro */
      let su = 0; for (const w of onde) { const e = ora - w.t; if (e > 0 && e < 1.9) { const q = (ang - e * 2.6) / .34; su += w.f * Math.exp(-q * q) * (1 - e / 1.9); } }
      const canta = en * (.5 + .5 * s(y * 7 - ora * 6.5 + x * 3)) * (.55 + .45 * s(z * 5 + ora * 4.1)), r = (.98 + .018 * s(ora * 1.3 + p.k * 9) + .13 * su + .20 * canta) * (.5 + .5 * nasce);
      let P = [x * r, y * r, z * r]; if (ps > .002) { const q = ASSI[p.g](p.a + giro * (p.g === 1 ? -1.05 : .9 + p.g * .12), 1.02 + p.g * .075); P = P.map((a, i) => a + (q[i] - a) * ps); }
      /* Davanti al simbolo i punti si fanno piccoli e lo lasciano vedere */
      const apre = 1 - lim((P[0] * davanti[0] + P[1] * davanti[1] + P[2] * davanti[2] - .55) / .22) * (Math.hypot(P[0] - davanti[0], P[1] - davanti[1], P[2] - davanti[2]) < .78 ? 1 : 0);
      p.p = P; p.s = .0235 * p.k * (1 + .9 * Math.min(1, su) + .5 * canta) * nasce * apre; const l = lim(su * 1.1 + canta * .55); p.e = .45 + .55 * l + ps * .55; p.c = p.c0.map((a, i) => a + (acceso[i] - a) * l * .9);
    }
    faccia.r = [-cz.alza, g, 0];
    for (const q of segni) {
      const a = q.i / 12 * PI * 2 - ora * 2.6, cx = c(a) * .36, cy = s(a) * .36, u = q.X / .52, h = (.035 + .27 * en * (1 - u * u * .72) * Math.abs(s(ora * 7.3 + q.f) * s(ora * 4.1 + q.f * 1.7))) * k.parla;
      let x = q.x + (cx - q.x) * ps, y = q.y + (cy - q.y) * ps; x += (q.X - x) * k.parla; y += (0 - y) * k.parla;
      const batte = 1 + .05 * s(ora * 1.7 + q.i * .5) + k.ascolta * .10 * s(ora * 5 - Math.hypot(q.x, q.y) * 9) + ps * .32 * s(a * 2), R = rp * batte * (1 - .42 * k.parla); q.n.mis[0] = q.n.mis[3] = R; q.n.mis[1] = R + h;
      q.n.p = [x, y, Math.sqrt(Math.max(.02, RB * RB - x * x - y * y)) + .035]; q.n.e = .5 + .35 * k.parla + .35 * ps * Math.max(0, s(a)) + .15 * k.ascolta;
    }
    palla.mis[0] = palla.mis[1] = palla.mis[3] = RB * (1 + .012 * s(ora * 1.3) + .035 * forza * k.parla); palla.e = .08 + .10 * en + .07 * ps; cuore.p[1] = Y + s(ora * .9) * .03;
    base.s = 1 + .05 * s(ora * 1.7) + .22 * en * Math.abs(s(ora * 4)); base.figli[0].e = .8 + 1.4 * en + .6 * ps; L.forza = 1 + 1.4 * en + .5 * ps; L2.forza = .35 + .9 * en;
    if (ora - ultima < 5) cz.onda = (ora - ultima) * 3; else cz.onda = .001;
  };
}, { largo: 2.75, alto: 2.95, mira: [0, 1.30, 0], giro: 0, alza: .10, fov: 24, dondola: .10, bagliore: .62, ombraR: 2.4, polvere: 1 });
