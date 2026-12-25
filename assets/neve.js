/* Neve sul logo in alto, solo nei giorni di Natale: le date stanno in fondo a sito.js, che carica questo file. Il logo non si tocca: è uno strato a parte, appoggiato sopra, con le stesse misure.
   La neve si posa solo dove c'è una lettera sotto (profilo ricavato dal logo vero), cresce per una decina di secondi e poi resta ferma; i fiocchi continuano piano.
   Passando da una pagina all'altra del sito è già posata.
   Con «riduci movimento» la neve c'è già e niente si muove. */
'use strict';
(() => {
  const logo = document.querySelector('.logo'); if (!logo || logo.querySelector('.neve')) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, NS = 'http://www.w3.org/2000/svg', el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  /* Le lettere: da dove parte la neve, quanto è lungo il tratto, altezza del logo punto per punto. Le punte (puntini e aste): centro, mezza larghezza, appoggio, altezza */
  const TRATTI = [[101.25,49.5,[31.3,24.8,21.7,20.0,19.3,19.1,19.1,19.1,19.1,19.1,19.1,19.1,19.2,19.2,14.3]],[164.5,54.5,[31.3,24.6,21.8,20.1,19.3,19.1,19.1,19.1,19.1,19.1,19.1,19.1,19.3,20.0,21.8,24.6,31.3]],[234,48.2,[31.4,24.6,21.6,20.0,19.2,19.1,19.1,19.1,19.1,19.1,19.2,20.1,21.7,24.7,31.2]],[304.5,54.8,[31.2,24.7,21.9,20.1,19.3,19.1,19.1,19.1,19.1,19.1,19.1,19.1,19.2,20.1,21.8,24.7,31.1]],[367.5,55.2,[31.5,24.8,21.8,20.1,19.3,19.1,19.1,19.1,19.1,19.1,19.1,19.1,19.3,20.2,21.9,19.2,21.1]],[440,37,[65.8,67.7,68.1,68.1,68.1,68.1,68.1,68.1,68.1,68.1,67.4,64.9]]],
    PUNTE = [[36.25,5.2,11.6,7.2],[15.5,4.7,27.6,6.4],[57.25,4.7,27.6,6.4],[90.1,3.9,2.7,6.6],[153.3,4,2.6,7],[293.3,4,2.4,7.2],[433.6,3.9,21.6,6.2],[482.6,3.9,21.4,6.8]];
  let seme = 7; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647, liscio = x => x * x * (3 - 2 * x);
  const velo = el('svg', { viewBox: '0 0 486.5 94', class: 'neve', 'aria-hidden': 'true', focusable: 'false' }), stile = el('style', {}, velo), tinte = el('linearGradient', { id: 'neve-t', x1: 0, y1: 0, x2: 0, y2: 1 }, el('defs', {}, velo));
  stile.textContent = `.neve{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.fiocco{animation:fiocco linear infinite}
@keyframes fiocco{0%{opacity:0;transform:translate(0,0)}12%{opacity:.95}55%{transform:translate(calc(var(--dx)*.9),calc(var(--dy)*.55))}90%{opacity:.95}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
@media (prefers-reduced-motion:reduce){.fiocco{display:none}}`;
  el('stop', { offset: '.35', 'stop-color': '#FFFFFF' }, tinte); el('stop', { offset: '1', 'stop-color': '#D3E1FF' }, tinte);
  const cumuli = TRATTI.map(([x0, l, y]) => {
    const n = y.length - 1, alto = 10.5, f = caso() * 6, g = caso() * 6;
    /* La neve scivola via dai bordi e dove la lettera curva verso il basso, e fa qualche gobba */
    const h = y.map((v, i) => { const u = i / n, bordo = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), .42), pende = Math.abs((y[Math.min(n, i + 1)] - y[Math.max(0, i - 1)]) / (l / n) / 2); return alto * bordo * Math.max(.12, 1 - pende * .75) * (.84 + .16 * Math.sin(u * 7 + f) + .10 * Math.sin(u * 15 + g)); });
    const sotto = y.map((v, i) => v + 1.5 + 1.0 * Math.max(0, Math.sin(i * 1.9 + g)));
    return { x0, l, y, h, sotto, n, da: caso() * .30, ombra: el('path', { fill: '#A8C1F6' }, velo), neve: el('path', { fill: 'url(#neve-t)' }, velo) };
  });
  const punte = PUNTE.map(([x, w, y, h]) => ({ x, w, y, h, da: caso() * .35, ombra: el('path', { fill: '#A8C1F6' }, velo), neve: el('path', { fill: 'url(#neve-t)' }, velo) }));
  const curva = P => { let d = `M${P[0]}`; for (let i = 1; i < P.length - 1; i++) d += `Q${P[i]} ${(P[i][0] + P[i + 1][0]) / 2} ${(P[i][1] + P[i + 1][1]) / 2}`; return d + `L${P[P.length - 1]}`; }, t1 = v => Math.round(v * 10) / 10;
  const posa = k => { for (const c of cumuli) { const q = liscio(Math.min(1, Math.max(0, (k - c.da) / .7))), x = i => t1(c.x0 + c.l * i / c.n), su = c.y.map((v, i) => [x(i), t1(v - c.h[i] * q + .4)]), giu = c.sotto.map((v, i) => [x(i), t1(c.y[i] + (v - c.y[i]) * q)]).reverse(), d = curva([...su, su[su.length - 1]]) + curva([giu[0], ...giu]).replace('M', 'L') + 'Z'; c.neve.setAttribute('d', d); c.ombra.setAttribute('d', d); c.ombra.setAttribute('transform', `translate(0 ${t1(1.1 * q)})`); c.ombra.style.opacity = c.neve.style.opacity = q > .02 ? 1 : 0; }
    for (const { x, w, y, h, da, ombra, neve } of punte) { const q = liscio(Math.min(1, Math.max(0, (k - da) / .65))), a = h * q, b = w * (.7 + .3 * q), d = `M${t1(x - b)} ${t1(y)}C${t1(x - b * 1.12)} ${t1(y - a * .62)} ${t1(x - b * .66)} ${t1(y - a)} ${x} ${t1(y - a)}S${t1(x + b * 1.12)} ${t1(y - a * .62)} ${t1(x + b)} ${t1(y)}Q${t1(x + b * .5)} ${t1(y + 1.6 * q)} ${x} ${t1(y + .3)}T${t1(x - b)} ${t1(y)}Z`; for (const n of [neve, ombra]) { n.setAttribute('d', d); n.style.opacity = q > .02 ? 1 : 0; } ombra.setAttribute('transform', `translate(0 ${t1(1.1 * q)})`); } };
  logo.style.position = 'relative'; logo.append(velo);
  if (quieto) { posa(1); return; }
  /* I fiocchi: cadono e si fermano sulla neve; dove sotto non c'è niente si sciolgono prima della fine della barra */
  const cima = x => { for (const c of cumuli) if (x > c.x0 + 1 && x < c.x0 + c.l - 1) { const i = Math.round((x - c.x0) / c.l * c.n); return c.y[i] - c.h[i] * .7; } for (const p of punte) if (Math.abs(x - p.x) < p.w) return p.y - p.h * .7; return 96; };
  for (let i = 0; i < 16; i++) { const x = 4 + (i + caso() * .8) / 16 * 478, dx = (caso() - .5) * 26, giu = cima(x + dx), tempo = (giu + 28) / (11 + caso() * 7), c = el('circle', { cx: t1(x), cy: -26, r: t1(1.5 + caso() * 1.5), fill: '#FFFFFF', class: 'fiocco' }, velo); c.style.cssText = `--dx:${t1(dx)}px;--dy:${t1(giu + 26)}px;animation-duration:${t1(tempo)}s;animation-delay:${t1(-caso() * tempo)}s`; }
  if (document.referrer.startsWith(location.origin + '/')) { posa(1); return; }
  let da = 0; const DURA = 11000, passo = t => { da ||= t; const k = Math.min(1, (t - da) / DURA); posa(k); if (k < 1 && velo.isConnected) requestAnimationFrame(passo); }; posa(0); requestAnimationFrame(passo);
})();
