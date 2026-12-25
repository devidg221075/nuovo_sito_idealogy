<?php
/*
 * Invio dei moduli del sito («Scrivi» della home, pagine Contatti, Assistenza, Verifica copertura e Diventa partner).
 * Riceve il modulo in POST e invia una notifica interna e, se presente un indirizzo email, una conferma al cliente.
 * Risponde in JSON alla pagina (fetch); senza JavaScript mostra una pagina semplice con l'esito.
 * Aperto con ?controllo dà alla pagina il gettone per il controllo «sei una persona» (vedi lib/persona.php).
 * Funziona con PHP 7.4 e 8.x. Non salva niente: i dati vanno solo nell'e-mail.
 */

// Casella che riceve tutti i moduli del sito.
const DESTINATARIO = 'info@idealogy.it';
// Le e-mail partono da qui, sia la notifica interna sia la conferma al cliente: è la casella che esiste già.
const MITTENTE = 'info@idealogy.it';
// Parametri per il programma di posta: molti hosting chiedono -f con il mittente; se l'invio dà errore, prova con ''.
const PARAMETRI_MAIL = '-f' . MITTENTE;

const ARGOMENTI = [
    'Informazioni commerciali',
    'Preventivo',
    'Verifica di copertura',
    'Centralino Idealogy PBX',
    'Demo Idealogylogòs (IA)',
    'Assistenza tecnica',
    'Diventa partner',
    'Altro',
];
// Per cosa serve il preventivo: si accettano solo questi nomi, gli stessi dell'elenco in contatti/index.html.
// La chiave è la cartella della pagina: serve ai messaggi mandati dalla finestra «Scrivici» delle Suite.
const INTERESSI = [
    'aziende' => 'Aziende',
    'studi-professionali' => 'Studi professionali',
    'negozi-retail' => 'Negozi e retail',
    'privati-condomini' => 'Privati e condomini',
    'soluzioni-su-progetto' => 'Soluzioni su progetto',
    'connettivita-fibra' => 'Connettività in fibra',
    'telefonia-voip' => 'Telefonia VoIP',
    'centralino-cloud' => 'Centralino in cloud',
    'intelligenza-artificiale' => 'Intelligenza artificiale',
    'datacenter-cloud' => 'Datacenter e cloud',
    'siti-web-domini-email' => 'Web, domini ed email',
    'suite-voce' => 'Suite Voce',
    'suite-ai' => 'Suite AI',
    'videosorveglianza' => 'Videosorveglianza e citofonia',
    'wifi-clienti' => 'Wi-Fi per i clienti',
    'wifi-condominio' => 'Wi-Fi nelle parti comuni',
];
// Campi in più del modulo Assistenza: si accettano solo questi valori.
const SERVIZI = [
    'Connettività in fibra',
    'Telefonia VoIP',
    'Centralino in cloud',
    'Intelligenza artificiale',
    'Web, domini ed email',
    'Datacenter e cloud',
    'Non so',
];
const URGENZE = ['Non funziona niente', 'Funziona male', 'È una domanda'];
// Campi in più del modulo Verifica copertura.
const POSTAZIONI = ['Fino a 5', 'Da 6 a 15', 'Da 16 a 30', 'Più di 30', 'Non so'];
const LINEE = ['Nessuna linea', 'ADSL', 'Fibra FTTC', 'Fibra FTTH', 'Radio o FWA', 'Non so'];
// Campi in più del modulo Diventa partner.
const TIPI_PARTNER = ['Installatore o elettricista', 'System integrator o informatico', 'Agente o segnalatore', 'Operatore (wholesale)', 'Altro'];

function vuole_json(): bool
{
    return strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
}

