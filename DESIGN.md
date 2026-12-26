---
name: Idealogy
description: "Sito di Idealogy (Arezzo): fibra, telefonia VoIP, cloud e intelligenza artificiale per aziende. Connessi. Sempre."
source:
  - assets/sito.css
  - assets/idealogylogos-hero.css
  - suite-voce/suite.css
  - suite-ai/suite-ai.css
  - wiki/wiki.css
  - soluzioni-su-progetto/progetto.css
  - lib/email-moduli.php
generatedAt: "2026-12-24"
colors:
  navy: "#0B1130"
  navy-2: "#1A2350"
  navy-3: "#151D45"
  navy-line: "#1E2858"
  navy-dot: "#26306A"
  navy-edge: "#3A4680"
  navy-deep: "#070B22"
  ink: "#0E1430"
  ink-2: "#4A5068"
  bg: "#F4F5F9"
  surface: "#FFFFFF"
  line: "#E3E6F0"
  field: "#C9CEE0"
  chip: "#EEF0F6"
  sun: "#F2C94C"
  sun-dot: "#E0B232"
  sun-soft: "#FCF1D2"
  blue: "#3D6BF5"
  link: "#2F5BE0"
  link-hover: "#1C3FAF"
  blue-soft: "#E6EAF7"
  blue-light: "#7F98F5"
  blue-pale: "#9DB2FF"
  on-dark: "#D3D8EC"
  on-dark-2: "#B9C0DC"
  ok: "#22A559"
  ok-ink: "#165A2E"
  ok-soft: "#DDF3E4"
  req: "#B42318"
  natale: "#B3121D"   # solo versione di Natale della home, dal 1° dicembre al 5 gennaio, tranne il 30, il 31 e il 1° (Capodanno)
  befana: "#6A2BB0"   # solo il 6 gennaio, al posto del rosso
typography:
  fontFamily: "Poppins, system-ui, sans-serif"
  fontFiles: "assets/fonts/ (woff2 300-800, serviti dal sito, nessuna chiamata a Google)"
  display-home: { fontSize: "clamp(48px, 7vw, 92px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-2px" }
  display-page: { fontSize: "clamp(44px, 6vw, 76px)", fontWeight: 800, lineHeight: 1.02, letterSpacing: "-2px" }
  section-title: { fontSize: "clamp(32px, 4vw, 48px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-1px" }
  band-title: { fontSize: "clamp(22px, 2.6vw, 30px)", fontWeight: 800, lineHeight: 1.2, letterSpacing: "-.5px" }
  card-title: { fontSize: "22px", fontWeight: 700 }
  lead: { fontSize: "19px", lineHeight: 1.6 }
  body: { fontSize: "16px", fontWeight: 400, lineHeight: 1.6 }
  body-small: { fontSize: "15px", lineHeight: 1.6 }
  ui: { fontSize: "14px", fontWeight: 600 }
  label: { fontSize: "13px", fontWeight: 700, letterSpacing: "1.6px - 2px", textTransform: "MAIUSCOLO scritto nel testo" }
  label-small: { fontSize: "11px", fontWeight: 700, letterSpacing: "1.2px" }
  note: { fontSize: "13px" }
radius:
  pill: "999px"
  card: "20px"
  card-large: "24px"
  card-small: "16px"
  float: "14px"
  field: "12px"
  round: "50%"
spacing:
  wrap: "1240px"
  gutter: "24px"
  gutter-phone: "16px"
  section: "96px"
  hero-top: "72px"
  card-padding: "28px"
  form-card-padding: "40px"
  gap-small: "14px"
  gap: "20px"
  gap-large: "32px"
shadows:
  - { name: "float", value: "0 14px 34px rgba(0,0,0,.3)", purpose: "schede piccole che galleggiano sulle testate scure" }
  - { name: "card-dark", value: "0 18px 40px rgba(0,0,0,.35)", purpose: "schede bianche (pg-card) sopra il blu notte" }
  - { name: "menu", value: "0 24px 60px rgba(0,0,0,.35)", purpose: "tendine del menù" }
  - { name: "panel", value: "0 18px 48px rgba(11,17,48,.28)", purpose: "banner del consenso su fondo chiaro" }
  - { name: "glow-sun", value: "0 10px 24px rgba(242,201,76,.35)", purpose: "pulsante giallo al passaggio del mouse" }
  - { name: "glow-blue", value: "0 10px 24px rgba(61,107,245,.45)", purpose: "pulsante blu al passaggio del mouse" }
  - { name: "nav-active", value: "inset 0 -3px 0 #F2C94C", purpose: "voce del menù della pagina aperta" }
