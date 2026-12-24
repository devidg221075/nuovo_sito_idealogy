/* Chi risponde nel sito: logos.php, sul nostro server. La sezione resta nascosta finché il server non dice che è acceso. */
'use strict';
window.LOGOS = (() => {
  const s = document.querySelector('[data-logos]'), dove = s.dataset.server, guasto = code => Object.assign(new Error(code), { code }), CODICI = { troppe: 'rate_limited', tetto: 'tetto' };
  s.hidden = true; fetch(dove, { headers: { Accept: 'application/json' } }).then(r => r.json()).then(x => { s.hidden = !x.acceso; }).catch(() => { });
  return {
    async chiedi(storia, { testo, signal }) {
      const r = await fetch(dove, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ storia }), signal });
      if (!r.ok || !r.body) throw guasto(CODICI[(await r.json().catch(() => ({}))).errore] || 'guasto');
      const l = r.body.pipeThrough(new TextDecoderStream()).getReader(); let resto = '', tutto = '', fine = false;
      for (;;) {
        const { value, done } = await l.read(); resto += value || ''; const righe = resto.split('\n'); resto = done ? '' : righe.pop();
        for (const x of righe) { if (!x.trim()) continue; const d = JSON.parse(x); if (d.t) { tutto += d.t; testo(tutto); } if (d.errore) throw guasto(CODICI[d.errore] || d.errore); if (d.fine) fine = true; }
        if (done) break;
      }
      if (!fine) throw guasto('interrotta'); return tutto;
    }
  };
})();
