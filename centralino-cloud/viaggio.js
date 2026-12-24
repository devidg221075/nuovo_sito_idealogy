/* Lega lo scorrimento alla scena: quanto della sezione è passato = a che punto è la chiamata. Senza 3D, o con le animazioni ridotte, restano le cinque tappe scritte. */
'use strict';
(() => {
  const s = document.querySelector('[data-viaggio]'); if (!s || !window.STANZA || STANZA.quieto) return;
  const tappe = [...s.querySelectorAll('.vg-tappe li')], barra = s.querySelector('.vg-barra i'), scorri = s.querySelector('.vg-scorri'), soglie = [0, .165, .395, .605, .80], largo = matchMedia('(min-width: 1061px), (orientation: landscape) and (max-height: 500px)'); let p = 0, ora = -1;
  const quanto = () => { const r = s.getBoundingClientRect(), h = s.querySelector('.vg-quadro').offsetHeight; return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - h))); };
  /* Con il 3D la sezione diventa molto più alta. Chi l'ha già passata non deve accorgersene; se il 3D si spegne a metà viaggio, si torna all'inizio della sezione */
  const altezza = acceso => {
    const radice = document.documentElement, r = s.getBoundingClientRect(), passata = r.top < 0 && r.bottom < innerHeight / 2;
    radice.style.overflowAnchor = 'none'; s.classList.toggle('tre-d', acceso);
    const y = passata ? s.getBoundingClientRect().bottom - r.bottom : !acceso && r.top < 0 ? s.getBoundingClientRect().top : 0;
    if (y) scrollBy({ top: y, behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => { radice.style.overflowAnchor = ''; }));
  };
  STANZA.apri(s.querySelector('.vg-palco'), s.dataset.scena, { segue: .45, ogni: x => {
    x.v.quadro = largo.matches ? { x: .33, y: 0, w: .58, h: .86, libero: true } : { x: 0, y: .08, w: .80, h: .50, libero: true };
    /* La scena insegue lo scorrimento con dolcezza: anche a scatti di rotella il viaggio resta fluido */
    p += (quanto() - p) * (1 - Math.exp(-(x.v.dt || .016) * 6)); x.scena.vai(p); barra.style.transform = `scaleX(${p})`; scorri.classList.toggle('via', p > .03);
    let i = tappe.length - 1; while (i && p < soglie[i]) i--; if (i !== ora) { ora = i; tappe.forEach((t, k) => { t.classList.toggle('on', k === i); t.toggleAttribute('aria-current', k === i); }); }
  } }).then(x => { if (!x) return; altezza(true); s.querySelector('.vg-palco').addEventListener('spenta', () => altezza(false)); s.dispatchEvent(new CustomEvent('pronto', { detail: x })); window.VIAGGIO = x; });
})();
