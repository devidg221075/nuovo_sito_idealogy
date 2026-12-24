/* Connettività: la luce esce dall'armadio stradale, corre nella fibra e accende il palazzo; il contatore sale a 10 Gbit/s. */
'use strict';
HERO.scene.fibra = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, molla, lim, morbido } = HERO;
  const arm = o.armadio().metti(-1.42, 0, .15).ruota(0, .10, 0).nasce(.1, .9, [0, -.8, 0]), pal = o.palazzo(6, 4, { d: .95 }).metti(1.18, 0, -.35).ruota(0, -.08, 0).nasce(.35, 1, [0, -1.4, 0]); metti(arm, pal, o.albero(.62).metti(2.02, 0, .25).nasce(1.1), o.albero(.46).metti(.36, 0, -.95).nasce(1.2));
  /* Tre fibre: escono dall'armadio, fanno un'onda sul pavimento ed entrano nel palazzo */
  const vie = [[C.sole, .30, 0], [C.blu, .42, .3], ['#DDE6FF', .54, .6]].map(([c, z, f], i) => { const via = HERO.curva([[-1.0, .30 + i * .05, .20 + i * .07], [-.72, .10, .42 + i * .10], [-.30, .05, .72 + i * .13], [.22, .05, .62 + i * .13], [.62, .05, .36 + i * .11], [1.0 + i * .11, .12, .16]], 14), n = o.filo(via, c, { r: .030, liscio: false, vel: 1.1, fase: f, ogni: 1.15, e: 2 }); const tubo = o.tubo(via, .034, '#22307A', { r: .3, lati: 10 }); tubo.visto = false; metti(n); return { via, n }; });
  const luci = Array.from({ length: 9 }, (_, i) => { const s = o.sfera(.042, i % 3 === 1 ? C.chiaro : '#FFE9A3', { e: 4 }); metti(s); return s; });
  /* Contatore */
  const cont = gruppo().metti(-.40, 1.88, -.35).ruota(0, -.30, 0).nasce(.9, .9, [0, -.3, 0]); metti(cont); const R = .62, da = Math.PI * 1.08, a = -Math.PI * .08;
  cont.mette(o.toro(R, .066, '#26357F', { da: a, a: da, r: .5 })); const arco = o.filo(Array.from({ length: 60 }, (_, i) => { const f = da + (a - da) * i / 59; return [Math.cos(f) * R, Math.sin(f) * R, .012]; }), C.sole, { r: .069, liscio: false, e: .55, vel: .7, ogni: 1.4 }); cont.mette(arco);
  for (let i = 0; i <= 10; i++) { const f = da + (a - da) * i / 10; cont.mette(o.sfera(i % 5 ? .013 : .022, '#C5D0FF', { e: .6 }).metti(Math.cos(f) * (R - .15), Math.sin(f) * (R - .15), 0)); }
  const ago = gruppo(o.cil(.028, .44, '#F3F5FF', { cima: .35, sm: .01, e: .2 }).metti(0, .20, .05)); cont.mette(ago, o.cil(.075, .09, '#F3F5FF', { sm: .03 }).metti(0, 0, .05).ruota(Math.PI / 2, 0, 0));
  cont.mette(o.scritta(1.5, .32, o.immagine(1.5, .32, (x, w, h) => o.testo(x, '10 Gbit/s', w / 2, h / 2, 78, 800, '#fff', 'center')), { e: .35 }).metti(0, -.27, .08));
  const t1 = o.targa('Banda garantita', 'monitorata 24/7', { ico: 'nuvola', vivo: true }).metti(-1.42, 2.92, .1).ruota(0, -.34, 0).nasce(2.5), t2 = o.targa('FTTO e GBE', 'simmetriche', { ico: 'wifi', tinta: C.blu, segno: '#FFFFFF' }).metti(1.42, 2.78, .1).ruota(0, -.34, 0).nasce(2.8); metti(t1, t2);
  metti(o.nome('Armadio stradale').metti(-1.34, .12, .80).ruota(-.2, -.2, 0).nasce(1.6), o.nome('La tua azienda').metti(1.42, .12, .62).ruota(-.2, -.2, 0).nasce(1.9));
  const L = o.luce([1.2, .5, .6], C.sole, 0, 1.2);
  return (t, { ora }) => {
    const corsa = morbido(t, .9, 2.3); vie.forEach(({ n }, i) => n.arriva(posa(corsa, 0, 1) >= 1 ? 1 : corsa * (1 - i * .06)));
    luci.forEach((s, i) => { const k = ((ora * .42 + i / 9) % 1); s.visto = t > 2.2; const p = HERO.su(vie[i % 3].via, k); s.p = [p[0], p[1] + .012, p[2]]; });
    pal.accendi(posa(t, 2.1, 4.2), ora); L.forza = 1.6 * morbido(t, 2, 3); arm.led.forEach((l, i) => l.e = .6 + 2.4 * (Math.sin(ora * (3 + i) + i * 2) > -.2));
    const v = lim(molla(t, 2.0, 3.8), 0, 1.02) * (1 - .018 * (1 + Math.sin(ora * 2.3)) * morbido(t, 3.8, 5)); ago.r[2] = Math.PI * .58 - v * Math.PI * 1.16; arco.arriva(lim(v, 0, .999)); o.galleggia(t1, ora, 0); o.galleggia(t2, ora, 1);
  };
}, { largo: 4.1, alto: 3.15, mira: [0, 1.38, 0], fine: 6 });
