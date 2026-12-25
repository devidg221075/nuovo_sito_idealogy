/* Cambio operatore: lo 0575 salta dal vecchio telefono al nuovo, una cifra alla volta. Prima si accende il codice sulla fattura, alla fine squilla il telefono Idealogy. */
'use strict';
HERO.scene.passaggio = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, molla, morbido, tra } = HERO, GRIGIO = '#8E97B8';
  const pedana = (x, z, c, bordo) => gruppo(o.cil(1.02, .14, c, { sm: .05, r: .6 }).metti(0, .07, 0), o.toro(1.0, .018, bordo, { e: .5 }).metti(0, .145, 0).ruota(Math.PI / 2, 0, 0)).metti(x, 0, z);
  const PA = [-1.22, 0, .10], PB = [1.24, 0, .10], base = [pedana(PA[0], PA[2], '#2A3360', '#5A6590').nasce(.05, .8, [0, -.5, 0]), pedana(PB[0], PB[2], '#22358F', C.sole).nasce(.2, .8, [0, -.5, 0])]; metti(...base);
  const vecchio = new o.Nodo({ s: .92 }).mette(o.telefono(o.immagine(.8, .34, (x, w, h) => { o.testo(x, 'Vecchia linea', 22, h / 2, 29, 600, '#AEB7D6'); }), GRIGIO)).metti(PA[0], .14, PA[2]).ruota(0, .16, 0).nasce(.25, .8, [0, .5, 0]);
  const tel = o.telefono(o.immagine(.8, .34, (x, w, h) => { o.testo(x, 'Stesso numero', 20, 38, 28, 700, '#fff'); o.testo(x, 'linea attiva', 20, 80, 27, 600, C.sole); })), nuovo = new o.Nodo({ s: .92 }).mette(tel).metti(PB[0], .14, PB[2]).ruota(0, -.22, 0).nasce(.4, .8, [0, .5, 0]); metti(vecchio, nuovo);
  /* La fattura, con il codice da leggere */
  const cod = o.immagine(1.02, .20, (x, w, h) => { o.tondo(x, 0, 0, w, h, 14, C.sole); o.testo(x, 'ABC 0575… 001 K', w / 2, h / 2, 34, 800, C.notte, 'center'); }), carta = gruppo(o.stampa(1.24, 1.42, .04, .05, '#F3F5FF', (x, w, h) => { o.testo(x, 'FATTURA', 34, 56, 38, 800, C.blu); for (let i = 0; i < 4; i++) o.tondo(x, 34, 96 + i * 30, [230, 300, 180, 270][i], 11, 5, '#B9C4EA'); o.testo(x, 'Codice di migrazione', 34, 254, 27, 700, C.nero); o.tondo(x, 34, 384, 210, 11, 5, '#B9C4EA'); o.tondo(x, 34, 414, 150, 11, 5, '#B9C4EA'); }, { e: .14 })), riga = o.schermo(1.02, .20, .05, .04, C.sole, cod, { e: .2 }).metti(0, -.20, .035); carta.mette(riga); carta.metti(-1.52, 2.02, -.70).ruota(-.04, .10, .05).nasce(.6, .9, [0, -.7, 0]); metti(carta);
  const simbolo = o.simbolo(.30, { e: .7 }).metti(1.36, 2.22, -.55).nasce(.9); metti(simbolo);
  const via = HERO.curva([[-1.22, 1.16, .30], [-.80, 1.86, .34], [0, 2.18, .36], [.80, 1.86, .34], [1.24, 1.16, .30]], 14), ponte = o.filo(via, C.sole, { r: .014, liscio: false, ogni: .5, vel: .7, e: 1.5 }); metti(ponte);
  /* Le cifre del prefisso: partono in fila sul vecchio telefono e arrivano in fila sul nuovo */
  const cifre = [0, 5, 7, 5].map((n, i) => { const g = o.cifra(n, .50, C.sole, { e: .28 }); g.i = i; g.senzaSpecchio = false; metti(g); return g; }), fila = (P, i) => [P[0] - .54 + i * .36, 1.34, .56];
  const t1 = o.appendi(o.targa('Numero portato', 'è sempre il tuo', { vivo: true, tinta: C.verde, segno: '#FFFFFF' }), 1.04, 3.02, .1, 2.4), anelli = o.cerchi(3, .9, C.sole, .012).metti(PB[0], 1.0, .1).ruota(0, -.3, 0); metti(anelli);
  o.etichetta('Vecchio operatore', PA[0], .10, 1.32, 1.3); o.etichetta('Idealogy', PB[0], .10, 1.32, 1.5); const L = o.luce([PB[0], 1.2, 1], C.sole, 0, 1.2);
  return (t, { ora, giro }) => {
    /* Undici secondi: il codice si accende, le cifre saltano, il telefono squilla, poi si ricomincia */
    const c = t < 1.6 ? 0 : (t - 1.6) % 11, via_ = morbido(c, 9.9, 10.5), rinasce = morbido(c, 10.5, 11); riga.e = .18 + .75 * morbido(c, .2, .6) * (1 - morbido(c, 2.4, 3)); riga.s = 1 + .06 * Math.sin(Math.min(1, Math.max(0, c - .2) / .6) * Math.PI); carta.p[1] = 2.02 + Math.sin(ora * .9) * .03;
    let arrivate = 0; for (const g of cifre) {
      const k = morbido(c, 1.3 + (3 - g.i) * .42, 2.5 + (3 - g.i) * .42), a = fila(PA, g.i), b = fila(PB, g.i), torna = c > 10.5, u = torna ? 0 : k; arrivate += k > .99; const nata = t < 1.6 ? molla(t, .9 + g.i * .1, 1.5 + g.i * .1) : 1;
      g.p = [tra(a[0], b[0], u), tra(a[1], b[1], u) + Math.sin(u * Math.PI) * 1.12 + Math.abs(Math.sin(ora * 1.6 + g.i * .5)) * .025, a[2] + Math.sin(u * Math.PI) * .1]; g.r = [0, Math.sin(ora * .9 + g.i) * .16 + (u > 0 && u < 1 ? u * 6.283 : 0), Math.sin(u * Math.PI) * -.25]; g.s = Math.max(.001, nata * (torna ? molla(rinasce, 0, 1) : 1 - via_)) * (1 + .10 * Math.sin(u * Math.PI));
      for (const f of g.figli) f.e = .22 + .5 * Math.sin(u * Math.PI);
    }
    const fatto = morbido(c, 3.9, 4.1) * (1 - morbido(c, 9.6, 10)), sq = c > 4 && c < 5.6 ? 1 : 0; ponte.arriva(posa(t, 1.2, 2.2)); ponte.e = .7 + 1.8 * morbido(c, 1.2, 1.6) * (1 - morbido(c, 3.8, 4.4)); tel.schermo.e = .10 + 1.1 * fatto; anelli.vivi(ora * 1.5, sq); tel.cornetta.r = [0, 0, sq * Math.sin(ora * 52) * .04]; tel.cornetta.p[2] = .20 + sq * Math.abs(Math.sin(ora * 40)) * .012;
    L.forza = fatto * 1.5; t1.s = .88 + .12 * molla(fatto, 0, 1); simbolo.r[1] = giro + Math.sin(ora * .8) * .45; simbolo.p[1] = 2.22 + Math.sin(ora * 1.1) * .03;
  };
}, { largo: 4.5, alto: 3.35, mira: [0, 1.46, 0], alza: .20, giro: -.10, dondola: .12 });