// $rinnova: la pagina chiede un gettone nuovo e riprova da sola.
function rispondi(int $codice, string $errore = '', bool $rinnova = false): void
{
    http_response_code($codice);
    header('Cache-Control: no-store');
    $ok = $errore === '';
    if (vuole_json()) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'errore' => $errore] + ($rinnova ? ['rinnova' => true] : []), JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    $titolo = $ok ? 'Messaggio inviato' : 'Messaggio non inviato';
    $testo = $ok ? 'Grazie! Ti ricontattiamo entro 5 giorni lavorativi.' : $errore . ' Torna indietro e riprova, oppure chiama lo 0575 403643.';
    echo '<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<title>' . $titolo . ' – Idealogy</title><link rel="stylesheet" href="assets/sito.css"></head><body>'
        . '<main class="sec"><h1 class="h-sec">' . $titolo . '</h1><p style="margin:16px 0 24px">' . htmlspecialchars($testo) . '</p>'
        . '<a class="btn btn-sun" href="contatti/">Torna alla pagina Contatti</a></main></body></html>';
    exit;
}

// Toglie a capo e caratteri di controllo dai campi su una riga (niente intestazioni e-mail aggiunte di nascosto).
// Valore di un campo come testo: un campo mandato come elenco (es. nome[]=…) vale vuoto.
function campo(string $chiave): string
{
    $v = $_POST[$chiave] ?? '';
    return is_string($v) ? $v : '';
}

function riga(string $chiave, int $max): string
{
    $v = trim(campo($chiave));
    $v = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? '';
    return mb_substr($v, 0, $max);
}

require_once __DIR__ . '/lib/persona.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET' && isset($_GET['controllo'])) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(nuovo_gettone());
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    rispondi(405, 'Il modulo si invia solo dalla pagina.');
}

// I moduli si inviano solo dalle pagine di questo sito: si rifiuta chi arriva da un altro indirizzo.
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine !== '' && $origine !== 'null' && parse_url($origine, PHP_URL_HOST) !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
    rispondi(403, 'Il modulo si invia solo dalle pagine del sito.');
}

// Campo nascosto: le persone non lo vedono, i programmi che mandano spam lo compilano. Si finge che sia andato tutto bene.
if (trim(campo('sito')) !== '') {
    rispondi(200);
}

$nome = riga('nome', 100);
$email = riga('email', 254);
$telefono = riga('telefono', 40);
$azienda = riga('azienda', 120);
$argomento = riga('argomento', 60);
$pagina = riga('pagina', 30);
$interesse = riga('interesse', 60);
$servizio = riga('servizio', 60);
$urgenza = riga('urgenza', 40);
$indirizzo = riga('indirizzo', 160);
$cap = riga('cap', 5);
$comune = riga('comune', 80);
$provincia = mb_strtoupper(riga('provincia', 2));
$postazioni = riga('postazioni', 30);
$linea = riga('linea', 30);
$operatore = riga('operatore', 60);
// Servizi di interesse (più scelte): si tengono solo quelli dell'elenco.
$interessi = is_array($_POST['servizi'] ?? null)
    ? array_values(array_intersect(SERVIZI, array_filter($_POST['servizi'], 'is_string')))
    : [];
// Si accetta anche scritta con spazi, punti o IT davanti
$piva = preg_replace('/^IT|[\s.\-]+/i', '', riga('piva', 24)) ?? '';
$zona = riga('zona', 80);
$tipoPartner = riga('tipo_partner', 40);
$verifica = $pagina === 'verifica';
$partner = $pagina === 'partner';
$messaggio = trim(str_replace("\r\n", "\n", campo('messaggio')));
$messaggio = mb_substr(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $messaggio) ?? '', 0, 5000);