motion:
  - { name: "entrata", value: "cubic-bezier(.2,.7,.2,1)", purpose: "testi e schede che entrano (fadeUp .9s, pop 1s, cassetto .3s)" }
  - { name: "hover", value: ".2s", purpose: "pulsanti e schede: si alzano di 1-2px" }
  - { name: "comparsa", value: "ease-out .22s", purpose: "tendine del menù" }
  - { name: "ciclo", value: "ease-in-out", purpose: "animazioni che si ripetono (luci, onde, barre)" }
  - { name: "meno-movimento", value: "prefers-reduced-motion: reduce", purpose: "tutte le animazioni delle testate si fermano" }
breakpoints:
  - { name: "menu-desktop", value: "1101px", purpose: "da qui in su il menù orizzontale" }
  - { name: "menu-cassetto", value: "1100px", purpose: "sotto, menù a cassetto (hamburger)" }
  - { name: "tablet", value: "960px" }
  - { name: "telefono", value: "640px" }
  - { name: "telefono-stretto", value: "560px" }
icons:
  set: "SVG scritti a mano dentro le pagine, griglia 24x24"
  source: "index.html (menù e piede, copiati in tutte le pagine da strumenti/aggiorna-menu.py)"
  sizes: { xs: "12px", sm: "16px", md: "20px", lg: "22px" }
  style: { variant: "contorno (fill none)", strokeWidth: 2, check: 3 }
  container: { small: "34-36px", medium: "44px", large: "52px", shape: "cerchio pieno blu, giallo, blu notte o verde" }
components:
  button:
    source: "assets/sito.css (.btn, .btn-sun, .btn-blue, .btn-navy, .btn-ghost, .hdr-cta, .btn-send, .btn-dark, .cs-b, .tb-btn)"
    radius: "{radius.pill}"
    padding: "16px 28px"
    fontWeight: 700
    variants: { principale: "{colors.sun} su {colors.navy}", secondario: "{colors.blue} con testo bianco", scuro: "{colors.navy} con testo bianco", trasparente: "bordo bianco 1.5px, solo su fondo scuro" }
    states: [hover, focus-visible]
  card:
    source: "assets/sito.css (.prof, .prof-dark, .prof-sun, .info li, .ct-card, .sent)"
    radius: "{radius.card}"
    background: "{colors.surface}"
    border: "1px {colors.line}"
    padding: "28px"
    variants: { chiara: "bianca con bordo", scura: "{colors.navy} senza bordo", gialla: "{colors.sun} senza bordo" }
  field:
    source: "assets/sito.css (.field, .check, .form-err)"
    radius: "{radius.field}"
    border: "1.5px {colors.field}"
    padding: "12px 14px"
    fontSize: "16px"
    states: [focus-visible, errore]
  eyebrow:
    source: "assets/sito.css (.eyebrow, .kicker)"
    text: "{typography.label}"
    color: "{colors.link} su chiaro, {colors.sun} su scuro"
  page-hero:
    source: "assets/sito.css (.pg-hero, .pg-split, .pg-art, .float, .pg-card, .kicker)"
    background: "{colors.navy} con puntini {colors.navy-dot} ogni 28px e un alone blu"
  header:
    source: "assets/sito.css (.topbar, .hdr, .nav-desk, .drop, .mob-panel) + index.html"
  band:
    source: "assets/sito.css (.band)"
    background: "{colors.sun}"
  footer:
    source: "assets/sito.css (.foot)"
    background: "{colors.navy-deep}"
  consent-banner:
    source: "assets/sito.css (.consenso, .cs-in, .cs-b) + assets/sito.js"
  email:
    source: "lib/email-moduli.php (modello_email)"
---

# Stile del sito Idealogy

Questo file descrive come appare il sito: colori, caratteri, forme, ombre, movimenti e pezzi ricorrenti.
I valori in testa (tra le due righe `---`) sono quelli veri, misurati nel CSS il 9 dicembre 2026.
Il CSS resta l'originale: se cambi un colore, cambialo in `assets/sito.css` e poi aggiorna anche questo file.

La **tavola grafica** con tutto a colpo d'occhio è in [`design/tavola-grafica.html`](design/tavola-grafica.html)
(si apre nel browser e usa il CSS vero del sito). Lo screenshot è in [`design/tavola-grafica.png`](design/tavola-grafica.png).

## In breve

**Idea guida (proposta, da confermare): «Connessi. Sempre.»** È lo slogan della home e riassume lo stile:
un blu notte calmo e affidabile, come una rete che funziona sempre, acceso da un giallo che segnala
l'azione e la presenza di una persona vera. Il sito spiega cose tecniche (fibra, centralino, cloud) con parole
semplici e piccole animazioni che fanno vedere come funziona il servizio.

Cosa **non** deve sembrare: un portale di un grande operatore pieno di offerte lampeggianti; un sito
tecnico freddo, tutto grigio; una pagina "startup" con sfumature viola e foto di repertorio.

