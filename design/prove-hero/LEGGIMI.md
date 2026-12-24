# Tre prove di hero

Prove per la parte alta della home, fatte prima di toccare il sito. **Le tre idee sono state approvate e ora sono nella home**: le scene vere stanno in `assets/hero3d/`. Questa cartella resta come archivio e non va online: `prepara-ftp.py` copia solo i file del sito.

Per vederle: apri `prove-hero.html` con un doppio clic. È un file unico, funziona anche senza connessione.

1. **La città che si accende**: una luce corre sulla fibra fino a una città toscana ispirata ad Arezzo, le finestre si accendono e con loro la parola «Sempre.».
2. **Punti di luce**: i dodici punti del logo si aprono e diventano i cinque servizi.
3. **Una telefonata**: le voci di due persone fanno vibrare la linea, parola per parola.

## File

- `motore.js`: camera, colori e bagliore, in WebGL2 senza librerie esterne.
- `scena-citta.js`, `scena-punti.js`, `scena-voce.js`: una scena per file.
- `pagina.html` e `regia.js`: testi, pulsanti, tempi e barra di prova.
- `costruisci.py`: unisce tutto, con stile e caratteri del sito, in `prove-hero.html`. Va rilanciato dopo ogni modifica.

## Regole seguite

- Con «movimento ridotto» attivo nel sistema, la scena resta ferma sul fotogramma finale.
- Se la scheda è nascosta o la hero è fuori dallo schermo, l'animazione si ferma.
- Se il dispositivo rallenta, scende la definizione dell'immagine e non la fluidità.
