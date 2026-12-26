/* Il calendario delle feste: è l'UNICO posto con le date. Lo leggono la prima slide della home (scritta sotto la slide e scena 3D) e il logo (logo-festa.js e neve.js).
   Tutto si calcola con l'ora italiana e si ripete ogni anno da solo; Pasqua e le feste che si spostano sono calcolate.
   Per aggiungere una festa: una riga qui, la scena in assets/hero3d/feste/nome.js, il colore in sito.css ([data-festa=nome]) e il vestito del logo in logo-festa.js.
   Per vederle in ogni momento, nell'indirizzo: ?festa=nome (?festa=no per toglierla), oppure ?giorno=2027-03-28 per vedere il sito com'è quel giorno.
   Valgono ancora ?natale, ?natale=anno, ?natale=befana, ?natale=no e ?stagione=primavera (estate, autunno, inverno, no). */
'use strict';
window.CALENDARIO = (() => {
  const giorno = (a, m, g) => new Date(Date.UTC(a, m - 1, g)).toISOString().slice(0, 10), piu = (d, n) => giorno(+d.slice(0, 4), +d.slice(5, 7), +d.slice(8) + n), settimana = d => new Date(d + 'T00:00Z').getUTCDay();
  /* Domenica di Pasqua, calendario gregoriano */
  const pasqua = a => { const b = a % 19, c = a / 100 | 0, d = a % 100, e = (19 * b + c - (c >> 2) - ((c - ((c + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, f = (32 + 2 * (c % 4) + 2 * (d >> 2) - e - d % 4) % 7, g = (b + 11 * e + 22 * f) / 451 | 0, h = e + f - 7 * g + 114; return giorno(a, h / 31 | 0, h % 31 + 1); };
  /* L'ennesimo giorno della settimana del mese (0 domenica, 6 sabato); con n negativo si conta dalla fine: -1 l'ultimo, -2 il penultimo */
  const ennesimo = (a, m, quale, n) => { if (n > 0) { const p = giorno(a, m, 1); return piu(p, (quale - settimana(p) + 7) % 7 + 7 * (n - 1)); } const u = giorno(a, m + 1, 0); return piu(u, -((settimana(u) - quale + 7) % 7) + 7 * (n + 1)); };
  const fisso = (m, g, prima = 0) => a => [piu(giorno(a, m, g), -prima), giorno(a, m, g)];

  /* nome, parole nel cielo (due righe), quando (primo e ultimo giorno), etichetta se diversa da «AUGURI DA IDEALOGY». Se due feste durano uguale e cadono lo stesso giorno vince quella scritta prima:
     il compleanno sta sopra a Pasquetta perché nel 2030 cadono insieme.
     Fine anno: Natale fino al 29 dicembre (dal 27 «Buone Feste»), Capodanno il 30, il 31 e il 1° gennaio, di nuovo Natale dal 2 al 5, Befana il 6. */
  const FESTE = [
    ['befana', ['Buona', 'Befana'], fisso(1, 6)],
    ['capodanno', a => ['Buon', String(a)], fisso(1, 1)],
    ['feste', ['Buone', 'Feste'], a => [giorno(a, 1, 2), giorno(a, 1, 5)]],
    ['carnevale', ['Buon', 'Carnevale'], a => [piu(pasqua(a), -52), piu(pasqua(a), -47)]],
    ['sanvalentino', ['Buon', 'San Valentino'], fisso(2, 14, 1)],
    ['conforto', ['Madonna', 'del Conforto'], fisso(2, 15), 'MADONNA DEL CONFORTO'],
    ['donna', ['Buon', '8 marzo'], fisso(3, 8)],
    ['papa', ['Auguri', 'papà'], fisso(3, 19)],
    ['pasqua', ['Buona', 'Pasqua'], a => [piu(pasqua(a), -1), pasqua(a)]],
    ['compleanno', a => [`${a - 2011} anni`, 'insieme'], fisso(4, 22), a => `IDEALOGY COMPIE ${a - 2011} ANNI`],
    ['pasquetta', ['Buona', 'Pasquetta'], a => [piu(pasqua(a), 1), piu(pasqua(a), 1)]],
    ['aprile25', ['Buon', '25 aprile'], fisso(4, 25)],
    ['maggio1', ['Buon', '1° maggio'], fisso(5, 1)],
    ['mamma', ['Auguri', 'mamma'], a => [ennesimo(a, 5, 0, 2), ennesimo(a, 5, 0, 2)]],
    ['giugno2', ['Buon', '2 giugno'], fisso(6, 2)],
    ['sandonato', ['Buon', 'San Donato'], fisso(8, 7, 1)],
    ['ferragosto', ['Buon', 'Ferragosto'], fisso(8, 15, 1)],
    ['halloween', ['Buon', 'Halloween'], fisso(10, 31, 1)],
    ['ognissanti', ['Buon', 'Ognissanti'], fisso(11, 1)],
    ['immacolata', ['Buona', 'Immacolata'], fisso(12, 8)],
    ['natale', ['Buon', 'Natale'], a => [giorno(a, 12, 1), giorno(a, 12, 26)]],
    ['feste', ['Buone', 'Feste'], a => [giorno(a, 12, 27), giorno(a, 12, 29)]],
    ['capodanno', a => ['Buon', String(a + 1)], fisso(12, 31, 1), 'BUONA FINE E BUON INIZIO']
  ];

  const q = new URLSearchParams(location.search), finto = q.get('giorno'), oggi = /^\d{4}-\d\d-\d\d$/.test(finto || '') ? finto : new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  const del = d => { const a = +d.slice(0, 4), durata = ([da, al]) => (Date.parse(al) - Date.parse(da)) / 864e5; return FESTE.map(f => [f, f[2](a)]).filter(([, [da, al]]) => d >= da && d <= al).sort((x, y) => durata(x[1]) - durata(y[1]))[0]?.[0]; };
  const nome = n => FESTE.find(f => f[0] === n), g = oggi.slice(5), STAGIONI = ['primavera', 'estate', 'autunno', 'inverno'], NATALE = ['natale', 'feste', 'befana'], stagione = q.get('stagione'), natale = q.get('natale');

  let f = del(oggi), quale = g < '03-21' || g >= '12-21' ? 'inverno' : g < '06-21' ? 'primavera' : g < '09-23' ? 'estate' : 'autunno';
  if (natale !== null) f = natale === 'no' ? (f && NATALE.includes(f[0]) ? undefined : f) : nome(natale === 'anno' ? 'capodanno' : NATALE.includes(natale) ? natale : 'natale');
  if (q.has('festa')) f = nome(q.get('festa'));
  if (stagione !== null) { f = undefined; quale = STAGIONI.includes(stagione) ? stagione : stagione === 'no' ? '' : quale; }

  /* Le parole possono dipendere dall'anno: gli auguri di fine anno portano il numero dell'anno che arriva, il compleanno (Idealogy è nata il 22 aprile 2011) quanti anni compie */
  if (f && f[0] === 'capodanno') f = FESTE.filter(x => x[0] === 'capodanno')[g > '06-30' ? 1 : 0];
  const di = x => typeof x === 'function' ? x(+oggi.slice(0, 4)) : x, righe = f && di(f[1]), auguri = righe && righe.join(' ');
  return {
    FESTE, del, pasqua, ennesimo, oggi, stagione: quale,
    festa: f ? { nome: f[0], righe, auguri, etichetta: di(f[3]) || auguri.toUpperCase() + ' DA IDEALOGY', natale: NATALE.includes(f[0]), neve: ['immacolata', 'capodanno'].includes(f[0]) } : null
  };
})();
