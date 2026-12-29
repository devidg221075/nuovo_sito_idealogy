/* Pannello Idealogy: entrare, muoversi tra le pagine, parlare con lo sportello (api.php).
   Le pagine stanno in viste.js, i grafici in grafici.js. */
'use strict';
(() => {
  const { h, ico } = PN, app = document.getElementById('app'), voce = document.getElementById('detto'), radice = document.documentElement;
  let gettone = '', pagina = null, badge = null, badgeP = null, giro = 0, qui = '', dentro = false, usato = Date.now(), timer = 0;

  /* ---------- Sportello ---------- */
  const chiedi = async (f, param = {}, corpo) => {
    const u = new URLSearchParams({ f, ...param }), o = { headers: {}, cache: 'no-store', credentials: 'same-origin' };
    if (corpo !== undefined) { o.method = 'POST'; if (gettone) o.headers['X-Gettone'] = gettone; if (corpo instanceof FormData) o.body = corpo; else { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(corpo); } }
    let r, j; try { r = await fetch('api.php?' + u, o); } catch { throw new Error('Non riesco a collegarmi. Controlla la connessione e riprova.'); }
    try { j = await r.json(); } catch { throw new Error(r.status === 413 ? 'Gli allegati sono troppo grandi per questo server.' : 'Il server non ha risposto come doveva. Riprova tra poco.'); }
    if (r.ok) return j; const e = Object.assign(new Error(j.errore || 'Qualcosa non ha funzionato.'), j, { stato: r.status }); throw e;
  };
  /* Sessione finita: si rientra e si torna dov'eri. Gettone vecchio (accesso rifatto in un'altra scheda): se ne prende uno nuovo e si riprova una volta */
  const guardia = async f => {
    try { return await f(); } catch (e) {
      if (e.ricarica) { gettone = (await chiedi('io')).gettone; return f(); }
      if (e.ricomincia && dentro) { dentro = false; e.gestito = true; document.querySelectorAll('dialog').forEach(d => d.close()); porta(entra, 'È passato un po\' di tempo: rientra e riprendi da dov\'eri.'); } throw e;
    }
  };
  PN.chiama = (f, param) => guardia(() => chiedi(f, param)); PN.manda = (f, corpo) => guardia(() => chiedi(f, {}, corpo));
  const caricati = {}; PN.carica = src => caricati[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete caricati[src]; no(new Error('Non riesco a caricare una parte della pagina. Riprova.')); }; document.head.append(s); });
  let zitto = 0; PN.detto = (t, male) => { clearTimeout(zitto); voce.textContent = t; voce.className = 'si' + (male ? ' male' : ''); zitto = setTimeout(() => { voce.className = male ? 'male' : ''; }, male ? 6000 : 3200); };

  /* ---------- Entrare ---------- */
  const campo = (nome, e, nota) => h('label.c', h('span', nome), e, nota ? h('small', nota) : ''), errore = () => h('p.err', { hidden: true, role: 'alert' });
  const manda = (f, b, e, fa) => f.addEventListener('submit', async x => { x.preventDefault(); e.hidden = true; b.disabled = true; try { await fa(); } catch (z) { if (z.ricomincia) { porta(entra, z.message); return; } e.textContent = z.message; e.hidden = false; if (z.testo) e.after(h('textarea', { rows: 9, readonly: true, value: z.testo, 'aria-label': 'Testo del file dati.php' })); } finally { b.disabled = false; } });
  let scena = null;
  const porta = (vista, ...x) => {
    dentro = false; pagina = null; clearInterval(timer); app.removeAttribute('aria-busy'); document.title = 'Entra – Pannello Idealogy';
    const nodo = vista(...x); if (!scena) { scena = h('div.porta-dx', h('img', { src: '../assets/logo-idealogy.svg', alt: 'Idealogy', width: 207, height: 40 })); if (matchMedia('(min-width:861px)').matches) PN.carica('../assets/hero3d/stanza.js').then(() => STANZA.apri(scena, 'pagine/privacy', { segue: .5 })).catch(() => { }); }
    app.replaceChildren(h('main.porta', scena, h('div.porta-sx', nodo))); nodo.querySelector('input:not([type=checkbox])')?.focus({ preventScroll: true });
  };
  const poi = r => { if (r.passo === 'codice') porta(codice, r.attesa); else if (r.passo === 'telefono') porta(telefono, r); else if (r.riserva) { gettone = r.gettone; porta(riserva, r); } else { if (r.avviso) PN.detto(r.avviso); avvia(r); } };
  const entra = nota => {
    const em = h('input', { type: 'email', autocomplete: 'username', required: true }), pw = h('input', { type: 'password', autocomplete: 'current-password', required: true }), e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Entra');
    const f = h('form', h('h1', 'Entra nel pannello'), h('p', nota || 'Richieste, statistiche e prezzi del sito.'), campo('Email', em), campo('Password', pw), e, b, h('p', { style: 'margin:0' }, h('button.come-link', { type: 'button', onclick: () => porta(dimenticata, em.value) }, 'Password dimenticata')));
    manda(f, b, e, async () => poi(await chiedi('entra', {}, { email: em.value, password: pw.value }))); return f;
  };
  const casella = () => h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, required: true, 'aria-label': 'Codice a 6 cifre' });
  const sola = (i, f) => i.addEventListener('input', () => { if (i.inputMode === 'numeric' && i.value.replace(/\D/g, '').length === 6) f.requestSubmit(); });
  const codice = attesa => {
    const i = casella(), fid = h('input', { type: 'checkbox' }), e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Entra'), t = h('p', 'Apri sul telefono l\'app dei codici e scrivi le 6 cifre di Idealogy.');
    const altro = h('button.come-link', { type: 'button', onclick: () => { i.inputMode = 'text'; i.maxLength = 12; i.value = ''; i.autocomplete = 'off'; i.style.letterSpacing = '2px'; i.setAttribute('aria-label', 'Codice di riserva'); t.textContent = 'Scrivi uno dei codici di riserva che hai salvato. Ognuno vale una volta.'; altro.remove(); i.focus(); } }, 'Non ho il telefono: uso un codice di riserva');
    const f = h('form', h('h1', 'Il codice del telefono'), t, h('div.cifre', i), h('label.spunta', fid, h('span', 'È il mio dispositivo: non chiedermelo per 30 giorni')), e, b, h('p', { style: 'margin:0' }, altro)); sola(i, f);
    manda(f, b, e, async () => { try { poi(await chiedi('codice', {}, { attesa, codice: i.value, fidati: fid.checked })); } catch (x) { i.select(); throw x; } }); return f;
  };
  const telefono = r => {
    const i = casella(), e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Collega il telefono'), qr = h('div.qr', { role: 'img', 'aria-label': 'Codice QR da inquadrare con l\'app' });
    PN.carica('qr.js').then(() => { const q = qrcode(0, 'M'); q.addData(r.qr); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; qr.append(PN.svg('svg', { viewBox: `0 0 ${n} ${n}`, 'shape-rendering': 'crispEdges' }, PN.svg('path', { d, fill: '#0B1130' }))); }).catch(() => { });
    const f = h('form', h('h1', 'Collega il tuo telefono'), h('p', 'Serve una volta sola. Con la password da sola nessuno entra al posto tuo.'), h('ol.passi-g', { style: 'margin:0' }, h('li', 'Installa Google Authenticator, Microsoft Authenticator o l\'app che usi già per i codici.'), h('li', 'Nell\'app aggiungi un account e inquadra questo codice.'), h('li', 'Scrivi qui sotto le 6 cifre che compaiono.')), qr, h('details', h('summary', 'Stai usando il telefono? Copia la chiave'), h('p.chiave', { style: 'margin:8px 0' }, r.scritta), h('a', { href: r.qr }, 'Apri l\'app dei codici')), h('div.cifre', i), e, b); sola(i, f);
    manda(f, b, e, async () => poi(await chiedi('telefono', {}, { attesa: r.attesa, codice: i.value }))); return f;
  };
  PN.mostraCodici = (codici, fatto, testo = 'Ho salvato i codici') => h('div.blocco', h('p', { style: 'margin:0' }, 'Se perdi il telefono, entri con uno di questi. Ognuno vale una volta: salvali dove tieni le password, qui non li rivedi più.'), h('div.codici', codici.map(c => h('span', c))), h('div.pn-az', h('button.b.vuoto', { type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(codici.join('\n')); PN.detto('Codici copiati'); } catch { PN.detto('Non riesco a copiarli: scaricali', true); } } }, 'Copia'), h('a.b.vuoto', { download: 'codici-pannello-idealogy.txt', href: 'data:text/plain;charset=utf-8,' + encodeURIComponent('Codici di riserva del pannello Idealogy. Ognuno vale una volta.\n\n' + codici.join('\n') + '\n') }, ico('scarica', 18), 'Scarica'), h('button.b.sole', { type: 'button', onclick: fatto }, testo)));
  const riserva = r => h('div.blocco', h('h1', 'Salva i codici di riserva'), PN.mostraCodici(r.riserva, () => avvia(r), 'Li ho salvati, entra'));
  const dimenticata = email => {
    const em = h('input', { type: 'email', autocomplete: 'username', required: true, value: email || '' }), e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Mandami il link'), f = h('form', h('h1', 'Password dimenticata'), h('p', 'Ti mandiamo un link per sceglierne una nuova. Vale 30 minuti.'), campo('Email', em), e, b, h('p', { style: 'margin:0' }, h('button.come-link', { type: 'button', onclick: () => porta(entra) }, 'Torna indietro')));
    manda(f, b, e, async () => { await chiedi('dimenticata', {}, { email: em.value }); f.replaceWith(h('div.blocco', h('h1', 'Guarda la posta'), h('p', `Se ${em.value} ha un accesso, il link arriva tra poco. Controlla anche lo spam.`), h('button.b.vuoto', { type: 'button', onclick: () => porta(entra) }, 'Torna indietro'))); }); return f;
  };
  const scegli = (tipo, chiave) => {
    const pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 10 }), v = h('input', { type: 'checkbox', onchange: () => { pw.type = v.checked ? 'text' : 'password'; } }), e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Salva la password');
    const f = h('form', h('h1', tipo === 'invito' ? 'Scegli la tua password' : 'Password nuova'), h('p', (tipo === 'invito' ? 'È il tuo primo accesso al pannello. ' : '') + 'Usa una password che non hai altrove: tre o quattro parole a caso vanno benissimo.'), campo('Password', pw, 'Almeno 10 caratteri.'), h('label.spunta', v, h('span', 'Fammela vedere')), e, b);
    manda(f, b, e, async () => { const r = await chiedi('password', {}, { tipo, chiave, password: pw.value }); history.replaceState(null, '', '#/richieste'); poi(r); }); return f;
  };
  /* Prima accensione */
  const installa = s => {
    const e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Mandami il codice'), f = h('form', h('h1', 'Accendiamo il pannello'), h('p', `Per sicurezza mandiamo un codice a ${s.casella}: può accenderlo solo chi legge quella casella.`), s.collegato ? '' : h('p', { style: 'margin:0' }, 'Tieni pronti i dati del database MySQL: nome, utente e password. Li trovi nel pannello del tuo hosting.'), e, b);
    manda(f, b, e, async () => { await chiedi('installa-codice', {}, {}); porta(database, s); }); return f;
  };
  const database = s => {
    const i = (x = {}) => h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', ...x }), c = i({ inputmode: 'numeric', required: true, maxlength: 9 }), n = i({ required: true }), u = i({ required: true }), p = i({ type: 'password', autocomplete: 'off' }), sv = i({ value: 'localhost', required: true }), e = errore(), b = h('button.b.sole', { type: 'submit' }, s.collegato ? 'Continua' : 'Collega il database');
    const f = h('form', h('h1', s.collegato ? 'Il codice della email' : 'Collega il database'), h('p', `Il codice di 8 cifre è appena partito per ${s.casella}.`), campo('Codice', c), s.collegato ? '' : [campo('Nome del database', n), campo('Utente', u), campo('Password', p), campo('Server', sv, 'Quasi sempre va bene «localhost».')], e, b);
    manda(f, b, e, async () => { if (!s.collegato) await chiedi('installa', {}, { codice: c.value, nome: n.value, utente: u.value, password: p.value, server: sv.value }); porta(primo, c.value); }); return f;
  };
  const primo = c => {
    const n = h('input', { type: 'text', autocomplete: 'name', required: true }), em = h('input', { type: 'email', autocomplete: 'username', required: true }), pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 10 }), e = errore(), b = h('button.b.sole', { type: 'submit' }, 'Crea il mio accesso');
    const f = h('form', h('h1', 'Il primo accesso è il tuo'), h('p', 'Sarai amministratore. Gli altri li inviti dopo, dalle impostazioni.'), campo('Nome e cognome', n, 'È anche la firma delle risposte.'), campo('Email', em), campo('Password', pw, 'Almeno 10 caratteri. Vanno bene anche tre o quattro parole a caso.'), e, b); manda(f, b, e, async () => poi(await chiedi('primo', {}, { codice: c, nome: n.value, email: em.value, password: pw.value }))); return f;
  };

  /* ---------- Dentro ---------- */
  const VOCI = [['richieste', 'posta', 'Richieste'], ['statistiche', 'grafico', 'Statistiche', 'Numeri'], ['prezzi', 'euro', 'Prezzi'], ['impianti', 'wifi', 'Impianti Wi-Fi', 'Wi-Fi'], ['pronte', 'pronte', 'Risposte pronte', 'Pronte'], ['avvisi', 'megafono', 'Avvisi sul sito', 'Avvisi'], ['privacy', 'scudo', 'Privacy e dati', 'Privacy'], ['impostazioni', 'ingranaggio', 'Impostazioni', 'Opzioni']];
  PN.conta = c => { if (!badge) return; const t = c.attesa + c.scadute; badge.textContent = t || ''; badge.hidden = !t; badge.className = c.scadute ? 'rosso' : ''; badge.title = c.scadute ? `${t} da fare, ${c.scadute} oltre i 5 giorni` : `${t} da fare`; PN.dafare = t; titolo(); };
  PN.contaPrivacy = x => { if (!badgeP || !x) return; badgeP.textContent = x.n || ''; badgeP.hidden = !x.n; badgeP.className = x.urgente ? 'rosso' : ''; badgeP.title = `${x.n} da fare`; };
  let nomePagina = ''; const titolo = () => { document.title = `${PN.dafare ? `(${PN.dafare}) ` : ''}${nomePagina} – Pannello Idealogy`; };
  PN.rinfresca = async () => { try { const d = await PN.chiama('richieste', { vista: 'fare' }); PN.conta(d.card); PN.contaPrivacy(d.privacy); return d; } catch { } };
  PN.ricarica = async () => { const x = await PN.chiama('io'); prendi(x); disegna(); await instrada(true); };
  const prendi = x => { gettone = x.gettone; Object.assign(PN, { io: x.io, persone: x.persone, moduli: x.moduli, allegati: x.allegati, oggi: x.oggi, copia: x.copia }); };
  const disegna = () => {
    badge = h('b', { hidden: true }); badgeP = h('b', { hidden: true }); pagina = h('main.pn-pag', { tabindex: -1 });
    const esce = h('button', { type: 'button', 'aria-label': 'Esci dal pannello', title: 'Esci', onclick: async () => { try { await chiedi('esci', {}, {}); } catch { } history.replaceState(null, '', '#/richieste'); porta(entra, 'Sei uscito dal pannello.'); } }, ico('esci'));
    app.replaceChildren(h('div.pn-carica', { 'aria-hidden': 'true' }), h('div.pn-tutto', h('header.pn-lato', h('a.pn-logo', { href: '#/richieste' }, h('img', { src: '../assets/logo-idealogy-breve.svg', alt: 'Idealogy, pannello', width: 186, height: 36 })), h('nav', { 'aria-label': 'Pannello' }, h('ul.pn-voci', VOCI.map(([k, i, t, corto]) => h('li', h('a', { href: '#/' + k, 'data-voce': k }, ico(i, 21), corto ? [h('span.solo-pc', t), h('span.solo-tel', corto)] : h('span', t), k === 'richieste' ? badge : k === 'privacy' ? badgeP : ''))))), h('div.pn-io', h('a', { href: '#/impostazioni' }, PN.io.nome), esce)), pagina));
  };
  const avvia = async r => {
    gettone = r.gettone; try { const x = await chiedi('io'); prendi(x); } catch (e) { porta(entra, e.message); return; }
    dentro = true; if (scena) { scena.remove(); scena = null; } disegna(); await instrada(true); if (!location.hash.startsWith('#/richieste')) PN.rinfresca();
    /* Ogni due minuti si guarda se è arrivato qualcosa: solo con la pagina davanti e se qualcuno la sta usando */
    clearInterval(timer); timer = setInterval(async () => { if (document.hidden || !dentro || Date.now() - usato > 18e5) return; const prima = PN.dafare, d = await PN.rinfresca(); if (d && PN.dafare > prima) { PN.detto('È arrivata una richiesta nuova'); if (/^#\/richieste(\?|$)/.test(location.hash) && !document.querySelector('dialog[open]') && !pagina.contains(document.activeElement)) instrada(true); } }, 12e4);
  };
  for (const t of ['pointerdown', 'keydown', 'scroll']) addEventListener(t, () => { usato = Date.now(); }, { passive: true });

  /* Gli indirizzi: #/richieste, #/richieste/12, #/statistiche?giorni=90 */
  const instrada = async forza => {
    const [via, q = ''] = (location.hash.slice(2) || 'richieste').split('?'), [nome, id, chiave] = via.split('/');
    if (nome === 'password' && /^[0-9a-f]{64}$/.test(chiave || '')) { porta(scegli, id, chiave); return; }
    if (!dentro) return; const ora = location.hash || '#/richieste'; if (!forza && ora === qui) return;
    if (PN.sporco && ora !== qui && !confirm('Hai prezzi non salvati. Esci lo stesso?')) { history.replaceState(null, '', qui); return; }
    const vista = nome === 'richieste' && id ? 'richiesta' : VOCI.some(v => v[0] === nome) ? nome : 'richieste', voceOra = { richiesta: 'richieste' }[vista] || vista, stessa = qui.split('?')[0] === ora.split('?')[0], io = ++giro; qui = ora; PN.sporco = false;
    document.querySelectorAll('[data-voce]').forEach(a => a.dataset.voce === voceOra ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    radice.classList.add('attende'); let nodo;
    try { nodo = await PN.viste[vista](new URLSearchParams(q), id); } catch (e) { if (e.gestito) return; nodo = h('div', h('div.lista', h('p.vuoto-qui', h('strong', e.stato === 404 ? 'Non c\'è più' : 'Non si apre'), e.message, h('br'), h('br'), e.stato === 404 ? h('a.b.vuoto', { href: '#/richieste' }, 'Torna alle richieste') : h('button.b.vuoto', { type: 'button', onclick: () => instrada(true) }, 'Riprova')))); }
    finally { if (io === giro) radice.classList.remove('attende'); }
    if (io !== giro || !dentro) return; const alto = scrollY; pagina.replaceChildren(nodo); nomePagina = pagina.querySelector('h1')?.textContent || 'Pannello'; titolo();
    const f = PN.fuoco && pagina.querySelector(`[data-fuoco="${PN.fuoco}"]`); PN.fuoco = '';
    if (f) { f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); } else if (!stessa) pagina.focus({ preventScroll: true });
    scrollTo(0, stessa ? alto : 0);
  };
  PN.vai = (dove, zitta) => { if (zitta) { history.replaceState(null, '', dove); qui = dove; } else if (location.hash === dove) instrada(true); else location.hash = dove; }; PN.rifai = () => instrada(true);
  /* Un progetto Wi-Fi salvato in un'altra scheda (wifi.js): la pagina si aggiorna. Il testo che stavi scrivendo resta */
  try { new BroadcastChannel('idealogy-pannello').onmessage = () => { if (dentro && !document.querySelector('dialog[open]')) instrada(true); }; } catch { }
  addEventListener('hashchange', () => instrada()); addEventListener('beforeunload', e => { if (PN.sporco) e.preventDefault(); });

  /* ---------- Partenza ---------- */
  (async () => {
    if (/^#\/password\//.test(location.hash)) { instrada(); if (app.childElementCount) return; }
    try { const s = await chiedi('stato'); if (s.passo === 'dentro') avvia(s); else if (s.passo === 'installa') porta(installa, s); else porta(entra); }
    catch (e) { app.removeAttribute('aria-busy'); app.replaceChildren(h('div.pn-solo', h('h1', { style: 'font-size:32px;margin:0 0 12px' }, 'Il pannello non risponde'), h('p', e.message), h('button.b.sole', { type: 'button', onclick: () => location.reload() }, 'Riprova'))); }
  })();
})();