**Caratteristiche principali**
- Due colori del marchio: blu notte `#0B1130` e giallo `#F2C94C`. Il blu serve per link e dettagli.
- Un solo carattere, Poppins, caricato dal sito stesso.
- Forme morbide: pulsanti a pillola, schede con angoli di 20px, icone dentro cerchi.
- Testate scure con illustrazioni animate e schede che galleggiano.
- Fondo della pagina grigio chiarissimo, schede bianche con un bordo sottile.

## Colori

Pochi colori, sempre gli stessi. Ogni colore ha un nome (variabile CSS in `assets/sito.css`, riga 17).

### Blu notte (il fondo scuro del marchio)
- **Blu notte** (`--navy` `#0B1130`): testate, menù, pulsanti scuri, schede scure. È il colore del marchio.
- **Blu notte più chiaro** (`--navy-2` `#1A2350`): voce del menù al passaggio del mouse, superfici sopra il blu notte.
- **Blu notte medio** (`--navy-3` `#151D45`): fondi interni delle illustrazioni.
- **Righe su scuro** (`--navy-line` `#1E2858`): linee di separazione nel menù e nel piede.
- **Puntini** (`--navy-dot` `#26306A`): la griglia di puntini dietro le testate.
- **Bordo su scuro** (`--navy-edge` `#3A4680`): bordi di pulsanti e schede sopra il blu notte.
- **Blu notte profondo** (`--navy-deep` `#070B22`): piede della pagina, velo dietro il cassetto «Scrivi».

### Giallo (l'azione)
- **Giallo sole** (`--sun` `#F2C94C`): pulsante principale, barra dei contatti in alto, fascia finale, focus della tastiera, titoletti su fondo scuro.
- **Giallo pallini** (`--sun-dot` `#E0B232`): i tre pallini `●●●` prima dei titoletti su fondo chiaro.
- **Giallo tenue** (`--sun-soft` `#FCF1D2`): fondi leggeri, avvisi.

### Blu (link e dettagli)
- **Blu vivo** (`--blue` `#3D6BF5`): pulsante secondario, cerchi delle icone, aloni nelle testate.
- **Blu link** (`--link` `#2F5BE0`) e **al passaggio** (`--link-hover` `#1C3FAF`): link nel testo, titoletti su fondo chiaro.
- **Blu nebbia** (`--blue-soft` `#E6EAF7`), **blu chiaro** (`--blue-light` `#7F98F5`), **blu pallido** (`--blue-pale` `#9DB2FF`): dettagli delle illustrazioni ed etichette su fondo scuro.

### Testi e superfici
- **Inchiostro** (`--ink` `#0E1430`): testo principale.
- **Inchiostro grigio** (`--ink-2` `#4A5068`): descrizioni, note, testo secondario.
- **Fondo** (`--bg` `#F4F5F9`): fondo delle pagine.
- **Superficie** (`--surface` `#FFFFFF`): schede, moduli, tendine.
- **Riga** (`--line` `#E3E6F0`): bordi delle schede.
- **Campo** (`--field` `#C9CEE0`): bordo dei campi dei moduli.
- **Chip** (`--chip` `#EEF0F6`): pulsanti tondi grigi, barre di avanzamento vuote.

### Testo su fondo scuro
- **Su scuro** (`--on-dark` `#D3D8EC`) e **su scuro tenue** (`--on-dark-2` `#B9C0DC`): testi sopra il blu notte. Mai grigio puro.

### Stati
- **Verde ok** (`--ok` `#22A559`), **testo verde** (`--ok-ink` `#165A2E`), **fondo verde** (`--ok-soft` `#DDF3E4`): «attivo», «online», conferme.
- **Rosso obbligatorio** (`--req` `#B42318`): asterisco dei campi obbligatori, errori e barra dei guasti in corso.

**Regola dei due colori.** In ogni schermata il blu notte e il giallo sono i protagonisti; il blu vivo resta un dettaglio.
**Regola del giallo che chiama.** Il giallo pieno serve solo per l'azione principale (Chiama, Scrivi, Verifica) e per le fasce di invito: mai per grandi blocchi di testo.
**Regola delle variabili.** Nel CSS un colore si scrive sempre con la sua variabile (`var(--navy)`), mai con il codice.

## Caratteri

**Poppins** (pesi 300-800), servito da `assets/fonts/`, senza Google Fonts. Riserva: `system-ui, sans-serif`.
Carattere tondo e geometrico: amichevole ma ordinato, molto leggibile anche nei titoli grandi.

