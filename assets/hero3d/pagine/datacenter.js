/* Datacenter: gli armadi si accendono uno dopo l'altro, i dati salgono nella nuvola e lo scudo chiude il lucchetto. */
'use strict';
HERO.scene.datacenter = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, morbido, lim, molla } = HERO;
  const racks = [[-1.42, -.45, .16], [-.38, -.62, .04], [.66, -.62, -.08]].map(([x, z, r], i) => { const g = o.rack(10).metti(x, 0, z).ruota(0, r, 0).nasce(.1 + i * .22, .9, [0, -1.2, 0]); metti(g); return g; });
  const nuv = gruppo(o.nuvola(.82, '#F3F5FF')).metti(1.42, 2.62, -.35).ruota(0, -.3, 0).nasce(.8, 1, [0, .4, 0]); metti(nuv);
  const vie = racks.map((_, i) => HERO.curva([[-1.42 + i * 1.04, 2.14, -.45], [-1.3 + i * 1.05, 2.62 + i * .06, -.45], [.35 + i * .22, 2.92 - i * .06, -.4], [1.05, 2.66, -.35]], 10)), fili = vie.map((v, i) => { const f = o.filo(v, i === 1 ? C.sole : C.chiaro, { r: .014, liscio: false, ogni: .8, vel: .8, fase: i * .3 }); metti(f); return f; });
  const cubi = Array.from({ length: 9 }, (_, i) => { const b = o.box(.11, .11, .11, i % 3 === 1 ? C.sole : '#8FA6FF', { sm: .025, e: .5 }); metti(b); return b; });
  const scu = new o.Nodo({ s: .86 }).metti(1.36, .86, .62).ruota(0, -.42, 0).nasce(1.5, .9, [0, -.3, .4]), luc = o.lucchetto(.98).metti(0, -.06, .23); scu.mette(o.scudo(1.4), luc); metti(scu);
  const bat = gruppo(o.lastra(.56, .92, .30, .08, '#F3F5FF', { r: .35 }).metti(0, .46, 0), o.lastra(.40, .30, .03, .04, C.nero).metti(0, .66, .155)).metti(-1.72, 0, .72).ruota(0, .02, 0).nasce(1.1), carica = [0, 1, 2, 3].map(i => { const n = o.lastra(.065, .20, .02, .015, C.verde, { e: 1.4 }).metti(-.12 + i * .08, .66, .172); bat.mette(n); return n; }); bat.mette(o.bollo('fulmine', C.sole, C.notte, .13).metti(0, .28, .16)); metti(bat, o.nome('Energia').metti(-1.66, .11, 1.08).ruota(-.2, -.3, 0).nasce(1.7));
  const t1 = o.targa('Backup completato', 'copia nella nuvola', { vivo: true, tinta: C.verde, segno: '#FFFFFF', ico: 'ok' }).metti(-1.02, 2.72, .1).ruota(0, -.32, 0).nasce(2.6), t2 = o.targa('Dati in Italia', 'monitoraggio 24/7', { ico: 'pin' }).metti(-.22, .36, .98).ruota(0, -.32, 0).nasce(2.9); metti(t1, t2); const L = o.luce([-.4, 1.1, .5], C.blu, 0, .9);
  return (t, { ora }) => {
    racks.forEach((g, i) => { g.vivi(ora + i); const k = morbido(t, .8 + i * .3, 1.6 + i * .3); g.led.forEach((l, j) => { if (k < 1 && j / g.led.length > k) l.e = 0; }); }); fili.forEach((f, i) => f.arriva(posa(t, 1.5 + i * .2, 2.5 + i * .2)));
    cubi.forEach((b, i) => { const k = (ora * .20 + i / 9) % 1; b.visto = t > 2.3; b.p = HERO.su(vie[i % 3], k); b.r = [ora + i, ora * 1.3 + i, 0]; b.s = morbido(k, 0, .1) * (1 - morbido(k, .9, 1)); }); nuv.s = 1 + .025 * Math.sin(ora * 2.4); nuv.p[1] = 2.62 + Math.sin(ora * .8) * .035;
    const ch = molla(t, 2.3, 2.8); luc.arco.p[1] = .12 * (1 - ch); luc.arco.r[1] = (1 - lim(ch)) * .5; scu.p[1] = .86 + Math.sin(ora * .9) * .03; scu.r[1] = -.42 + Math.sin(ora * .5) * .14; carica.forEach((n, i) => n.e = (ora * 1.1 % 5) > i ? 1.5 : .12); L.forza = morbido(t, .8, 2) * 1.4; o.galleggia(t1, ora, 0); o.galleggia(t2, ora, 1);
  };
}, { largo: 4.2, alto: 3.2, mira: [0, 1.42, 0], alza: .20 });
