# Prova: il viaggio di una chiamata

Scena 3D guidata dallo scorrimento, pensata per la sezione «Il viaggio di una chiamata» di `centralino-cloud/`.
**È una prova: non è nel sito e non finisce nel pacchetto** (`prepara-ftp.py` non copia la cartella `design/`).

- `index.html` – la prova da aprire con il server locale · `viaggio.js` – la scena · `pagina.js` – lega la scena allo scorrimento · `viaggio.css` – lo stile
- `costruisci.py` – unisce tutto in `prova-viaggio.html`, un solo file che si apre anche dal telefono

Cinque tappe: il cliente chiama, il risponditore lo accoglie, la coda lo smista, il collega risponde, resta tutto scritto.
Senza 3D, o con le animazioni ridotte, restano le cinque tappe scritte.

Per metterla nel sito, dopo l'ok: spostare `viaggio.js` in `assets/hero3d/pagine/`, stile e script accanto alla pagina, e sostituire l'elenco che c'è ora.
