# Istruzioni per Claude

## Repository

- Il sito pubblico Idealogy (idealogy.it) sta **sempre e solo** in questo repository, `devidg221075/nuovo_sito_idealogy`.
- Pagine, file e modifiche del sito non vanno mai in altri repository (per esempio `kalliope-pannello` o `gestionale-idealogy`).
- I vecchi repository `idealogy220411/idealogy-sito` e `idealogy220411/sito_idealogy` non si usano più: tutta la loro storia è stata spostata qui il 24 dicembre 2026.

## Menù

- Il menù è **uguale in tutte le pagine**: barra dei contatti in alto, menù principale (con «Servizi» a tendina), menù a cassetto per telefono e tablet, piede. Le tendine non escono mai dal fondo dello schermo (si accorciano e scorrono) e si chiudono un quarto di secondo dopo che il mouse è uscito: lo fa `assets/sito.js`.
- Il menù si modifica **solo nella home** (`index.html`), poi si lancia `python3 strumenti/aggiorna-menu.py`, che lo copia in tutte le pagine. Quando si aggiunge, si toglie o si rinomina una pagina, si aggiorna il menù così, nello stesso commit.
- In ogni pagina la voce della pagina aperta è evidenziata (`aria-current="page"`).
- «Scrivi» apre la finestra (`id="apri-contatti"`) solo nelle pagine che contengono `.modal-wrap#contatti`: ci pensa lo strumento. Dopo ogni modifica al menù provare il clic su «Scrivi» in una pagina di ogni sezione.

## Collegamenti: tutto coerente (richiesta dell'utente)

- **Stessa scritta, stessa pagina.** Due pulsanti o voci di menù con le stesse parole portano sempre alla stessa pagina; se portano a cose diverse, le parole devono essere diverse (per esempio «Assistenza» è la pagina dell'assistenza, la guida della Wiki si chiama «Primi controlli»).
- **«Verifica copertura»**, da qualunque punto del sito, porta a `verifica-copertura/`, la pagina con la mappa 3D. Niente moduli di copertura diversi in altre pagine.
- Quando una cosa bella (mappa, assistente, 3D) esiste già, si riusa quella dappertutto invece di farne una seconda versione più semplice.
- Dopo ogni modifica a pulsanti, menù o pagine: `python3 strumenti/controlla-collegamenti.py` deve dire «0 da sistemare».

## Testata di ogni pagina

- **Ogni pagina** ha una testata animata come la home: testo a sinistra (etichetta, titolo, frase, pulsanti) e a destra una **scena 3D sul tema della pagina**. La sezione ha `data-hero3d="pagine/nome"`, un `<div class="palco"></div>` e la scena in `assets/hero3d/pagine/nome.js`, fatta con le forme di `officina.js` e gli oggetti di `pezzi.js`.
- Sotto la scena resta il disegno animato con le schede che galleggiano: lo vede chi non ha il 3D. Classi comuni in `assets/sito.css` (`pg-hero`, `pg-split`, `pg-art`, `float`, `pg-card` e le animazioni); posizione delle schede nel `<style>` della pagina.
- Le schede non coprono le parti importanti del disegno; sotto i 640 px restano nascoste. Con «Riduci movimento» le animazioni si fermano e il testo resta visibile.

## Stile

- Colori, caratteri, forme e componenti sono descritti in `DESIGN.md`; la tavola grafica è in `design/tavola-grafica.html` (con lo screenshot `design/tavola-grafica.png`). Leggili prima di toccare l'aspetto del sito.
- **Home, sette slide in 3D** (`data-hero3d` sulla sezione `#hero`, una scena per slide nello stesso ordine): 1 città, 2 fibra, 3 telefonia, 4 centralino, 5 intelligenza artificiale, 6 datacenter (dalla 2 alla 6 sono i «punti di luce», `punti:1`-`punti:5`), 7 una telefonata. Se aggiungi o togli una slide aggiorna anche schede, `durate`, etichette «n di 7» e `data-hero3d`. I disegni dentro `.slide-art` restano: li vede chi non ha il 3D.
- **La città segue il calendario** (ora italiana). **Le date stanno solo in `assets/calendario.js`**, che serve sia alla prima slide sia al logo. Natale: `natale.js`, dal 1° dicembre al 5 gennaio (dal 27 dicembre la scritta diventa «Buone Feste»). **Il 30, il 31 dicembre e il 1° gennaio** c'è Capodanno, con una scena sua (`feste/capodanno.js`); dal 2 gennaio torna Natale. **Il 6 gennaio** si aggiunge `befana.js`: la Befana sulla scopa al posto di Babbo Natale, «Buona Befana» nel cielo e le calze al posto del pupazzo di neve (`?natale=befana` per vederla). Negli altri giorni `stagioni.js`: inverno, primavera dal 21/3, estate dal 21/6, autunno dal 23/9. Si carica solo il file che serve. Le altre feste: `festa.js` (motore comune) più `feste/nome.js` (vedi «Feste comandate»). Per provare: `?festa=nome`, `?festa=no`, `?giorno=2027-03-28` (il sito com'è quel giorno), `?natale`, `?natale=anno`, `?natale=no`, `?stagione=primavera|estate|autunno|inverno|no`. Per provare il 3D su un computer senza scheda grafica: `?3d`.
- **Mappa d'Italia** (`verifica-copertura/`): il disegno SVG delle province nella pagina è l'unica fonte, la scena 3D lo legge da lì e senza 3D si usa quello. I comuni stanno in `verifica-copertura/province/XX.json` (si scarica solo la provincia scelta) e i nomi per la ricerca in `province/comuni.json`: sono file fatti da `strumenti/mappa-italia.py`, non si toccano a mano. La mappa **non dice mai se la fibra c'è**: porta al modulo. Scene 3D dentro la pagina: `STANZA.apri(riquadro, 'pagine/nome')` di `assets/hero3d/stanza.js`.
  La stessa mappa sta nella home, nella fascia «Tre passi per essere connessi»: si modifica **solo** in `verifica-copertura/index.html` (tra «Mappa dei comuni: inizio» e «fine»), poi `python3 strumenti/aggiorna-mappa.py`.