| Livello | Peso | Misura | Interlinea | Dove |
|---|---|---|---|---|
| Titolo della home | 800 | clamp(48px, 7vw, 92px), spaziatura -2px | 1.02 | «Connessi. Sempre.» |
| Titolo delle pagine | 800 | clamp(44px, 6vw, 76px), spaziatura -2px | 1.02 | testata di ogni pagina |
| Titolo di sezione | 800 | clamp(32px, 4vw, 48px), spaziatura -1px | 1.1 | inizio di ogni sezione |
| Titolo della fascia | 800 | clamp(22px, 2.6vw, 30px) | 1.2 | fascia gialla in fondo |
| Titolo di scheda | 700 | 22px | — | schede dei servizi |
| Introduzione | 400 | 19px | 1.6 | sotto il titolo delle testate |
| Testo | 400 | 16px | 1.6 | testo normale |
| Testo piccolo | 400 | 15px | 1.6 | descrizioni delle schede (la misura più usata) |
| Etichetta | 700 | 13px, spaziatura 1.6-2px, MAIUSCOLO | — | titoletti «●●● I NOSTRI SERVIZI» |
| Nota | 400 | 13px, colore `--ink-2` | — | note sotto i moduli |

Pesi usati: 700 per titoletti e pulsanti, 800 per i titoli grandi, 600 per etichette dei campi e link «Scopri».
I titoletti sono scritti in MAIUSCOLO direttamente nel testo, preceduti da tre pallini gialli.

**Regola dei titoli compatti.** I titoli grandi hanno sempre peso 800, interlinea 1.02-1.1 e spaziatura negativa.

## Profondità e ombre

Le schede su fondo chiaro sono **piatte**: bordo sottile `--line`, nessuna ombra.
Le ombre compaiono solo in tre casi: (1) cose che galleggiano sopra il blu notte (schede delle testate,
tendine del menù), (2) il banner del consenso, (3) l'alone giallo o blu sotto un pulsante al passaggio del mouse.

**Regola del piatto sul chiaro.** Su fondo chiaro una scheda ha il bordo, non l'ombra.

## Movimento

- Entrate: i testi della testata salgono e compaiono uno dopo l'altro (`fadeUp` .9s, ritardi .12s-.55s), curva `cubic-bezier(.2,.7,.2,1)`.
- Passaggio del mouse: pulsanti e schede si alzano di 1-2px in .2s.
- Tendine del menù: compaiono in .22s.
- Illustrazioni: piccole animazioni continue che mostrano il servizio (pacchetti che viaggiano nella fibra, onde della voce, barre che si riempiono, puntini «sta scrivendo»).
- Chi ha chiesto «meno movimento» al sistema non vede animazioni: le testate restano ferme e già visibili.

**Regola del movimento che spiega.** Un'animazione serve a far capire il servizio, non a decorare. Ogni animazione si ferma con `prefers-reduced-motion: reduce`.

## Misure dello schermo e impaginazione

- Larghezza massima del contenuto: 1240px, margini laterali 24px (16px sul telefono).
- Sezioni con 96px di spazio sopra e sotto.
- Sopra 1100px menù orizzontale; sotto, menù a cassetto.
- 960px: le griglie a più colonne si riducono. 640px: impaginazione da telefono, le schede che galleggiano spariscono.
- Le testate delle pagine interne hanno testo a sinistra e illustrazione a destra (`.pg-split`), una sotto l'altra sul telefono.

## Componenti

I pezzi veri stanno in `assets/sito.css` (vedi `source` in testa). Qui c'è solo come devono essere.

### Pulsanti
- **Forma:** pillola (`--pill`), testo 16px peso 700, spazio interno 16px × 28px.
- **Principale:** giallo con testo blu notte (`.btn-sun`, `.hdr-cta`). Uno solo per zona.
- **Secondario:** blu vivo con testo bianco (`.btn-blue`). **Scuro:** blu notte con testo bianco (`.btn-navy`, `.btn-send`).
- **Trasparente:** bordo bianco 1.5px, solo su fondo scuro (`.btn-ghost`).
- **Al passaggio:** si alza di 2px con alone del suo colore. **Tastiera:** contorno giallo di 3px staccato di 3px.

### Schede
- **Chiara:** bianca, bordo 1px `--line`, angoli 20px, spazio interno 28px (`.prof`, `.info li`).
- **Scura:** blu notte, senza bordo, titoletto giallo e testo `--on-dark` (`.prof-dark`, `.info-dark`).
- **Gialla:** giallo pieno, senza bordo (`.prof-sun`).
- **Modulo:** bianca, angoli 24px, spazio interno 40px (24px sul telefono) (`.ct-card`).

### Campi dei moduli
- Bordo 1.5px `--field`, angoli 12px, spazio 12px × 14px, testo 16px (così il telefono non ingrandisce la pagina).
- Etichetta sopra il campo, 14px peso 600; asterisco rosso `--req` per i campi obbligatori.
- Errori in rosso 14px sotto il modulo. Caselle di spunta 20px.

### Titoletto con i pallini
- `●●●` gialli + testo in MAIUSCOLO 13px peso 700, blu link su chiaro e giallo su scuro (`.eyebrow`).
- Variante a pillola con bordo (`.kicker`): sulle testate, con il pallino che pulsa.

