# Prova: Idealogylogòs dal vivo

Una sfera 3D che ascolta mentre scrivi, pensa e risponde alle domande sui servizi Idealogy.
**È una prova: non è nel sito e non finisce nel pacchetto** (`prepara-ftp.py` non copia la cartella `design/`).

**Decisione di Idealogy (dicembre 2026):** resta una prova. Il collegamento con il vero Idealogylogòs per ora non è possibile: quando lo sarà, si riparte da qui cambiando solo chi risponde (`LOGOS.chiedi` in `logos.js`).

- `index.html` – la sezione · `sfera.js` – la scena 3D · `logos.css` – lo stile · `logos.js` – la conversazione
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

## Per metterla nel sito, dopo l'ok

1. `sfera.js` in `assets/hero3d/pagine/`; stile e script accanto alla pagina; `logos.php` accanto a `invia.php`; `istruzioni.txt` in `lib/logos-istruzioni.txt`.
2. Nella sezione: `data-server` (dove sta `logos.php`), `data-base` (la strada per la radice del sito), `data-scena="pagine/sfera"`; `motore-server.js` al posto di `motore-prova.js`.
3. Creare la chiave su platform.claude.com, mettere lì il limite di spesa, copiare `logos-chiave.esempio.php` in `lib/logos-chiave.php` **sul server**.
4. **Prima di accendere**: aggiornare la privacy (le domande vanno a un fornitore esterno, anche fuori dall'Unione europea) e chiarire la frase «Le conversazioni sono elaborate nel datacenter Idealogy» in `intelligenza-artificiale/`: vale per il prodotto, non per questa dimostrazione.
