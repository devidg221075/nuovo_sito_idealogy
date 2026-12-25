# Prova: Idealogylogòs dal vivo

Una sfera 3D che ascolta mentre scrivi, pensa e risponde alle domande sui servizi Idealogy.

**Decisione di Idealogy (dicembre 2026):** la sfera è **nel sito**, in `intelligenza-artificiale/`, con **risposte già scritte** (`risposte.js`): nessuna intelligenza artificiale e nessun costo. Il collegamento con il vero Idealogylogòs per ora non è possibile. Qui resta la prova con l'intelligenza artificiale vera, **che non finisce nel pacchetto**: quando si potrà collegare, si riparte da qui.

- `index.html` – la sezione della prova. Scena, stile e conversazione sono quelli del sito: `assets/hero3d/pagine/sfera.js`, `intelligenza-artificiale/logos.css` e `logos.js`
- `istruzioni.txt` – cosa sa e come risponde. Solo cose scritte nel sito, niente prezzi. **Se cambia il sito, va aggiornato anche questo**
- `motore-prova.js` – chi risponde nella prova: l'account Claude di chi guarda la pagina privata
- `costruisci.py` – unisce tutto in `prova-logos.html`
- `server/` – la parte per il sito vero, **spenta**: `logos.php`, `motore-server.js`, `logos-chiave.esempio.php`

## Protezioni già pronte nel server

- La chiave sta solo sul server, in `lib/logos-chiave.php`: mai su GitHub e mai nella pagina.
- Senza chiave la sezione non si vede proprio.
- Tetto di spesa al mese e, dentro, uno al giorno (un quinto del mese). Finito il tetto, dice di chiamare lo 0575 403643.
- Al massimo 12 domande ogni 10 minuti e 60 al giorno per visitatore, 400 caratteri a domanda.
- Domande e risposte non vengono salvate da noi: resta solo quanto si è speso.

## Per passare dalle risposte pronte all'intelligenza artificiale, dopo l'ok

1. `logos.php` accanto a `invia.php`; `motore-server.js` in `intelligenza-artificiale/`; `istruzioni.txt` in `lib/logos-istruzioni.txt`.
2. Nella sezione: `data-server` (dove sta `logos.php`), `data-base` (la strada per la radice del sito), `data-scena="pagine/sfera"`; `motore-server.js` al posto di `risposte.js`. Va cambiata anche la nota sotto il campo, che oggi parla di risposte preparate.
3. Creare la chiave su platform.claude.com, mettere lì il limite di spesa, copiare `logos-chiave.esempio.php` in `lib/logos-chiave.php` **sul server**.
4. **Prima di accendere**: aggiornare la privacy (le domande vanno a un fornitore esterno, anche fuori dall'Unione europea) e chiarire la frase «Le conversazioni sono elaborate in un datacenter in Italia» in `intelligenza-artificiale/`: vale per il prodotto, non per questa dimostrazione.