### Testata 3D della home
- **Dove:** `assets/hero3d/`. Sette slide: la città che si accende, i cinque servizi fatti di punti di luce, una telefonata. Il testo sta a sinistra, la scena riempie tutta la testata dietro; sotto 1060px la scena sta sopra al testo.
- **Sul telefono** (sotto 640px) le slide hanno tutte l'altezza della più lunga: titoli su due righe, testo di cinque righe al massimo e niente etichette `.chips`, così nessuna slide resta con un vuoto in fondo.
- **Colori:** solo blu notte, blu vivo, blu chiaro, giallo e bianco, con bagliore sulle parti luminose. I valori sono scritti nelle scene in formato WebGL e corrispondono alle variabili di `assets/sito.css`.
- **Natale:** il rosso `--natale` `#B3121D` esiste solo per questa versione (etichetta della prima slide, slitta, luci), sempre insieme all'oro. Fuori dalle date di Natale (`assets/calendario.js`) non si usa.
- **Befana (solo il 6 gennaio):** al posto del rosso il viola `--befana` `#6A2BB0`, con oro e arancio: etichetta, fazzoletto, lucine, palline dell'albero e scia sono tutti coordinati. Il rosso di Natale quel giorno non c'è.
- **Capodanno (30 e 31 dicembre, 1° gennaio):** oro e blu notte, niente rosso di Natale. Etichetta bronzo `#7A5200`, orologio sul campanile, palco con l'anno a tubi luminosi su fondo scuro, brindisi, razzo e fuochi. La neve resta su tetti e logo.
- **Stagioni:** negli altri giorni la città cambia con il calendario (`stagioni.js`). Ogni stagione ha un suo cielo e pochi elementi riconoscibili: primavera viola-rosa con alberi in fiore, papaveri e rondini; estate arancio con girasoli, lucciole e mongolfiere con il simbolo Idealogy; autunno ramato con foglie, stormo e luna grande; inverno blu con neve, luna piena, camini e pupazzo di neve. Finestre gialle, fibra e archi di luce restano **sempre uguali**: sono il marchio. Questi colori valgono solo dentro la scena, mai per testi, pulsanti o schede.
- **Altre feste:** una scena per festa in `assets/hero3d/feste/`. La città, le finestre gialle, la fibra e gli archi di luce restano gli stessi; cambiano il cielo, le lucine, chi vola a scrivere gli auguri e i personaggi davanti alla porta. L'etichetta della prima slide prende il colore `--festa` della festa (testo bianco, bordo giallo, contrasto sempre sopra 6:1).
- **Logo a festa:** `neve.js` e `logo-festa.js` appoggiano un disegno sopra il logo senza toccarlo. Pezzi piccoli, sulle punte delle lettere, mai sopra «Communications and Cloud Computing».
- **Movimento ridotto:** la scena resta ferma sul fotogramma finale. Senza scheda grafica restano i disegni SVG.

### Mappa d'Italia (Verifica copertura e home)
- **Dove:** `verifica-copertura/`; la stessa mappa sta nella home, nella fascia «Tre passi per essere connessi», senza pannello e con i bordi sfumati. Pannello blu notte con angoli da 28px (22px sul telefono): testi e campo a sinistra, mappa a destra; sotto 1060px la mappa sta tra il campo e il risultato.
- **Come va:** si vede tutta l'Italia con le 110 province, che si alza a onda partendo da Arezzo. Si tocca la provincia (o si scrive il comune): la luce parte da Arezzo, la provincia si allarga e salgono i suoi comuni. «Tutta l'Italia» torna indietro.
- **Colori:** sette blu, mai uguali tra due vicini, con un solco sottile in mezzo; blu più chiaro sotto il mouse; giallo solo per quello che hai scelto, per Arezzo (la sede) e per i fili di luce. Segnaposto bianco. L'altezza dei blocchi segue le montagne vere.
- **Testi:** la mappa non promette la copertura. Porta sempre al modulo con il comune già scritto. In basso restano le fonti: confini Istat, posizione dei paesi GeoNames (CC BY 4.0).
- **Da Arezzo a tutta Italia** (`arezzo/`, testata): la stessa Italia, più bassa e in cinque blu, con la provincia di Arezzo in giallo. Otto linee di luce raggiungono otto città; ogni 2,1 secondi una si accende e mostra il nome. Senza 3D lo stesso disegno, con le linee che si allungano.
- **La provincia di Arezzo** (`arezzo/`, più in basso, in un riquadro blu notte da 24px): stessa grafica, una provincia sola. Ogni vallata ha il suo blu e a turno, ogni 3,4 secondi, si accende d'oro con i suoi comuni; i monumenti (Pieve, castello di Poppi) sono forme semplici, bianche e oro. Nel disegno senza 3D gli stessi colori.

