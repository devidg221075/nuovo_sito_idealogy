/* Pannello Idealogy: la barra che compare in «Wi-Fi aziendale» quando il progetto si apre dal pannello (?pannello=numero, oppure ?pannello=nuovo).
   Il progetto lo dà wifi-aziendale/wifi.js con window.PROGETTO; qui lo si salva nella richiesta, con la foto in 3D aggiornata. Senza accesso al pannello non si vede e non si salva niente. */
'use strict';
(async () => {
  const Q = window.PROGETTO; if (!Q) return; const API = '../pannello/api.php?f=', h = (t, a = {}, ...f) => { const e = Object.assign(document.createElement(t), a); e.append(...f); return e; };
  document.head.append(h('style', { textContent: '.dp{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:70;box-sizing:border-box;display:flex;align-items:center;gap:12px 20px;flex-wrap:wrap;width:max-content;max-width:calc(100vw - 24px);padding:12px 12px 12px 22px;border-radius:22px;background:var(--navy);color:#fff;border:1px solid var(--navy-edge);font-size:15px;line-height:1.4}.dp p{margin:0;flex:1 1 auto}.dp strong{display:block}.dp span{color:var(--on-dark)}.dp a{color:#fff;font-weight:600}.dp button{min-height:46px;padding:10px 22px;border:0;border-radius:99px;background:var(--sun);color:var(--navy);font:inherit;font-weight:600;cursor:pointer}.dp button:disabled{opacity:.6;cursor:default}.dp form{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(520px,calc(100vw - 70px))}.dp label{display:grid;gap:4px;font-size:13.5px}.dp input{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border:0;border-radius:10px;font:inherit;font-size:16px;color:var(--navy);background:#fff}.dp form button,.dp form p{grid-column:1/-1}@media(max-width:600px){.dp{left:12px;right:12px;width:auto;transform:none;bottom:12px;padding:14px 16px}.dp button{width:100%}.dp form{width:100%}}body{padding-bottom:110px}' }));
  const titolo = h('strong'), sotto = h('span'), detto = h('p', {}, titolo, sotto), b = h('button', { type: 'button', textContent: 'Salva nel pannello' }), barra = h('aside', { className: 'dp', ariaLabel: 'Dal pannello' }, detto, b), dici = (t, s, link) => { titolo.textContent = t; sotto.replaceChildren(s || ''); if (link) sotto.append(' ', h('a', { href: link[0], textContent: link[1] })); };
  b.hidden = true; document.body.append(barra); dici('Un attimo…');
  let gettone = '', id = +Q.chiave || 0;
  const chiama = async (f, corpo) => { const r = await fetch(API + f, corpo ? { method: 'POST', body: corpo, headers: { 'X-Gettone': gettone } } : { cache: 'no-store' }).catch(() => { throw new Error('Non riesco a collegarmi. Riprova.'); }), j = await r.json().catch(() => ({ errore: 'Il server non ha risposto come doveva.' })); if (!r.ok) throw Object.assign(new Error(j.errore), { stato: r.status }); return j; }, dati = o => { const d = new FormData(); for (const k in o) d.append(k, o[k]); return d; };
  const richiesta = () => `../pannello/#/richieste/${id}`;
  try {
    gettone = (await chiama('io')).gettone; b.hidden = false;
    if (!id) dici('Progetto nuovo', 'Quando è pronto lo salvi come richiesta.');
    else {
      const r = await chiama('richiesta&id=' + id); dici(r.nome + (r.azienda ? ', ' + r.azienda : ''), 'Cambia quello che serve, poi salva.');
      /* La piantina mandata dal cliente torna sotto al disegno. I PDF si aprono dal pannello */
      for (const a of r.allegati) { const i = Q.nomePiani.findIndex(n => a.nome === `piantina-${n.toLowerCase().replace(/ /g, '-')}.jpg`); if (a.genere === 'piantina' && i >= 0) { const f = await fetch(`${API}allegato&id=${a.id}`); if (f.ok) await Q.piantina(i, await f.blob(), a.nome); } }
    }
  } catch (e) { if (e.stato === 401) dici('Per salvare serve l\'accesso', '', ['../pannello/', 'Entra nel pannello, poi ricarica questa pagina']); else dici('Non si apre', e.message); return; }
  /* Un progetto nuovo ha bisogno di un nome e di un recapito */
  const chiedi = () => new Promise(ok => { const c = (t, name, type, req) => h('label', {}, t, h('input', { name, type, required: !!req, autocomplete: 'off' })), err = h('p', { hidden: true, role: 'alert' }), f = h('form', {}, c('Nome e cognome', 'nome', 'text', true), c('Azienda', 'azienda', 'text'), c('Telefono', 'telefono', 'tel'), c('Email', 'email', 'email'), err, h('button', { type: 'submit', textContent: 'Salva come richiesta' })); f.addEventListener('submit', async e => { e.preventDefault(); const s = f.querySelector('button'); s.disabled = true; try { const d = new FormData(f); d.append('argomento', 'Wi-Fi aziendale'); id = (await chiama('aggiungi', d)).id; f.remove(); detto.hidden = b.hidden = false; ok(); } catch (x) { err.textContent = x.message; err.hidden = false; s.disabled = false; } }); detto.hidden = b.hidden = true; barra.append(f); f.querySelector('input').focus(); });
  b.addEventListener('click', async () => {
    b.disabled = true; try {
      if (!await Q.fine()) { dici('Manca qualcosa', 'Finisci di descrivere gli spazi, poi salva.'); return; }
      if (!id) { await chiedi(); history.replaceState(null, '', '?pannello=' + id); }
      const d = dati({ id, codice: Q.codice(), stima: Q.stima(), riassunto: Q.riassunto(), attivita: Q.attivita() }), foto = Q.foto(); if (foto) d.append('foto', await (await fetch(foto)).blob(), 'in-3d.jpg');
      await chiama('progetto', d); history.replaceState(null, '', `?pannello=${id}#p=${Q.codice()}`); dici('Salvato nel pannello', '', [richiesta(), 'Torna alla richiesta']); try { new BroadcastChannel('idealogy-pannello').postMessage(id); } catch { }
    } catch (e) { dici('Non salvato', e.message); } finally { b.disabled = false; }
  });
})();
