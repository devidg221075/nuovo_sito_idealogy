/* Il logo vestito a festa. Il logo vero non si tocca: è uno strato a parte, appoggiato sopra, con le stesse misure (come neve.js, che resta dal 1° dicembre al 6 gennaio).
   Quale festa è lo dice assets/calendario.js; questo file lo carica sito.js solo in quei giorni.
   Per una festa nuova: una riga in VESTITI. Misure del logo: 486.5 x 94; le punte sono il puntino della i (90, 2.7), l'asta della d (153, 2.6), l'asta della l (293, 2.4); le lettere basse cominciano a 19.
   Con «riduci movimento» il vestito c'è ma sta fermo. */
'use strict';
(() => {
  const logo = document.querySelector('.logo'), festa = window.CALENDARIO && CALENDARIO.festa; if (!logo || !festa || logo.querySelector('.festa')) return;
  let seme = 11; const caso = () => (seme = seme * 16807 % 2147483647) / 2147483647, t1 = v => Math.round(v * 10) / 10, TAU = Math.PI * 2, giri = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n)).join('');
  const g = (x, y, dentro, classe = '', stile = '', k = 1) => `<g transform="translate(${t1(x)} ${t1(y)})${k === 1 ? '' : ` scale(${k})`}"><g class="${classe}" style="${stile}">${dentro}</g></g>`, p = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, o = (x, y, r, c, x2 = '') => `<circle cx="${t1(x)}" cy="${t1(y)}" r="${r}" fill="${c}" ${x2}/>`, linea = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

  /* I pezzi: ognuno ha lo zero nel punto dove si appoggia */
  const CUORE = 'M0 0C-3-4-9-7-9-12C-9-16-6-18-4-18C-2-18 0-16 0-14C0-16 2-18 4-18C6-18 9-16 9-12C9-7 3-4 0 0Z';
  const cuore = c => p(CUORE, c) + p('M-6-13C-6-15-5-16-3.5-16', 'none', 'stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"');
  const stella = (r, c) => p('M' + giri(10, i => { const a = i / 10 * TAU - TAU / 4, k = i % 2 ? r * .42 : r; return `${i ? 'L' : ''}${t1(Math.cos(a) * k)} ${t1(Math.sin(a) * k)}`; }) + 'Z', c);
  const fiamma = o(0, -7, 13, 'url(#f-alone)') + g(0, 0, p('M0 0C-4.6-1-5.4-6-2.6-9.6C-1.2-11.4-.4-13.4 0-16C2.4-13.6 5.4-9.6 4.8-5.4C4.4-2 2.4-.2 0 0Z', '#FF9A1F') + p('M0-.6C-2.4-1.2-2.8-4-1.2-6.2C-.6-7-.2-8 0-9.4C1.6-7.6 2.8-5.6 2.4-3.4C2.2-1.8 1.2-.8 0-.6Z', '#FFF0B0'), 'guizza');
  const mimosa = (n, r) => giri(n, i => { const a = i * 2.4, k = Math.sqrt(i / n) * r; return o(Math.cos(a) * k, Math.sin(a) * k * .8, 2.7, ['#FFC928', '#FFD95A', '#F2B200'][i % 3]); });
  const foglia = (x, y, a, c = '#4FA345', k = 1) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0C3-4 9-5 14-1C9 3 3 3 0 0Z" fill="${c}"/>`;
  const margherita = (r, c = '#fff', q = '#FFC928') => giri(9, i => `<ellipse cx="0" cy="${-r * .62}" rx="${r * .24}" ry="${r * .42}" fill="${c}" transform="rotate(${i * 40})"/>`) + o(0, 0, t1(r * .32), q);
  const uovo = (c, d) => `<g>${p('M0 0C-5.6 0-7.4-3.6-7-7.4C-6.6-12-3-17 0-17C3-17 6.6-12 7-7.4C7.4-3.6 5.6 0 0 0Z', c)}${linea('M-6.9-8.4L-4.4-6.4L-2.2-8.4L0-6.4L2.2-8.4L4.4-6.4L6.9-8.4', d, 1.9)}${o(-2, -12.6, 1.3, d)}${o(2.2, -12.2, 1.3, d)}${o(0, -2.6, 1.3, d)}</g>`;
  const pulcino = p('M0 0C-6 0-7.6-3.6-7-7C-6.8-8.6-6-9.6-5-10.4C-5.4-15-2.6-17.4 .6-17.4C4-17.4 6-15 5.8-11.6C7.6-9 7.8-4.6 5.6-2C4.4-.6 2.4 0 0 0Z', '#FFD42E') + p('M5.6-13.4L9.6-12L5.6-10.6Z', '#FF7A1A') + o(2.6, -13.2, 1.1, '#1B1B2A') + p('M-5-7C-2-8.4 1-7 1.4-4.4C-1-2.6-4-3.4-5-7Z', '#F5B700');
  const cappello = (a, b) => p('M-7 0L0-17L7 0Z', a) + p('M-5.4-4L3.2-9L1.4-13.4L-2.6-10.8Z', b) + p('M-1.4 0L6-2.6L7 0Z', b) + o(0, -17, 2.6, '#fff');
  const tricolore = `<g class="bandiera">${['#0B9A48', '#FFFFFF', '#E0232E'].map((c, i) => `<rect x="${i * 10}" y="0" width="10.4" height="17" fill="${c}"/>`).join('')}</g>`;
  const casco = p('M-15 0C-15-10-8-15 0-15C8-15 15-10 15 0Z', '#FFC21A') + p('M-3-15.6C-3-17 3-17 3-15.6L3.6 0H-3.6Z', '#FFD95A') + p('M-18.5 0C-18.5-2.6 18.5-2.6 18.5 0C18.5 2.4 14 2.6 0 2.6C-14 2.6-18.5 2.4-18.5 0Z', '#F2A900');
  const farfalla = c => `<g class="ali">${p('M0-1C-4-10-14-11-14-4.6C-14 .4-6 1.4 0 0C-6 1.6-10 5-7.4 8C-4.6 10.8-.6 5 0 1Z', c)}${o(-9, -5, 1.8, '#fff', 'opacity=".8"')}</g><g transform="scale(-1 1)"><g class="ali">${p('M0-1C-4-10-14-11-14-4.6C-14 .4-6 1.4 0 0C-6 1.6-10 5-7.4 8C-4.6 10.8-.6 5 0 1Z', c)}${o(-9, -5, 1.8, '#fff', 'opacity=".8"')}</g></g>` + linea('M0-4V5', '#3A2140', 1.8);
  const rosa = c => o(0, 0, 6.4, c) + linea('M-3.6 1.4C-4-2.6 0-4.6 2.4-2.6C4.4-.8 2.6 2.4 .4 1.8C-1.2 1.4-1-.8 .4-.8', '#fff', 1.2, 'stroke-opacity=".7"');
  const zucca = `<ellipse cx="-5" cy="-6.6" rx="5.6" ry="6.6" fill="#E8640A"/><ellipse cx="5" cy="-6.6" rx="5.6" ry="6.6" fill="#E8640A"/><ellipse cx="0" cy="-6.8" rx="6" ry="7" fill="#FF7F1E"/>${p('M-1.4-13C-1.6-16 .4-17 2.4-17L2.8-15.2C1.4-15 1.2-14 1.4-13Z', '#4E8A2E')}<g class="luce">${p('M-5.6-6.8L-3-10L-1.2-6.8ZM5.6-6.8L3-10L1.2-6.8ZM-6-4.4L-3.4-3.4L-1.6-4.6L0-3.2L1.6-4.6L3.4-3.4L6-4.4C4.6-1.2 2.4-.6 0-.6C-2.4-.6-4.6-1.2-6-4.4Z', '#FFE27A')}</g>`;
  const pipistrello = `<g class="ali">${p('M0-3C-3-5-5-8-13-7C-10-5-10.4-2.6-10.6 0C-8.4-1.8-6.4-1-5.4 1.4C-4-.6-1.6-.4 0 3Z', '#A98BFF')}</g><g transform="scale(-1 1)"><g class="ali">${p('M0-3C-3-5-5-8-13-7C-10-5-10.4-2.6-10.6 0C-8.4-1.8-6.4-1-5.4 1.4C-4-.6-1.6-.4 0 3Z', '#A98BFF')}</g></g>` + `<ellipse cx="0" cy="-.4" rx="2.4" ry="3.6" fill="#8D6BF0"/>`;
  const ombrellone = linea('M0 0L3-15', '#fff', 1.8) + `<g transform="translate(3 -15) rotate(11)">${p('M-17 3C-15-5-8-9 0-9C8-9 15-5 17 3Z', '#fff')}${p('M-17 3C-15-5-8-9 0-9C-6-6-9-2-9.6 3ZM0-9C-3-5-3.6-1-3.6 3H3.6C3.6-1 3-5 0-9ZM17 3C15-5 8-9 0-9C6-6 9-2 9.6 3Z', '#FF4B4B')}</g>`;
  const occhiali = p('M-21-6.4H21V-3C21 6 16.4 10.6 10.6 10.6C5 10.6 1.8 6.6 1.6-1H-1.6C-1.8 6.6-5 10.6-10.6 10.6C-16.4 10.6-21 6-21-3Z', '#FFC928') + p('M-17.6-3.4H-4.4C-4.4 3.8-6.6 7.4-10.6 7.4C-14.8 7.4-17.6 3.8-17.6-3.4ZM17.6-3.4H4.4C4.4 3.8 6.6 7.4 10.6 7.4C14.8 7.4 17.6 3.8 17.6-3.4Z', '#1A2C66') + linea('M-14.4-.4L-10.4 4M7.6-.4L11.6 4', '#9CC2FF', 2);
  const scoppio = (c, n = 11) => giri(n, i => { const a = i / n * TAU; return `<line x1="${t1(Math.cos(a) * 4)}" y1="${t1(Math.sin(a) * 4)}" x2="${t1(Math.cos(a) * 11)}" y2="${t1(Math.sin(a) * 11)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; });
  const aquilone = p('M0-9L7.4-1L0 0Z', '#FFC21A') + p('M0-9L-7.4-1L0 0Z', '#3D6BFF') + p('M-7.4-1L0 0L0 11Z', '#FFC21A') + p('M7.4-1L0 0L0 11Z', '#3D6BFF');
  const baffi = p('M0 0C-2.6-4.4-9-4.6-12-.4C-13.4 1.4-15.6 1.6-17 .4C-16 5.4-10 7-5.6 5C-3 3.8-1 2.4 0 1.4C1 2.4 3 3.8 5.6 5C10 7 16 5.4 17 .4C15.6 1.6 13.4 1.4 12-.4C9-4.6 2.6-4.4 0 0Z', '#F2C94C');
  const palloncino = c => linea('M0 14C-2 10 2 6 0 1', '#fff', 1, 'stroke-opacity=".7"') + p('M0 1C-6-2-8-7-7.4-11C-6.8-15.6-3.6-18 0-18C3.6-18 6.8-15.6 7.4-11C8-7 6-2 0 1Z', c) + p('M-4-12C-3.8-14-2.6-15.2-1.2-15.4', 'none', 'stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"');
  /* Cose che cadono o salgono piano intorno alle lettere */
  const vola = (n, disegno, su = false, da = 6, a = 478, lento = 9) => giri(n, i => { const x = da + (i + caso() * .8) / n * (a - da), t = t1(lento * (.8 + caso() * .6)); return g(x, su ? 40 : -16, disegno(i), su ? 'sale' : 'cade', `--dx:${t1((caso() - .5) * 34)}px;--gira:${Math.round((caso() - .5) * 560)}deg;animation-duration:${t}s;animation-delay:${t1(-caso() * t)}s`); });
  const COR = ['#FF3B4E', '#FFC928', '#21C064', '#2FB6FF', '#A55BFF', '#FF7AB8'], coriandoli = n => vola(n, i => `<rect x="-2.4" y="-1.5" width="4.8" height="3" rx=".6" fill="${COR[i % 6]}"/>`, false, 6, 478, 7);
  const prato = giri(46, i => { const zone = [[104, 146], [168, 214], [238, 278], [308, 354], [371, 416], [443, 474]], z = zone[i % 6], x = z[0] + (Math.floor(i / 6) + caso() * .8) / 8 * (z[1] - z[0]), h = 3.4 + caso() * 4; return linea(`M${t1(x)} 19.6Q${t1(x + 1)} ${t1(19 - h * .6)} ${t1(x + (caso() - .5) * 5)} ${t1(19 - h)}`, ['#4FA345', '#6CC04A', '#3B8A3A'][i % 3], 1.8); });
  const filante = (x, y, l, c, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${linea('M0 0' + giri(l, () => 'q4.2-5.6 8.4 0t8.4 0'), c, 2.6)}</g>`;
  const FIAMME = g(90.1, 3.4, fiamma, '', '', .62) + g(153.3, 3, fiamma, '', '', .84) + g(293.3, 3, fiamma, '', '', .84);

  const VESTITI = {
    carnevale: () => filante(158, 12, 7, '#FF3B8D', -3) + filante(300, 8, 7, '#2FD0E0', 3) + g(153.3, 4.4, cappello('#A55BFF', '#FFC928'), 'dondola') + g(293.3, 4.2, cappello('#21C064', '#FF5A3C'), 'dondola', 'animation-delay:-1.3s') + coriandoli(22),
    sanvalentino: () => g(90.1, 12.6, cuore('#FF2F4F'), 'batte', '', .98) + g(332, 53, cuore('#FF2F4F'), 'batte', 'animation-delay:-.5s', 1.12) + vola(13, i => `<g transform="scale(${[.34, .46, .28][i % 3]})">${cuore(['#FF5D78', '#FF9FB2', '#FF2F4F'][i % 3])}</g>`, true),
    conforto: () => FIAMME + vola(9, () => o(0, 0, 1.4, '#FFD98A'), true, 60, 478, 13),
    donna: () => foglia(90, 9, -28) + foglia(90, 9, 198) + g(90.1, 6, mimosa(16, 8)) + linea('M293 5C304-3 318 1 326 12', '#5BA84E', 2) + foglia(306, 0, 34, '#5BA84E', .8) + g(300, 3, mimosa(9, 6)) + g(314, 4, mimosa(12, 7)) + g(326, 12, mimosa(14, 7.4)) + vola(9, i => o(0, 0, 2, ['#FFC928', '#FFD95A', '#F2B200'][i % 3]), false),
    papa: () => linea('M293.5 5C318 20 336 18 351 12', '#fff', 1.1, 'stroke-opacity=".75"') + g(358, 8, aquilone + linea('M0 11C3 16 9 12 12 17S20 16 23 20', '#fff', 1.1), 'dondola largo', '', 1) + g(332, 44, baffi, '', '', .98),
    pasqua: () => [[122, '#FF5C8A', '#fff'], [138, '#2FB6C9', '#fff'], [183, '#FFC21A', '#FF5C3A'], [200, '#8A4DF0', '#FFD95A'], [252, '#3DB85A', '#fff'], [385, '#FF7A2E', '#fff'], [402, '#FF5C8A', '#FFE27A']].map(([x, c, d], i) => g(x, 20.2, uovo(c, d), 'dondola', `animation-delay:${-i * .7}s`)).join('') + g(332, 20.4, pulcino, 'saltella', '', 1.08) + g(90.1, 7, margherita(9)),
    pasquetta: () => prato + g(90.1, 7, margherita(10), 'gira') + g(128, 13, margherita(6)) + g(262, 13, margherita(6)) + g(398, 12, margherita(6.4)) + g(188, 13, margherita(5, '#FFB3C8')) + g(302, 19, p('M-8 0C-8-7-4-10 0-10C4-10 8-7 8 0Z', '#F0303A') + p('M8 0C8-4 9-6 11-6C13.4-6 13.6-1.6 12 0Z', '#17131F') + linea('M0-10V0', '#17131F', 1.2) + o(-4, -4, 1.3, '#17131F') + o(3.6, -3, 1.3, '#17131F') + o(2.6, -7, 1.1, '#17131F'), 'passeggia'),
    aprile25: () => g(296, 1, tricolore) + g(90.1, 7, giri(5, i => `<ellipse cx="0" cy="-5" rx="4.6" ry="5" fill="${i % 2 ? '#F0303A' : '#D81E2C'}" transform="rotate(${i * 72})"/>`) + o(0, 0, 2.6, '#1A1420')) + vola(7, i => `<ellipse rx="3" ry="1.9" fill="${['#E0232E', '#fff', '#0B9A48'][i % 3]}"/>`, false),
    giugno2: () => g(156, 1, tricolore) + g(296, 1, tricolore) + g(90.1, 7, o(0, 0, 9, '#E0232E') + o(0, 0, 6, '#fff') + o(0, 0, 3.2, '#0B9A48')) + coriandoliTre(),
    maggio1: () => g(332, 20, casco) + g(90.1, 7, `<g class="gira">${giri(8, i => `<rect x="-1.9" y="-10" width="3.8" height="5" rx="1" fill="#C9D3E8" transform="rotate(${i * 45})"/>`)}${o(0, 0, 7, '#C9D3E8')}${o(0, 0, 3, '#0A1130')}</g>`) + g(390, 13, margherita(6, '#FF5C6A')) + g(402, 15, margherita(5, '#FF5C6A')),
    mamma: () => g(90.1, 7, rosa('#FF4F86')) + foglia(96, 9, 20) + g(188, 14, rosa('#FF7FA8'), '', '', .9) + g(202, 16, rosa('#FF4F86'), '', '', .75) + foglia(207, 18, 8, '#4FA345', .7) + g(398, 15, rosa('#FF4F86'), '', '', .85) + foglia(392, 17, 172, '#4FA345', .7) + g(293.3, -1, farfalla('#FFB02E'), 'dondola largo', '', .84) + vola(8, i => `<ellipse rx="3" ry="1.9" fill="${['#FF8FB3', '#FFC4D6'][i % 2]}"/>`, false),
    sandonato: () => g(153.3, 3, fiamma, '', '', .84) + g(226, 9, scoppio('#FFC928'), 'scoppia') + g(362, 7, scoppio('#FF6A8A'), 'scoppia', 'animation-delay:-1.2s') + g(258, 11, scoppio('#6FC3FF', 9), 'scoppia', 'animation-delay:-2.1s', .8) + g(420, 10, scoppio('#8FE388', 9), 'scoppia', 'animation-delay:-.6s', .8),
    ferragosto: () => g(90.1, 7, `<g class="gira">${giri(10, i => `<rect x="-1.3" y="-14" width="2.6" height="4.6" rx="1.3" fill="#FFC928" transform="rotate(${i * 36})"/>`)}</g>` + o(0, 0, 7.6, '#FFC928')) + g(256, 20, ombrellone, 'dondola') + g(332, 42, occhiali, '', '', .98) + `<g class="onde">${linea('M100 76' + giri(9, () => 'q5-5 10 0t10 0'), '#2FD0E0', 2.4)}</g>`,
    halloween: () => g(90.1, 14.4, zucca, '', '', .98) + g(226, 9, pipistrello, 'svolazza') + g(372, 8, pipistrello, 'svolazza', 'animation-delay:-2.4s', .84) + g(332, 20.4, p('M-7 0V-9C-7-14-4-17 0-17C4-17 7-14 7-9V0L4.6-2.4L2.4 0L0-2.4L-2.4 0L-4.6-2.4Z', '#fff') + o(-2.6, -10, 1.4, '#17131F') + o(2.6, -10, 1.4, '#17131F') + `<ellipse cx="0" cy="-6" rx="1.5" ry="2" fill="#17131F"/>`, 'saltella'),
    ognissanti: () => FIAMME + g(190, 14, margherita(7, '#FFE9A8', '#E8B53A')) + g(200, 16, margherita(5.4, '#fff', '#E8B53A')) + g(392, 14, margherita(7, '#fff', '#E8B53A')) + g(402, 16, margherita(5.4, '#FFE9A8', '#E8B53A')),
    immacolata: () => giri(12, i => { const u = i / 11, x = 166 + u * 114, y = 15 - Math.sin(u * Math.PI) * 11; return g(x, y, stella(5.2, '#FFD95A'), 'brilla', `animation-delay:${t1(-i * .37)}s`); }),
    /* Capodanno: la neve resta (neve.js), qui ci sono i fuochi sopra le lettere e i coriandoli d'oro */
    capodanno: () => [[126, 4, '#FFC928', 11, 0, 1], [192, 2, '#6FC3FF', 9, 1.1, .86], [258, 5, '#FF6A8A', 10, 2.0, .9], [330, 3, '#FFC928', 11, .6, .95], [392, 4, '#8FE388', 9, 1.6, .86], [456, 7, '#fff', 9, 2.5, .8]].map(([x, y, c, n, r, k]) => g(x, y, scoppio(c, n), 'scoppia', `animation-delay:${-r}s`, k)).join('') + vola(16, i => `<rect x="-2.2" y="-1.4" width="4.4" height="2.8" rx=".6" fill="${['#FFC928', '#FFE9A8', '#fff'][i % 3]}"/>`, false, 6, 478, 7),
    compleanno: () => g(90.1, 6, cappello('#FF3B8D', '#FFC928'), 'dondola') + g(170, 6, palloncino('#FF3B4E'), 'dondola largo', '', .9) + g(186, 9, palloncino('#FFC928'), 'dondola largo', 'animation-delay:-1s', .9) + g(306, 5, palloncino('#2FB6FF'), 'dondola largo', 'animation-delay:-2s', .9) + g(322, 8, palloncino('#21C064'), 'dondola largo', 'animation-delay:-.4s', .9) + coriandoli(20)
  };
  function coriandoliTre() { return vola(14, i => `<rect x="-2.4" y="-1.5" width="4.8" height="3" rx=".6" fill="${['#0B9A48', '#fff', '#E0232E'][i % 3]}"/>`, false, 6, 478, 7); }

  const fai = VESTITI[festa.nome]; if (!fai) return;
  const velo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 486.5 94', class: 'festa', 'aria-hidden': 'true', focusable: 'false' })) velo.setAttribute(k, v);
  velo.innerHTML = `<style>
.festa{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;animation:festa-entra 1s ease-out}
.festa g[class]{transform-box:fill-box}
@keyframes festa-entra{from{opacity:0}}
.festa .cade{animation:festa-cade linear infinite}.festa .sale{animation:festa-sale linear infinite}
@keyframes festa-cade{0%{opacity:0;transform:translate(0,0)}12%,72%{opacity:1}100%{opacity:0;transform:translate(var(--dx),108px) rotate(var(--gira))}}
@keyframes festa-sale{0%{opacity:0;transform:translate(0,0)}20%,60%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-62px)}}
.festa .batte{transform-origin:50% 60%;animation:festa-batte 1.5s ease-in-out infinite}
@keyframes festa-batte{0%,40%,100%{transform:scale(1)}14%{transform:scale(1.14)}26%{transform:scale(1.04)}32%{transform:scale(1.12)}}
.festa .guizza{transform-origin:50% 100%;animation:festa-guizza 1.7s ease-in-out infinite}
@keyframes festa-guizza{0%,100%{transform:scale(1,1) rotate(0)}30%{transform:scale(.93,1.07) rotate(-3deg)}65%{transform:scale(1.05,.95) rotate(3deg)}}
.festa .dondola{transform-origin:50% 100%;animation:festa-dondola 3.6s ease-in-out infinite}.festa .largo{animation-duration:5s}
@keyframes festa-dondola{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
.festa .saltella{animation:festa-salta 2.6s ease-in-out infinite}
@keyframes festa-salta{0%,60%,100%{transform:translateY(0)}72%{transform:translateY(-4px)}84%{transform:translateY(0)}90%{transform:translateY(-1.6px)}}
.festa .gira{transform-origin:50% 50%;animation:festa-gira 16s linear infinite}@keyframes festa-gira{to{transform:rotate(360deg)}}
.festa .ali{transform-origin:100% 50%;animation:festa-ali .5s ease-in-out infinite alternate}@keyframes festa-ali{to{transform:scaleX(.45)}}
.festa .svolazza{animation:festa-svolazza 7s ease-in-out infinite}@keyframes festa-svolazza{0%,100%{transform:translate(0,0)}30%{transform:translate(20px,-5px)}65%{transform:translate(-14px,5px)}}
.festa .passeggia{animation:festa-passeggia 14s ease-in-out infinite alternate}@keyframes festa-passeggia{0%,10%{transform:translateX(8px)}90%,100%{transform:translateX(42px)}}
.festa .scoppia{transform-origin:50% 50%;animation:festa-scoppia 3s ease-out infinite}@keyframes festa-scoppia{0%{opacity:0;transform:scale(.1)}16%{opacity:1}55%{opacity:.9;transform:scale(1)}80%,100%{opacity:0;transform:scale(1.12) translateY(3px)}}
.festa .brilla{transform-origin:50% 50%;animation:festa-brilla 2.8s ease-in-out infinite}@keyframes festa-brilla{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(.8)}}
.festa .luce{animation:festa-luce 2.2s ease-in-out infinite}@keyframes festa-luce{50%{opacity:.6}}
.festa .onde{animation:festa-onde 3.2s ease-in-out infinite}@keyframes festa-onde{50%{transform:translateX(6px)}}
.festa .bandiera{transform-origin:0 50%;animation:festa-bandiera 1.8s ease-in-out infinite}@keyframes festa-bandiera{0%,100%{transform:skewY(-5deg) scaleX(1)}50%{transform:skewY(6deg) scaleX(.93)}}
@media (prefers-reduced-motion:reduce){.festa,.festa *{animation:none!important}.festa .cade,.festa .sale{display:none}}
</style><defs><radialGradient id="f-alone"><stop offset="0" stop-color="#FFC24A" stop-opacity=".6"/><stop offset="1" stop-color="#FFC24A" stop-opacity="0"/></radialGradient></defs>${fai()}`;
  logo.style.position = 'relative'; logo.append(velo);
})();