if ($nome === '') {
    rispondi(422, 'Scrivi nome e cognome.');
}
if ($verifica) {
    // Verifica copertura: basta un recapito (email o telefono); il messaggio è facoltativo.
    if ($email === '' && $telefono === '') {
        rispondi(422, 'Scrivi almeno uno tra email e telefono.');
    }
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        rispondi(422, "Controlla l'indirizzo email.");
    }
    if ($indirizzo === '' || $comune === '') {
        rispondi(422, "Scrivi l'indirizzo della sede e il comune.");
    }
} else {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        rispondi(422, "Controlla l'indirizzo email.");
    }
    // Diventa partner: serve l'azienda, il messaggio è facoltativo.
    if ($partner && $azienda === '') {
        rispondi(422, "Scrivi il nome dell'azienda.");
    }
    if (!$partner && $messaggio === '') {
        rispondi(422, 'Scrivi il messaggio.');
    }
}
// Un dato scritto male si segnala, invece di perderlo in silenzio.
if ($partner && $piva !== '' && !preg_match('/^[0-9]{11}$/', $piva)) {
    rispondi(422, 'Controlla la partita IVA: sono 11 cifre.');
}
if ($verifica && $cap !== '' && !preg_match('/^[0-9]{5}$/', $cap)) {
    rispondi(422, 'Controlla il CAP: sono 5 cifre.');
}
if (empty($_POST['privacy'])) {
    rispondi(422, "Per inviare il messaggio serve il consenso all'informativa privacy.");
}
if (!in_array($argomento, ARGOMENTI, true)) {
    $argomento = 'Altro';
}
$servizio = in_array($servizio, SERVIZI, true) ? $servizio : '';
$postazioni = in_array($postazioni, POSTAZIONI, true) ? $postazioni : '';
$linea = in_array($linea, LINEE, true) ? $linea : '';
$provincia = preg_match('/^[A-Z]{2}$/', $provincia) ? $provincia : '';
$tipoPartner = in_array($tipoPartner, TIPI_PARTNER, true) ? $tipoPartner : '';
$urgenza = in_array($urgenza, URGENZE, true) ? $urgenza : '';
$assistenza = !$verifica && !$partner && $argomento === 'Assistenza tecnica';

// Controllo «sei una persona»: gettone firmato, calcolo fatto dal browser, una volta sola.
$gettone = campo('gettone');
$esito = controlla_gettone($gettone, campo('prova'));
if ($esito === 'scaduto') {
    rispondi(409, 'La pagina è rimasta aperta a lungo: tocca di nuovo «Confermo che sono una persona».', true);
}
if ($esito !== '') {
    rispondi(403, vuole_json()
        ? 'Tocca «Confermo che sono una persona» prima di inviare.'
        : 'Per inviare il modulo serve JavaScript acceso nel browser. Oppure scrivi a info@idealogy.it.');
}
if (!sotto_il_tetto('invii', indirizzo_visitatore(), 10, 3600)) {
    rispondi(429, 'Abbiamo già ricevuto molti messaggi da questa connessione.');
}
if (!usa_gettone($gettone)) {
    rispondi(409, 'Questo messaggio risulta già inviato.');
}

require_once __DIR__ . '/lib/email-moduli.php';

date_default_timezone_set('Europe/Rome');
$giorni = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
$mesi = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
$giorno = date('j') . ' ' . $mesi[(int) date('n')];
$quando = $giorni[(int) date('w')] . ' ' . $giorno . ' alle ' . date('H:i');
$quandoGrande = mb_strtoupper(mb_substr($quando, 0, 1)) . mb_substr($quando, 1);

// Nome da usare nei saluti: solo se è davvero una parola (niente indirizzi web o frasi nella conferma)
$prima = explode(' ', $nome)[0];
$prima = preg_match("/^\p{L}[\p{L}'’\-]{1,19}$/u", $prima) ? $prima : '';
if ($prima !== '' && ($prima === mb_strtolower($prima) || $prima === mb_strtoupper($prima))) {
    $prima = mb_convert_case($prima, MB_CASE_TITLE);
}
$luogo = trim("$cap $comune" . ($provincia !== '' ? " ($provincia)" : ''));
$moduli = ['verifica' => 'Verifica copertura', 'contatti' => 'Contatti', 'assistenza' => 'Assistenza', 'partner' => 'Diventa partner'];
$modulo = $moduli[$pagina] ?? 'Scrivici';
// Pagina da cui è partita la richiesta (la finestra «Scrivici» si apre da molte pagine)
$percorso = (string) parse_url($_SERVER['HTTP_REFERER'] ?? '', PHP_URL_PATH);
$percorso = preg_match('#^/[a-z0-9/_\-]{1,80}$#i', $percorso) ? ' (' . $percorso . ')' : '';

