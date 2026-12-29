# nuovo_sito_idealogy

Sito pubblico di Idealogy (idealogy.it).

## Struttura

| File | Cosa contiene |
|---|---|
| `index.html` | Home page |
| `contatti/index.html` | Pagina Contatti |
| `connettivita-fibra/index.html` | Servizio Connettività in fibra: tecnologie (FTTH, FTTC, FTTO, GBE) con tabella di confronto, sempre inclusi, profili, come si parte |
| `datacenter-cloud/index.html` | Servizio Datacenter e cloud: server virtuali, backup e disaster recovery, housing, il datacenter, per chi è, fibra, come si parte, domande frequenti |
| `siti-web-domini-email/index.html` | Servizio Web, domini ed email: servizi, nel dettaglio, dove stanno sito e posta, come lavoriamo, domande frequenti |
| `intelligenza-artificiale/index.html` | Servizio Intelligenza artificiale (Idealogylogòs): funzioni, conversazione di esempio, per chi è, funziona con il centralino, come si parte, domande frequenti |
| `centralino-cloud/index.html` | Servizio Centralino in cloud (Idealogy PBX): funzioni, viaggio di una chiamata, perché nel cloud, integrazioni, come si parte, domande frequenti |
| `telefonia-voip/index.html` | Servizio Telefonia VoIP: servizi, flat o a consumo, come si passa a Idealogy, centralino, domande frequenti |
| `aziende/`, `studi-professionali/`, `negozi-retail/` | Pagine «Soluzioni» (per chi lavoriamo): esigenze, soluzioni con link ai servizi, come si parte. Si modificano a mano. **`strumenti/genera-soluzioni.py` non va più lanciato**: serviva alla prima versione e rimetterebbe testi e titoli superati |
| `chi-siamo/index.html` | Chi siamo: chi è Idealogy, la nostra mission, i nostri valori, cosa facciamo e il nostro ruolo (testi dal sito attuale, sistemati) |
| `arezzo/index.html` | Da Arezzo a tutta Italia: l'Italia in 3D con le linee che partono da Arezzo, come lavoriamo, i servizi, le cinque vallate con i loro comuni, la sede, domande frequenti. Comuni e disegni li scrive `strumenti/aggiorna-arezzo.py` |
| `diventa-partner/index.html` | Diventa partner: per chi è, cosa offriamo, come funziona, modulo di candidatura (link nel piede) |
| `non-trovata/index.html` | Pagina «non trovata» (404): `prepara-ftp.py` la trasforma in `404.html` e il `.htaccess` la mostra per ogni indirizzo inesistente |
| `privacy/index.html`, `cookie/index.html` | Informativa privacy e cookie policy (link nel piede e nei moduli) |
| `verifica-copertura/index.html` | Pagina Verifica copertura: richiesta con indirizzo e recapiti, come funziona, tecnologie in breve, domande frequenti |
| `assistenza/index.html` | Pagina Assistenza: controlli veloci, download e guide, domande frequenti, richiesta di assistenza |
| `assets/sito.css` | Parti comuni a tutte le pagine: colori, testo, barra in alto, menù, menù a cassetto, modulo, pulsanti, piede |
| `assets/sito.js` | Comportamenti comuni: menù Servizi, menù a cassetto, modulo «Scrivi», invio dei moduli, tasto Esc |
| `assets/fonts/` | Font Poppins (300–800) serviti dal sito, con la licenza `OFL.txt` |
| `assets/logo-idealogy.svg`, `logo-idealogy-breve.svg` | Logo ufficiale in negativo (bianco e giallo, per fondo scuro): completo e senza sottotitolo (telefono e schermi medi) |
| `assets/condivisione.jpg` | Immagine per le condivisioni (WhatsApp, LinkedIn, Facebook), 1200×630, uguale per tutte le pagine. Nelle pagine l'indirizzo è `https://www.idealogy.it/assets/…`: `prepara-ftp.py` lo adatta alla cartella sul server |
| `assets/hero3d/` | Tutto il 3D del sito, senza librerie esterne. `motore.js` (motore WebGL2), `regia.js` (carica la scena giusta e la segue). **Home:** `citta.js`, `punti.js`, `voce.js`, più `natale.js` e `stagioni.js` che cambiano la città con il calendario. **Pagine interne:** `officina.js` (forme e materiali), `pezzi.js` (telefoni, schermi, persone, nuvole…) e una scena per pagina in `pagine/`. Due immagini di riserva per chi non ha il 3D |
| `assets/hero3d/stanza.js` | Scene 3D dentro una pagina, fuori dalla testata: si caricano solo quando ci arrivi. La usano la mappa di `verifica-copertura/` (`mappa.js`, `mappa.css` e la scena `assets/hero3d/pagine/mappa.js`), il datacenter da esplorare di `datacenter-cloud/` (`esplora.js`, `esplora.css` e la scena `assets/hero3d/pagine/esplora.js`), il viaggio di una chiamata di `centralino-cloud/` (`viaggio.js`, `viaggio.css` e la scena `assets/hero3d/pagine/viaggio.js`) e la sfera di `intelligenza-artificiale/` |
| `intelligenza-artificiale/risposte.js`, `logos.js`, `logos.css` | La sfera «Fagli una domanda»: dimostrazione con risposte già scritte (`risposte.js`), senza intelligenza artificiale. La scena è `assets/hero3d/pagine/sfera.js` |
| `assets/fondi-europei.jpg`, `poster-ar4business.pdf` | Loghi e poster del finanziamento europeo (POR FESR Toscana), nel piede di ogni pagina |
| `suite-voce/`, `suite-ai/`, `wiki/`, `soluzioni-su-progetto/` | Sezioni con più pagine: funzioni del centralino, strumenti di intelligenza artificiale, guide passo passo, progetti su misura |
| `lib/` | Parti usate da `invia.php`: `email-moduli.php` (grafica delle email), `persona.php` (controllo «sono una persona»), `posta.esempio.php` (modello per la password della posta), PHPMailer |
| `assets/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Icona del sito (scheda del browser, schermata Home del telefono) |
| `invia.php` | Invio dei moduli per e-mail |
| `avviso.php`, `assets/avvisi.js` | Gli avvisi di guasti e manutenzioni accesi nel pannello: la barra in cima alle pagine e «Stato dei servizi» in Assistenza |
| `strumenti/aggiorna-menu.py` | Copia menù e piede della home in tutte le altre pagine |
| `strumenti/aggiorna-google.py` | Scrive in ogni pagina indirizzo ufficiale, anteprime per le condivisioni e percorso per Google, partendo da titolo e descrizione |
| `strumenti/prepara-ftp.py` | Prepara i file da caricare via FTP (`pacchetto/` e `pacchetto.zip`, esclusi da git) |
| `strumenti/mappa-italia.py` | Ridisegna la mappa d'Italia di «Verifica copertura» (110 province e tutti i comuni, in `verifica-copertura/province/`) dai confini Istat. Una volta l'anno, quando l'Istat li aggiorna; poi `aggiorna-mappa.py` e `aggiorna-arezzo.py` |
| `strumenti/aggiorna-arezzo.py` | Scrive nella pagina «Da Arezzo a tutta Italia» l'Italia, la provincia, le vallate e i comuni, dai dati della mappa |
| `DESIGN.md` | Stile del sito: colori, caratteri, forme, ombre, movimento, componenti e differenze note (non va online) |
| `design/tavola-grafica.html`, `.png` | Tavola grafica: tutto lo stile a colpo d'occhio, con il CSS vero del sito (non va online) |

Ogni pagina ha nel proprio `<style>` solo le sue parti. Il menù è scritto in ogni pagina e va tenuto **uguale ovunque**: si modifica solo nella home (`index.html`) e poi si lancia `python3 strumenti/aggiorna-menu.py`, che lo copia in tutte le pagine interne (anche quelle dentro le sezioni, come `suite-voce/analisi/`) con i percorsi giusti e la voce attiva evidenziata. Il pulsante «Scrivi» apre la finestra nelle pagine che la contengono (home, Suite Voce, Suite AI); nelle altre porta a Contatti.

Una pagina nuova è una cartella con un `index.html` (si parte da una copia di `contatti/index.html`) con la sua scena in `assets/hero3d/pagine/`; dopo averla creata e aggiunta al menù della home, si lancia lo strumento.

## Provarlo in locale

Nella cartella del sito: `php -S localhost:8000`, poi apri http://localhost:8000. Così funzionano anche i link tra le pagine e `invia.php` (per l'invio vero serve un server di posta).

## Caricare il sito via FTP

1. Nella cartella del sito: `python3 strumenti/prepara-ftp.py --prova` (cartella di prova) oppure `python3 strumenti/prepara-ftp.py` (sito vero).
2. Carica **tutto il contenuto** di `pacchetto/` (o del file `pacchetto.zip` scompattato) nella cartella scelta, per esempio `/nuovo/`, compreso il file nascosto `.htaccess`: in FileZilla attiva «Server → Forza la visualizzazione dei file nascosti».
3. Apri la cartella dal browser e prova pagine, menù e invio dei moduli.

Cosa fa lo strumento: copia solo i file del sito (non README, CLAUDE.md, strumenti), toglie commenti e spazi superflui da HTML e CSS, aggiunge a `sito.css` e `sito.js` un numero di versione (il browser scarica subito i file nuovi) e scrive il `.htaccess` (Apache) con compressione, cache e intestazioni di sicurezza (tra cui Content-Security-Policy: script, stili, font e immagini solo dal sito; HSTS solo in HTTPS). Con `--prova` le pagine hanno anche «noindex»: Google non mette la cartella di prova nei risultati. La cartella di prova è `/nuovo/`; se ne usi un'altra aggiungi `--cartella=nome` (serve alla pagina «non trovata»).

### Mettere il sito su www.idealogy.it, al posto di quello attuale

1. **Copia di sicurezza** del sito attuale (WordPress): file e database.
2. Sposta i vecchi file fuori dalla cartella pubblica, compresi `index.php` e `.htaccess`: se restano, WordPress continua a rispondere al posto delle pagine nuove.
3. Carica il contenuto di `pacchetto.zip` e **rinomina `htaccess-da-unire.txt` in `.htaccess`**. Ha un altro nome per non sovrascrivere quello attuale senza accorgersene. Se nel vecchio `.htaccess` ci sono righe messe dal fornitore del server (per esempio la versione di PHP), copiale in cima al nuovo.
4. Prova un vecchio indirizzo, per esempio `www.idealogy.it/linea-ftth/`: deve portare a Connettività in fibra. Prova anche `idealogy.it` senza www.
5. In Google Search Console invia `https://www.idealogy.it/sitemap.xml`.

