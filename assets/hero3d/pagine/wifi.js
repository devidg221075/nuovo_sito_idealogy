/* Wi-Fi aziendale: l'ufficio visto dall'alto, senza soffitto, un piano alla volta. I muri, i computer, i punti di rete e gli apparati sono quelli decisi dalla pagina.
   Espone: imposta(modello, novita) · dipingi(fondo, segnale) · tocca(mx, my, soffitto) → [x, y] in metri, sul pavimento o all'altezza degli apparati · gira(dx, dy) · foto(largo, alto) · stato().
   Il modello lo prepara wifi-aziendale/wifi.js, i conti li fa wifi-aziendale/calcolo.js. Qui dentro le misure sono in metri: tutto il palazzo sta in un gruppo rimpicciolito di K.
   È un disegno illustrativo: i muri sono tagliati bassi apposta e gli oggetti sono più grandi del vero, per vederli. */
'use strict';
HERO.scene.wifi = gl => {
  const { V, lim, tra, morbido } = HERO, PI = Math.PI, FOV = 26, HM = 1.25, PASSO = HM + .45, tinta = HERO.tinta, GIRO = -.38;
  const S = { piani: [], attivo: 0, muri: 'mattone', persone: 0, fuori: 0, stima: null, onde: false, dallAlto: false };
  const molle = [], molla = (x = 0, f = 80, z = 14) => { const m = { x, v: 0, a: x, f, z }; molle.push(m); return m; };
  const muovi = dt => { if (!dt) { for (const m of molle) { m.x = m.a; m.v = 0; } return; } const n = Math.ceil(dt / .012), h = dt / n; for (let i = 0; i < n; i++) for (const m of molle) { m.v += ((m.a - m.x) * m.f - m.v * m.z) * h; m.x += m.v * h; } };
  const K = molla(.4, 52, 14.4), W = molla(12, 52, 14.4), D = molla(9, 52, 14.4), Y = molla(0, 60, 14), FU = molla(0), LF = molla(6, 52, 14.4), caldo = molla(0, 16, 8), cresce = molla(1, 90, 13), alzati = Array.from({ length: 6 }, () => molla(0, 46, 13));
  const cam = { giro: GIRO, alza: .86 }, vuole = { giro: GIRO, alza: .86 }; let passo = 0, posa = 0, mosso = false, da = -99, adesso = 0, ripresaOra = null, novita0 = null, quando = -99;
  const grande = () => lim(.34 / K.x, 1, 3.4), occhio = { m: [0, 1, 0], z: 14 }, attivo = () => S.piani[S.attivo] || { w: 12, d: 9, stanze: [], punti: [], pc: [], spessi: [] };

  /* La camera: si prendono gli angoli di quello che c'è e ci si mette alla distanza giusta, da qualsiasi lato si guardi */
  const punti = () => { const k = K.x, w = W.x / 2 * k, d = D.x / 2 * k, y = Y.x * k, h = (Y.x + HM + (S.onde ? 1.1 : .1)) * k, P = []; for (const x of [-w, w]) for (const z of [-d, d]) P.push([x, y, z], [x, h, z], [x, 0, z]); if (FU.x > .02) for (const z of [-1, 1]) P.push([w + (LF.x + 1.6) * k * FU.x, 0, z * LF.x / 2 * k]); return P; };
  const inquadra = (g, a, asp) => {
    const P = punti(), tan = Math.tan(FOV * PI / 360), e = [Math.sin(g) * Math.cos(a), Math.sin(a), Math.cos(g) * Math.cos(a)], r = [Math.cos(g), 0, -Math.sin(g)], u = V.cross(e, r), tel = gl.canvas.clientWidth < 620, mx = posa ? .90 * Math.min(1, posa / asp) : tel ? .92 : .84, su = tel ? .74 : .76, giu = tel ? .70 : .72, my = posa ? .86 * Math.min(1, asp / posa) : (su + giu) / 2, cy = posa ? 0 : (su - giu) / 2; let { m, z } = occhio;
    for (let i = 0; i < 9; i++) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of P) { const v = V.sub(p, m), q = 1 / (Math.max(.5, z - V.dot(e, v)) * tan), x = V.dot(r, v) * q / asp, y = V.dot(u, v) * q; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const kx = (x0 + x1) / 2 * z * tan * asp, ky = ((y0 + y1) / 2 - cy) * z * tan; m = [0, 1, 2].map(i => m[i] + r[i] * kx + u[i] * ky); z = Math.max(9, z * Math.max((x1 - x0) / 2 / mx, (y1 - y0) / 2 / my)); }
    occhio.m = m; occhio.z = z; return { mira: m, giro: g, alza: a, alto: 0, largo: (z - 1.1) * 2 * tan * asp * .94 };
  };
  const ripresa = (t, vista) => {
    const dt = passo = vista.dt || 0; muovi(dt); if (!mosso && dt && !S.dallAlto) vuole.giro = GIRO + Math.sin(adesso * .20) * .16; const alza = S.dallAlto ? Math.max(1.22, vuole.alza) : vuole.alza, k = dt ? 1 - Math.exp(-dt * 6) : 1; cam.giro += ((S.dallAlto && !mosso ? 0 : vuole.giro) - cam.giro) * k; cam.alza += (alza - cam.alza) * k; return inquadra(cam.giro, cam.alza, vista.aspetto || 1.4);
  };

  let ultimo = null; const scena = HERO.officina(gl, o => {
    const { C, gruppo, box, lastra, cil, sfera } = o, CH = '#F3F5FF', casa = gruppo(); o.metti(casa);
    const fondo = o.disegno(1024, 1024, (x, w, h) => { x.fillStyle = '#2B3C92'; x.fillRect(0, 0, w, h); }), segnale = o.disegno(768, 768, () => { });
    const MURO = { cartongesso: ['#F3F5FF', .6, 1, .10], mattone: ['#E08A5F', .8, 1, .18], vetro: ['#9DB4FF', .1, .30, .07], pietra: ['#CDBF9F', .9, 1, .46], cemento: ['#9BA6C4', .8, 1, .30] }, FUORI = tinta('#5C74E0');
    const cavo = (c, r, q) => { const { e = 2, ogni = 1.6, vel = 1.6 } = q || {}, g = gruppo(), n = box(1, r * 2, r * 2, c, { sm: r * .9, e }); n.tipo = 1; n.senzaOmbra = true; g.mette(n); g.stendi = (a, b, k = 1) => { const d = V.sub(b, a), L = Math.hypot(...d); g.visto = k > .02 && L > .02; if (!g.visto) return g; g.p = V.tra(a, b, .5); g.r = [0, Math.atan2(-d[2], d[0]), Math.asin(lim(d[1] / L, -1, 1))]; n.mis = [L / 2, r, r, r * .9]; n.t = [k >= .99 ? 99 : k, L / ogni, vel, 0]; return g; }; g.visto = false; return g; };
    /* Una lista di pezzi uguali che si allunga quando serve: quelli in più si nascondono */
    const lista = (padre, crea) => { const L = []; return (n, f) => { while (L.length < n) { const x = crea(L.length); L.push(x); padre.mette(x); } L.forEach((x, i) => { x.visto = i < n; if (i < n) f(x, i); }); return L; }; };

    /* ---------- I piani ---------- */
    const piani = alzati.map((_, i) => { const g = gruppo(), soletta = box(1, .30, 1, '#16205E', { sm: .06, r: .5 }), terra = box(1, .02, 1, '#3A4FAE', { sm: .01, r: .6 }), m = gruppo(), cose = gruppo(); g.mette(soletta, terra, m, cose); g.visto = false; casa.mette(g); return { g, soletta, terra, muri: lista(m, () => box(1, 1, 1, CH, { sm: .02 })), spessi: lista(m, () => box(1, 1, 1, '#CDBF9F', { sm: .04, r: .9 })), cose }; });
    const tavola = lastra(1, 1, .02, .05, '#ffffff', { r: .55 }); tavola.tipo = 2; tavola.t = fondo; tavola.e = .34; tavola.ruota(-PI / 2, 0, 0); const calore = o.scritta(1, 1, segnale, { op: .001, e: .55 }); calore.ruota(-PI / 2, 0, 0); casa.mette(tavola, calore);
    const prato = box(1, .10, 1, '#1E3A8C', { sm: .05, r: .7 }); casa.mette(prato);

    /* ---------- Chi c'è e cosa c'è ---------- */
    const suolo = gruppo(); casa.mette(suolo); const TINTE = [C.sole, C.blu, CH, C.verde, '#8FA6FF', '#FF7A59'];
    const banchi = lista(suolo, i => { const g = gruppo(box(1.25, .07, .66, CH, { sm: .02, r: .45 }).metti(0, .68, 0), ...[-.54, .54].map(x => box(.06, .66, .56, '#8E9FE0', { sm: .02 }).metti(x, .34, 0)), lastra(.70, .44, .04, .03, C.notte, { r: .3 }).metti(0, 1.02, -.14), lastra(.64, .38, .012, .02, '#8FB0FF', { e: .9 }).metti(0, 1.02, -.115), box(.08, .16, .05, '#C6CEEC').metti(0, .78, -.15)); g.lui = new o.Nodo({ s: 1.12 }).mette(o.omino(TINTE[i % 6])).metti(0, .02, .62).ruota(0, PI, 0); g.mette(g.lui); return g; });
    const gente = lista(suolo, i => { const g = new o.Nodo({ s: 1.12 }).mette(o.omino(TINTE[(i * 5 + 1) % 6])); g.mette(lastra(.13, .24, .03, .03, C.notte, { r: .2 }).metti(0, .52, .32).ruota(-.5, 0, 0), lastra(.11, .20, .008, .02, '#8FB0FF', { e: 1.2 }).metti(0, .528, .337).ruota(-.5, 0, 0)); return g; });
    const prese = lista(suolo, () => { const g = gruppo(box(.62, .62, .20, CH, { sm: .06, r: .35 }).metti(0, .42, 0), box(.36, .30, .06, C.sole, { sm: .03, e: .7 }).metti(0, .42, .10), box(.22, .14, .04, C.notte, { sm: .01 }).metti(0, .40, .135)); g.led = sfera(.045, C.verde, { e: 2.4 }).metti(.20, .66, .11); g.mette(g.led); return g; });

    /* Sensori di fumo e altri apparati radio che ci sono già: stanno in alto, appesi a un filo sottile */
    const fumi = lista(suolo, () => { const g = gruppo(cil(.26, .10, CH, { sm: .04, r: .4 }), cil(.15, .06, '#DDE4FF', { sm: .02, r: .4 }).metti(0, -.07, 0), cil(.014, 1.1, '#8E9FE0', { sm: .006 }).metti(0, .58, 0)); g.led = sfera(.05, '#FF5A4F', { e: 2.4 }).metti(.13, -.08, .12); g.mette(g.led); return g; });
    const radio = lista(suolo, () => { const g = gruppo(box(.58, .20, .36, '#FF8C42', { sm: .05, r: .4 }).metti(0, .10, 0), ...[-.19, .19].map(x => cil(.025, .62, C.scuro, { sm: .01 }).metti(x, .46, -.10)), ...[-.14, 0, .14].map(x => sfera(.03, C.verde, { e: 1.8 }).metti(x, .11, .185))); g.onde = o.cerchi(2, .8, '#FF8C42', .02); g.onde.ruota(PI / 2, 0, 0); g.onde.p[1] = .5; g.mette(g.onde); return g; });

    /* ---------- Gli apparati ---------- */
    const apparato = () => { const g = gruppo(cil(.50, .13, CH, { sm: .055, r: .25 }), cil(.30, .02, '#DDE4FF', { sm: .008, r: .3 }).metti(0, -.066, 0), cil(.17, .03, C.blu, { sm: .01, e: 1.8 }).metti(0, .066, 0), cil(.022, 1.1, '#C6CEEC', { sm: .01, m: .4 }).metti(0, .60, 0)); return g; };
    const soffitto = gruppo(); casa.mette(soffitto); const dischi = lista(soffitto, apparato), stampo = o.toro(1, .012, C.sole, { e: 1.3, op: .9 }); stampo.senzaOmbra = true; stampo.ruota(PI / 2, 0, 0);
    const cerchi = lista(soffitto, () => o.copia(stampo)), fili = lista(soffitto, () => { const g = gruppo(); g.v = cavo(C.sole, .045); g.o = cavo(C.sole, .045); g.mette(g.v, g.o); return g; });
    const nomi = { lite: o.nome('Wi-Fi 7', { fondo: '#080D2A', c: '#fff' }), lr: o.nome('Wi-Fi 7 potenziato', { fondo: '#080D2A', c: '#fff' }), fuori: o.nome('Wi-Fi 7 da esterni', { fondo: '#080D2A', c: '#fff' }) }; for (const k in nomi) { nomi[k].e = .3; nomi[k].ru = 1; nomi[k].senzaOmbra = true; }
    const cartelli = { lite: lista(casa, () => o.copia(nomi.lite)), lr: lista(casa, () => o.copia(nomi.lr)) }, cartello = nomi.fuori; casa.mette(cartello);

    /* ---------- All'aperto ---------- */
    const fuori = gruppo(), erba = box(1, .10, 1, '#1F7F55', { sm: .05, r: .9 }), palo = gruppo(cil(.32, .08, '#C6CEEC', { sm: .03, m: .4 }).metti(0, .04, 0), cil(.07, 4.4, '#C6CEEC', { sm: .02, m: .4 }).metti(0, 2.2, 0), lastra(.70, .86, .22, .08, CH, { r: .3 }).metti(0, 4.35, .16), lastra(.16, .16, .01, .03, C.blu, { e: 1.8 }).metti(0, 4.45, .275)), panca = gruppo(box(1.9, .09, .5, '#C98F4E', { sm: .02, r: .7 }).metti(0, .42, 0), box(1.9, .34, .07, '#C98F4E', { sm: .02, r: .7 }).metti(0, .74, -.24), ...[-.8, .8].map(x => box(.09, .42, .42, C.scuro, { sm: .02 }).metti(x, .21, 0)), new o.Nodo({ s: 1.1 }).mette(o.omino(C.sole)).metti(-.4, .28, .08), new o.Nodo({ s: 1.1 }).mette(o.omino(CH)).metti(.45, .28, .08)), alberi = [1.9, 1.5, 1.7].map(h => o.albero(h));
    const ondeFuori = [0, 1, 2].map(() => o.copia(stampo)); fuori.mette(erba, palo, panca, alberi, ondeFuori); fuori.visto = false; casa.mette(fuori);
    const LS = o.luce([0, 3, 2], C.blu, .7, .22), LO = o.luce([0, 1.4, 0], C.sole, 0, .5), eco = o.copia(stampo); casa.mette(eco);

    /* Quando cambia il modello si rifanno i muri: il resto si muove da solo a ogni istante */
    const costruisci = () => {
      const { pareti } = window.WIFI; S.piani.forEach((p, i) => {
        const f = piani[i], [c, ru, op, sp] = MURO[S.muri], col = tinta(c), P = pareti(p), q = f.q = window.WIFI.ingombro(p), cx = (q[0] + q[2]) / 2, cy = (q[1] + q[3]) / 2; f.c = [cx, cy]; f.w = q[2] - q[0]; f.d = q[3] - q[1];
        f.muri(P.length, (n, j) => { const m = P[j], s = m.fuori ? Math.max(.24, op < 1 ? .2 : sp) : sp, L = (m.b - m.a) / 2, mz = (m.a + m.b) / 2; n.mis = m.o === 'h' ? [L + (m.fuori ? s / 2 : 0), HM / 2, s / 2, .02] : [s / 2, HM / 2, L + (m.fuori ? s / 2 : 0), .02]; n.p = m.o === 'h' ? [mz - cx, HM / 2, m.q - cy] : [m.q - cx, HM / 2, mz - cy]; n.c = m.fuori ? FUORI : col; n.ru = m.fuori ? .5 : ru; n.op = m.fuori ? 1 : op; });
        f.spessi((p.spessi || []).length, (n, j) => { const [a, b, c2, d] = p.spessi[j], L = Math.hypot(c2 - a, d - b); n.mis = [L / 2 + .2, HM / 2 + .06, .24, .04]; n.p = [(a + c2) / 2 - cx, HM / 2 + .06, (b + d) / 2 - cy]; n.r = [0, Math.atan2(-(d - b), c2 - a), 0]; });
        f.soletta.mis = [f.w / 2 + .35, .15, f.d / 2 + .35, .06]; f.terra.mis = [f.w / 2, .012, f.d / 2, .01];
      });
    };
    HERO.espone && HERO.espone({
      imposta(m, novita = null) {
        const ondeNo = !S.onde; Object.assign(S, m); const q = window.WIFI.ingombro(attivo()), w = q[2] - q[0], d = q[3] - q[1]; costruisci(); W.a = w; D.a = d; Y.a = S.attivo * PASSO; FU.a = S.fuori ? 1 : 0; LF.a = lim(Math.sqrt(S.fuori || 60), 5, Math.max(7, w * .62)); K.a = 7.6 / Math.max(w + (S.fuori ? LF.a + 1.6 : 0), d * 1.25, 5); caldo.a = S.onde && S.stima ? 1 : 0; if (S.onde && ondeNo) da = adesso;
        alzati.forEach((m, i) => { m.a = i > S.attivo ? 1 : 0; }); if (novita === 'muri' && cresce.x > .9) cresce.x = .35; if (Array.isArray(novita)) { novita0 = novita; quando = adesso; }
      },
      dipingi(f, s) { if (f) o.ridisegna(fondo, f); if (s) o.ridisegna(segnale, s); },
      /* Dal punto toccato sullo schermo (-1…1) ai metri sul pavimento del piano che si vede */
      tocca(mx, my, soffitto = false) { if (!ripresaOra) return null; const { cam: c } = ripresaOra, d = [0, 1, 2].map(k => c.x[k] * mx * c.tan * c.aspetto + c.y[k] * my * c.tan - c.z[k]), k = ((Y.x + (soffitto ? HM + .55 * grande() : .1)) * K.x - c.pos[1]) / d[1]; if (!(k > 0)) return null; const f = piani[S.attivo], x = (c.pos[0] + d[0] * k) / K.x + f.c[0], y = (c.pos[2] + d[2] * k) / K.x + f.c[1]; return [x, y]; },
      gira(dx, dy) { mosso = true; vuole.giro -= dx; vuole.alza = lim(vuole.alza + dy, .30, 1.45); },
      foto(largo, alto) { if (!ultimo) return ''; const [t, vista, post] = ultimo, v = { ...vista, dt: 1.6 }, tela = gl.canvas, c = document.createElement('canvas'), prima = [cam.alza, vuole.alza, S.dallAlto]; posa = largo / alto; S.dallAlto = false; vuole.alza = .92; for (let i = 0; i < 3; i++) scena.disegna(t, v, post); c.width = largo; c.height = alto; const q = Math.max(largo / tela.width, alto / tela.height), w = largo / q, h = alto / q; c.getContext('2d').drawImage(tela, (tela.width - w) / 2, (tela.height - h) / 2, w, h, 0, 0, largo, alto); posa = 0; [cam.alza, vuole.alza, S.dallAlto] = prima; scena.disegna(t, { ...vista, dt: vista.dt || 0 }, post); return c.toDataURL('image/jpeg', .86); },
      stato: () => ({ attivo: S.attivo, onde: S.onde, giro: cam.giro, alza: cam.alza, k: K.x, g: grande(), fermo: molle.every(m => Math.abs(m.a - m.x) < .02) })
    });

    return (t, cz) => {
      ripresaOra = cz; const { ora } = cz, k = K.x, g = grande(), p = attivo(), f = piani[S.attivo]; adesso = ora; casa.s = k; if (!f.c) return; const [cx, cy] = f.c, y0 = Y.x, faccia = [-cz.alza, cz.giro, 0], tel = gl.canvas.clientWidth < 620;
      piani.forEach((q, i) => { const u = alzati[i].x; q.g.visto = i < S.piani.length && u < .97; if (!q.g.visto) return; q.g.p = [0, i * PASSO + Math.max(0, u) * 9, 0]; q.g.s = [1, i === S.attivo ? Math.max(.05, cresce.x) : 1, 1]; q.terra.visto = i !== S.attivo; q.terra.p = [0, .02, 0]; q.soletta.p = [0, -.15, 0]; });
      cresce.a = 1; tavola.mis = [f.w / 2, f.d / 2, .01, .04]; tavola.p = [0, y0 + .02, 0]; calore.mis = [f.w / 2, f.d / 2, .004, .001]; calore.p = [0, y0 + .055, 0]; const kc = lim(caldo.x); calore.op = Math.max(.001, kc * .84); calore.visto = kc > .01;
      prato.mis = [W.x / 2 + 1.3, .05, D.x / 2 + 1.3, .05]; prato.p = [0, -.33, 0];

      /* Computer, persone e punti di rete del piano che si vede */
      suolo.p = [0, y0 + .04, 0]; const pc = p.pc || [], io = Math.min(26, S.gente?.length || 0);
      banchi(Math.min(48, pc.length), (n, i) => { n.p = [pc[i][0] - cx, 0, pc[i][1] - cy]; n.s = g * .72; n.r = [0, (i * 37 % 4 - 1.5) * .06, 0]; n.lui.visto = i < S.persone; n.lui.p[1] = .02 + Math.abs(Math.sin(ora * 1.1 + i * 1.9)) * .02; });
      gente(io, (n, i) => { const q = S.gente[i]; n.p = [q[0] - cx, 0, q[1] - cy]; n.s = g * .82; n.r = [0, i * 2.4 + Math.sin(ora * .4 + i * 2) * .3, 0]; });
      prese((p.punti || []).length, (n, i) => { const q = p.punti[i]; n.p = [q[0] - cx, 0, q[1] - cy]; n.s = g * .95; n.r = [0, cz.giro * .6, 0]; n.led.e = 1 + 2 * (Math.sin(ora * 5 + i) > -.2); });
      fumi((p.fumo || []).length, (n, i) => { const q = p.fumo[i]; n.p = [q[0] - cx, HM + .30 * g, q[1] - cy]; n.s = g; n.led.e = Math.sin(ora * 2.2 + i * 1.7) > .86 ? 3.4 : .5; });
      radio((p.radio || []).length, (n, i) => { const q = p.radio[i]; n.p = [q[0] - cx, 0, q[1] - cy]; n.s = g * .9; n.r = [0, cz.giro * .6, 0]; n.onde.vivi(ora + i * .4, .8); });
      const v = ora - quando; eco.visto = !!novita0 && v < 1.2; if (eco.visto) { eco.p = [novita0[0] - cx, y0 + .12, novita0[1] - cy]; eco.s = (.3 + v * 1.5) * g; eco.op = Math.max(.01, .9 - v * .75); }

      /* Gli apparati scendono uno dopo l'altro, si accende il segnale e partono le onde. Il filo arriva dal punto di rete più vicino */
      const r = S.stima?.piani[S.attivo], ap = r ? r.ap : [], tt = ora - da, su = HM + .55 * g, vede = i => S.onde ? HERO.molla(tt, .15 + i * .10, .85 + i * .10) : 0; soffitto.p = [0, y0, 0]; soffitto.visto = S.onde || kc > .02;
      dischi(ap.length, (n, i) => { const q = vede(i); n.p = [ap[i][0] - cx, su + (1 - q) * 3, ap[i][1] - cy]; n.s = Math.max(.001, q) * g; });
      const raggio = Math.sqrt((r?.tipo === 'lr' ? 160 : 115) / PI) * .82; cerchi(ap.length * 3, (n, i) => { const a = ap[i / 3 | 0], u = ((ora * .32 + (i % 3) / 3 + (i / 3 | 0) * .17) % 1), forza = kc * (1 - u) * .85; n.p = [a[0] - cx, HM + .16, a[1] - cy]; n.s = .3 + u * raggio; n.op = Math.max(.002, forza); n.e = .4 + 1.4 * (1 - u); n.visto = forza > .01; });
      fili(ap.length, (n, i) => { const a = ap[i], b = (p.punti || []).slice().sort((x, y) => Math.hypot(x[0] - a[0], x[1] - a[1]) - Math.hypot(y[0] - a[0], y[1] - a[1]))[0], q = lim((tt - 1 - i * .1) / .6); if (!b || q <= 0) { n.visto = false; return; } const A = [b[0] - cx, .4, b[1] - cy], B = [b[0] - cx, su + .12, b[1] - cy]; n.v.stendi(A, B, lim(q * 3)); n.o.stendi(B, [a[0] - cx, su + .12, a[1] - cy], lim(q * 2 - .6)); });
      const scrive = S.onde && r ? morbido(tt, 1, 1.6) : 0, mostra = tel || posa ? 1 : ap.length > 6 ? 1 : ap.length, gs = 2.3 * occhio.z / 14 / k * (tel ? 1.35 : 1) * .5; for (const tipo of ['lite', 'lr']) cartelli[tipo](r && r.tipo === tipo && scrive > .02 ? mostra : 0, (n, i) => { n.p = [ap[i][0] - cx, y0 + su + .75 * g + .3, ap[i][1] - cy]; n.r = faccia; n.s = scrive * gs; });

      /* All'aperto, di fianco al palazzo */
      const q = Math.max(0, FU.x), L = LF.x; fuori.visto = q > .02; if (fuori.visto) { fuori.s = q; fuori.p = [W.x / 2 + 1.6 + L / 2, -.28, 0]; erba.mis = [L / 2, .05, L / 2, .05]; const e = lim(L / 8, .8, 2.2); palo.p = [-L * .30, .04, -L * .22]; palo.s = e; palo.r = [0, .5, 0]; panca.p = [L * .12, .05, L * .12]; panca.s = e; panca.r = [0, -.4, 0]; [[L * .34, -L * .34], [L * .36, L * .32], [-L * .36, L * .36]].forEach(([x, z], i) => { alberi[i].p = [x, .05, z]; alberi[i].s = e; }); ondeFuori.forEach((n, i) => { const u = (ora * .3 + i / 3) % 1; n.p = [-L * .30, 4.35 * e, -L * .22]; n.s = .3 + u * L * .62; n.op = Math.max(.002, kc * (1 - u) * .85); n.visto = kc > .02; }); }
      cartello.visto = fuori.visto && scrive > .02; if (cartello.visto) { const e = lim(L / 8, .8, 2.2); cartello.p = [W.x / 2 + 1.6 + L * .2, 5.4 * e, -L * .22]; cartello.r = faccia; cartello.s = scrive * gs; }
      LS.p = [0, (y0 + 6) * k, 2.4]; LO.p = ap.length ? [(ap[0][0] - cx) * k, (y0 + su + .6) * k, (ap[0][1] - cy) * k] : [0, 2, 0]; LO.forza = kc * .8;
    };
  }, { largo: 8, alto: 5, mira: [0, 1, 0], giro: cam.giro, alza: cam.alza, dondola: 0, fov: FOV, ombraR: 9, bagliore: .42, polvere: 1, seme: 17, fine: 6, riprende: ripresa });
  const disegna = scena.disegna; return { ...scena, disegna(t, vista, post) { ultimo = [t, vista, post]; disegna(t, vista, post); } };
};