// Preventivi e informazioni: per cosa, scelto nel modulo oppure ricavato dalla pagina da cui si scrive
$preventivo = $argomento === 'Preventivo';
if (!$preventivo && $argomento !== 'Informazioni commerciali') {
    $interesse = '';
} elseif (!in_array($interesse, INTERESSI, true)) {
    $interesse = $percorso !== '' ? INTERESSI[explode('/', trim($percorso, ' (/)'))[0]] ?? '' : '';
}

$fermo = $assistenza && $urgenza === URGENZE[0];
$azienda_ = $azienda !== '' ? rtrim($azienda, '.') . '. ' : '';
if ($verifica) {
    $oggetto = "Verifica copertura: $comune – $nome";
    $tipo = 'Nuova verifica di copertura';
    $frase = [$azienda_ . 'Vuole sapere quali reti arrivano in', "$indirizzo, $comune"];
    $rispostaOggetto = "Verifica copertura in $indirizzo, $comune";
} elseif ($partner) {
    $oggetto = "Partner: $azienda – $nome";
    $tipo = 'Nuova candidatura partner';
    $frase = [$azienda_ . 'Vuole lavorare con noi come', $tipoPartner !== '' && $tipoPartner !== 'Altro' ? mb_strtolower(mb_substr($tipoPartner, 0, 1)) . mb_substr($tipoPartner, 1) : 'partner'];
    $rispostaOggetto = 'La tua candidatura come partner Idealogy';
} elseif ($assistenza) {
    $oggetto = 'Assistenza: ' . ($urgenza !== '' ? "$urgenza – " : '') . ($servizio !== '' ? "$servizio – " : '') . $nome;
    $tipo = 'Nuova richiesta di assistenza';
    $frase = [$azienda_ . ($urgenza !== '' ? "$urgenza:" : 'Chiede aiuto per:'), $servizio !== '' && $servizio !== 'Non so' ? $servizio : 'servizio da capire'];
    $rispostaOggetto = 'La tua richiesta di assistenza' . ($servizio !== '' && $servizio !== 'Non so' ? ": $servizio" : '');
} elseif ($preventivo) {
    $oggetto = 'Preventivo – ' . ($interesse !== '' ? "$interesse – " : '') . $nome;
    $tipo = 'Nuova richiesta di preventivo';
    $frase = [$azienda_ . 'Vuole un preventivo per:', $interesse !== '' ? $interesse : 'servizio da capire'];
    $rispostaOggetto = 'La tua richiesta di preventivo' . ($interesse !== '' ? ": $interesse" : '');
} else {
    $oggetto = "Sito: $argomento – " . ($interesse !== '' ? "$interesse – " : '') . $nome;
    $tipo = 'Nuovo messaggio dal sito';
    $frase = [$azienda_ . 'Scrive per:', $interesse !== '' ? $interesse : $argomento];
    $rispostaOggetto = 'La tua richiesta a Idealogy: ' . ($interesse !== '' ? $interesse : $argomento);
}