Il `.htaccess` del sito vero fa anche questo: porta le pagine del vecchio sito a quelle nuove (elenco `VECCHI` in `prepara-ftp.py`), usa sempre l'indirizzo con www (prima lo faceva WordPress) e toglie `index.html` dagli indirizzi.

Tutti i file funzionano in qualunque cartella (i percorsi sono relativi). Il sito non scarica niente da altri server: font e icone sono nel pacchetto.

## Pubblicare da GitHub

`.github/workflows/pubblica.yml` prepara il sito, lo controlla e lo carica sul server con `strumenti/pubblica.py`. **È spenta** finché non si fanno i passi qui sotto. Lo zip a mano resta sempre possibile.

Per accenderla:

1. **Hosting**: crea un accesso FTP nuovo, solo per questo, che veda soltanto la cartella del sito. Serve il collegamento cifrato (FTPS).
2. **GitHub → Settings → Environments → New environment**: nome `sito-vero`. Spunta «Required reviewers» e scegli chi approva; in «Deployment branches and tags» lascia solo `main`.
3. Nella stessa pagina, **Environment secrets**: `SITO_SERVER` (nome del server, con `:porta` se non è la 21), `SITO_UTENTE`, `SITO_PASSWORD`, `SITO_CARTELLA` (la cartella del sito vista da quell'accesso, spesso `/`).
4. **Actions → Pubblica il sito → Run workflow → prova**: dice quanti file cambierebbero e non scrive niente.
5. Se la prova è giusta, rilancia con **pubblica** e guarda il sito.
6. Per farla partire a ogni aggiornamento di `main`: **Settings → Secrets and variables → Actions → Variables**, `PUBBLICAZIONE` = `accesa`. Prima di caricare aspetta comunque l'approvazione. Per spegnerla, cancella la variabile.

Che cosa garantisce: carica solo i file cambiati, non cancella niente, non tocca le chiavi (`lib/segreto.php`, `lib/posta.php`, `lib/dati.php`) né il `.htaccess` principale (se le regole cambiano, avvisa), si ferma se la cartella non è quella del sito. Per tornare indietro si annulla la modifica su `main` e si pubblica di nuovo.

Il registro su GitHub è **pubblico**: non deve mai contenere il nome del server, la cartella o le sue risposte.

## Invio dei moduli (`invia.php`)

- I moduli inviano una notifica interna e, se è presente un indirizzo email valido, una conferma al cliente («ti ricontattiamo entro 5 giorni lavorativi»). I modelli Idealogy contengono una versione HTML e una versione testuale e un'immagine diversa per ogni modulo (in `assets/email/`, si rifanno da `design/email/`). L’invio interno precede la conferma al cliente.
- **Tutti i moduli** (contatti, verifica copertura, assistenza, partner) arrivano a **info@idealogy.it**.
- **Controllo «Confermo che sono una persona»** (`lib/persona.php`): un tocco, nessun servizio esterno e nessun cookie. Il browser fa un piccolo calcolo su un gettone firmato dal server, che vale una volta sola. La chiave sta in `lib/segreto.php`: la crea `prepara-ftp.py`, non va su GitHub.
- Con `SMTP_PASSWORD` configurata in modo riservato sul server, PHPMailer usa SMTP con TLS. I valori predefiniti sono `mail.idealogy.it`, porta `465` e utente `info@idealogy.it`. Sono personalizzabili con `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME` e `SMTP_FROM`, oppure con il file `lib/posta.php` (si copia da `posta.esempio.php`; non va su GitHub e dal browser non si apre). Senza password, il sito usa il trasporto `mail()` dell’hosting e il mittente `MITTENTE` di `invia.php`.
- PHPMailer 6.12.0 è incluso in `lib/PHPMailer/` con licenza LGPL.
- Controlli: nome, e-mail valida, messaggio e consenso privacy obbligatori; lunghezze massime; niente a capo nei campi su una riga; un campo nascosto ferma i programmi di spam.
- Verifica copertura (`pagina=verifica`): obbligatori nome, indirizzo, comune e almeno uno tra email e telefono; il messaggio è facoltativo. L'e-mail a info@ contiene anche CAP, provincia, persone che usano la rete, linea e operatore attuali e servizi di interesse.
- Diventa partner (`pagina=partner`): obbligatori nome, azienda, email e consenso; partita IVA, zona, tipo di partner e attività facoltativi. L'e-mail va a info@ con oggetto «Partner: azienda – nome».
- Non salva niente sul server: i dati vanno solo nell'e-mail.
- Sicurezza: rifiuta gli invii che arrivano da altri siti (intestazione Origin), i campi mandati come elenco e i GET; niente a capo nelle intestazioni dell'e-mail; campo nascosto anti-spam.
- Dalla home, «Richiedi una demo» apre Contatti con l'argomento già scelto (`?demo=pbx` o `?demo=logos`).

## Home page

`index.html` è la home page, fatta dal design «Idealogy – Home Page»: https://claude.ai/code/artifact/ad13fb38-3a62-47dc-ac1d-52ceb8bf6f9b

- Grafica del sito: blu notte, giallo, Poppins da 300 a 800 (in `assets/fonts/`, niente Google Fonts), animazioni.
- Anteprima pubblicata (privata, con tutte le pagine): https://claude.ai/artifact/VgBBtikNTuH4RBEyNbHyTw. Lì i moduli non mandano niente.
- Contiene: barra dei contatti, menù (sotto i 1.100 px menù a cassetto), **sette scene 3D** che scorrono da sole (città che si accende, fibra, telefonia, centralino, intelligenza artificiale, datacenter, una telefonata), nastro dei servizi, numeri, servizi, per chi lavoriamo, profili, Idealogylogòs, verifica della copertura, chi siamo, piede.
- **La città cambia con il calendario**, da sola (ora italiana): inverno (fino al 20 marzo), primavera (dal 21 marzo), estate (dal 21 giugno), autunno (dal 23 settembre), Natale (dal 1° dicembre al 5 gennaio, con «Buone Feste» dal 27 dicembre), Capodanno (30 e 31 dicembre, 1° gennaio), Befana (6 gennaio). Per vederle in ogni momento: `?stagione=primavera`, `estate`, `autunno`, `inverno`, `no`; `?natale`, `?festa=capodanno`, `?natale=befana`, `?natale=no`. Su un computer senza scheda grafica aggiungere `3d` (es. `?3d&stagione=estate`).
- Le scene si fermano con il pulsante pausa o tenendo il mouse sopra. Con «Riduci movimento» attivo nel sistema le animazioni si fermano e le scene non scorrono.
- Esc chiude il modulo «Scrivi» e i menù aperti.
- Provata da 320 a 1920 px: le griglie passano da 4 (servizi: 3) a 2 a 1 colonna, così le righe sono sempre piene.

## Prima di pubblicare il sito

- **Motori di ricerca**: ogni pagina ha l'indirizzo ufficiale (`canonical`) e i dati per Google (azienda nella home, percorso in ogni pagina, domande frequenti dove ci sono). `prepara-ftp.py` crea `sitemap.xml` e, solo per il sito vero, `robots.txt`. I reindirizzamenti dai vecchi indirizzi sono nel `.htaccess` del pacchetto. Dopo la pubblicazione: inviare la mappa del sito a Google Search Console.
- **Misura (Google Analytics e Google Ads)**: Google Analytics è attivo (G-XLXZ86NL3Z); Google Ads è pronto ma spento. Per accenderlo scrivere i codici veri in cima alla parte «Misura» di `assets/sito.js` (`AW-…` e le etichette delle conversioni per contatti, verifica e partner). Il banner chiede il consenso; Analytics e Ads si caricano solo dopo il consenso. Contano come conversioni gli invii dei moduli Contatti (anche dalla home), Verifica copertura e Diventa partner; i clic su telefono ed email sono eventi di Analytics. La pagina Cookie descrive già questa situazione: va fatta controllare dal consulente privacy.
- **Prezzi**: per ora sul sito c'è «su richiesta» ovunque, per scelta. Nella pagina Connettività in fibra i punti da riempire sono gli `<span data-prezzo="…">`. Le cifre **non vanno scritte in questo repository** finché non si decide di pubblicarle: è pubblico.
- Pagina Assistenza: i testi di «Prima di chiamarci» e delle domande frequenti sono una **bozza da controllare**.
- Posta: tutte le email partono da `info@idealogy.it` (`MITTENTE` in `invia.php`), nessuna casella nuova da creare. Se finiscono nello spam, compilare `lib/posta.php` sul server con la password della casella. Dopo la pubblicazione mandare **un messaggio di prova da ogni modulo**.
- Pagine Soluzioni: testi da controllare; Wi-Fi per i clienti, videosorveglianza, citofonia e linea di backup non hanno ancora una pagina propria (i link portano a Contatti o alla fibra).
- Privacy e Cookie: complete e ricontrollate il 27 dicembre 2026, ma **da far controllare** al consulente privacy (serve un DPO? richieste cancellate da sole dopo 30 giorni nel pannello, a mano entro 90 nella casella, registri del server 30 giorni da confermare con chi lo segue). Scadenze, registro dei trattamenti, fornitori, incidenti, NIS2 e intelligenza artificiale sono nel pannello, voce «Privacy e dati». Se si aggiungono mappe o video di altri siti vanno aggiornate.
- Pagina Verifica copertura: le domande frequenti sono una **bozza da controllare**.
- Pagina Datacenter e cloud: testi e domande frequenti sono una **bozza da controllare**; nessun prezzo (su preventivo).
- Pagina Web, domini ed email: testi e domande frequenti sono una **bozza da controllare**; nessun prezzo (su preventivo).
- Pagina Intelligenza artificiale: testi, conversazione di esempio e domande frequenti sono una **bozza da controllare**; nessun prezzo (su preventivo).
- Pagina Centralino in cloud: testi e domande frequenti sono una **bozza da controllare**; nessun prezzo (canone per interno, su preventivo).
- Pagina Telefonia VoIP: testi dei passi e domande frequenti sono una **bozza da controllare**; nessun prezzo (su preventivo).
- Link, numeri e dati aziendali (1500+ clienti, profili, contatti, P.IVA) sono quelli del design: da ricontrollare.
