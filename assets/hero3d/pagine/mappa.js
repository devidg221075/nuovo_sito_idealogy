/* Mappa della provincia: ogni comune è un blocco vero, preso dal disegno SVG della pagina. Scegli il comune e la luce parte da Arezzo e arriva lì.
   Espone: scegli(nome) · sotto(vista) → nome del comune sotto il mouse · punta(nome). La copertura non è scritta qui: la mappa porta al modulo. */
'use strict';
HERO.scene.mappa = gl => {
  const svg = document.querySelector('[data-mappa] svg'), SEDE = 'Arezzo', S = 3.9 / 1000, PI = Math.PI, { posa, morbido, lim, tra, V } = HERO, cam = { mira: [0, .1, .05], z: 0, pronta: null }, M = {}; let scelto = null, puntato = null, quando = -9, adesso = 0;
  return HERO.officina(gl, o => {
    const { C, metti, gruppo } = o, blu = ['#2B3F9F', '#1F2F80', '#3A53BE', '#26388F', '#324AB0', '#1B2A76', '#2F45A8'], sole = HERO.tinta(C.sole), chiaro = HERO.tinta('#4F74F2'), acceso = HERO.tinta('#FFD869'), spento = HERO.tinta('#8FA4F6');
    [...svg.querySelectorAll('path')].forEach((p, i) => {
      const nome = p.dataset.comune, [px, py] = p.dataset.paese.split(' ').map(Number), [alt, case_] = p.dataset.rilievo.split(' ').map(Number), h = .13 + alt * .00036, x = (px - 500) * S, z = (py - 510) * S;
      const parti = p.getAttribute('d').split('z').filter(Boolean).map(d => { const n = d.match(/-?\d+/g).map(Number), a = []; for (let k = 0; k < n.length; k += 2) a.push([(n[k] - 500) * S, (510 - n[k + 1]) * S]); return a; });
      const g = gruppo(parti.map(a => o.estrudi(a, h, blu[i * 3 % 7], { sm: .020, r: .40 }).ruota(-PI / 2, 0, 0).metti(0, h / 2, 0))), d0 = Math.hypot(x, z); g.nasce(.15 + d0 * .28, .9, [0, -.55, 0]);
      /* Il paesino */
      const paese = gruppo().metti(x, h, z), R = HERO.rnd(i * 31 + 5), casette = []; for (let k = 0; k < case_; k++) { const r = k ? .050 + .020 * Math.sqrt(k) : 0, a = k * 2.4 + i, H = .05 + R() * .05 + (k ? 0 : .045), c = o.box(.046, H, .046, '#8FA4F6', { sm: .006, r: .5, e: .12 }).metti(Math.cos(a) * r, H / 2, Math.sin(a) * r).ruota(0, a, 0); casette.push(c); paese.mette(c); }
      if (nome === SEDE) { const t = o.box(.055, .22, .055, '#8FA4F6', { sm: .006, r: .5, e: .12 }).metti(.085, .11, -.03), u = o.cil(.036, .10, '#8FA4F6', { cima: .05, sm: .004, e: .12 }).metti(.085, .27, -.03); casette.push(t, u); paese.mette(t, u); }
      g.mette(paese); metti(g); const targa = o.nome(nome, { fondo: '#101A52' }); targa.visto = false; metti(targa);
      M[nome] = { nome, g, parti, h, x, z, casette, targa, k: 0, su: 0, c0: HERO.tinta(blu[i * 3 % 7]), eT: 0, case_ };
    });
    /* I nomi sempre in vista: i paesi più grandi, purché non si pestino i piedi */
    const noti = []; for (const m of Object.values(M).sort((a, b) => b.case_ - a.case_)) if (m.case_ > 3 && !noti.some(a => Math.hypot(a.x - m.x, a.z - m.z) < .42)) { m.grande = true; noti.push(m); }
    /* Fili di luce: dalla sede a ogni paese, pronti e spenti */
    const A = M[SEDE]; for (const m of Object.values(M)) if (m !== A) { const d = Math.hypot(m.x - A.x, m.z - A.z), y0 = A.h + .16, y1 = m.h + .12, v = []; for (let i = 0; i <= 44; i++) { const k = i / 44; v.push([tra(A.x, m.x, k), tra(y0, y1, k) + Math.sin(k * PI) * (.24 + d * .30), tra(A.z, m.z, k)]); } m.filo = o.filo(v, C.sole, { r: .017, liscio: false, ogni: .42, vel: .95, e: 2.6 }); m.filo.visto = false; metti(m.filo); }
    /* La sede: il simbolo di Idealogy sopra Arezzo */
    const segno = gruppo(o.simbolo(.15, { e: .9 }).metti(0, .58, 0), o.cil(.008, .40, '#C5D0FF', { sm: .002, e: .4 }).metti(0, .20, 0)).metti(A.x, A.h + .1, A.z).nasce(1.3, .8, [0, .7, 0]); metti(segno);
    const spilla = o.spilla(.46, C.sole, C.blu), eco = o.cerchi(3, .34, C.sole, .010).ruota(PI / 2, 0, 0), polso = o.cerchi(2, .30, C.chiaro, .008).metti(A.x, A.h + .02, A.z).ruota(PI / 2, 0, 0); spilla.visto = eco.visto = false; metti(spilla, eco, polso);
    const L = o.luce([0, .8, 0], C.sole, 0, 2.2), LA = o.luce([A.x, A.h + .7, A.z], C.sole, .5, 2.2);

    const dentro = (x, y, a) => { let c = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) c = !c; return c; };
    const vedi = m => { const c = cam.pronta.m, q = [m.x, m.h + m.su, m.z], r = [0, 1, 3].map(i => c[i] * q[0] + c[4 + i] * q[1] + c[8 + i] * q[2] + c[12 + i]); return [r[0] / r[2], r[1] / r[2]]; };
    HERO.espone && HERO.espone({
      scegli(n) { if (n && !M[n]) n = null; if (n === scelto) return; for (const m of Object.values(M)) if (m.filo && m.nome !== n) m.filo.visto = false; scelto = n; quando = adesso; },
      punta(n) { puntato = n; },
      sotto(v) {
        const c = cam.pronta; if (!c) return null;
        /* Calamita: vicino a un paese vince il paese, anche se è a un passo dal confine */
        let vic = null, dm = .034; for (const m of Object.values(M)) { const [x, y] = vedi(m), e = Math.hypot((x - v.mx) * Math.max(1, c.aspetto), (y - v.my) / Math.min(1, c.aspetto)); if (e < dm) { dm = e; vic = m.nome; } } if (vic) return vic;
        const nx = (v.mx - c.sx) * c.tan * c.aspetto, ny = (v.my - c.sy) * c.tan, d = [0, 1, 2].map(i => c.x[i] * nx + c.y[i] * ny - c.z[i]); let q = 1e9, chi = null; for (const m of Object.values(M)) { const k = (m.h + m.su - c.pos[1]) / d[1]; if (k > 0 && k < q && m.parti.some(a => dentro(c.pos[0] + d[0] * k, -(c.pos[2] + d[2] * k), a))) { q = k; chi = m.nome; } } return chi; },
      /* Dove si vede un paese nella tela, da -1 a 1 (per le prove) */
      dove: n => vedi(M[n]), nomi: Object.keys(M)
    });
    return (t, cz) => {
      const { ora, dt } = cz; adesso = ora; cam.pronta = cz.cam; const s = M[scelto], q = ora - quando, volo = s && s !== A ? .95 : .1, k = dt ? 1 - Math.exp(-dt * 7) : 1, fermo = !dt;
      for (const m of Object.values(M)) {
        const on = m === s && (q > volo || fermo) ? 1 : 0, p = m.nome === puntato && !on ? 1 : 0; m.k += (on - m.k) * k; m.su += (on * .15 + p * .06 - m.su) * k; m.pt = (m.pt || 0) + (p - (m.pt || 0)) * k;
        m.g.p[1] = m.su + (m === s ? 0 : Math.sin(ora * .7 + m.x * 1.6 + m.z) * .006); const c = m.c0.map((v, i) => { const u = v + (chiaro[i] - v) * m.pt * .75; return u + (sole[i] - u) * m.k; });
        for (const f of m.g.figli) if (f.f) { f.c = c; f.e = .05 + m.k * .22 + m.pt * .12; }
        const luce = Math.max(m.k, m === A ? .85 : 0, .28 + .20 * Math.sin(ora * .9 + m.x * 5 + m.z * 3)); m.casette.forEach((b, i) => { b.e = .10 + luce * (m === A || m.k > .1 ? .95 : .30); b.c = m === A || m.k > .3 ? acceso : spento; });
        /* Nomi: sempre i paesi grandi, poi quello puntato e quello scelto; chi è troppo vicino si fa da parte */
        const primo = m === s || p, vicino = !primo && [s, M[puntato]].some(a => a && a !== m && Math.hypot((a.x - m.x) * .8, a.z - m.z) < .62), v = primo || (m.grande && !vicino && !(cz.tel && m.case_ < 5)) ? 1 : 0;
        m.eT += (v * morbido(t, 1.5, 2.2) - m.eT) * k; const T = m.targa; T.visto = m.eT > .02; if (T.visto) { T.s = m.eT * (m === s ? 1.12 : primo ? 1 : .84) * (cz.tel ? 1.45 : 1); T.p = [m.x, m.h + m.su + (m === A ? .24 : m === s ? .66 : .30) * (cz.tel ? 1.1 : 1), m.z + (m === A ? .20 : 0)]; T.r = [-cz.alza, cz.giro, 0]; T.e = primo ? .62 : .42; }
      }
      if (s && s.filo) { s.filo.arriva(fermo ? 1 : posa(q, .05, volo + .25)); }
      const c = s ? (fermo ? 1 : posa(q, volo - .1, volo + .55)) : 0; spilla.visto = c > 0; if (s) { spilla.p = [s.x, s.h + s.su + .10 + (1 - c) * .9 + Math.abs(Math.sin(ora * 1.8)) * .035, s.z]; spilla.r[1] = cz.giro + Math.sin(ora * .8) * .35; spilla.s = (cz.tel ? 1.25 : 1) * .46; eco.p = [s.x, s.h + s.su + .02, s.z]; L.p = [s.x, s.h + .75, s.z + .15]; }
      if (s === A) spilla.visto = false; eco.visto = c > .6; eco.vivi(ora, 1); polso.vivi(ora * .7, .8); L.forza = c * 2.4; LA.forza = .6 + .25 * Math.sin(ora * 1.7); segno.figli[0].r[1] = cz.giro + Math.sin(ora * .9) * .5;
      cam.z += ((s ? 1 : 0) - cam.z) * (dt ? 1 - Math.exp(-dt * 2.2) : 1); const mt = s ? [s.x * .20, .13, .05 + s.z * .16] : [0, .1, .05]; cam.mira = V.tra(cam.mira, mt, dt ? 1 - Math.exp(-dt * 2.2) : 1);
    };
  }, { largo: 4.0, alto: 2.85, mira: [0, .1, .05], alza: .86, giro: -.20, dondola: .09, fov: 26, ombraR: 3.1, bagliore: .5, polvere: 1, riprende: () => ({ mira: cam.mira, largo: 4.0 - cam.z * .25, alto: 2.85 - cam.z * .05 }) });
};
