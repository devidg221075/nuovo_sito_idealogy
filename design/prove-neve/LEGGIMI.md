# Neve sul logo (prova, dicembre 2026)

Un po' di neve sul logo della barra in alto nei giorni di festa (dal 1° dicembre al 6 gennaio, come la città della home).

**Non è nel sito**: entra solo dopo l'ok di Idealogy.

- Il logo non si tocca: la neve è uno strato sopra, con le stesse misure (`viewBox` del logo). Va bene per il logo intero e per quello breve
- `neve.js` disegna la neve dove c'è una lettera sotto; cresce in una decina di secondi e poi resta ferma, i fiocchi continuano · `neve.css` lo stile
- Con «riduci movimento» la neve c'è già e niente si muove

Per metterla nel sito: i due file si caricano solo nelle date giuste, da `assets/sito.js`, in tutte le pagine.
