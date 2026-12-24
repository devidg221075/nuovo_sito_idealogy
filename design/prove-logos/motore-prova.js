/* Chi risponde nella prova: Claude, con l'account di chi guarda la pagina (nessuna chiave nel codice). Funziona solo nella pagina privata su claude.ai.
   Nel sito al suo posto c'è server/motore-server.js, che chiama logos.php. */
'use strict';
window.LOGOS = (() => {
  const testo = () => window.LOGOS_ISTRUZIONI ? Promise.resolve(window.LOGOS_ISTRUZIONI) : fetch('istruzioni.txt').then(r => r.text());
  const guasto = code => Object.assign(new Error(code), { code });
  return {
    async chiedi(storia, { testo: arriva, signal }) {
      const sample = window.claude && await window.claude.use('sample'); if (!sample) throw guasto('assente');
      const m = storia.map(x => ({ role: x.role, content: x.content })); while (m.length && m[0].role !== 'user') m.shift();
      m[0] = { role: 'user', content: (await testo()) + '\n\n---\nDa qui in poi scrive il visitatore del sito.\n\n' + m[0].content };
      const r = await sample(m, { onText: ({ text }) => { if (text !== 'Thinking...') arriva(text); }, signal, cache: false }); return r.text;
    }
  };
})();
