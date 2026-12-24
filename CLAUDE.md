# Istruzioni per Claude

## Repository

- Il sito pubblico Idealogy (idealogy.it) sta **sempre e solo** in questo repository, `devidg221075/nuovo_sito_idealogy`.
- Pagine, file e modifiche del sito non vanno mai in altri repository (per esempio `kalliope-pannello` o `gestionale-idealogy`).
- I vecchi repository `idealogy220411/idealogy-sito` e `idealogy220411/sito_idealogy` non si usano più: tutta la loro storia è stata spostata qui il 24 dicembre 2026.

## Menù

- Il menù è **uguale in tutte le pagine**: barra dei contatti in alto, menù principale (con «Servizi» a tendina), menù a cassetto per telefono e tablet, piede.
- Il menù si modifica **solo nella home** (`index.html`), poi si lancia `python3 strumenti/aggiorna-menu.py`, che lo copia in tutte le pagine. Quando si aggiunge, si toglie o si rinomina una pagina, si aggiorna il menù così, nello stesso commit.
- In ogni pagina la voce della pagina aperta è evidenziata (`aria-current="page"`).

## Testata di ogni pagina

- **Ogni pagina** ha una testata animata come la home: testo a sinistra (etichetta, titolo, frase, pulsanti) e a destra un'illustrazione animata **sul tema della pagina**, con schede che galleggiano. Classi comuni in `assets/sito.css` (`pg-hero`, `pg-split`, `pg-art`, `float`, `pg-card` e le animazioni); posizione delle schede nel `<style>` della pagina.
- Le schede non coprono le parti importanti del disegno; sotto i 640 px restano nascoste. Con «Riduci movimento» le animazioni si fermano e il testo resta visibile.

## Stile

- Colori, caratteri, forme e componenti sono descritti in `DESIGN.md`; la tavola grafica è in `design/tavola-grafica.html` (con lo screenshot `design/tavola-grafica.png`). Leggili prima di toccare l'aspetto del sito.
- Colori sempre con le variabili di `assets/sito.css` (`var(--sun)`), mai con il codice. Se cambi un colore, un raggio o un componente, aggiorna anche `DESIGN.md` e rigenera lo screenshot della tavola.

## Come comunicare con l'utente

- Scrivi sempre in italiano, in modo semplice.
- Fai **una sola domanda alla volta**, sempre con **scelte suggerite** (strumento AskUserQuestion), lasciando la possibilità di rispondere con "Altro".
- Aspetta la risposta prima di fare la domanda successiva.