$dati = [];
if ($verifica) {
    $dati['Sede'] = ["$indirizzo\n$luogo", 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode("$indirizzo, $luogo"), 'Apri la mappa'];
    $dati['Interessa'] = implode("\n", $interessi);
    $dati['Linea attuale'] = $linea . ($operatore !== '' ? ($linea !== '' ? ' con ' : '') . $operatore : '');
    $dati['Persone in rete'] = $postazioni;
} elseif ($partner) {
    $dati['Tipo di partner'] = $tipoPartner !== '' ? $tipoPartner : 'Non indicato';
    $dati['Partita IVA'] = $piva;
    $dati['Zona'] = $zona;
} elseif ($assistenza) {
    $dati['Servizio'] = $servizio !== '' ? $servizio : 'Non indicato';
    $dati['Quanto è grave'] = $urgenza;
} else {
    $dati['Argomento'] = $argomento;
    $dati['Interessa'] = $interesse;
}
$dati['Azienda'] = $azienda;
$dati['Telefono'] = $telefono !== '' ? [$telefono, 'tel:' . preg_replace('/(?!^\+)[^0-9]/', '', $telefono), ''] : '';
$dati['Email'] = $email !== '' ? [$email, 'mailto:' . $email, ''] : '';

list($html, $testo) = email_interna([
    'oggetto' => $oggetto,
    'quando' => $giorno . ', ' . date('H:i'),
    'tipo' => $tipo,
    'nome' => $nome,
    'prima' => $prima,
    'frase' => $frase,
    'telefono' => $telefono,
    'email' => $email,
    'oggetto_risposta' => $rispostaOggetto,
    'avviso' => $fermo
        ? ['!', 'Non funziona niente: meglio chiamare subito', 'Sul sito promettiamo una risposta ' . TEMPO_RISPOSTA . '.', true]
        : ['5', 'Da ricontattare ' . TEMPO_RISPOSTA, 'È il tempo che promettiamo sul sito.', false],
    'messaggio' => $messaggio,
    'dati' => array_filter($dati, function ($d) { return $d !== ''; }),
    'coda' => "Arrivata dal modulo $modulo di idealogy.it$percorso. Informativa privacy accettata il $giorno " . date('Y') . ' alle ' . date('H:i') . '.'
        . ($email !== '' ? ' Se rispondi a questa email, la risposta va direttamente a ' . ($prima !== '' ? $prima : 'chi ha scritto') . '.' : ' Non ha lasciato un indirizzo email: va richiamato per telefono.'),
]);
if (!invia_email_modulo(DESTINATARIO, $oggetto, $html, $testo, $email, $nome, 'Sito Idealogy', ['logo' => 'logo-email.png'])) {
    libera_gettone($gettone);
    rispondi(500, 'Il messaggio non è partito per un problema del server.');
}

