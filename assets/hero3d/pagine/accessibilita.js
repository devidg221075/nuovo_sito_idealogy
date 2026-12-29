/* Accessibilità: la persona con le braccia aperte dentro il cerchio, e le scelte del pannello intorno. */
'use strict';
HERO.scene.accessibilita = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa } = HERO, tutto = gruppo().metti(0, 1.62, 0), g = gruppo(tutto).nasce(.05, 1, [0, .6, 0]); metti(g);
  const cerchio = (r, n = 90) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
  tutto.mette(o.estrudi(cerchio(1.22), .16, '#3D6BF5', { sm: .05, r: .35 }), o.estrudi(cerchio(1.08), .22, '#1A2350', { sm: .04, r: .5 }));
  /* Testa, braccia, busto e gambe: davanti e dietro, così si riconosce anche mentre gira */
  for (const l of [1, -1]) {
    const z = l * .19, oro = '#F2C94C', asta = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); tutto.mette(o.cil(r, l, oro, { r: .3 }).ruota(0, 0, Math.atan2(-dx, dy)).metti((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z)); for (const q of [a, b]) tutto.mette(o.sfera(r, oro, { r: .3 }).metti(q[0], q[1], z)); };
    tutto.mette(o.sfera(.17, oro, { r: .3 }).metti(0, .66, z));
    asta([-.62, .34], [0, .20], .085); asta([.62, .34], [0, .20], .085); asta([0, .20], [0, -.20], .11); asta([0, -.20], [-.30, -.74], .09); asta([0, -.20], [.30, -.74], .09);
  }
  o.appendi(o.targa('Testo più grande', 'fino al 160%', { vivo: true, tinta: C.verde, segno: '#FFFFFF' }), 1.12, 2.86, .2, 1.4); o.appendi(o.targa('Scegli tu', 'e resta sul tuo dispositivo', { ico: 'scudo' }), -1.05, .52, .8, 1.8);
  return (t, { ora, mouse }) => { tutto.p[1] = 1.62 + Math.sin(ora * .9) * .04; tutto.r = [Math.sin(ora * .6) * .05, Math.sin(ora * .5) * .38 + mouse[0] * .3 + (1 - posa(t, 0, 1.6)) * 3.2, 0]; };
}, { largo: 3.7, alto: 3.1, mira: [0, 1.5, 0], alza: .13, giro: -.12 });
