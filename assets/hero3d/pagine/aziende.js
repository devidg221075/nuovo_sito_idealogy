/* Aziende: due sedi sempre collegate. Ogni tanto la linea principale cade e quella di riserva subentra: le finestre non si spengono mai. */
'use strict';
HERO.scene.aziende = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, morbido, tinta } = HERO;
  const a = o.palazzo(6, 4, { d: .9 }).metti(-1.28, 0, -.25).ruota(0, .16, 0).nasce(.1, 1, [0, -1.4, 0]), b = o.palazzo(4, 4, { d: .9, c: '#3D55B8' }).metti(1.28, 0, -.35).ruota(0, -.14, 0).nasce(.35, 1, [0, -1.2, 0]); metti(a, b, o.albero(.55).metti(-2.12, 0, .35).nasce(1), o.albero(.6).metti(2.10, 0, .15).nasce(1.1), o.albero(.42).metti(-.10, 0, -.75).nasce(1.2));
  const nuv = o.nuvola(.72).metti(.12, 2.46, -.35).ruota(0, -.3, 0).nasce(.6, 1, [0, .5, 0]); metti(nuv); const v1 = HERO.curva([[-.98, .12, .28], [-.55, .06, .66], [.05, .06, .78], [.62, .06, .62], [1.10, .12, .16]], 16), v2 = HERO.curva([[-1.12, 2.30, -.2], [-.78, 2.62, -.3], [-.35, 2.50, -.35]], 12), v3 = HERO.curva([[.62, 2.48, -.35], [1.02, 2.42, -.35], [1.24, 1.74, -.3]], 12);
  const linea = o.filo(v1, C.sole, { r: .034, liscio: false, ogni: .9, vel: 1.1 }), r1 = o.filo(v2, C.chiaro, { r: .020, liscio: false, ogni: .7, vel: .9 }), r2 = o.filo(v3, C.chiaro, { r: .020, liscio: false, ogni: .7, vel: .9 }); metti(linea, r1, r2);
  const guasto = new o.Nodo({ s: 1 }).mette(o.tubo([[-.10, -.10, 0], [.10, .10, 0]], .028, C.rosso, { e: 1.6 }), o.tubo([[-.10, .10, 0], [.10, -.10, 0]], .028, C.rosso, { e: 1.6 })).metti(.05, .32, .80).ruota(0, -.35, 0); metti(guasto); const oro = tinta(C.sole), spento = tinta('#B23A32');
  const t1 = o.appendi(o.targa('Linea di backup', 'pronta a subentrare', { ico: 'nuvola' }), -1.32, 2.92, .1, 2.2), t2 = o.appendi(o.targa('Banda garantita', 'fibra dedicata attiva', { vivo: true, tinta: C.verde, segno: '#FFFFFF' }), 1.36, 2.88, .1, 2.5); o.etichetta('Sede', -1.42, .12, .62, 1.5); o.etichetta('Filiale', 1.42, .12, .50, 1.7);
  const L = o.luce([0, .4, 1], C.sole, 0, 1);
  return (t, { ora }) => {
    const k = t > 4 ? (t - 4) % 12 : 0, giu = t > 4 ? morbido(k, 4, 4.25) * (1 - morbido(k, 8.6, 8.9)) : 0; linea.arriva(posa(t, .9, 2.4)); linea.c = oro.map((v, i) => v + (spento[i] - v) * giu); linea.e = 2 * (1 - giu) + .15 * giu; linea.t[2] = giu > .5 ? 0 : 1.1; r1.arriva(posa(t, 1.6, 2.4)); r2.arriva(posa(t, 2.2, 3)); r1.e = r2.e = .5 + 2.6 * giu;
    guasto.s = giu > .02 ? HERO.molla(giu, 0, 1) * (1 + .08 * Math.sin(ora * 9)) : 0; t1.s = 1 + .10 * giu * (1 + .3 * Math.sin(ora * 5)); L.forza = morbido(t, 1.2, 2.4) * (1 - giu) * 1.3; a.accendi(posa(t, 1.2, 3), ora); b.accendi(posa(t, 2.2, 3.8), ora + 5); nuv.p[1] = 2.46 + Math.sin(ora * .8) * .03; nuv.s = .72 * (1 + .04 * giu * Math.sin(ora * 6));
  };
}, { largo: 4.5, alto: 3.2, mira: [0, 1.42, 0], alza: .20 });