// Conferma a chi ha scritto: al massimo due al giorno per lo stesso indirizzo, così nessuno può usare il modulo per disturbare altri.
if ($email !== '' && sotto_il_tetto('conferme', mb_strtolower($email), 2, 86400)) {
    $ricevuta = ['Richiesta ricevuta', "$quandoGrande."];
    $pulito = function (string $t): bool {
        return preg_match('/^[\p{L}\p{M}0-9 .,\'’\/°()\-]{2,120}$/u', $t) && !preg_match('/https?|www|[\p{L}0-9\-]\.(com|it|net|org|info|biz|eu|io|me|ru|cn|xyz|online|shop|store|site|top|club|live|link|ly|gl|app|dev)\b/iu', $t);
    };
    $giallo = ['Vuoi aggiungere qualcosa?', 'Rispondi a questa email oppure chiamaci,'];
    if ($verifica) {
        $conferma = [
            'disegno' => 'copertura',
            'titolo' => 'ora tocca a noi.',
            'testo' => 'Abbiamo ricevuto la tua richiesta. Stiamo controllando quali reti arrivano alla tua sede.',
            'sotto_disegno' => $pulito($indirizzo) && $pulito($luogo) ? [$indirizzo, $luogo] : [],
            'passi' => [$ricevuta, ['Controlliamo le reti al tuo indirizzo', 'Guardiamo quali fibre arrivano da te e a che velocità.'], ["Ti ricontattiamo con l'esito", 'Entro 5 giorni lavorativi, con la soluzione che ti consigliamo.']],
            'nota' => "La verifica è gratuita e non ti impegna: decidi tu se proseguire, dopo aver visto l'esito.",
        ];
    } elseif ($assistenza) {
        $conferma = [
            'disegno' => 'assistenza',
            'titolo' => 'ci pensiamo noi.',
            'testo' => 'Abbiamo ricevuto la tua richiesta di assistenza. Ora la guarda una persona del nostro team.',
            'sotto_disegno' => $servizio !== '' && $servizio !== 'Non so' ? [$servizio] : [],
            'passi' => [$ricevuta, ['Controlliamo il servizio', 'Guardiamo cosa succede e cosa serve per risolvere.'], ['Ti ricontattiamo', 'Entro 5 giorni lavorativi, con la soluzione o con i prossimi passi.']],
            'nota' => '',
        ];
        if ($fermo) {
            $giallo = ['Non funziona niente? Chiamaci.', 'Al telefono facciamo prima: ci trovi'];
        }
    } elseif ($partner) {
        $conferma = [
            'disegno' => 'partner',
            'titolo' => 'piacere di conoscerti.',
            'testo' => 'Abbiamo ricevuto la tua candidatura come partner. Grazie per aver pensato a noi.',
            'sotto_disegno' => [],
            'passi' => [['Candidatura ricevuta', "$quandoGrande."], ['Leggiamo la tua attività', 'Vediamo insieme quali servizi si adattano ai tuoi clienti.'], ['Ti ricontattiamo per conoscerci', 'Entro 5 giorni lavorativi, per telefono o per email.']],
            'nota' => '',
        ];
    } elseif ($preventivo) {
        $conferma = [
            'disegno' => 'contatti',
            'titolo' => 'richiesta ricevuta.',
            'testo' => 'Grazie per averci scritto. La tua richiesta di preventivo è arrivata al nostro team, ad Arezzo.',
            'sotto_disegno' => $interesse !== '' ? ['Preventivo', $interesse] : [],
            'passi' => [$ricevuta, ['Guardiamo cosa ti serve', 'La passiamo a chi segue il servizio che ti interessa.'], ['Ti ricontattiamo', 'Entro 5 giorni lavorativi, per preparare insieme la proposta.']],
            'nota' => '',
        ];
    } else {
        $conferma = [
            'disegno' => 'contatti',
            'titolo' => 'messaggio ricevuto.',
            'testo' => 'Grazie per averci scritto. Il tuo messaggio è arrivato al nostro team, ad Arezzo.',
            'sotto_disegno' => [],
            'passi' => [['Messaggio ricevuto', "$quandoGrande."], ['Lo leggiamo con calma', 'Lo passiamo a chi segue il servizio che ti interessa.'], ['Ti rispondiamo', 'Entro 5 giorni lavorativi, per telefono o per email.']],
            'nota' => '',
        ];
    }
    $oggettoConferma = $verifica ? 'Stiamo verificando la copertura alla tua sede' : ($assistenza ? 'Abbiamo ricevuto la tua richiesta di assistenza' : ($partner ? 'Abbiamo ricevuto la tua candidatura' : ($preventivo ? 'Abbiamo ricevuto la tua richiesta di preventivo' : 'Abbiamo ricevuto il tuo messaggio')));
    list($html, $testo) = email_cliente($conferma + ['oggetto' => $oggettoConferma, 'nome' => $prima, 'giallo' => $giallo, 'modulo' => $modulo]);
    // Se la conferma non parte, la richiesta è comunque arrivata a Idealogy.
    invia_email_modulo($email, $oggettoConferma, $html, $testo, DESTINATARIO, 'Idealogy', 'Idealogy', ['logo' => 'logo-email.png', 'disegno' => 'email/' . $conferma['disegno'] . '.png'], true);
}
rispondi(200);
