/* Mappa d'Italia. Prima le 110 province, prese dal disegno SVG della pagina: ne scegli una, la luce parte da Arezzo, la provincia si apre e salgono i suoi comuni.
   Espone: provincia(sigla | null) · apri(dati) con il file verifica-copertura/province/XX.json · scegli(comune) · sotto(vista) → chi c'è sotto il mouse · punta(id) · livello().
   La copertura non è scritta qui: la mappa porta al modulo. I disegni si rifanno con strumenti/mappa-italia.py. */
'use strict';
HERO.scene.mappa = gl => {
  const svg = document.querySelector('[data-mappa] svg[data-italia]'), SEDE = 'AR', S = 3.9 / 1000, PI = Math.PI, { posa, morbido, molla, lim, tra, V } = HERO, cam = { mira: [0, .1, .05], z: 0, pronta: null };
  const BLU = ['#2B3F9F', '#17256E', '#4560D2', '#213389', '#3650BE', '#121E5C', '#2A42AC'], RETE = ['MI', 'RM', 'PA', 'CA', 'NA', 'BA', 'VE', 'TO', 'RC', 'GE', 'BO'], VOLO = 1, ENTRA = 1.25, ESCE = .95, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches; /* fermo: niente voli, si arriva subito */
  let adesso = 0, prov = null, quandoP = -9, dati = null, com = null, quandoC = -9, puntato = null, zoom = 0, sale = 0, verso = 0, coda = null, su = null, filoP = null, filoC = null;
  return HERO.officina(gl, o => {
    const { C, gruppo } = o, sole = HERO.tinta(C.sole), chiaro = HERO.tinta('#4F74F2'), acceso = HERO.tinta('#FFD869'), spento = HERO.tinta('#8FA4F6');
    /* Tracciato SVG → contorni; un anello che gira al contrario è un buco di quello prima */
    const contorni = (d, cx, cy) => { const L = []; let segno = 0; for (const s of d.split('z')) { if (!s) continue; const n = s.match(/-?\d+/g).map(Number), a = []; let x = n[0], y = n[1], ar = 0; a.push([(x - cx) * S, (cy - y) * S]); for (let i = 2; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; a.push([(x - cx) * S, (cy - y) * S]); } a.forEach((p, i) => { const q = a[(i + 1) % a.length]; ar += p[0] * q[1] - q[0] * p[1]; }); segno ||= Math.sign(ar); if (Math.sign(ar) === segno || !L.length) L.push({ c: a, fori: [], area: Math.abs(ar) / 2 }); else L[L.length - 1].fori.push(a); } return L; };
    const steso = n => n.ruota(-PI / 2, 0, 0), dentro = (x, y, a) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) c = !c; return c; };

    /* Le casette sono centinaia: una forma sola, semplice, per tutte */
    const casetta = o.mosaico([{ c: [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], h: 1, sm: .10 }], '#8FA4F6', { r: .5, e: .12 }); casetta.f.tieni = true;
    /* Un tavolo: tanti blocchi fusi insieme per colore e per giro (quanto sono lontani dal centro dell'onda), con i paesini sopra */
    const GIRI = 7, tavolo = (lista, cx, cy, ox, oz, alt0, altK, solco) => {
      const M = {}, mazzi = {}, terre = gruppo(), paesi = gruppo(), T = { M, terre, paesi, nodo: gruppo(terre, paesi), sopra: gruppo(), vivi: new Map(), giri: [], fitto: lista.length > 90 };
      for (const [i, d] of lista.entries()) {
        const parti = contorni(d.d, cx, cy), x = (d.px - cx) * S, z = (d.py - cy) * S, h = alt0 + Math.min(2000, d.alt) * altK, grande = Math.sqrt(parti.reduce((a, p) => a + p.area, 0)), r = Math.hypot(x - ox, z - oz);
        for (const p of parti) { p.h = h; p.sm = Math.min(.018, .12 * Math.sqrt(p.area), h * .4); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (const q of p.c) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); e = Math.max(e, q[1]); } p.lati = [a, b, c, e]; }
        M[d.id] = { id: d.id, nome: d.nome, parti, h, x, z, r, colore: -1, case_: d.case_, misura: lim(grande / .52, .30, 1), casette: [], eT: 0, k: 0, pt: 0, su: 0 };
      }
      /* Vicini sempre di colore diverso: chi condivide un punto del confine non prende lo stesso blu */
      const L = T.lista = Object.values(M), punti = new Map(), usati = BLU.map(() => 0); for (const m of L) for (const p of m.parti) for (const q of p.c) { const k = q[0].toFixed(4) + ' ' + q[1].toFixed(4), v = punti.get(k); if (v) v.add(m); else punti.set(k, new Set([m])); m.vicini ||= new Set(); }
      for (const v of punti.values()) if (v.size > 1) for (const a of v) for (const b of v) if (a !== b) a.vicini.add(b);
      for (const m of L) { let c = 0, min = 1e9; for (let k = 0; k < 7; k++) { const j = (k + m.nome.length) % 7, q = usati[j] + ([...m.vicini].some(v => v.colore === j) ? 1e6 : 0); if (q < min) { min = q; c = j; } } m.colore = c; usati[c]++; }
      const rm = Math.max(...L.map(m => m.r)) || 1;
      for (const m of L) { m.giro = Math.min(GIRI - 1, Math.floor(m.r / rm * GIRI)); const k = m.giro * 7 + m.colore; (mazzi[k] ||= []).push(...m.parti); }
      for (let g = 0; g < GIRI; g++) T.giri.push(gruppo(Object.keys(mazzi).filter(k => Math.floor(k / 7) === g).map(k => steso(o.mosaico(mazzi[k], BLU[k % 7], { r: .40, e: .04, gonfia: -solco })))));
      terre.mette(T.giri);
      L.forEach((m, i) => { const R = HERO.rnd(i * 31 + 5), n = T.fitto ? Math.ceil(m.case_ / 2) : m.case_; m.paese = gruppo().metti(m.x, m.h, m.z); for (let k = 0; k < n; k++) { const r = k ? .050 + .020 * Math.sqrt(k) : 0, a = k * 2.4 + i, H = .05 + R() * .05 + (k ? 0 : .045), b = o.copia(casetta).metti(Math.cos(a) * r, 0, Math.sin(a) * r).ruota(-PI / 2, 0, a); b.s = [.046, .046, H]; m.casette.push(b); } m.paese.mette(m.casette); paesi.mette(m.paese); });
      return T;
    };
    /* Il blocco scelto o sotto il mouse è una copia un filo più larga che si alza sopra gli altri */
    const alzato = (T, m) => { let n = T.vivi.get(m); if (!n) { n = steso(o.mosaico(m.parti, BLU[m.colore], { r: .40, e: .05, gonfia: .003 })); T.vivi.set(m, n); T.sopra.mette(n); } return n; };
    const togli = (T, m) => { const n = T.vivi.get(m); T.vivi.delete(m); T.sopra.figli.splice(T.sopra.figli.indexOf(n), 1); o.libera(n); };
    const spunta = (padre, n) => { const i = padre.figli.indexOf(n); if (i >= 0) padre.figli.splice(i, 1); o.libera(n); };

    const mezzo = svg.viewBox.baseVal, CX = mezzo.x + mezzo.width / 2, CY = mezzo.y + mezzo.height / 2, tracciati = [...svg.querySelectorAll('path')].map(p => { const [px, py] = p.dataset.paese.split(' ').map(Number), [alt, case_] = p.dataset.rilievo.split(' ').map(Number); return { id: p.dataset.sigla, nome: p.dataset.nome, px, py, alt, case_, d: p.getAttribute('d') }; });
    const sede = tracciati.find(t => t.id === SEDE), IT = tavolo(tracciati, CX, CY, (sede.px - CX) * S, (sede.py - CY) * S, .07, .00030, .0030), A = IT.M[SEDE]; A.sede = true; o.metti(IT.nodo, IT.sopra); let PR = null;

    /* Targhe con i nomi: poche, e si riscrivono quando cambia la provincia */
    const LT = 496, targhe = []; for (let i = 0; i < 12; i++) { const n = o.nome('Montevarchi', { fondo: '#101A52' }); n.posto = o.disegno(LT, 68, () => { }); n.passo = n.larga / ((n.t[2] - n.t[0]) * 1024); n.visto = false; n.di = null; n.senzaSpecchio = true; o.metti(n); targhe.push(n); }
    const scrivi = (n, m) => { n.di = m; const x = document.createElement('canvas').getContext('2d'); let px = 34; const F = p => `600 ${p}px Poppins,sans-serif`; x.font = F(px); while (x.measureText(m.nome).width > LT - 56) x.font = F(--px); const L = Math.ceil(x.measureText(m.nome).width) + 56, [X, Y] = n.posto; o.ridisegna([X, Y, X + LT / 1024, Y + 68 / 1024], q => { q.clearRect(0, 0, LT, 68); q.font = F(px); q.fillStyle = '#E6EBFF'; q.textAlign = 'center'; q.fillText(m.nome, L / 2, 36); }); n.t = [X, Y, X + L / 1024, Y + 68 / 1024]; n.mis = [L * n.passo / 2, n.mis[1], n.mis[2], n.mis[3]]; };
    const prendi = m => { let n = targhe.find(t => t.di === m); if (!n) { n = targhe.find(t => !t.di) || targhe.find(t => !t.serve); if (!n) return null; scrivi(n, m); } return n; };
    /* Due targhe si pestano i piedi? «q» è quanto sono grandi sullo schermo */
    const larga = m => .16 + m.nome.length * .056, quota = m => m.z * .76 - m.h * .65 + (m.sede ? .22 : 0) - (m.alta ? .33 : 0), pesta = (a, b, q) => Math.abs(quota(a) - quota(b)) < .25 * q && Math.abs(a.x - b.x) < ((larga(a) + larga(b)) / 2 + .05) * q;
    const noti = (T, primi, q, quanti) => { T.noti = []; for (const m of primi) if (T.noti.length < quanti && !T.noti.some(a => pesta(a, m, q))) { m.grande = true; T.noti.push(m); } };
    noti(IT, [SEDE, ...RETE.filter(s => s !== 'BO')].map(s => IT.M[s]), .74, 11);

    /* Fili di luce: dalla sede alle grandi città, sempre accesi quando si vede tutta l'Italia */
    const arco = (a, b, alto) => { const v = []; for (let i = 0; i <= 44; i++) { const k = i / 44; v.push([tra(a[0], b[0], k), tra(a[1], b[1], k) + Math.sin(k * PI) * alto, tra(a[2], b[2], k)]); } return v; };
    const filo = (a, b, alto, r = .011) => o.filo(arco(a, b, alto), C.sole, { r, liscio: false, ogni: .62, vel: .75, e: 2.4 }), muto = f => { f.senzaSpecchio = true; return f; };
    const A0 = [A.x, A.h + .10, A.z], rete = RETE.map((s, i) => { const m = IT.M[s], d = Math.hypot(m.x - A.x, m.z - A.z), f = filo(A0, [m.x, m.h + .05, m.z], .16 + d * .30, .007); f.visto = false; f.i = i; f.k = 0; o.metti(muto(f)); return f; });

    const segno = gruppo(o.simbolo(.12, { e: .9 }).metti(0, .46, 0), o.cil(.007, .33, '#C5D0FF', { sm: .002, e: .4 }).metti(0, .165, 0)), polso = o.cerchi(2, .26, C.chiaro, .007).ruota(PI / 2, 0, 0), spilla = o.spilla(.46, C.bianco, C.blu), eco = o.cerchi(3, .34, C.sole, .010).ruota(PI / 2, 0, 0); spilla.visto = eco.visto = false; o.metti(segno, polso, spilla, eco);
    const LU = o.luce([0, .8, 0], C.sole, 0, 2.2), LA = o.luce([A.x, A.h + .7, A.z], C.sole, .5, 2.2);

    const chiudiProvincia = () => { if (!PR) return; for (const n of [PR.nodo, PR.sopra]) spunta(o.radice, n); for (const t of targhe) if (t.di && !IT.lista.includes(t.di)) { t.di = null; t.visto = false; } PR = null; su = null; sale = 0; if (filoC) { spunta(o.radice, filoC); filoC = null; } };
    const parti = s => { prov = s; quandoP = adesso; dati = null; if (filoP) { spunta(o.radice, filoP); filoP = null; } const m = IT.M[s]; if (m && m !== A) { const d = Math.hypot(m.x - A.x, m.z - A.z); filoP = filo(A0, [m.x, m.h + .10, m.z], .20 + d * .34, .013); filoP.visto = false; o.metti(muto(filoP)); } };
    const monta = d => {
      chiudiProvincia(); dati = d; const P = IT.M[d.sigla]; P.cx = (d.centro[0] - CX) * S; P.cz = (d.centro[1] - CY) * S; P.quanto = d.scala;
      const lista = d.comuni.map(c => ({ id: c[0], nome: c[0], px: c[1], py: c[2], alt: c[3], case_: c[4], d: c[5] })), capo = lista.find(c => c.id === d.capoluogo); if (d.sigla === SEDE) capo.case_ = 9;
      PR = tavolo(lista, d.largo / 2, d.alto / 2, (capo.px - d.largo / 2) * S, (capo.py - d.alto / 2) * S, .13, .00036, .0022); PR.capo = PR.M[d.capoluogo]; PR.capo.sede = d.sigla === SEDE; PR.nodo.visto = false; o.metti(PR.nodo, PR.sopra);
      noti(PR, [PR.capo, ...PR.lista.filter(m => m !== PR.capo).sort((a, b) => b.case_ - a.case_ || b.misura - a.misura)].filter(m => m.case_ > 2 || PR.lista.length < 40), .84, 6);
      /* La luce arriva dalla parte giusta: da Arezzo, anche se è fuori dal disegno */
      const x = (A.x - P.cx) * d.scala, z = (A.z - P.cz) * d.scala, r = Math.hypot(x, z), f = d.sigla === SEDE ? 1 : Math.min(1, 3.1 / r); PR.da = d.sigla === SEDE ? [PR.capo.x, PR.capo.h + .16, PR.capo.z] : [x * f, .9, z * f];
    };
    const verso_ = n => { com = n && PR && PR.M[n] ? n : null; quandoC = adesso; if (filoC) { spunta(o.radice, filoC); filoC = null; } if (!com) return; const m = PR.M[com]; if (dati.sigla === SEDE && m === PR.capo) return; const d = Math.hypot(m.x - PR.da[0], m.z - PR.da[2]); filoC = o.filo(arco(PR.da, [m.x, m.h + .12, m.z], .24 + d * .26), C.sole, { r: .017, liscio: false, ogni: .42, vel: .95, e: 2.6 }); filoC.visto = false; o.metti(muto(filoC)); };

    const tavoloOra = () => zoom > .999 && sale > .5 ? PR : zoom < .001 ? IT : null;
    const vedi = m => { const c = cam.pronta.m, q = [m.x, m.h + m.su, m.z], r = [0, 1, 3].map(i => c[i] * q[0] + c[4 + i] * q[1] + c[8 + i] * q[2] + c[12 + i]); return [r[0] / r[2], r[1] / r[2]]; };
    let attesa = null; /* comune da scegliere appena la provincia è aperta */
    HERO.espone && HERO.espone({
      provincia(s) { attesa = null; if (s && !IT.M[s]) s = null; if (s === prov && !coda) return; if (PR) { coda = { s, dati: null }; com = null; verso = -1; } else { coda = null; parti(s); } },
      apri(d) { if (coda && coda.s === d.sigla) coda.dati = d; else if (prov === d.sigla && !PR) { monta(d); verso = 1; } },
      scegli(n) { if (PR && verso >= 0 && !coda && (!n || PR.M[n])) { if (sale > .6) { if (n !== com) verso_(n); } else attesa = n; } else attesa = n; },
      punta(n) { puntato = n; }, livello: () => PR && !coda ? 'provincia' : 'italia',
      sotto(v) {
        const c = cam.pronta, T = tavoloOra(); if (!c || !T) return null;
        /* Calamita: vicino a un paese vince il paese, anche se è a un passo dal confine */
        let vic = null, dm = T.fitto ? .016 : .030; for (const m of T.lista) { const [x, y] = vedi(m), e = Math.hypot((x - v.mx) * Math.max(1, c.aspetto), (y - v.my) / Math.min(1, c.aspetto)); if (e < dm) { dm = e; vic = m.id; } } if (vic) return vic;
        const nx = (v.mx - c.sx) * c.tan * c.aspetto, ny = (v.my - c.sy) * c.tan, d = [0, 1, 2].map(i => c.x[i] * nx + c.y[i] * ny - c.z[i]); let q = 1e9, chi = null; for (const m of T.lista) { const k = (m.h + m.su - c.pos[1]) / d[1], x = c.pos[0] + d[0] * k, y = -(c.pos[2] + d[2] * k); if (k > 0 && k < q && m.parti.some(p => x > p.lati[0] && y > p.lati[1] && x < p.lati[2] && y < p.lati[3] && dentro(x, y, p.c) && !p.fori.some(f => dentro(x, y, f)))) { q = k; chi = m.id; } } return chi; },
      /* Per le prove: dove si vede qualcuno nella tela, da -1 a 1 */
      dove: n => { const T = tavoloOra(); return T && T.M[n] ? vedi(T.M[n]) : null; }, nomi: () => { const T = tavoloOra(); return T ? Object.keys(T.M) : []; }, stato: () => ({ prov, com, zoom, sale, verso, targhe: targhe.filter(t => t.visto).map(t => t.di.nome) })
    });

    return (t, cz) => {
      const { ora, dt } = cz; adesso = ora; cam.pronta = cz.cam; const segue = (a, b, v) => a + (b - a) * (fermo ? 1 : 1 - Math.exp(-dt * v));
      /* Dove siamo: si vola sulla provincia, salgono i comuni; al ritorno il contrario */
      if (PR && verso > 0) { if (fermo) { zoom = 1; sale = 9; } else if (ora - quandoP > VOLO + .2 || prov === SEDE && ora - quandoP > .45) { zoom = Math.min(1, zoom + dt / ENTRA); if (zoom > .80) sale += dt; } if (attesa && sale > .75) { verso_(attesa); attesa = null; if (fermo) quandoC = -9; } }
      if (PR && verso < 0) { sale = fermo ? 0 : Math.max(0, Math.min(sale, 1.1) - dt * 2.6); if (sale <= .15) zoom = fermo ? 0 : Math.max(0, zoom - dt / ESCE); if (zoom <= 0) { chiudiProvincia(); verso = 0; const q = coda; coda = null; const a = attesa; parti(q ? q.s : null); attesa = a; if (q && q.dati) { monta(q.dati); verso = 1; if (fermo) { zoom = 1; sale = 9; } } } }
      if (fermo && PR && verso > 0 && attesa) { verso_(attesa); attesa = null; }

      const P = IT.M[prov], e = morbido(zoom, 0, 1), q = PR && P ? Math.exp(Math.log(P.quanto) * e) : 1, X = P && PR ? P.cx * (1 - e) - q * P.cx : 0, Z = P && PR ? P.cz * (1 - e) - q * P.cz : 0, alto = 1 - .985 * morbido(zoom, .30, .85), qP = ora - quandoP, arrivo = P ? (fermo ? 1 : P === A ? lim(qP * 3) : posa(qP, VOLO - .15, VOLO + .3)) : 0;
      IT.nodo.p = IT.sopra.p = [X, 0, Z]; IT.nodo.s = [q, alto, q]; IT.sopra.s = [q, 1, q]; IT.nodo.visto = zoom < .999; IT.paesi.visto = zoom < .5;
      const onda = (T, k, passo) => T.giri.forEach((g, i) => { const y = fermo && k > 5 ? 1 : Math.max(.001, molla(k, i * passo, i * passo + .75)); g.s = [1, y, 1]; g.visto = y > .002; T.y = T.y || []; T.y[i] = y; });
      onda(IT, t - .2, .13); if (PR) { PR.nodo.visto = sale > 0; onda(PR, sale, .055); }

      /* Un tavolo alla volta: chi è scelto si alza e si accende, chi è sotto il mouse si schiarisce */
      const vivo = tavoloOra(); for (const T of [IT, PR]) if (T) {
        const sc = T === IT ? P : T.M[com], volo = T === IT ? 0 : .95;
        for (const m of T.lista) {
          const on = m === sc && (T === IT ? arrivo > .02 || qP > VOLO - .15 || fermo : fermo || ora - quandoC > (filoC ? volo : .1)) ? 1 : 0, p = T === vivo && m.id === puntato && !on ? 1 : 0; m.k = segue(m.k, on, 7); m.pt = segue(m.pt, p, 9); const fuori = T === IT ? 1 - morbido(zoom, .45, .95) : 1; m.su = m.k * (T === IT ? .10 : .15) * fuori + m.pt * .05;
          if (on || p || T.vivi.has(m)) {
            if (!on && !p && m.k < .01 && m.pt < .01) togli(T, m); else { const n = alzato(T, m), b = HERO.tinta(BLU[m.colore]), g = m.k, y = T.y[m.giro]; n.c = b.map((v, i) => { const u = v + (chiaro[i] - v) * m.pt * .75; return u + (sole[i] - u) * g; }); n.e = .05 + g * .22 + m.pt * .12; const giu = T === IT ? 1 - .75 * morbido(zoom, .5, 1) - .22 * morbido(sale, .1, .5) : 1; n.s = [1, 1, Math.max(.002, (m.h * y * giu + m.su) / m.h)]; n.visto = !(T === IT && sale > .5); }
          }
          const y = T.y[m.giro], casa = T === IT ? 1 - morbido(zoom, 0, .4) : 1, sz = m.misura * y * casa; m.paese.visto = sz > .02; if (m.paese.visto) { m.paese.p[1] = m.h * y + m.su; m.paese.s = T === IT ? [sz / q, sz, sz / q] : sz; const luce = Math.max(m.k, m.sede ? .85 : 0, .26 + .22 * Math.sin(ora * .9 + m.x * 5 + m.z * 3)), giallo = m.k > .3 || luce > .8; for (const b of m.casette) { b.e = .10 + luce * (giallo ? .95 : .30); b.c = giallo ? acceso : spento; } }
        }
      }

      /* Nomi: sempre i grandi, poi quello puntato e quello scelto; chi è troppo vicino si fa da parte */
      const misura = cz.tel ? 1.62 : 1; for (const n of targhe) n.serve = false;
      if (vivo) {
        const s = vivo === IT ? P : vivo.M[com], u = vivo.M[puntato], q = (vivo === IT ? .78 : .92) * misura, presi = [s, u, vivo.noti[0].sede && vivo.noti[0]].filter((m, i, L) => m && L.indexOf(m) === i); for (const m of vivo.noti) m.alta = false; if (s) s.alta = vivo === PR; for (const m of vivo.noti) if (!presi.includes(m) && !(cz.tel && m.nome.length > 16) && !presi.some(a => pesta(a, m, a === s || a === u ? q * 1.3 : q))) presi.push(m);
        for (const m of [...vivo.noti, ...presi]) m.vuole = presi.includes(m) ? 1 : 0; for (const m of presi) { const n = prendi(m); if (n) n.serve = true; }
      }
      for (const n of targhe) { const m = n.di; if (!m) { n.visto = false; continue; } const ha = vivo && vivo.M[m.id] === m, v = ha && m.vuole ? morbido(vivo === IT ? t : sale + 1, 1.5, 2.2) : 0; m.eT = segue(m.eT, v, ha ? 8 : 16); n.visto = m.eT > .02; if (!n.visto) { if (!n.serve) n.di = null; continue; }
        const it = IT.M[m.id] === m, sc = m === (it ? P : PR && PR.M[com]), primo = sc || m.id === puntato, capo = m.sede; n.s = m.eT * (sc ? 1.12 : primo ? 1 : it ? .74 : .84) * (sc || primo ? (cz.tel ? 1.45 : 1) : misura); const orlo = (cz.tel ? tra(1.72, 1.98, zoom) : 2.5) - larga(m) / 2 * n.s; n.p = [Math.max(-orlo, Math.min(orlo, m.x)), m.h + m.su + (capo ? .20 : sc && !it ? .66 : it ? .22 : .30) * (cz.tel ? 1.1 : 1), m.z + (capo ? .20 : 0)]; n.r = [-cz.alza, cz.giro, 0]; n.e = primo ? .62 : .42; }

      /* Luce: la rete, il volo sulla provincia, l'arrivo nel comune */
      for (const f of rete) { const v = !prov && !PR && t > 1.7 + f.i * .16 ? 1 : 0; f.k = segue(f.k, v, v ? 1.8 : 9); if (fermo) f.k = v; f.arriva(f.k > .985 ? 1 : f.k < .02 ? 0 : f.k); f.e = 1.5; }
      if (filoP) { filoP.arriva(fermo ? 1 : posa(qP, .05, VOLO)); if (PR) filoP.lascia(fermo ? 1 : lim((qP - VOLO - .1) / .55)); }
      const m = PR && PR.M[com], qC = ora - quandoC, volo = filoC ? .95 : .1; if (filoC) filoC.arriva(fermo ? 1 : posa(qC, .05, volo + .25));
      const c = m ? (fermo ? 1 : posa(qC, volo - .1, volo + .55)) : 0, casaMadre = m && dati.sigla === SEDE && m === PR.capo; spilla.visto = c > 0 && !casaMadre; if (m) { spilla.p = [m.x, m.h + m.su + .10 + (1 - c) * .9 + Math.abs(Math.sin(ora * 1.8)) * .035, m.z]; spilla.r[1] = cz.giro + Math.sin(ora * .8) * .35; spilla.s = (cz.tel ? 1.25 : 1) * .46; eco.p = [m.x, m.h + m.su + .02, m.z]; LU.p = [m.x, m.h + .75, m.z + .15]; } else if (P && zoom < .3) { eco.p = [P.x, P.h + P.su + .02, P.z]; LU.p = [P.x, P.h + .6, P.z + .1]; }
      const e2 = m ? c : P && zoom < .3 && !PR ? arrivo : 0; eco.visto = e2 > .6; eco.s = m ? 1 : .6; eco.vivi(ora, 1); LU.forza = (m ? c * 2.4 : arrivo * 1.4 * (1 - e));

      /* La sede: il simbolo di Idealogy sopra Arezzo; segue l'Italia anche quando si allarga */
      const ax = X + q * A.x, az = Z + q * A.z, r = Math.hypot(ax, az), qui = PR && dati && dati.sigla === SEDE ? e : 0, base = tra(A.h * alto + A.su, PR && qui ? PR.capo.h + PR.capo.su : 0, qui) + .08, vis = molla(t, 1.0, 1.8) * (1 - morbido(r, 1.9, 2.6)); segno.visto = polso.visto = vis > .02; const dove = qui > .99 ? [PR.capo.x, base, PR.capo.z] : [ax, base, az]; segno.p = dove; segno.s = vis * (cz.tel ? 1.15 : 1); segno.figli[0].r[1] = cz.giro + Math.sin(ora * .9) * .5; polso.p = [dove[0], base - .06, dove[2]]; polso.vivi(ora * .7, .8); LA.p = [dove[0], base + .6, dove[2]]; LA.forza = (.6 + .25 * Math.sin(ora * 1.7)) * vis;

      cam.z = segue(cam.z, m ? 1 : 0, 2.2); const mt = m ? [m.x * .20, .13, .05 + m.z * .16] : [0, .1, .05]; cam.mira = V.tra(cam.mira, mt, fermo ? 1 : 1 - Math.exp(-dt * 2.2));
    };
  }, { atlante: 1024, largo: 4.0, alto: 2.85, mira: [0, .1, .05], alza: .86, giro: -.20, dondola: .09, fov: 26, ombraR: 3.1, bagliore: .5, polvere: 1, riprende: (t, v) => ({ mira: cam.mira, largo: (v.aspetto < 1.15 ? tra(3.35, 3.90, zoom) : 4.0) - cam.z * .25, alto: 2.85 - cam.z * .05 }) });
};