- **Da Arezzo a tutta Italia** (`arezzo/`, voce nel menù «Chi siamo»; link anche nel piede, in Chi siamo e in Contatti): dice chi siamo e dove lavoriamo. La sede è ad Arezzo, **il servizio è in tutta Italia** e nessun testo del sito deve far pensare che si lavori solo in zona. In testata c'è l'Italia con le linee che partono da Arezzo (`assets/hero3d/pagine/italia.js`; le città sono esempi, in `METE`); più in basso, per chi è vicino, la provincia con le cinque vallate (`pagine/arezzo.js`, aperta con `STANZA.apri`). Disegni e comuni li scrive `python3 strumenti/aggiorna-arezzo.py`, dalla mappa di `verifica-copertura/`: si rilancia se cambia quella mappa. Ogni comune apre «Verifica copertura» con il comune già scritto. Solo fatti già presenti nel sito, e **non dice mai dove c'è la fibra**.
- **Cambiare operatore** (`wiki/cambiare-operatore/`, scena `passaggio.js`): le regole vengono dai documenti AGCOM citati in fondo alla pagina. Se le regole cambiano si aggiornano testo, fonte e data del controllo. Tempi e costi che dipendono dal contratto non si promettono.
- **Cosa siamo e di chi è il datacenter**: Idealogy fornisce Internet, telefonia e cloud con il proprio marchio appoggiandosi a fornitori esterni. Nei testi si scrive «un unico referente», mai «operatore di telecomunicazioni»; il datacenter è **esterno e in Italia**: «in un datacenter in Italia», mai «nostro datacenter», «nostri server» o «rete nostra». I nomi dei fornitori non si scrivono da nessuna parte.
- **Cosa possiamo dire e cosa no** (verificato con l'utente il 25/12/2026, vale per pagine, scene 3D, moduli e `risposte.js`):
  - **Fibra**: «fibra» da sola vale solo per FTTH, FTTO e GBE (confermato: fibra fino al cliente). La GBE è la linea di punta: taglio su misura in base alla richiesta (10, 20 Mbit/s e oltre, fino a 1 Gbit/s), non fisso come la FTTO, con la banda garantita più alta. **Banda minima garantita**: c'è su tutti i profili e su tutte le tecnologie. Confermato: sulla GBE è **tutta la banda del taglio scelto**, sulla FTTO è di **100 Mbit/s**, su FTTH e FTTC si decide in base alle esigenze del cliente, senza numeri. Mai «no» nella tabella. **IP statici**: fino a 4 nei profili; pacchetti aggiuntivi da 8 o 16 solo su richiesta e su progetto. La FTTC è sempre «misto fibra-rame», mai «fibra FTTC». Dove si presentano le tecnologie ci sono i bollini AGCOM: `.boll boll-f` verde, `.boll boll-fr` giallo (delibere 292/18 e 207/26). Nei profili che possono avere più linee (PROFESSIONAL, PREMIUM) ogni linea ha **il suo nome e il suo bollino** (`.prof-linee`: «PROFESSIONAL FTTH» verde, «PROFESSIONAL FTTC» giallo): mai due bollini sullo stesso nome (35/19). Se la FTTH arriva alla sede il cliente sceglie tra FTTH e FTTC, altrimenti la linea è la FTTC. Colori e scritte li fissa la regola e non si cambiano; usarli è un obbligo per chi vende Internet da rete fissa, non serve un permesso. Mai il logo AGCOM né «approvato da AGCOM».
  - **Non vendiamo la PEC**: nelle pagine non se ne parla, resta solo l'indirizzo idealogy@pec.it tra i contatti. Housing e disaster recovery solo «su progetto».
  - **Controllo 24/7**: è un sistema automatico; le persone intervengono negli orari dell'assistenza. Mai «monitoraggio proattivo di ogni linea».
  - **Per chi lavoriamo**: aziende, studi professionali, negozi e attività, anche con più sedi. **Mai privati, case o condomini**, in nessuna pagina, elenco, scena 3D o risposta dell'assistente (deciso da Idealogy il 29 dicembre 2026). Il vecchio indirizzo `/privati-condomini/` rimanda alla home.
  - **1500 clienti** è il totale «seguiti dal 2011», non quelli attivi oggi.
  - **Contratto**: 12 mesi, recesso quando si vuole con 30 giorni di preavviso, costi scritti nel contratto. Attivazione di solito 15–21 giorni, salvo lavori e permessi.
  - **Apparati Wi-Fi**: marca e modelli non si scrivono **mai** in pagine, scene 3D, immagini, file `.js` ed email ai clienti: solo «Wi-Fi 7», «da interni», «potenziato», «da esterni», con metri quadri e dispositivi. I nomi stanno in `lib/apparati.php` e li vede solo Idealogy, nell'email della richiesta e nel pannello dopo l'accesso.
  - **Telefoni**: le marche (Yealink, Snom, Fanvil, Gigaset) **restano**, per scelta di Idealogy. La regola «niente marche» vale solo per gli apparati Wi-Fi.
  - **Impianti**: Idealogy non è un'impresa di installazione. I sopralluoghi li facciamo noi in Centro Italia, altrove un partner. Il Wi-Fi lo monta l'elettricista o il manutentore del cliente; videosorveglianza e citofonia sono dei partner.
  - **Intelligenza artificiale**: «in un datacenter in Italia», senza dire di chi è; con WhatsApp e Telegram i messaggi passano anche da quelle app. L'assistente si presenta come assistente virtuale.
  - **Privacy**: non si scrive che i fornitori sono «nominati responsabili» né per quanti giorni restano i registri del server, finché non è verificato.
  - Niente promesse assolute («senza interruzioni», «mai senza connessione»).
- **Datacenter da esplorare** (`datacenter-cloud/`): l'elenco nella pagina è l'unica fonte dei testi, la scena `assets/hero3d/pagine/esplora.js` mostra la parte scelta. Si sceglie dai punti gialli, dall'elenco o da tastiera; senza 3D resta l'elenco. La sala è una **ricostruzione illustrativa** e lo dice: niente numeri o macchine che non abbiamo.
- **La sfera di Idealogylogòs** (`intelligenza-artificiale/`, sezione `#prova`): è una **dimostrazione con risposte già scritte**, senza intelligenza artificiale, e la pagina lo dice. Le risposte stanno in `risposte.js`: vince la prima voce che corrisponde. **Se cambia il sito si aggiornano anche quelle**: solo cose scritte nel sito, niente prezzi né promesse. Quello che scrive il visitatore resta nel suo browser.
- **Il viaggio di una chiamata** (`centralino-cloud/`): lo scorrimento della pagina fa avanzare la telefonata in cinque tappe. La scena è `assets/hero3d/pagine/viaggio.js`, il legame con lo scorrimento `centralino-cloud/viaggio.js`. I testi delle tappe stanno solo nella pagina; senza 3D restano quelli. «Salta il viaggio» resta sempre visibile: la sezione è lunga e chi ha fretta deve poterla passare.
- **Costruiscilo in 3D** (`costruisci-in-3d/`, e con un tipo solo in `aziende/`, `studi-professionali/`, e `negozi-retail/`, subito dopo «Cosa ti proponiamo»): si sceglie quanti si è e cosa serve, la scena si riempie e la richiesta parte come preventivo.
  - La sezione si modifica **solo in `costruisci-in-3d/index.html`**, tra «inizio» e «fine», poi `python3 strumenti/aggiorna-3d.py` la copia nelle altre tre. È lei la testata della pagina unica: lì non c'è un'altra scena.
  - La scena è `assets/hero3d/pagine/ufficio.js` (azienda, negozio, studio). Scelte, parole e modulo in `costruisci-in-3d/costruisci.js`.
  - Quello che si è costruito sta in un codice corto, `?ufficio=negozio-2-1-1-backup.cassa.wifi` (tipo, persone, telefoni, altre sedi, servizi), uguale nel link, nel modulo e nelle email. Lo leggono sia `costruisci.js` sia `invia.php` (`leggi_3d`): se cambia, cambia in tutti e due, e **i link già mandati ai clienti devono continuare ad aprirsi**.
  - `?tipo=negozio` (studio, azienda) apre la pagina unica già su quel tipo. L'anteprima per WhatsApp è `assets/condivisione-3d.jpg`.
  - Mai prezzi. I profili della linea sono quelli di `connettivita-fibra/` e restano «da confermare». Idealogylogòs e il lavoro da casa accendono anche il centralino.
- **Wi-Fi aziendale** (`wifi-aziendale/`, voce nel menù Servizi; ci portano anche `costruisci-in-3d/` e un riquadro in Aziende, Studi e Negozi con `?tipo=…`): cinque passi (spazi, muri, rete, persone, risultato), la piantina in 3D e una stima degli apparati. Serve ai clienti **e ai commerciali**, che possono disegnare o caricare la piantina e spostare gli apparati a mano.
  - `calcolo.js` fa solo conti, `wifi.js` i passi e la richiesta, la scena è `assets/hero3d/pagine/wifi.js`. Senza 3D c'è la stessa piantina piatta, con gli stessi attrezzi.
  - È **una stima e va sempre detto**: «circa», «da 3 a 4», mai un numero come promessa. Le coperture degli apparati sono quelle dichiarate dal produttore: si cambiano solo guardando la scheda tecnica dei modelli scritti in `lib/apparati.php`. Quanto fermano i muri e quante persone regge un apparato sono valori medi in cima a `calcolo.js`: si correggono confrontando le stime con gli impianti fatti davvero.
  - Ogni tipo di attività (`TIPI` in `wifi.js`, `TIPI_WIFI` in `invia.php`: stesse chiavi) porta i suoi valori di partenza e un consiglio. Non toccano mai quello che il cliente ha già cambiato.
  - Il progetto sta in un codice dopo `#p=`, com'è fatto è scritto in cima a `wifi.js`. Lo legge anche `invia.php` (`leggi_wifi`): se cambia, cambia in tutti e due, e **i link già mandati devono continuare ad aprirsi**. Nel codice non vanno mai nomi, recapiti o indirizzo.
  - Le piantine (una per piano) arrivano allegate all'email e restano nel pannello, con la richiesta. Le foto si riducono nel browser e si ridisegnano in `invia.php`; i PDF con comandi dentro si scartano e l'email lo dice.
- **Neve sul logo** (`assets/neve.js`), in tutte le pagine dal 1° dicembre al 6 gennaio, ora italiana. Il logo non si tocca: è uno strato sopra. Nelle altre feste il logo ha un vestito suo (`assets/logo-festa.js`, una riga per festa). Li carica `sito.js` leggendo `calendario.js`. Se cambia il disegno del logo vanno rifatti il profilo in `neve.js` e le misure in `logo-festa.js`.
- **Prove non ancora nel sito** (`design/prove-…`): la parte con l'intelligenza artificiale vera di `prove-logos`. Entra nel sito **solo dopo l'ok di Idealogy**. La chiave dell'intelligenza artificiale sta solo sul server, in `lib/logos-chiave.php`: mai su GitHub.

## Pulsanti verso Contatti

- I pulsanti dicono da dove si arriva, così l'email che riceve Idealogy lo riporta nell'oggetto («Preventivo – Negozi e retail – Nome»): `contatti/?preventivo=cartella#modulo` per «Chiedi un preventivo», `contatti/?info=cartella#modulo` per «Scrivici» e «Chiedi informazioni». Il «Scrivi» del menù resta senza.
- I nomi stanno in due elenchi che devono restare **uguali**: `data-da` in `contatti/index.html` e `INTERESSI` in `invia.php`. Una pagina nuova si aggiunge in tutti e due.
- Lo stesso vale per la domanda «FTTH o FTTC: se arrivano tutte e due, quale preferisci?» di Verifica copertura: le tre risposte in `verifica-copertura/index.html` e `PREFERENZE` in `invia.php`. È facoltativa e si vede solo se è scelta «Fibra» (`data-solo-con`). Il modulo chiede solo la preferenza: non dice mai se la fibra c'è.

## Privacy e cookie, a ogni aggiunta

Richiesta di Idealogy: **ogni volta che si aggiunge qualcosa** si controlla che banner (`bannerConsenso` in `assets/sito.js`), `privacy/` e `cookie/` lo dicano, nello stesso commit. Nei moduli la casella dice «Ho letto l'informativa privacy e chiedo di essere ricontattato»: non è un consenso, perché rispondere a chi scrive non lo richiede (art. 6.1.b GDPR). Le domande da farsi:
- raccoglie un dato nuovo, o lo manda in un'email o a qualcuno di nuovo?
- salva qualcosa nel browser o sul server, e per quanto?
- carica qualcosa da fuori? Se sì, solo dopo il consenso, e va nominato nel banner.
- manda qualcosa ad Analytics? Mai nomi, email o testi scritti da chi visita. A Google va solo la pagina: quello che sta dopo il «?» lo toglie `soloPagina` in `assets/sito.js`, tranne i codici delle campagne.

Se i testi cambiano si aggiorna la data in fondo. «Accetta tutti» vale solo per gli strumenti nominati nel banner: quando si attiva Google Ads il consenso si richiede da capo (lo fa già il codice) e nelle due pagine si toglie «per ora non è attivo».

**Intelligenza artificiale**: in fondo a `privacy/` c'è la frase approvata da Idealogy (29 dicembre 2026) sull'aiuto dell'IA per testi e grafica. Non va nel banner né in `cookie/`, che parlano solo di cookie. Il giorno in cui l'assistente del sito avrà un'IA vera, va detto sull'assistente al primo contatto (AI Act, articolo 50), in `privacy/` e nel pannello.

## Pannello (back office, `pannello/`)

Serve solo a chi lavora in Idealogy: richieste ricevute e risposte, statistiche, prezzi, impianti Wi-Fi, risposte pronte, avvisi sul sito, impostazioni.

- **Dati separati dal sito**: stanno in un database MySQL. Le chiavi per aprirlo le scrive il pannello stesso in `lib/dati.php` alla prima apertura. Quel file **non va mai su GitHub né nello zip**: caricare un sito nuovo non tocca né le richieste né gli accessi.
- **Senza database il sito funziona lo stesso**: i moduli mandano le email come sempre, le visite non si contano, i prezzi restano «su richiesta». Ogni modifica a `invia.php`, `conta.php`, `prezzi.php` e `avviso.php` va provata anche con il database spento e senza `lib/dati.php`.
- **I dati dei clienti non escono dal pannello**: mai in file, commit, esempi o foto. Per le prove si usano nomi inventati.
- **Dove stanno le cose**: pagina unica `pannello/index.html`; `pannello.js` (ingresso e navigazione), `viste.js` (le pagine), `privacy.js` («Privacy e dati»), `grafici.js` (disegni e numeri), `wifi.js` (la barra «Salva nel pannello» in `wifi-aziendale/?pannello=numero`). Dal server risponde solo `pannello/api.php`; il lavoro sta in `lib/pannello/`, un file per argomento.
- **Accessi**: ognuno ha il suo, con password e codice sul telefono. I ruoli sono amministratore e collaboratore: quello che un collaboratore non può fare si controlla **sul server**, in `api.php`, non solo nascondendo il pulsante.
- **Tempi**: cinque giorni lavorativi, senza festivi e senza le chiusure scritte in Impostazioni. Il promemoria parte quando mancano 2 giorni, l'ultimo giorno e ogni giorno lavorativo se è scaduta.
- **Statistiche**: senza cookie, solo totali del giorno (`lib/pannello/conteggi.php`). Non si aggiunge niente che permetta di riconoscere una persona. Se si conta una cosa nuova, prima si aggiorna `privacy/`.
- **Prezzi**: si scrivono solo nel pannello e il sito li legge da `prezzi.php`. Nelle pagine il posto è segnato con `data-prezzo`, il testo di partenza resta «su richiesta».
- **Privacy e dati** (`#/privacy`, voce del menù; `pannello/privacy.js`, `lib/pannello/privacy.php` e `lib/pannello/schede.php`): chi collabora vede solo «È successo qualcosa», il resto è degli amministratori. Trattamenti (art. 30 GDPR), fornitori (art. 28), incidenti con le ore per segnalare (Garante 24 e 72 ore, CSIRT Italia 24, 72 ore e un mese), NIS2, strumenti di intelligenza artificiale, formazione. I campi delle schede si scrivono una volta sola in `CAMPI`. Le bozze di partenza (`schede_iniziali`) dicono solo quello che il sito fa davvero: **mai nomi di fornitori** nel codice, li scrive Idealogy nel pannello. Tutta la Suite AI (Bot, Live Chat, Memo e Idealogylogòs) è **su progetto** (Idealogy, 29 dicembre 2026): sul sito ci sono solo esempi e una demo con risposte già scritte. Si progetta, poi si collega al centralino del cliente nel datacenter. Non è ancora attivo da nessuno: niente schede sue nel pannello finché non parte, e nel sito si scrive sempre «su progetto», mai come se rispondesse già. Sulla NIS2 il pannello non dice «vi riguarda»: riporta le risposte di ACN per chi rivende (A1.8.1, A1.8.4, A2.6.3) e rimanda al consulente. Se cambia una regola di legge si aggiornano qui i testi, le ore e gli articoli citati. In più: per quanto si tengono i dati (`TEMPI`: richieste finite 30 giorni, rimaste aperte 60, spam 7, totali anonimi 25 mesi, registro 24 mesi; Idealogy vuole il minimo, 29 dicembre 2026). Il conto parte dall'ultima volta che ci si è lavorato (`ULTIMA`). In `privacy/` c'è il massimo promesso (90 giorni, 30, 25 mesi): i tempi del pannello devono restare sotto, copia e cancellazione dei dati di una persona, cose da fare con la data (`MANUTENZIONI`, con un'email di promemoria) e registro. Nel registro **mai nomi o recapiti di clienti**. Anche le richieste mai chiuse si cancellano da sole: i promemoria lo dicono 10 giorni prima.
- **Avvisi sul sito** (guasti, manutenzioni, comunicazioni): si accendono solo dal pannello, voce «Avvisi», e li può accendere anche un collaboratore. Regole e orari in `lib/pannello/avvisi.php`; il sito li legge da `avviso.php` e li mostra con `assets/avvisi.js`: barra in cima a ogni pagina e «Stato dei servizi» in `assistenza/#stato`. Se il pannello non risponde non compare niente, **nemmeno «nessun guasto»**: non si dice una cosa che non si sa. I testi si scrivono sempre come testo, mai come HTML, e il nome di chi scrive non esce dal pannello.
- **Tabelle nuove o cambiate**: si alza `VERSIONE_TABELLE` in `lib/pannello/base.php` e si scrive il passaggio dalla versione vecchia. Mai cancellare colonne con dati dentro.
- Il codice PHP resta compatibile con **PHP 7.4**.

## Google e indirizzi

- Ogni pagina ha **titolo** (30-65 caratteri) e **descrizione** (70-165) suoi, diversi da tutte le altre, e un solo `<h1>`. Dopo averli cambiati, o dopo aver aggiunto una pagina: `python3 strumenti/aggiorna-google.py`, che scrive indirizzo ufficiale, anteprime per le condivisioni e percorso.
- L'indirizzo di una pagina pubblicata **non si cambia**. Se serve, il vecchio si aggiunge a `VECCHI` in `strumenti/prepara-ftp.py`, che crea il reindirizzamento.
- Nel piede ci sono i dati della società chiesti dall'art. 2250 del codice civile (P.IVA e numero del Registro imprese di Arezzo-Siena, REA, capitale interamente versato). Gli stessi dati vanno in fondo alle email ai clienti: `DATI_SOCIETA` in `lib/email-moduli.php`. Se cambiano, si cambiano in tutti e due.
- Nel piede resta la nota del finanziamento europeo (POR FESR Toscana, progetto AR4Business), con i loghi e il poster: decisione di Idealogy, non si toglie senza il suo ok. Nella home resta il codice `google-site-verification`.

## Pubblicazione da GitHub

- `.github/workflows/pubblica.yml` e `strumenti/pubblica.py`; istruzioni in README.md. Accessi solo negli «Environment secrets» di `sito-vero`: li scrive l'utente, mai in chat, nei file o nel registro.
- Un file nuovo creato **sul server** (chiavi, impostazioni) si aggiunge a `PROTETTI` in `pubblica.py`. Un file nuovo del sito deve entrare in `prepara-ftp.py`, altrimenti non viene pubblicato.
- Mai togliere l'approvazione, mai far cancellare file sul server.

## Prezzi

- Sul sito, per ora, **nessun prezzo**: ovunque «su richiesta». Il repository è pubblico: le cifre non vanno scritte in nessun file, commit o PR finché l'utente non decide di pubblicarle.

## Feste comandate (richiesta dell'utente, vale anche per il futuro)

- A ogni festa «rossa» o ricorrenza importante (Carnevale, San Valentino, Madonna del Conforto, 8 marzo, papà, Pasqua, Pasquetta, 25 aprile, 1° maggio, mamma, 2 giugno, San Donato, Ferragosto, Halloween, Ognissanti, Immacolata, Natale, Capodanno, Befana, compleanno dell'azienda) il sito si veste a festa: **prima slide della home**, **messaggio di auguri** ed eventualmente **logo**.
- Tutto coordinato: personaggio, scritta nel cielo, etichetta e colori parlano della stessa festa (il 6 gennaio niente rosso di Natale, ma viola e oro).
- Parte e finisce da sola con la data italiana; si può vedere in anticipo con un'aggiunta all'indirizzo, come `?festa=pasqua`. Pasqua cambia giorno ogni anno: la calcola `calendario.js`.
- **Già nel sito, tutte:** Capodanno (30 e 31/12, 1/1), Befana, Carnevale, San Valentino, Madonna del Conforto (15/2), 8 marzo, papà (19/3), Pasqua, Pasquetta, compleanno di Idealogy (22/4), 25 aprile, 1° maggio, mamma (2ª domenica di maggio), 2 giugno, San Donato (6 e 7/8), Ferragosto (14 e 15/8), Halloween (30 e 31/10), Ognissanti (1/11), Immacolata (8/12), Natale. Una festa nuova prima si mostra all'utente, poi va nel sito.
- **Capodanno:** l'anno nel cielo, sul palco e il cambio di cifra a mezzanotte (il 30 e il 31 si parte dall'anno vecchio, il 1° gennaio c'è già quello nuovo) li calcola il calendario. Si vede con `?giorno=2026-12-31` e `?giorno=2027-01-01`.
- **Idealogy è nata il 22 aprile 2011:** «16 anni insieme», l'etichetta e le candeline sulla torta li calcola `calendario.js` dall'anno, non vanno aggiornati a mano.
- **La Giostra del Saracino no:** è un evento cittadino, non una festa (deciso dall'utente). Niente auguri.
- **Una festa nuova si fa in quattro punti:** la riga in `assets/calendario.js`, la scena in `assets/hero3d/feste/nome.js`, il colore `--festa` in `assets/sito.css`, il vestito in `assets/logo-festa.js`. I personaggi a terra vanno tenuti tra x 4 e 14 e z 16 e 20: più avanti finiscono fuori dallo schermo dei portatili.
- Le feste religiose restano sobrie: niente personaggi buffi né colori accesi.
- Attrezzi comuni in `festa.js` da riusare, non da riscrivere: `persona`, `bandiera`, `festone`, `colomba`, `chioma`, `zucca`, `cuore`, `sagoma`. In estate le mongolfiere coprono la scritta: nelle feste si tolgono con `senzaPalloni`.

## Accessibilità (richiesta dell'utente: va tenuta curata a ogni modifica)

- L'icona con la persona apre il pannello: `assets/accesso.js`, stili in fondo a `assets/sito.css`, pagina `accessibilita/`. Senza JavaScript l'icona porta alla pagina.
- **Dopo ogni modifica alle pagine** si lancia `python3 strumenti/controlla-accessibilita.py`: deve dire «0 da sistemare». Poi si prova la pagina nuova con la sola tastiera e con tutte le scelte accese (testo al 160%, a 320 pixel): niente fuori dallo schermo, niente tagliato.
- Ogni immagine ha il suo `alt`, ogni campo la sua etichetta, ogni pulsante un nome che contiene la scritta che si vede. Quello che scorre di lato si raggiunge con la tastiera (`tabindex="0" role="region"` e un nome).
- Le animazioni nuove rispettano `prefers-reduced-motion`: è così che funziona anche «Ferma le animazioni».
- Le scelte restano nel browser (`idealogy-accesso`): non si mandano e non si contano. La voce è quella del dispositivo, mai un servizio esterno.
- Se arriva un video o un audio servono i sottotitoli o il testo scritto, e si aggiorna `accessibilita/`.
- Mai scrivere «certificato», «conforme» o «accessibile al 100%»: si dice qual è il riferimento (WCAG 2.2, livello AA) e a che punto siamo. I bollini AGCOM tengono i loro colori.

## Colori del sito
- Colori sempre con le variabili di `assets/sito.css` (`var(--sun)`), mai con il codice. Se cambi un colore, un raggio o un componente, aggiorna anche `DESIGN.md` e rigenera lo screenshot della tavola.

## Come comunicare con l'utente

- Scrivi sempre in italiano, in modo semplice.
- Fai **una sola domanda alla volta**, sempre con **scelte suggerite** (strumento AskUserQuestion), lasciando la possibilità di rispondere con "Altro".
- Aspetta la risposta prima di fare la domanda successiva.
