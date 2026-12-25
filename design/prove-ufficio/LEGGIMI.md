# Costruisci il tuo ufficio (prova, dicembre 2026)

**È entrata nel sito il 25 dicembre 2026**, con il negozio e lo studio veri: vedi `costruisci-in-3d/`. Qui resta la prova com'era.

Un ufficio in 3D che si riempie mentre il cliente sceglie: persone, telefoni, altre sedi, centralino, intelligenza artificiale, linea di backup, server, lavoro da casa, cassa, Wi-Fi.
Alla fine c'è la richiesta già compilata, con la foto dell'ufficio.

**Non è nel sito e non manda email**: al posto dell'invio mostra l'email che arriverebbe a Idealogy. Entra nel sito solo dopo l'ok di Idealogy.

- `index.html` la pagina, da aprire con il server locale · `ufficio.css` lo stile · `pagina.js` le scelte, la richiesta e l'anteprima dell'email
- `ufficio.js` la scena 3D. Usa il motore del sito (`assets/hero3d/`) senza cambiarlo
- `modello-email.php` crea `modello-email.html` con lo stesso codice delle email vere (`lib/email-moduli.php`): va rilanciato se cambia la grafica delle email
- `costruisci.py` unisce tutto in `prova-ufficio.html`, un solo file che si apre anche dal telefono

Regole:
- Mai prezzi. Il profilo della linea è quello scritto in `connettivita-fibra/` e resta «da confermare» dopo la verifica di copertura
- Idealogylogòs e il lavoro da casa accendono anche il centralino, perché funzionano insieme
- Senza 3D restano scelte, riepilogo e richiesta. Con le animazioni ridotte l'ufficio cambia di colpo, senza movimento

Per metterla nel sito servono: `ufficio.js` in `assets/hero3d/pagine/`, la sezione nella pagina scelta, l'invio con `invia.php` (riepilogo e foto nell'email) e una riga nell'informativa privacy se la foto viene allegata.
