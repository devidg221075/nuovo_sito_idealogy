<?php
/*
 * Invio dei moduli del sito («Scrivi» della home, pagine Contatti, Assistenza, Verifica copertura, Diventa partner, Costruiscilo in 3D e Wi-Fi aziendale).
 * Riceve il modulo in POST e invia una notifica interna e, se presente un indirizzo email, una conferma al cliente.
 * Risponde in JSON alla pagina (fetch); senza JavaScript mostra una pagina semplice con l'esito.
 * Aperto con ?controllo dà alla pagina il gettone per il controllo «sei una persona» (vedi lib/persona.php).
 * Se il pannello è acceso (lib/dati.php), la richiesta si salva anche lì. Il pannello non ferma mai l'e-mail: se il database non risponde, il modulo parte come sempre.
 * Funziona con PHP 7.4 e 8.x.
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
    'wifi-aziendale' => 'Wi-Fi aziendale',
    'wifi-clienti' => 'Wi-Fi per i clienti',
    'wifi-condominio' => 'Wi-Fi nelle parti comuni',
    'arezzo' => 'Da Arezzo a tutta Italia',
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
const LINEE = ['Nessuna linea', 'ADSL', 'FTTC (misto fibra-rame)', 'Fibra FTTH', 'Radio o FWA', 'Non so'];
const PREFERENZE = ['FTTH (fibra fino alla sede)', 'FTTC (misto fibra-rame)', 'Consigliatemi voi'];
// Campi in più del modulo Diventa partner.
const TIPI_PARTNER = ['Impiantista o elettricista', 'Sistemista o assistenza informatica', 'Negozio di informatica o telefonia', 'Software house o agenzia web', 'Studio tecnico, consulente o amministratore', 'Agente o segnalatore', 'Altro mestiere'];
// Costruiscilo in 3D: tipo => nome, come si chiama nella conferma, cosa si collega (uno, più di uno), interesse dell'elenco qui sopra.
const TIPI_3D = [
    'studio' => ['Studio', 'Il tuo studio', 'altra sede', 'altre sedi', 'Studi professionali'],
    'negozio' => ['Negozio', 'Il tuo negozio', 'altro negozio', 'altri negozi', 'Negozi e retail'],
    'azienda' => ['Ufficio', 'Il tuo ufficio', 'altra sede', 'altre sedi', 'Aziende'],
    'condominio' => ['Condominio', 'Il tuo condominio', '', '', 'Privati e condomini'],
];
const SERVIZI_3D = [
    'centralino' => 'Centralino in cloud',
    'ia' => 'Idealogylogòs (IA che risponde)',
    'backup' => 'Linea di backup',
    'server' => 'Server e copie nel datacenter',
    'casa' => 'Lavoro da casa',
    'cassa' => 'Cassa e POS',
    'wifi' => 'Wi-Fi per i clienti',
];
const SERVIZI_CONDOMINIO = [
    'fibra' => 'Fibra negli appartamenti',
    'voce' => 'Telefono di casa',
    'citofono' => 'Citofonia',
    'comuni' => 'Wi-Fi nelle parti comuni',
];

// Wi-Fi aziendale: gli stessi nomi di wifi-aziendale/wifi.js e calcolo.js. Si accetta solo quello che è in questi elenchi.
const TIPI_WIFI = [
    'azienda' => 'Azienda', 'studio' => 'Studio', 'negozio' => 'Negozio', 'farmacia' => 'Farmacia', 'ristorante' => 'Ristorante o bar', 'hotel' => 'Hotel o B&B',
    'ambulatorio' => 'Ambulatorio', 'magazzino' => 'Magazzino', 'centro' => 'Centro commerciale', 'condominio' => 'Condominio', 'altro' => 'Altra attività',
];
const PIANI_WIFI = ['Piano terra', 'Primo piano', 'Secondo piano', 'Terzo piano', 'Quarto piano', 'Quinto piano'];
const MURI_WIFI = ['cartongesso' => 'Cartongesso', 'mattone' => 'Mattoni', 'vetro' => 'Vetro', 'pietra' => 'Pietra o muri antichi', 'cemento' => 'Cemento armato'];
const SOFFITTI_WIFI = ['normale' => 'Normali', 'contro' => 'Controsoffitto', 'travi' => 'Travi a vista', 'alto' => 'Alti, oltre 4 metri'];
const USI_WIFI = ['telefonate' => 'Telefonate in Wi-Fi', 'video' => 'Videochiamate', 'casse' => 'Casse e POS', 'telecamere' => 'Telecamere', 'lettori' => 'Lettori e palmari', 'sensori' => 'Sensori e allarmi'];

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

// Costruiscilo in 3D: legge il codice di quello che è stato costruito, per esempio «negozio-2-1-1-backup.cassa.wifi»
// (tipo, persone, telefoni, altre sedi, servizi) o «condominio-12-2-4-fibra.citofono» (tipo, appartamenti, scale, telecamere, servizi).
// È lo stesso che scrive costruisci-in-3d/costruisci.js. Se non torna: null. In «righe» c'è quello che va nella tabella dell'email.
function leggi_3d(string $codice): ?array
{
    if (!preg_match('/^(studio|negozio|azienda|condominio)-(\d{1,2})-(\d{1,2})-(\d)(?:-([a-z.]{1,60}))?$/D', $codice, $m)) {
        return null;
    }
    $condominio = $m[1] === 'condominio';
    $elenco = $condominio ? SERVIZI_CONDOMINIO : SERVIZI_3D;
    $scelti = array_values(array_intersect(array_keys($elenco), explode('.', $m[5] ?? '')));
    list($nome, $tuo, $una, $piu, $interesse) = TIPI_3D[$m[1]];
    $link = function (array $numeri) use ($m, &$scelti): string {
        return 'https://www.idealogy.it/costruisci-in-3d/?ufficio=' . implode('-', array_filter(array_merge([$m[1]], $numeri, [implode('.', $scelti)]), function ($x) { return $x !== ''; }));
    };
    if ($condominio) {
        $case = min(31, max(2, (int) $m[2]));
        $scale = min(4, intdiv($case, 2), max(1, (int) $m[3]));
        $telecamere = min(8, (int) $m[4]);
        $servizi = array_values(array_intersect_key($elenco, array_flip($scelti)));
        return [
            'nome' => $nome, 'tuo' => $tuo, 'interesse' => $interesse,
            'quanti' => ($case > 30 ? 'più di 30' : $case) . ' appartamenti', 'altre' => $scale > 3 ? '4 o più scale' : ($scale === 1 ? '1 scala' : "$scale scale"),
            'servizi' => $telecamere ? array_merge(['Videosorveglianza'], $servizi) : $servizi,
            'righe' => [
                'Scale' => $scale > 3 ? '4 o più' : (string) $scale,
                'Telecamere' => $telecamere > 7 ? '8 o più' : ($telecamere ? (string) $telecamere : 'Nessuna'),
                'Ha scelto' => implode("\n", $servizi) ?: ($telecamere ? 'Solo la videosorveglianza' : 'Niente: da capire insieme'),
                'Non ha scelto' => implode(', ', array_diff_key($elenco, array_flip($scelti))),
            ],
            'link' => $link([$case, $scale, $telecamere]),
        ];
    }
    $persone = min(31, max(1, (int) $m[2]));
    $telefoni = min((int) $m[3], $persone, 30);
    $sedi = min(6, (int) $m[4]);
    if (array_intersect(['ia', 'casa'], $scelti) && !in_array('centralino', $scelti, true)) {
        array_unshift($scelti, 'centralino');
    }
    $quanti = $persone > 30 ? 'più di 30 persone' : $persone . ($persone === 1 ? ' persona' : ' persone');
    $altre = $sedi > 5 ? "6 o più $piu" : ($sedi === 1 ? "1 $una" : "$sedi $piu");
    $servizi = array_map(function ($k) { return SERVIZI_3D[$k]; }, $scelti);
    return [
        'nome' => $nome, 'tuo' => $tuo, 'interesse' => $interesse, 'quanti' => $quanti, 'altre' => $sedi ? $altre : '', 'servizi' => $servizi,
        'righe' => [
            'Telefoni' => $telefoni ? $telefoni . ' da tavolo' . (in_array('centralino', $scelti, true) && $persone > $telefoni ? ($persone - $telefoni === 1 ? ", l'altra persona usa le app" : ', gli altri usano le app') : '') : (in_array('centralino', $scelti, true) ? 'Nessuno da tavolo, si usano le app' : 'Nessuno'),
            'Da collegare' => $sedi ? $altre : '',
            'Ha scelto' => implode("\n", $servizi) ?: 'Solo la linea',
            'Non ha scelto' => implode(', ', array_diff_key(SERVIZI_3D, array_flip($scelti))),
            // Gli stessi profili della pagina Connettività in fibra
            'Profilo linea' => ($sedi ? 'SU PROGETTO' : ($persone <= 15 ? 'BASIC' : ($persone <= 30 ? 'PROFESSIONAL' : 'PREMIUM'))) . ', da confermare con la copertura',
        ],
        'link' => $link([$persone, $telefoni, $sedi]),
    ];
}

// Wi-Fi aziendale: legge il progetto scritto da wifi-aziendale/wifi.js (testo JSON in base64, com'è fatto è spiegato lì) e ne fa le righe per l'email.
// Si tengono solo numeri nei limiti e nomi degli elenchi. Se non torna: null.
function leggi_wifi(string $codice, string $stima): ?array
{
    if (!preg_match('/^[A-Za-z0-9_-]{10,8000}$/D', $codice)) {
        return null;
    }
    $j = json_decode((string) base64_decode(strtr($codice, '-_', '+/')), true, 8);
    if (!is_array($j) || !is_array($j['p'] ?? null) || !$j['p'] || count($j['p']) > 6) {
        return null;
    }
    $numero = function ($v, int $da, int $a): int { return is_int($v) || is_float($v) ? (int) min($a, max($da, $v)) : $da; };
    // Le cose segnate sul piano sono un numero, oppure l'elenco delle posizioni: due misure ciascuna, quattro per i muri
    $quante = function ($v, int $misure = 2) use ($numero): int { return is_array($v) ? min(60, intdiv(count($v), $misure)) : $numero($v, 0, 60); };
    $nome = function (array $elenco, $k): string { return is_string($k) ? $elenco[$k] ?? '' : ''; };
    $tot = ['mq' => 0, 'k' => 0, 'c' => 0, 'e' => 0, 'i' => 0, 'x' => 0];
    $spazi = [];
    $aMano = false;
    foreach (array_values($j['p']) as $n => $p) {
        if (!is_array($p)) {
            return null;
        }
        $mq = $numero($p['q'] ?? 0, 0, 5000);
        $stanze = $numero($p['n'] ?? 0, 0, 30);
        $tot['mq'] += $mq;
        foreach (['k', 'c', 'e', 'i'] as $k) {
            $tot[$k] += $quante($p[$k] ?? 0);
        }
        $tot['x'] += $quante($p['x'] ?? 0, 4);
        $aMano = $aMano || is_array($p['j'] ?? null);
        $come = ['f' => ', dalla piantina', 'd' => ', disegnato'][is_string($p['t'] ?? null) ? $p['t'] : ''] ?? '';
        $spazi[] = PIANI_WIFI[$n] . ": $mq m², " . ($stanze === 1 ? '1 stanza' : "$stanze stanze") . $come;
    }
    $usi = array_values(array_intersect_key(USI_WIFI, array_flip(explode('.', is_string($j['u'] ?? null) ? $j['u'] : ''))));
    $piani = count($spazi);
    $persone = $numero($j['g'] ?? 1, 1, 300);
    $fuori = $numero($j['f'] ?? 0, 0, 3000);
    $tipo = $nome(TIPI_WIFI, $j['y'] ?? '') ?: 'Altra attività';
    // La stima la fa la pagina: dentro da-a, quanti da interni, quanti potenziati, quanti fuori. I modelli li legge solo Idealogy
    $apparati = '';
    if (preg_match('/^(\d{1,3})-(\d{1,3})-(\d{1,3})-(\d{1,3})-(\d)$/D', $stima, $m)) {
        $modelli = array_filter([(int) $m[3] ? (int) $m[3] . ' ' . APPARATI_WIFI['lite'] : '', (int) $m[4] ? (int) $m[4] . ' ' . APPARATI_WIFI['lr'] : '']);
        $apparati = ($aMano ? (int) $m[1] . ' dentro' : (int) $m[1] . '–' . (int) $m[2] . ' dentro') . ($modelli ? ' (' . implode(' e ', $modelli) . ')' : '') . ((int) $m[5] ? "\n" . (int) $m[5] . ' fuori (' . APPARATI_WIFI['fuori'] . ')' : '') . ($aMano ? "\nDisposti a mano da chi scrive" : '');
    }
    $si = function (int $n, string $no): string { return $n ? (string) $n : $no; };
    return [
        'tipo' => $tipo,
        'quanti' => "{$tot['mq']} m²" . ($piani > 1 ? " su $piani piani" : ''),
        'link' => 'https://www.idealogy.it/wifi-aziendale/#p=' . $codice,
        'righe' => [
            'Stima del sito' => $apparati,
            'Spazi' => $piani > 1 ? implode("\n", $spazi) : substr($spazi[0], strlen(PIANI_WIFI[0]) + 2),
            'Muri' => $nome(MURI_WIFI, $j['m'] ?? '') . ($tot['x'] ? ', più ' . ($tot['x'] === 1 ? '1 muro spesso segnato' : "{$tot['x']} muri spessi segnati") : ''),
            'Soffitti' => $nome(SOFFITTI_WIFI, $j['s'] ?? ''),
            "All'aperto" => $fuori ? "Circa $fuori m²" . ($fuori === 3000 ? ' o più' : '') : 'No',
            'Persone insieme' => $persone . ($persone === 300 ? ' o più' : ''),
            'Ci deve funzionare' => implode("\n", $usi) ?: 'Navigazione ed email',
            'Rete per gli ospiti' => empty($j['o']) ? 'No' : 'Sì, separata',
            'Computer' => $si($tot['c'], 'Nessuno'),
            'Punti di rete' => $si($tot['k'], 'Nessuno'),
            'Sensori di fumo' => $si($tot['e'], ''),
            'Altri apparati radio' => $si($tot['i'], ''),
        ],
    ];
}

// Le piantine, una per piano: foto (la pagina le riduce a 1600 punti) oppure PDF. Le foto si ridisegnano da capo, così passa solo l'immagine.
// I PDF si allegano così come sono, ma non quelli che contengono comandi o altri file. Quello che non va bene si segna in «scartate».
function piantine_wifi(): array
{
    $buone = [];
    $scartate = [];
    $peso = 0;
    foreach (PIANI_WIFI as $n => $piano) {
        $f = $_FILES["piantina$n"] ?? null;
        if (!is_array($f) || ($f['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        $file = 'piantina-' . strtolower(str_replace(' ', '-', $piano));
        $dati = ($f['error'] === UPLOAD_ERR_OK && is_string($f['tmp_name'] ?? null) && is_uploaded_file($f['tmp_name']) && filesize($f['tmp_name']) <= 4200000) ? (string) file_get_contents($f['tmp_name']) : '';
        $misure = $dati !== '' ? @getimagesizefromstring($dati) : false;
        $pronta = null;
        if ($misure && $misure[2] === IMAGETYPE_JPEG && max($misure[0], $misure[1]) <= 1600 && function_exists('imagecreatefromstring') && ($foto = @imagecreatefromstring($dati))) {
            ob_start();
            imagejpeg($foto, null, 82);
            $pronta = ["$file.jpg", (string) ob_get_clean(), 'image/jpeg'];
        } elseif (strncmp($dati, '%PDF-', 5) === 0 && !preg_match('#/(JavaScript|JS|Launch|EmbeddedFile|RichMedia)\b#', $dati)) {
            $pronta = ["$file.pdf", $dati, 'application/pdf'];
        }
        $peso += $pronta ? strlen($pronta[1]) : 0;
        if ($pronta && $peso <= 9000000) {
            $buone[] = $pronta;
        } else {
            $scartate[] = $piano;
        }
    }
    return [$buone, $scartate];
}

require_once __DIR__ . '/lib/persona.php';
require_once __DIR__ . '/lib/apparati.php';
require_once __DIR__ . '/lib/foto-3d.php';

// Fa una cosa nel pannello, se è acceso. Qualsiasi problema resta nei registri del server: chi scrive dal sito non se ne accorge.
function nel_pannello(callable $cosa)
{
    if (!is_file(__DIR__ . '/lib/dati.php')) {
        return null;
    }
    try {
        foreach (['base', 'richieste', 'conteggi'] as $f) {
            require_once __DIR__ . "/lib/pannello/$f.php";
        }
        return db() ? $cosa() : null;
    } catch (Throwable $e) {
        error_log('Idealogy: richiesta non salvata nel pannello (' . get_class($e) . ' in ' . basename($e->getFile()) . ':' . $e->getLine() . ' – ' . mb_substr($e->getMessage(), 0, 160) . ').');
        return null;
    }
}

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
$preferenza = riga('preferenza', 40);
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
// Costruiscilo in 3D: le scelte arrivano in un codice corto
$in3d = $pagina === 'ufficio' ? leggi_3d(riga('ufficio', 90)) : null;
// Wi-Fi aziendale: il progetto arriva in un codice, con la stima fatta dalla pagina
$wifi = $pagina === 'wifi' ? leggi_wifi(trim(campo('progetto')), riga('stima', 24)) : null;
$messaggio = trim(str_replace("\r\n", "\n", campo('messaggio')));
$messaggio = mb_substr(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $messaggio) ?? '', 0, 5000);

if ($pagina === 'ufficio' && !$in3d || $pagina === 'wifi' && !$wifi) {
    rispondi(422, 'Non riesco a leggere le tue scelte: ricarica la pagina.');
}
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
    if ($wifi && ($indirizzo === '' || $comune === '')) {
        rispondi(422, "Scrivi l'indirizzo con il numero civico e il comune.");
    }
    if (!$partner && !$in3d && !$wifi && $messaggio === '') {
        rispondi(422, 'Scrivi il messaggio.');
    }
}
// Un dato scritto male si segnala, invece di perderlo in silenzio.
if ($partner && $piva !== '' && !preg_match('/^[0-9]{11}$/', $piva)) {
    rispondi(422, 'Controlla la partita IVA: sono 11 cifre.');
}
if (($verifica || $wifi) && $cap !== '' && !preg_match('/^[0-9]{5}$/', $cap)) {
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
$preferenza = in_array($preferenza, PREFERENZE, true) ? $preferenza : '';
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
$moduli = ['verifica' => 'Verifica copertura', 'contatti' => 'Contatti', 'assistenza' => 'Assistenza', 'partner' => 'Diventa partner', 'ufficio' => 'Costruiscilo in 3D', 'wifi' => 'Wi-Fi aziendale'];
$modulo = $moduli[$pagina] ?? 'Scrivici';
// Pagina da cui è partita la richiesta (la finestra «Scrivici» si apre da molte pagine)
$percorso = (string) parse_url($_SERVER['HTTP_REFERER'] ?? '', PHP_URL_PATH);
$percorso = preg_match('#^/[a-z0-9/_\-]{1,80}$#i', $percorso) ? ' (' . $percorso . ')' : '';

// Preventivi e informazioni: per cosa, scelto nel modulo oppure ricavato dalla pagina da cui si scrive
$preventivo = $argomento === 'Preventivo';
if ($in3d) {
    $interesse = $in3d['interesse'];
} elseif ($wifi) {
    $interesse = INTERESSI['wifi-aziendale'];
} elseif (!$preventivo && $argomento !== 'Informazioni commerciali') {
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
} elseif ($in3d) {
    $oggetto = "Preventivo in 3D – {$in3d['nome']}, {$in3d['quanti']} – $nome";
    $tipo = "{$in3d['nome']} costruito in 3D sul sito";
    $frase = [$azienda_ . 'Vuole un preventivo per:', $in3d['quanti'] . ($in3d['altre'] !== '' ? ', ' . $in3d['altre'] : '')];
    $rispostaOggetto = $in3d['tuo'] . ' in 3D: la proposta di Idealogy';
} elseif ($wifi) {
    $oggetto = "Preventivo Wi-Fi – {$wifi['tipo']}, {$wifi['quanti']} – $nome";
    $tipo = 'Nuovo progetto Wi-Fi dal sito';
    $frase = [$azienda_ . 'Vuole il Wi-Fi per:', "{$wifi['tipo']}, {$wifi['quanti']}"];
    $rispostaOggetto = "Il Wi-Fi in $indirizzo, $comune: la proposta di Idealogy";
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
    $dati['Tra FTTH e FTTC'] = $preferenza === PREFERENZE[2] ? 'Vuole un consiglio da noi' : ($preferenza !== '' ? "Preferisce la $preferenza" : '');
    $dati['Linea attuale'] = $linea . ($operatore !== '' ? ($linea !== '' ? ' con ' : '') . $operatore : '');
    $dati['Persone in rete'] = $postazioni;
} elseif ($partner) {
    $dati['Tipo di partner'] = $tipoPartner !== '' ? $tipoPartner : 'Non indicato';
    $dati['Partita IVA'] = $piva;
    $dati['Zona'] = $zona;
} elseif ($assistenza) {
    $dati['Servizio'] = $servizio !== '' ? $servizio : 'Non indicato';
    $dati['Quanto è grave'] = $urgenza;
} elseif ($in3d) {
    $dati['In 3D'] = [$in3d['nome'] . ': ' . $in3d['quanti'], $in3d['link'], 'Aprilo e giralo in 3D'];
    $dati += $in3d['righe'];
    $dati['Comune'] = $comune;
} elseif ($wifi) {
    $dati['Progetto'] = [$wifi['tipo'] . ': ' . $wifi['quanti'], $wifi['link'], 'Aprilo in 3D e modificalo'];
    $dati['Sede'] = ["$indirizzo\n$luogo" . ($zona !== '' ? "\nZona: $zona" : ''), 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode("$indirizzo, $luogo"), 'Apri la mappa'];
    $dati += $wifi['righe'];
    $dati['Linea attuale'] = $linea . ($operatore !== '' ? ($linea !== '' ? ' con ' : '') . $operatore : '');
    $dati['Fibra Idealogy'] = empty($_POST['copertura']) ? 'Non ha chiesto la verifica' : 'Vuole sapere quale arriva qui: verificare la copertura';
    list($piantine, $scartate) = piantine_wifi();
    $dati['Piantine'] = implode("\n", array_merge($piantine ? [count($piantine) === 1 ? 'Allegata a questa email' : count($piantine) . ' allegate a questa email'] : [], $scartate ? ['Non arrivata: ' . implode(', ', $scartate) . '. Da richiedere a chi scrive'] : []));
} else {
    $dati['Argomento'] = $argomento;
    $dati['Interessa'] = $interesse;
}
$dati[$in3d && $in3d['nome'] === 'Condominio' ? 'Nome del condominio' : 'Azienda'] = $azienda;
$dati['Telefono'] = $telefono !== '' ? [$telefono, 'tel:' . preg_replace('/(?!^\+)[^0-9]/', '', $telefono), ''] : '';
$dati['Email'] = $email !== '' ? [$email, 'mailto:' . $email, ''] : '';

$foto = $in3d || $wifi ? foto_3d() : '';

// Nel pannello, prima dell'e-mail: così la richiesta non si perde nemmeno se la posta ha un problema, e l'e-mail porta il link per rispondere da lì
$numero = nel_pannello(function () use ($pagina, $assistenza, $argomento, $servizio, $interesse, $fermo, $nome, $email, $telefono, $azienda, $luogo, $indirizzo, $oggetto, $frase, $rispostaOggetto, $messaggio, $dati, $in3d, $wifi, $foto, $gettone) {
    $voci = array_filter($dati, function ($d) { return $d !== ''; });
    unset($voci['Telefono'], $voci['Email'], $voci['Azienda']);
    if (isset($voci['Piantine'])) {
        $voci['Piantine'] = preg_match('/Non arrivata.*/u', $voci['Piantine'], $m) ? $m[0] : '';
    }
    $allegati = $foto !== '' ? [['foto', 'in-3d.jpg', $foto, 'image/jpeg']] : [];
    foreach ($GLOBALS['piantine'] ?? [] as $p) {
        $allegati[] = ['piantina', $p[0], $p[1], $p[2]];
    }
    return salva_richiesta([
        'modulo' => $pagina !== '' ? $pagina : 'home',
        'urgente' => $fermo,
        'nome' => $nome, 'email' => $email, 'telefono' => $telefono, 'azienda' => $azienda,
        'argomento' => $assistenza && $servizio !== '' ? $servizio : ($interesse !== '' ? $interesse : $argomento),
        'attivita' => $wifi ? $wifi['tipo'] : ($in3d ? $in3d['nome'] : ''),
        'luogo' => $indirizzo !== '' ? trim("$indirizzo, $luogo", ', ') : $luogo,
        'oggetto' => $oggetto, 'sintesi' => implode(' ', $frase), 'rispondi' => $rispostaOggetto, 'messaggio' => $messaggio,
        'dati' => array_filter($voci, function ($d) { return $d !== ''; }),
        'progetto' => $wifi ? trim(campo('progetto')) : '', 'stima' => $wifi ? riga('stima', 24) : '',
    ], $allegati, $gettone);
});
list($html, $testo) = email_interna([
    'foto' => $foto !== '' ? ($wifi ? [$wifi['link'], 'Il progetto Wi-Fi in 3D'] : [$in3d['link'], $in3d['nome'] . ' costruito in 3D']) : [],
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
    'pannello' => $numero ? indirizzo_sito() . 'pannello/#/richieste/' . $numero : '',
    'dati' => array_filter($dati, function ($d) { return $d !== ''; }),
    'coda' => "Arrivata dal modulo $modulo di idealogy.it$percorso. Informativa privacy accettata il $giorno " . date('Y') . ' alle ' . date('H:i') . '.'
        . ($email !== '' ? ' Se rispondi a questa email, la risposta va direttamente a ' . ($prima !== '' ? $prima : 'chi ha scritto') . '.' : ' Non ha lasciato un indirizzo email: va richiamato per telefono.'),
]);
if (!invia_email_modulo(DESTINATARIO, $oggetto, $html, $testo, $email, $nome, 'Sito Idealogy', ['logo' => 'logo-email.png'] + ($foto !== '' ? ['foto' => ['in-3d.jpg', $foto]] : []), false, $piantine ?? [])) {
    libera_gettone($gettone);
    rispondi(500, 'Il messaggio non è partito per un problema del server.');
}
nel_pannello(function () use ($numero, $pagina) {
    if ($numero) {
        chiedi('UPDATE {richieste} SET avvisata = 1 WHERE id = ?', [$numero]);
    }
    conta_invio($pagina !== '' ? $pagina : 'home');
});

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
    } elseif ($in3d) {
        $servizi = count($in3d['servizi']);
        $conferma = [
            'disegno' => 'contatti',
            'titolo' => 'ora tocca a noi.',
            'testo' => 'Abbiamo ricevuto quello che hai costruito in 3D. Lo guardiamo e prepariamo la proposta insieme a te.',
            'sotto_disegno' => [$in3d['tuo'], $in3d['quanti'] . ($servizi ? ", $servizi " . ($servizi === 1 ? 'servizio' : 'servizi') : '')],
            'pulsante' => [$in3d['link'], 'Riaprilo in 3D'],
            'passi' => [$ricevuta, ['Guardiamo cosa ti serve', 'Controlliamo le tue scelte e quale linea è giusta per te.'], ['Ti ricontattiamo', 'Entro 5 giorni lavorativi, per preparare insieme la proposta.']],
            'nota' => 'La richiesta è gratuita e non ti impegna.',
        ];
    } elseif ($wifi) {
        $conferma = [
            'disegno' => 'copertura',
            'titolo' => 'ora tocca a noi.',
            'testo' => 'Abbiamo ricevuto il tuo progetto Wi-Fi. Guardiamo gli spazi, i muri e quanti apparati servono davvero.' . (empty($scartate) ? '' : ' La piantina però non è arrivata: rispondi a questa email e allegala.'),
            'sotto_disegno' => ['Il tuo Wi-Fi', $wifi['tipo'] . ', ' . $wifi['quanti']],
            'pulsante' => [$wifi['link'], 'Riaprilo in 3D'],
            'passi' => [$ricevuta, ['Controlliamo il progetto', empty($_POST['copertura']) ? 'Verifichiamo la stima. Se serve, organizziamo un sopralluogo.' : 'Verifichiamo la stima e quale linea arriva al tuo indirizzo. Se serve, organizziamo un sopralluogo.'], ['Vi risentiamo', 'Entro 5 giorni lavorativi, per preparare insieme la proposta.']],
            'nota' => 'Il numero di apparati che hai visto è una stima. La richiesta è gratuita e non ti impegna.',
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
    $oggettoConferma = $verifica ? 'Stiamo verificando la copertura alla tua sede' : ($assistenza ? 'Abbiamo ricevuto la tua richiesta di assistenza' : ($partner ? 'Abbiamo ricevuto la tua candidatura' : ($in3d ? $in3d['tuo'] . ' in 3D: richiesta ricevuta' : ($wifi ? 'Il tuo progetto Wi-Fi: richiesta ricevuta' : ($preventivo ? 'Abbiamo ricevuto la tua richiesta di preventivo' : 'Abbiamo ricevuto il tuo messaggio')))));
    list($html, $testo) = email_cliente($conferma + ['oggetto' => $oggettoConferma, 'nome' => $prima, 'giallo' => $giallo, 'modulo' => $modulo]);
    // Se la conferma non parte, la richiesta è comunque arrivata a Idealogy.
    invia_email_modulo($email, $oggettoConferma, $html, $testo, DESTINATARIO, 'Idealogy', 'Idealogy', ['logo' => 'logo-email.png', 'disegno' => 'email/' . $conferma['disegno'] . '.png'], true);
}
rispondi(200);
