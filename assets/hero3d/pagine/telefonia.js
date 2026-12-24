/* Telefonia VoIP: il telefono squilla, la cornetta si alza e la voce esce in alta definizione verso cellulare, fax e numero verde. */
'use strict';
HERO.scene.telefonia = gl => HERO.officina(gl, o => {
  const { C, metti, gruppo } = o, { posa, molla, morbido } = HERO;
  const tel = o.telefono(o.immagine(.80, .34, (x, w, h) => { o.testo(x, 'Chiamata HD', 22, 38, 27, 700, '#fff'); o.testo(x, '0575 403643', 22, 78, 25, 500, '#9FB6FF'); for (let i = 0; i < 7; i++) o.tondo(x, w - 74 + i * 9, h / 2 - [6, 14, 22, 12, 26, 15, 7][i], 5, [12, 28, 44, 24, 52, 30, 14][i], 3, i % 2 ? C.sole : '#7F98F5'); }));
  const base = new o.Nodo({ s: 1.28 }).mette(tel).metti(-.05, 0, .42).ruota(0, -.16, 0).nasce(.1, .9, [0, .5, 0]); metti(base); const corn = tel.cornetta, anelli = o.cerchi(3, 1.1, C.sole, .012).metti(-.62, 1.15, .35).ruota(0, -.35, 0), voce = o.onda(17, { passo: .092, alto: .62 }).metti(.30, 1.62, .05).ruota(0, -.34, 0).nasce(2.3, .8); metti(anelli, voce);
  const cel = gruppo(o.cellulare(o.immagine(.59, 1.27, (x, w, h) => { x.fillStyle = '#122066'; x.fillRect(0, 0, w, h); o.testo(x, 'In arrivo', w / 2, 92, 25, 500, '#AFC0FF', 'center'); o.testo(x, 'Ufficio', w / 2, 128, 34, 700, '#fff', 'center'); x.fillStyle = '#3D6BF5'; x.beginPath(); x.arc(w / 2, 214, 44, 0, 7); x.fill(); o.icona(x, 'persona', w / 2, 214, 50, '#fff', 2.2); for (const [X, c] of [[58, '#D9402F'], [w - 58, C.verde]]) { x.fillStyle = c; x.beginPath(); x.arc(X, h - 78, 30, 0, 7); x.fill(); o.icona(x, 'tel', X, h - 78, 32, '#fff', 2.2); } }))).metti(1.50, 0, -.35).ruota(0, -.42, 0).nasce(.8); metti(cel);
  /* Fax virtuale: il foglio esce e diventa un file */
  const fax = o.stampa(.62, .82, .03, .04, '#F3F5FF', (x, w, h) => { o.testo(x, 'FAX', 26, 44, 34, 800, C.blu); for (let i = 0; i < 6; i++) o.tondo(x, 26, 84 + i * 27, [150, 120, 146, 96, 140, 80][i], 10, 5, '#B9C4EA'); }, { e: .14 }).metti(-1.62, 1.34, -.45).ruota(0, -.18, .06).nasce(1.2, .9, [0, -.9, 0]); metti(fax);
  const verde = new o.Nodo({ s: .52 }).mette(o.cifra(8, 1, C.verde).metti(-.78, 0, 0), o.cifra(0, 1, C.verde), o.cifra(0, 1, C.verde).metti(.76, 0, 0)).metti(.98, 2.42, -.45).ruota(0, -.36, 0).nasce(1.4); metti(verde);
  const fili = [[[-.55, .9, .1], [-1.2, 1.05, .1], [-1.55, .92, -.35]], [[.35, .85, .1], [.95, 1.35, -.2], [1.35, 1.12, -.3]], [[.10, .95, 0], [.35, 1.75, -.35], [.70, 2.12, -.45]]].map((v, i) => { const f = o.filo(v, [C.chiaro, C.sole, '#5FD38C'][i], { r: .014, vel: .8, ogni: .9, fase: i * .3 }); metti(f); return f; });
  const t1 = o.targa('Numero portato', 'linea attiva', { vivo: true, tinta: C.verde, segno: '#FFFFFF' }).metti(1.22, .32, 1.0).ruota(0, -.34, 0).nasce(2.9), t2 = o.targa('Selezione passante', 'diretta per Amministrazione', { ico: 'persona', tinta: C.sole, segno: C.notte }).metti(-1.02, 2.62, -.1).ruota(0, -.34, 0).nasce(2.6); metti(t1, t2, o.nome('Fax virtuale').metti(-1.62, .78, -.35).ruota(0, -.3, 0).nasce(1.8), o.nome('Numero verde').metti(1.0, 1.96, -.38).ruota(0, -.34, 0).nasce(1.9));
  return (t, { ora }) => {
    /* Squilla per un secondo e mezzo, poi si risponde; ogni undici secondi ricomincia */
    const c = t < 1 ? -1 : (t - 1) % 11, sq = c > 0 && c < 1.4 ? Math.min(1, c * 5) : 0, su = c < 0 ? 0 : posa(c, 1.4, 2.2) * (1 - morbido(c, 10, 10.7));
    corn.p = [-.50 - su * .06, su * .10, .20 + su * .46 + sq * Math.abs(Math.sin(ora * 40)) * .012]; corn.r = [0, su * .5, sq * Math.sin(ora * 52) * .035 + su * (.30 + Math.sin(ora * 1.3) * .03)];
    anelli.vivi(ora * 1.5, sq); voce.vivi(ora, .12 + su * .88); tel.schermo.e = .9 + sq * .5 * (Math.sin(ora * 18) > 0); fili.forEach((f, i) => f.arriva(posa(t, 1.7 + i * .25, 2.8 + i * .25)));
    fax.p[1] = 1.34 + Math.sin(ora * .9) * .04; fax.r[2] = .06 + Math.sin(ora * .7) * .03; verde.p[1] = 2.42 + Math.sin(ora * 1.1) * .04; cel.r[2] = sq * Math.sin(ora * 46) * .02; o.galleggia(t1, ora, 0); o.galleggia(t2, ora, 1);
  };
}, { largo: 4.1, alto: 3.1, mira: [0, 1.36, 0], alza: .27 });
