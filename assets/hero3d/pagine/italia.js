/* Da Arezzo a tutta Italia: la penisola in rilievo si alza a onda partendo da Arezzo, poi le linee di luce raggiungono una città alla volta.
   I confini arrivano dal disegno SVG della pagina (svg[data-partenza]), che si rifà con strumenti/aggiorna-arezzo.py.
   Le città sono esempi: la scena racconta dove lavoriamo, non dice mai dove c'è la fibra. */
'use strict';
HERO.scene.italia = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, morbido, molla, tinta, tra } = HERO, PI = Math.PI, S = 3.35 / 1000, CX = 425, CY = 500, su = (x, y) => [(x - CX) * S, (y - CY) * S];
  const BLU = ['#2B3F9F', '#1B2A74', '#4560D2', '#233488', '#3650BE'], GIRI = 8;
  const L = [...document.querySelectorAll('svg[data-partenza] path[data-sigla]')].map(p => { const [px, py] = p.dataset.paese.split(' ').map(Number), [alt] = p.dataset.rilievo.split(' ').map(Number), [x, z] = su(px, py), h = .07 + Math.min(1500, alt) * .00016, parti = HERO.contorni(p.getAttribute('d'), CX, CY, S); for (const q of parti) { q.h = h; q.sm = Math.min(.016, .12 * Math.sqrt(q.area), h * .4); } return { id: p.dataset.sigla, x, z, h, parti, tono: -1 }; });
  const di = id => L.find(m => m.id === id), ar = di('AR');

  /* Province vicine di blu diverso: chi condivide un punto del confine non prende lo stesso */
  const punti = new Map(), chiavi = m => m.parti.flatMap(p => p.c.map(q => q[0].toFixed(3) + ' ' + q[1].toFixed(3))); for (const m of L) for (const k of chiavi(m)) (punti.get(k) || punti.set(k, new Set()).get(k)).add(m);
  L.forEach((m, i) => { const presi = new Set(chiavi(m).flatMap(k => [...punti.get(k)].map(a => a.tono))); for (let j = 0; j < 5; j++) { const k = (i + j) % 5; if (!presi.has(k)) { m.tono = k; break; } } if (m.tono < 0) m.tono = i % 5; });

  /* Un mazzo per giro (quanto è lontano da Arezzo) e per colore: così l'onda alza tutta l'Italia con pochi pezzi */
  const lontano = m => Math.hypot(m.x - ar.x, m.z - ar.z), max = Math.max(...L.map(lontano)), giri = []; for (let g = 0; g < GIRI; g++) { const n = gruppo(); for (let t = 0; t < 5; t++) { const p = L.filter(m => m !== ar && m.tono === t && Math.min(GIRI - 1, Math.floor(lontano(m) / max * GIRI)) === g).flatMap(m => m.parti); if (p.length) n.mette(o.mosaico(p, BLU[t], { r: .42, e: .05, gonfia: -.0030 }).ruota(-PI / 2, 0, 0)); } giri.push(n); metti(n); }
  const casa = gruppo(o.mosaico(ar.parti, C.sole, { r: .32, e: .34, gonfia: .002 }).ruota(-PI / 2, 0, 0)); metti(casa);
  const simbolo = o.simbolo(.12, { e: .9 }).metti(ar.x, ar.h + .40, ar.z), stelo = o.box(.012, .24, .012, C.sole, { sm: .004, e: 1 }).metti(ar.x, ar.h + .13, ar.z); metti(simbolo, stelo);

  /* Le città: un punto di luce, la linea che ci arriva e il nome quando tocca a lei */
  const GIRO = [...document.querySelectorAll('svg[data-partenza] [data-citta]')].map(({ dataset: { sigla: id, citta } }, i) => {
    const m = di(id), da = [ar.x, ar.h + .27, ar.z], a = [m.x, m.h + .03, m.z], lungo = Math.hypot(a[0] - da[0], a[2] - da[2]), via = []; for (let k = 0; k <= 44; k++) { const u = k / 44; via.push([tra(da[0], a[0], u), tra(da[1], a[1], u) + Math.sin(u * PI) * (.16 + lungo * .22), tra(da[2], a[2], u)]); }
    const filo = o.filo(via, C.sole, { r: .012, liscio: false, ogni: .55, vel: .7, e: 1.6 }), punto = o.sfera(.040, C.sole, { e: 1.2, r: .3 }).metti(m.x, m.h + .03, m.z), onda = o.toro(1, .035, C.sole, { e: 1.4, op: .9 }).metti(m.x, m.h + .035, m.z).ruota(PI / 2, 0, 0), nome = o.nome(citta, { fondo: '#101A52' }).metti(m.x, m.h + .30, m.z);
    nome.s = 0; nome.visto = false; onda.visto = false; filo.senzaSpecchio = nome.senzaSpecchio = nome.senzaOmbra = onda.senzaOmbra = onda.senzaSpecchio = true; metti(filo, punto, onda, nome); return { filo, punto, onda, nome, m, i };
  });
  const nomeAr = o.nome('Arezzo', { fondo: '#101A52' }); nomeAr.s = 0; nomeAr.senzaSpecchio = nomeAr.senzaOmbra = true; metti(nomeAr.metti(ar.x + .46, ar.h + .30, ar.z - .10));
  const LA = o.luce([ar.x, ar.h + .7, ar.z + .15], C.sole, 0, 1.5), LC = o.luce([0, .6, 0], C.sole, 0, 2.2), PASSO = 2.1, INIZIO = 3.7;

  return (t, cz) => {
    const { ora } = cz, faccia = [-cz.alza, cz.giro, 0], tel = cz.tel ? 1.7 : 1, q = t > INIZIO ? (t - INIZIO) / PASSO : -1, tocca = q < 0 ? -1 : Math.floor(q) % GIRO.length, f = q % 1;
    giri.forEach((g, i) => { const k = molla(t, .35 + i * .13, 1.25 + i * .13); g.visto = k > .002; g.s = [1, Math.max(.001, k), 1]; }); { const k = molla(t, .1, .9); casa.s = [1, Math.max(.001, k), 1]; casa.visto = k > .002; }
    LC.forza = 0; for (const g of GIRO) {
      const mio = tocca === g.i, su_ = mio ? morbido(f, 0, .16) * (1 - morbido(f, .86, 1)) : 0, arriva = posa(t, 1.7 + g.i * .16, 2.7 + g.i * .16); g.filo.arriva(arriva); g.filo.e = .9 + su_ * 2.6; const c = posa(t, 2.5 + g.i * .16, 3 + g.i * .16); g.punto.s = Math.max(.001, c * (1 + su_ * .55)); g.punto.visto = c > .01; g.punto.e = 1 + su_ * 1.6;
      g.nome.visto = su_ > .02; g.nome.s = su_ * .92 * tel; g.nome.r = faccia; g.nome.e = .75; g.nome.p[1] = g.m.h + .20 + su_ * .10; g.onda.visto = mio && f < .75; if (g.onda.visto) { const k = f / .75, r = .05 + k * .26; g.onda.s = r; g.onda.op = Math.max(.02, .9 * (1 - k)); }
      if (mio) { LC.p = [g.m.x, g.m.h + .45, g.m.z + .08]; LC.forza = su_ * .9; }
    }
    simbolo.s = molla(t, .9, 1.7); simbolo.p[1] = ar.h + .40 + Math.sin(ora * 1.2) * .015; simbolo.r[1] = cz.giro + Math.sin(ora * .7) * .5; stelo.s = [1, Math.max(.001, posa(t, .7, 1.4)), 1]; nomeAr.s = molla(t, 1.3, 2.1) * tel; nomeAr.r = faccia; nomeAr.e = .75; LA.forza = posa(t, .7, 1.6) * (1 + .15 * Math.sin(ora * 1.7));
  };
}, { largo: 2.95, alto: 3.35, mira: [.02, .10, .02], alza: .92, giro: -.10, dondola: .09, fov: 26, ombraR: 2.6, bagliore: .5, fine: 3.6 });
