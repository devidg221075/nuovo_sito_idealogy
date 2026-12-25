/* La provincia di Arezzo, per chi è vicino (pagina «Da Arezzo a tutta Italia»): le vallate con i loro comuni, l'Arno, la Pieve in città, il castello di Poppi. La luce parte da Arezzo e accende una vallata alla volta.
   I confini arrivano dal disegno SVG della pagina, che si rifà con strumenti/aggiorna-arezzo.py. */
'use strict';
HERO.scene.arezzo = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, morbido, molla, tinta, tra, dentro } = HERO, PI = Math.PI, S = 3.5 / 1000, CX = 500, CY = 505, su = (x, y) => [(x - CX) * S, (y - CY) * S];
  const BLU = { citta: ['#3D57C8', '#4C67DA', '#324AB4', '#5872E6'], casentino: ['#2B3F9F', '#3650BE', '#233488', '#425CCB'], valtiberina: ['#1D2D7C', '#28409F', '#18256A', '#3049B0'], valdarno: ['#2A42AC', '#3853C6', '#21358F', '#455FD6'], valdichiana: ['#22348A', '#2F47AE', '#1B2A74', '#3C55C2'] }, ORO = ['#E9B93C', '#C9921F', '#F3CB5A', '#AF7B16'];

  /* Un gruppo per vallata: dentro, i comuni vicini hanno sempre un blu diverso */
  const V = [...document.querySelectorAll('svg[data-provincia] [data-vallata]')].map(g => ({ id: g.id.slice(2), nome: g.dataset.vallata, k: 0, comuni: [...g.querySelectorAll('path')].map(p => {
    const [px, py] = p.dataset.paese.split(' ').map(Number), [alt, case_] = p.dataset.rilievo.split(' ').map(Number), [x, z] = su(px, py), h = .10 + Math.min(1000, alt) * .00030, parti = HERO.contorni(p.getAttribute('d'), CX, CY, S); for (const q of parti) { q.h = h; q.sm = Math.min(.018, .12 * Math.sqrt(q.area), h * .4); }
    return { nome: p.dataset.nome, x, z, h, case_, parti, tono: -1 }; }) }));
  const tutti = V.flatMap(v => v.comuni), di = n => tutti.find(c => c.nome === n), punti = new Map(), chi = c => c.parti.flatMap(p => p.c.map(q => q[0].toFixed(3) + ' ' + q[1].toFixed(3)));
  for (const c of tutti) for (const k of chi(c)) (punti.get(k) || punti.set(k, new Set()).get(k)).add(c);
  for (const c of tutti) { const presi = new Set(chi(c).flatMap(k => [...punti.get(k)].map(a => a.tono))); c.tono = [0, 1, 2, 3].find(i => !presi.has(i)) ?? 0; }
  const casetta = o.box(1, 1, 1, '#8FA4F6', { sm: .08, r: .5, e: .12 });
  for (const [i, v] of V.entries()) {
    v.terra = gruppo(); v.pezzi = []; for (let t = 0; t < 4; t++) { const p = v.comuni.filter(c => c.tono === t).flatMap(c => c.parti); if (!p.length) continue; const n = o.mosaico(p, BLU[v.id][t], { r: .42, e: .05, gonfia: -.0035 }).ruota(-PI / 2, 0, 0); n.da = tinta(BLU[v.id][t]); n.a = tinta(ORO[t]); v.pezzi.push(n); v.terra.mette(n); }
    v.case_ = []; for (const [j, c] of v.comuni.entries()) { if (c.nome === 'Arezzo') continue; const R = HERO.rnd(i * 97 + j * 13 + 3); for (let k = 0; k < c.case_; k++) { const r = k ? .034 + .026 * Math.sqrt(k) : 0, a = k * 2.4 + j, h = .045 + R() * .04 + (k ? 0 : .045), b = o.copia(casetta).metti(c.x + Math.cos(a) * r, c.h + h / 2, c.z + Math.sin(a) * r).ruota(0, a, 0); b.s = [.040, h, .040]; b.fase = R(); v.case_.push(b); v.terra.mette(b); } }
    metti(v.terra);
  }
  const vallata = id => V.find(v => v.id === id), citta = vallata('citta');

  /* I boschi del Casentino e della Valtiberina: alberi solo dentro il loro comune e lontani dalle case */
  const R = HERO.rnd(41); for (const [id, nomi, n] of [['casentino', ['Chiusi della Verna', 'Poppi', 'Pratovecchio Stia', 'Montemignaio', 'Castel San Niccolò', 'Chitignano'], 5], ['valtiberina', ['Badia Tedalda', 'Pieve Santo Stefano', 'Sestino', 'Caprese Michelangelo'], 4]]) for (const nome of nomi) { const c = di(nome), v = vallata(id); let fatti = 0; for (let t = 0; t < 60 && fatti < n; t++) { const a = R() * 6.283, r = .10 + R() * .26, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (!c.parti.some(p => dentro(x, -z, p.c)) || ![0, 1, 2, 3].every(q => c.parti.some(p => dentro(x + Math.cos(q * PI / 2) * .04, -z + Math.sin(q * PI / 2) * .04, p.c)))) continue; v.terra.mette(o.albero(.13 + R() * .07).metti(x, c.h, z)); fatti++; } }

  /* Poppi: il castello dei conti Guidi, con la torre */
  { const c = di('Poppi'), pietra = '#D9CBA9', g = gruppo(o.box(.19, .13, .12, pietra, { sm: .01, r: .7 }).metti(0, .065, 0), o.box(.055, .28, .055, pietra, { sm: .008, r: .7 }).metti(.01, .14, 0), o.box(.075, .025, .075, '#C6B68F', { sm: .005, r: .7 }).metti(.01, .272, 0)); for (let i = 0; i < 6; i++) g.mette(o.box(.018, .022, .13, '#C6B68F', { sm: .004, r: .7 }).metti(-.083 + i * .033, .138, 0)); for (const x of [-.06, 0, .06]) g.mette(o.box(.016, .032, .008, C.sole, { sm: .002, e: 1.1 }).metti(x, .078, .061)); vallata('casentino').terra.mette(g.metti(c.x + .10, c.h, c.z - .09).ruota(0, -.2, 0)); }

  /* Arezzo: le case attorno alla Pieve, con il campanile «delle cento buche» */
  const ar = di('Arezzo'), borgo = gruppo().metti(ar.x, ar.h, ar.z); { const r = HERO.rnd(17); for (let k = 0; k < 26; k++) { const a = k * 2.4, d = .12 + .040 * Math.sqrt(k), h = .06 + r() * .07, w = .055 + r() * .02, b = gruppo(o.box(w, h, w, ['#E8D9B8', '#DCC9A0', '#EFE4CB', '#D3BE93'][k % 4], { sm: .006, r: .7 }).metti(0, h / 2, 0), o.box(w + .012, .014, w + .012, '#B9603C', { sm: .004, r: .7 }).metti(0, h + .005, 0)); const f = o.box(.014, .018, .006, C.sole, { sm: .002, e: 0 }).metti(0, h * .55, w / 2 + .002); f.fase = r(); (borgo.luci ||= []).push(f); b.mette(f); borgo.mette(b.metti(Math.cos(a) * d, 0, Math.sin(a) * d).ruota(0, (k % 3 - 1) * .25, 0)); } }
  const pieve = gruppo(o.box(.17, .15, .11, '#E3D2AC', { sm: .008, r: .7 }).metti(-.03, .075, 0), o.box(.105, .50, .105, '#EADBB9', { sm: .008, r: .7 }).metti(.10, .25, -.01), o.box(.122, .018, .122, '#CDB98D', { sm: .004, r: .7 }).metti(.10, .50, -.01)); pieve.luci = []; for (let p = 0; p < 5; p++) for (const [dx, dz, ry] of [[-.024, .054, 0], [.024, .054, 0], [-.054, -.024, 1], [-.054, .024, 1], [.054, -.024, 1], [.054, .024, 1]]) { const f = o.box(.022, .046, .008, C.sole, { sm: .003, e: 0 }).metti(.10 + dx, .155 + p * .072, -.01 + dz).ruota(0, ry * PI / 2, 0); f.fase = p / 5; pieve.luci.push(f); pieve.mette(f); } borgo.mette(pieve); citta.terra.mette(borgo);
  const simbolo = o.simbolo(.15, { e: .9 }).metti(ar.x + .10, ar.h + .78, ar.z); metti(simbolo);

  /* L'Arno: scende da Stia, gira attorno ad Arezzo e se ne va per il Valdarno */
  const quota = (x, y) => { const [a, b] = su(x, y), c = tutti.find(c => c.parti.some(p => dentro(a, -b, p.c))); return c ? c.h : .16; }, letto = [[300, 60], [325, 128], [362, 200], [408, 262], [440, 330], [462, 395], [462, 455], [448, 512], [398, 528], [345, 512], [290, 516], [236, 508], [196, 470], [160, 440], [136, 398], [112, 350]].map(([x, y]) => { const [a, b] = su(x, y); return [a, quota(x, y) + .014, b]; }), arno = o.filo(letto, '#7FB2FF', { r: .015, e: .9, ogni: .5, vel: .35 }); metti(arno);

  /* Le quattro vallate: il paese dove arriva la luce e dove sta il nome */
  const GIRO = [['casentino', 'Bibbiena', [330, 30]], ['valtiberina', 'Sansepolcro', [850, 400]], ['valdichiana', 'Cortona', [640, 1010]], ['valdarno', 'Montevarchi', [60, 590]]].map(([id, paese, posto], i) => {
    const c = di(paese), v = vallata(id), da = [ar.x + .10, ar.h + .60, ar.z], a = [c.x, c.h + .07, c.z], via = []; for (let k = 0; k <= 40; k++) { const u = k / 40; via.push([tra(da[0], a[0], u), tra(da[1], a[1], u) + Math.sin(u * PI) * .42, tra(da[2], a[2], u)]); }
    const filo = o.filo(via, C.sole, { r: .017, liscio: false, ogni: .55, vel: .8, e: 2.2 }), [x, z] = su(...posto), nome = o.nome(v.nome, { fondo: '#101A52' }); nome.s = 0; nome.senzaSpecchio = filo.senzaSpecchio = nome.senzaOmbra = true; metti(filo, nome.metti(x, .5, z)); return { v, c, filo, nome, y: [.62, .50, .34, .46][i], i };
  });
  const nomeAr = o.nome('Arezzo', { fondo: '#101A52' }); nomeAr.s = 0; nomeAr.senzaSpecchio = nomeAr.senzaOmbra = true; metti(nomeAr.metti(ar.x + .04, ar.h + .16, ar.z + .58));
  const L = o.luce([0, .8, 0], C.sole, 0, 1.6), LA = o.luce([ar.x + .1, ar.h + .8, ar.z + .2], C.sole, 0, 1.8), PASSO = 3.4, INIZIO = 3.6;

  return (t, cz) => {
    const { ora } = cz, q = t > INIZIO ? (t - INIZIO) / PASSO : -1, ora_ = q < 0 ? -1 : Math.floor(q) % 4, f = q % 1;
    for (const [i, v] of V.entries()) { const k = molla(t, .15 + i * .18, 1.1 + i * .18); v.terra.s = [1, Math.max(.001, k), 1]; v.terra.visto = k > .002; }
    for (const g of GIRO) {
      const mio = ora_ === g.i, acceso = mio ? morbido(f, .10, .24) * (1 - morbido(f, .86, 1)) : 0, v = g.v; v.terra.p[1] = acceso * .10; for (const n of v.pezzi) { n.c = n.da.map((a, i) => a + (n.a[i] - a) * acceso * .92); n.e = .05 + acceso * .03; }
      for (const b of v.case_) b.e = .12 + acceso * .9 * (b.fase < .8) + .25 * Math.max(0, Math.sin(ora * .8 + b.fase * 40)) * (1 - acceso);
      const nato = posa(t, 1.9 + g.i * .28, 2.9 + g.i * .28); g.filo.arriva(nato); g.filo.e = 1.1 + acceso * 2.4; g.nome.s = molla(t, 2.4 + g.i * .28, 3.1 + g.i * .28) * (1 + acceso * .22) * (cz.tel ? 1.35 : 1); g.nome.e = .42 + acceso * .3; g.nome.p[1] = g.y + acceso * .12 + Math.sin(ora * 1.1 + g.i * 2) * .015; g.nome.r = [-cz.alza, cz.giro, 0]; if (mio) { L.p = [g.c.x, g.c.h + .7, g.c.z + .1]; L.forza = acceso * 1.0; }
    }
    if (ora_ < 0) L.forza = 0; arno.arriva(posa(t, 1.2, 3)); const luci = posa(t, 1.1, 2.4); for (const n of pieve.luci) n.e = HERO.lim((luci * 1.3 - n.fase) * 5) * 1.25; for (const n of borgo.luci) n.e = HERO.lim((luci * 1.3 - n.fase) * 5) * (1 + .3 * Math.sin(ora * 1.3 + n.fase * 30));
    simbolo.s = molla(t, 1.3, 2.1); simbolo.p[1] = ar.h + .78 + Math.sin(ora * 1.2) * .02; simbolo.r[1] = cz.giro + Math.sin(ora * .7) * .5; nomeAr.s = molla(t, 1.7, 2.4) * (cz.tel ? 1.35 : 1); nomeAr.e = .5; nomeAr.r = [-cz.alza, cz.giro, 0]; LA.forza = posa(t, 1.2, 2.2) * (1.1 + .2 * Math.sin(ora * 1.7));
  };
}, { largo: 3.75, alto: 3.05, mira: [.02, .12, .10], alza: .80, giro: -.12, dondola: .10, fov: 26, ombraR: 2.9, bagliore: .5 });