### Datacenter da esplorare (Datacenter e cloud)
- **Dove:** `datacenter-cloud/`. Elenco delle otto parti a sinistra, sala 3D a destra; sul telefono la sala sta sopra e sotto c'è la scheda della parte scelta con le frecce.
- **Come si usa:** si gira trascinando (sul telefono in orizzontale, in verticale scorre la pagina), si sceglie toccando i punti gialli o l'elenco. La parte scelta viene avanti, quelle che la coprono si abbassano, «Torna a tutta la sala» riporta all'inizio.
- **Colori:** armadi blu, giallo per i punti da toccare e per la fibra, rosso solo per il guasto simulato, verde per quello che è ripartito.
- **Testi:** in basso resta scritto «Ricostruzione illustrativa».

### Cambio di operatore (Wiki)
- **Scena:** due telefoni su due pedane, grigio il vecchio e bianco con il bordo giallo il nuovo. Sulla fattura si accende il codice, poi le quattro cifre dello 0575 saltano una alla volta sul telefono nuovo, che squilla. Giro di 11 secondi.

### Il viaggio di una chiamata (Centralino in cloud)
- **Dove:** `centralino-cloud/`, sezione «Il viaggio di una chiamata.». La scena resta ferma sullo schermo e lo scorrimento fa avanzare la telefonata: cliente, risponditore, coda, collega, report. Tornando indietro torna indietro anche la chiamata.
- **Testi:** a sinistra le cinque tappe, grande solo quella in corso; sul telefono la tappa in corso sta in basso. Una riga gialla in fondo dice a che punto sei. «Salta il viaggio» porta alla sezione dopo.
- **Colori:** giallo per il cliente e per la chiamata che si muove, verde per chi è libero, rosso per chi è occupato e per la chiamata da richiamare.
- **Senza 3D o con movimento ridotto:** le cinque tappe scritte, una accanto all'altra sul computer.

### Costruiscilo in 3D (pagina unica, Aziende, Studi, Negozi, Privati e condomini)
- Sezione `.uf` su blu notte: a sinistra le scelte (404px), a destra la stanza `.uf-palco`, che resta ferma mentre si scorre. Sotto i 1060px la stanza sta in alto, ferma, alta il 44% dello schermo.
- Bottoni tondi da 44px per più e meno, interruttori `.uf-int` gialli quando sono accesi, riga scelta con fondo `--navy-2`. In fondo «Mandaci…» giallo e «Condividi» con il solo bordo.
- Il condominio è aperto sul davanti come una casa di bambola: finestre e stanze spente sono blu, con la fibra si accendono calde una dopo l'altra. La fibra è gialla, la chiamata del citofono verde.
- La richiesta `.uf-richiesta` compare al tocco: foto 8:5 con angoli 22px, riepilogo e modulo bianco con angoli 28px.
- Senza 3D restano scelte, riepilogo e modulo in una colonna sola.

### Wi-Fi aziendale
- **Dove:** `wifi-aziendale/` (stile in `wifi.css`, sopra a `costruisci.css`). Passi numerati a sinistra perché sono davvero una sequenza; piantina 3D a destra, ferma in alto sul telefono.
- **Pavimento colorato:** è il segnale stimato. Verde `#27C07A` forte, giallo del marchio buono, arancio `#FF8C42` debole, rosso `#D64545` quasi niente. Sempre con la legenda; questi colori non si usano per altro nella pagina.
- **Oggetti:** muri tagliati bassi, computer, persone e apparati più grandi del vero per vederli. Muri di mattoni terracotta, cartongesso bianco, vetro trasparente, pietra sabbia, cemento grigio.
- **Comandi:** pastiglie per una scelta sola, interruttori per sì/no, attrezzi con icona e nome per segnare sulla piantina.
- **Senza 3D:** la stessa piantina disegnata piatta. Con movimento ridotto la scena sta ferma e si gira solo trascinando.

### Lancio nella home
- `.lancio`: riquadro blu notte con angoli 28px, testo e pulsante giallo a sinistra, foto della stanza a destra che sfuma nel fondo. Tutto il riquadro è un link.

### La sfera di Idealogylogòs (Intelligenza artificiale)
- **Dove:** `intelligenza-artificiale/`, sezione «Fagli una domanda.». Conversazione a sinistra, sfera blu con i pallini gialli del marchio a destra; sul telefono la sfera sta sopra.
- **Come si comporta:** ascolta mentre scrivi, i pallini girano mentre pensa, si muovono mentre risponde. Le domande pronte sono pillole blu; dopo ogni risposta ne arrivano altre tre.
- **Testi:** dice sempre che è una dimostrazione con risposte preparate. Senza 3D resta la conversazione.

### Testata delle pagine
- Fondo blu notte con griglia di puntini ogni 28px e un alone blu in alto a destra.
- Titoletto a pillola, titolo grande, introduzione 19px, pulsanti; a destra una **scena 3D animata** diversa per ogni pagina (`assets/hero3d/pagine/`), che occupa tutta la colonna. Sul telefono sta sopra al testo.
- **Stile delle scene:** oggetti morbidi e tondeggianti, materiale opaco, colori del marchio (blu notte, blu vivo, blu chiaro, giallo, bianco), una sola cosa protagonista, luce calda gialla per ciò che «funziona» e fili di luce per i collegamenti. Entrata in circa 2 secondi, poi un movimento lento e continuo.
- **Riserva:** senza scheda grafica resta l'illustrazione SVG animata con 1-3 schede bianche che galleggiano (`.float`, `.pg-card`).

