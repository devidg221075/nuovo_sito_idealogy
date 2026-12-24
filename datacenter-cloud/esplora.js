/* Il datacenter da esplorare: trascini e la sala gira, tocchi una parte e la camera ci va. L'elenco a fianco (o la scheda, sul telefono) dice cosa fa.
   Senza 3D non succede niente: resta l'elenco scritto nella pagina. */
'use strict';
(() => {
  const box = document.querySelector('[data-datacenter]'); if (!box || !window.STANZA) return;
  const palco = box.querySelector('.dc-tre'), tutto = box.querySelector('.dc-tutto'), nome = box.querySelector('.dc-scheda-n'), testo = box.querySelector('.dc-scheda-t'), voci = [...box.querySelectorAll('[data-parte]')], stretto = matchMedia('(max-width: 1060px)'); let s = null, scelta = null;
  const mostra = id => {
    scelta = id; voci.forEach(v => { const on = v.dataset.parte === id; v.classList.toggle('on', on); v.querySelector('button').setAttribute('aria-expanded', on); });
    const v = voci.find(v => v.dataset.parte === id); nome.textContent = v ? v.querySelector('h3').textContent : 'Tutta la sala'; testo.textContent = v ? v.querySelector('p').textContent : 'Trascina per girarla, tocca un punto giallo oppure usa le frecce.'; tutto.hidden = !v; s.scena.scegli(id); s.aggiorna();
  };
  const accendi = () => {
    voci.forEach(v => { const h = v.querySelector('h3'), b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', () => mostra(scelta === v.dataset.parte ? null : v.dataset.parte)); h.replaceChildren(b); for (const e of ['mouseenter', 'mouseleave']) b.addEventListener(e, () => { s.scena.punta(e === 'mouseenter' ? v.dataset.parte : null); s.aggiorna(); }); });
    box.classList.add('tre-d'); mostra(null);
  };
  /* Il riquadro deve avere una misura prima di accendersi: si prova con la classe già messa, e se il 3D non c'è si torna indietro */
  box.classList.add('tre-d'); const prova = document.createElement('canvas').getContext('webgl2'); if (!prova) { box.classList.remove('tre-d'); return; } prova.getExtension('WEBGL_lose_context')?.loseContext();
  STANZA.apri(palco, 'pagine/esplora', { segue: 0 }).then(x => {
    if (!x) { box.classList.remove('tre-d'); return; } s = x; accendi();
    palco.addEventListener('spenta', () => { box.classList.remove('tre-d'); voci.forEach(v => { const h = v.querySelector('h3'); h.textContent = h.textContent; }); });
    tutto.addEventListener('click', () => mostra(null)); box.addEventListener('keydown', e => { if (e.key === 'Escape' && scelta) mostra(null); });
    box.querySelectorAll('[data-passo]').forEach(b => b.addEventListener('click', () => { const i = voci.findIndex(v => v.dataset.parte === scelta), n = voci.length, d = +b.dataset.passo; mostra(voci[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n].dataset.parte); }));
    /* Un tocco sceglie, trascinando si gira; col dito in verticale la pagina scorre come sempre */
    let giu = null, mosso = 0; const t = s.tela;
    t.addEventListener('pointerdown', e => { giu = { x: e.clientX, y: e.clientY }; mosso = 0; });
    t.addEventListener('pointermove', e => {
      if (giu) { const dx = e.clientX - giu.x, dy = e.clientY - giu.y; mosso += Math.hypot(dx, dy); if (mosso > 7) { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); t.classList.add('gira'); s.scena.gira(dx / t.clientWidth * (stretto.matches ? 4.2 : 4.8), e.pointerType === 'mouse' ? dy / t.clientHeight * 1.6 : 0); s.aggiorna(); } if (mosso > 7 || e.pointerType === 'mouse') { giu.x = e.clientX; giu.y = e.clientY; } return; }
      if (e.pointerType === 'mouse') { const n = s.scena.sotto(s.v); s.scena.punta(n); t.classList.toggle('su', !!n); s.aggiorna(); }
    });
    const lascia = () => { giu = null; t.classList.remove('gira'); };
    t.addEventListener('pointerup', () => { if (giu && mosso <= 7) { const n = s.scena.sotto(s.v); if (n) mostra(n); } lascia(); }); t.addEventListener('pointercancel', lascia); t.addEventListener('pointerleave', () => { s.scena.punta(null); s.aggiorna(); });
    window.DATACENTER = s;
  });
})();