### Pannello (back office)
- **Dove:** `pannello/`, stile in `pannello/pannello.css`. Usa colori, caratteri e pulsanti di `assets/sito.css`: niente variabili nuove.
- **Struttura:** colonna blu notte a sinistra con il logo e le voci, contenuto su fondo chiaro. Sul telefono la colonna diventa una barra in basso.
- **Schede in alto:** numeri grandi, una frase, si toccano per filtrare l'elenco. Il giallo segna solo quello che aspetta una risposta.
- **I cinque puntini:** uno per ogni giorno lavorativo promesso, si spengono man mano. Accanto c'è sempre la frase («Restano 4 giorni»): il colore non basta mai da solo.
- **Grafici:** barre di un colore solo, ridisegnate alla larghezza vera. Il numero del giorno compare con mouse, dito o frecce della tastiera.
- **Ingresso:** scena 3D dello scudo a sinistra, modulo a destra. Dentro il pannello niente 3D: si deve aprire subito.
- **Barra in «Wi-Fi aziendale»:** pillola blu notte in basso con il nome del cliente e «Salva nel pannello». La vede solo chi arriva dal pannello.

### Avvisi di guasti e manutenzioni
- **Dove:** una barra sopra quella gialla dei contatti, in tutte le pagine, e le schede «Stato dei servizi» in `assistenza/#stato`. Stili `.avviso` e `.stato-…` in `assets/sito.css`, testi e disegni in `assets/avvisi.js`, usato anche per l'anteprima nel pannello.
- **Colori:** rosso `--req` guasto in corso, blu `--link` manutenzione, blu notte `--navy-2` comunicazione, verde `--ok-ink` risolto. Testo sempre bianco. Il colore non basta mai da solo: c'è sempre il disegno e la parola («Guasto in corso»).
- **Una barra sola:** mostra l'avviso più importante; se ce ne sono altri il rimando dice quanti sono. Non lampeggia e non si muove.
- **Testi:** cosa succede, da quando e, se si sa, entro quando si risolve. Niente scuse lunghe e niente orari inventati.

### Menù e piede
- Barra gialla dei contatti in alto, poi menù blu notte con logo, voci a pillola e pulsante giallo «Scrivici».
- La voce della pagina aperta ha una riga gialla sotto.
- Tendine bianche con angoli 20px e icone nei cerchi.
- Dal 1° dicembre al 6 gennaio un po' di neve sul logo (`assets/neve.js`): bianca con l'ombra azzurra, sopra le lettere e i puntini. Il logo resta com'è.
- Piede blu notte profondo, testi `--on-dark`, sei colonne che diventano 3, 2 e 1.
- Sopra l'ultima riga del piede: loghi del finanziamento europeo su fondo bianco (angoli 10px, larghi 380px) con il testo accanto; sul telefono uno sotto l'altro.
- Il menù e il piede si cambiano **solo** in `index.html`, poi `python3 strumenti/aggiorna-menu.py`.

### Fascia finale e banner del consenso
- Fascia gialla con una frase grande e un pulsante scuro (`.band`).
- Banner del consenso: scheda bianca in basso, angoli 20px, tre pulsanti a pillola con bordo blu notte (`.cs-b`).

### Email dei moduli
- `lib/email-moduli.php` usa gli stessi colori: testata blu notte con logo, dettagli giallo, fondo `#F4F5F9`, bordi `#E3E6F0`, link `#2F5BE0`. Ogni modulo ha la sua immagine in testa (`assets/email/`, si rifanno da `design/email/`).

### Controllo «sei una persona»
- Riquadro sopra il pulsante d'invio dei moduli (`.umano`): un tocco, tre stati (da toccare; sta controllando, con i pallini del simbolo che si accendono; fatto, blu notte con testo bianco). Mai immagini da riconoscere.

### Rete di sicurezza dei moduli
- Se il server o la connessione fermano l'invio, sotto il controllo compare il riquadro `.salva`: fondo giallo chiaro (`--sun-soft`), angoli 16px, titolo in grassetto, pulsante scuro «Mandalo con la tua email» e «Copia il messaggio» sottolineato. Non compare mai per gli errori di compilazione: quelli restano nella riga rossa (`.form-err`).
- L'email si prepara solo al tocco: nome e messaggio non vanno mai dentro un link, perché i clic sui link email finiscono nelle statistiche.

## Icone

**Tipo:** disegnate in SVG dentro le pagine, griglia 24×24, solo contorno, tratto 2 (2.2-3 per frecce e spunte); circa un terzo ha le estremità arrotondate.
**Misure:** 16px nel testo e nei pulsanti, 20-22px nei cerchi, 12px per le spunte piccole.
**Cerchi:** le icone stanno quasi sempre dentro un cerchio pieno (36, 44 o 52px) blu vivo, giallo, blu notte o verde (`.bg-blue`, `.bg-sun`, `.bg-navy`, `.bg-ok`).
**Colore:** il contrasto è fisso: icona blu notte nel cerchio giallo, icona gialla o bianca nel cerchio blu notte o blu.

**Regola di una sola famiglia.** Tutte le icone hanno lo stesso stile a contorno. Niente librerie esterne, niente icone piene.

## Da fare e da non fare

### Da fare
- **Usa** il giallo `#F2C94C` per l'azione principale e il blu notte `#0B1130` per i fondi scuri.
- **Usa** le variabili CSS (`var(--sun)`), mai il codice del colore.
- **Usa** angoli 20px per le schede e la pillola per i pulsanti.
- **Metti** il titoletto con i tre pallini prima di ogni titolo di sezione.
- **Dai** a ogni pagina una testata animata (vedi `CLAUDE.md`), che si ferma con «meno movimento».
- **Scrivi** in italiano semplice, frasi brevi.

### Da non fare
- **Non** aggiungere colori nuovi senza dargli una variabile in `assets/sito.css`.
- **Non** usare grigio puro per i testi su fondo scuro: usa `--on-dark`.
- **Non** mettere ombre sulle schede su fondo chiaro.
- **Non** usare altri caratteri oltre a Poppins, né caricarlo da Google.
- **Non** usare il giallo come fondo di testi lunghi.
- **Non** fare testi dei campi più piccoli di 16px.

## Differenze note (da decidere, non sono regole)

> Questa parte **non** è lo stile da seguire: è l'elenco dei punti dove il CSS di oggi si allontana dalle regole sopra.
> Per ognuno va deciso se correggerlo o tenerlo come eccezione voluta.

- **Colori delle illustrazioni senza variabile** — giallo chiaro `#FFF4CC` (riflessi, fibra) e azzurro `#C9D6FF` (testi e dettagli degli SVG), più `#E6EBFF` nella scritta che luccica. 34 punti in 20 file (pagine, `assets/sito.css:256-257` e `assets/idealogylogos-hero.css:3`). Proposta: due variabili nuove (`--sun-light`, `--blue-mist`).
- **Colori fuori palette nella Suite AI** — verde WhatsApp `#D9F9E6`/`#15583B` e azzurro Telegram `#D9EFFF`/`#174E78` in `suite-ai/suite-ai.css:122-123, 185-186`. Probabilmente voluti (colori delle app): da confermare.
- **Rosso chiaro su scuro** — `#FF8A80` in `connettivita-fibra/index.html:84` per i segnaposto su fondo scuro. Un caso solo.
- **Giallo di riserva diverso** — `var(--sun-soft, #FFF6D6)` in `cookie/` e `privacy/`: la riserva non coincide con `--sun-soft` (`#FCF1D2`). Si può togliere la riserva.
- **Bianco scritto a mano** — `#fff` usato 109 volte al posto di `var(--surface)`. Stesso colore, quindi nessun danno visibile.
- **Icone con il colore scritto** — circa 2.900 icone hanno il colore nel codice (`stroke="#F2C94C"`, `#0B1130`, `#FFFFFF`), solo 432 usano `currentColor`. Se un giorno cambia un colore del marchio, va cambiato anche lì (lo script del menù aiuta per menù e piede).
- **Troppi raggi** — 40 valori diversi. I principali vanno bene (20px, pillola, 50%, 24px, 16px, 12px); in più ci sono 10px (9 volte, Suite e Wiki), 14px, 18px, 8px, 26px, 28px. E `999px` scritto 3 volte invece di `var(--pill)` (`suite-ai/suite-ai.css:117`, `suite-voce/suite.css:146`, `soluzioni-su-progetto/progetto.css:37`).
- **Due sistemi di misura per il testo** — il sito usa i px (15px, 14px, 13px…), le sezioni Suite Voce, Suite AI, Wiki e Soluzioni su progetto usano i rem (.85rem, .82rem, .76rem, .72rem…). In tutto 57 misure diverse.
- **Troppe misure dello schermo** — 11 larghezze diverse nelle media query (420, 480, 520, 560, 640, 720, 760, 900, 960, 1080, 1180) oltre a 1100/1101 e 1240. Le principali sono 640, 960 e 1100.
- **Ombre sparse** — 36 ombre diverse; le Suite ne hanno di proprie (`0 24px 60px #070b2266`, `0 5px 16px #0b113018`).
- **Curve di movimento singole** — `cubic-bezier(.7,0,.3,1)` (parole che ruotano) e `cubic-bezier(.6,0,.3,1)` (fibra), una volta sola ciascuna.
