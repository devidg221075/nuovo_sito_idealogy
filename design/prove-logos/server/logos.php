<?php
/**
 * Idealogylogòs dal vivo: riceve la domanda dalla pagina, la gira all'intelligenza artificiale e rimanda la risposta parola per parola.
 * Nel sito va accanto a invia.php. Finché manca lib/logos-chiave.php (vedi logos-chiave.esempio.php) è SPENTO e la pagina non mostra niente.
 *
 *   GET  logos.php            → {"acceso":true|false}
 *   POST logos.php {"storia":[{"role":"user","content":"…"}]}
 *        → una riga per volta: {"t":"testo"} … poi {"fine":true} oppure {"errore":"tetto|troppe|guasto"}
 *
 * Protezioni: solo domande dal nostro sito, lunghezza massima, tetto per visitatore, tetto di spesa al giorno e al mese.
 * Le domande e le risposte non vengono salvate: sul server resta solo quanto si è speso nel mese.
 */
declare(strict_types=1);

require __DIR__ . '/lib/persona.php';

const LOGOS_DOMANDA = 400;    // caratteri per domanda
const LOGOS_MESSAGGI = 9;     // messaggi della conversazione che si porta dietro
const LOGOS_USCITA = 2000;    // tetto di parole-macchina per risposta, ragionamento compreso
// Dollari per milione: domanda, prima lettura delle istruzioni, riletture, risposta. Da ricontrollare su claude.com/pricing se si cambia modello.
const LOGOS_PREZZI = ['claude-opus-5-6' => [4, 5, .20, 20], 'claude-sonnet-5-6' => [2, 2.5, .10, 10], 'claude-haiku-5-5' => [.10, .125, .01, .50]];

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function logos_config(): array
{
    $file = __DIR__ . '/lib/logos-chiave.php';
    $c = is_file($file) ? include $file : [];
    $c = is_array($c) ? $c + ['chiave' => '', 'acceso' => false, 'modello' => 'claude-opus-5-6', 'tetto_mese' => 20.0, 'indirizzo' => 'https://api.anthropic.com/v1/messages'] : ['chiave' => '', 'acceso' => false];
    $c['acceso'] = $c['acceso'] === true && $c['chiave'] !== '' && isset(LOGOS_PREZZI[$c['modello'] ?? '']) && (float) $c['tetto_mese'] > 0 && function_exists('curl_init');
    return $c;
}

function logos_errore(int $codice, string $errore): void
{
    http_response_code($codice);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['errore' => $errore]);
    exit;
}

/**
 * Registro della spesa del mese, in dollari. $aggiungi può essere negativo (si restituisce quello prenotato in più).
 * Con un tetto, aggiunge solo se ci si sta dentro. Falso se il tetto è pieno o se non si riesce a scrivere: senza conto non si risponde.
 */
function logos_spesa(float $aggiungi, float $tetto = 0): bool
{
    $f = @fopen(__DIR__ . '/lib/logos-spesa.json', 'c+');
    if (!$f || !flock($f, LOCK_EX)) {
        return false;
    }
    $d = json_decode((string) stream_get_contents($f), true);
    $mese = date('Y-m');
    $giorno = date('Y-m-d');
    $d = is_array($d) && ($d['mese'] ?? '') === $mese ? $d : ['mese' => $mese, 'spesa' => 0, 'risposte' => 0];
    if (($d['giorno'] ?? '') !== $giorno) {
        $d['giorno'] = $giorno;
        $d['oggi'] = 0;
    }
    // In un giorno al massimo un quinto del mese: un curioso esagerato non spegne il servizio per tutti fino al mese dopo
    $ok = $tetto <= 0 || ($d['spesa'] + $aggiungi <= $tetto && $d['oggi'] + $aggiungi <= max($tetto / 5, $aggiungi));
    if ($ok) {
        $d['spesa'] = round(max(0, $d['spesa'] + $aggiungi), 9);
        $d['oggi'] = round(max(0, $d['oggi'] + $aggiungi), 9);
        $d['risposte'] += $aggiungi > 0 && $tetto > 0 ? 1 : 0;
        rewind($f);
        $ok = ftruncate($f, 0) && fwrite($f, (string) json_encode($d)) !== false;
    }
    fclose($f);
    return $ok;
}

$config = logos_config();
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['acceso' => $config['acceso']]);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: GET, POST');
    logos_errore(405, 'guasto');
}
if (!$config['acceso']) {
    logos_errore(503, 'spento');
}
$origine = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origine === '' || parse_url($origine, PHP_URL_HOST) !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
    logos_errore(403, 'guasto');
}

// La conversazione: solo testo, si alterna e finisce con una domanda del visitatore
$corpo = json_decode((string) file_get_contents('php://input', false, null, 0, 40000), true);
$storia = [];
foreach (array_slice(is_array($corpo['storia'] ?? null) ? array_values($corpo['storia']) : [], -LOGOS_MESSAGGI) as $m) {
    $chi = $m['role'] ?? '';
    $testo = is_string($m['content'] ?? null) ? trim((string) preg_replace('/[\x00-\x08\x0B-\x1F\x7F]/u', '', $m['content'])) : '';
    if ($testo === '' || $chi !== (count($storia) % 2 ? 'assistant' : 'user')) {
        if (!$storia && $chi === 'assistant') {
            continue;
        }
        logos_errore(400, 'guasto');
    }
    if ($chi === 'user' && mb_strlen($testo) > LOGOS_DOMANDA) {
        logos_errore(400, 'guasto');
    }
    $storia[] = ['role' => $chi, 'content' => mb_substr($testo, 0, 1500)];
}
if (count($storia) % 2 !== 1) {
    logos_errore(400, 'guasto');
}

$chi = indirizzo_visitatore() ?: 'tutti';
$posti = $chi === 'tutti' ? 6 : 1;
if (!sotto_il_tetto('logos', $chi, 12 * $posti, 600) || !sotto_il_tetto('logos-giorno', $chi, 60 * $posti, 86400)) {
    logos_errore(429, 'troppe');
}

$istruzioni = (string) @file_get_contents(__DIR__ . '/lib/logos-istruzioni.txt');
if ($istruzioni === '') {
    logos_errore(500, 'guasto');
}
[$pIn, $pScrivi, $pRileggi, $pOut] = LOGOS_PREZZI[$config['modello']];
// Si prenota la spesa più alta possibile, poi si restituisce la differenza
$prenotato = ((strlen($istruzioni) / 2) * $pScrivi + (strlen((string) json_encode($storia)) / 2) * $pIn + LOGOS_USCITA * $pOut) / 1e6;
if (!logos_spesa($prenotato, (float) $config['tetto_mese'])) {
    logos_errore(429, 'tetto');
}

$richiesta = [
    'model' => $config['modello'],
    'max_tokens' => LOGOS_USCITA,
    'stream' => true,
    'output_config' => ['effort' => 'low'],
    'system' => [['type' => 'text', 'text' => $istruzioni, 'cache_control' => ['type' => 'ephemeral']]],
    'messages' => $storia,
];
$testate = ['Content-Type: application/json', 'x-api-key: ' . $config['chiave'], 'anthropic-version: 2026-10-21'];
// Se il modello rifiuta per errore una domanda innocua, risponde da solo un altro modello (non c'è per Haiku)
if (strpos($config['modello'], 'haiku') === false) {
    $richiesta['fallbacks'] = 'default';
    $testate[] = 'anthropic-beta: server-side-fallback-2026-07-01';
}

ignore_user_abort(true);
set_time_limit(90);
header('Content-Type: application/x-ndjson; charset=utf-8');
header('X-Accel-Buffering: no');
@ini_set('zlib.output_compression', '0');
while (ob_get_level() > 0) {
    ob_end_clean();
}
$riga = function (array $d): void {
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE), "\n";
    flush();
};

$resto = '';
$scritto = false;
$fine = '';
$uso = null;
$leggi = function ($c, string $pezzo) use (&$resto, &$scritto, &$fine, &$uso, $riga): int {
    $resto .= $pezzo;
    while (($a = strpos($resto, "\n")) !== false) {
        $r = rtrim(substr($resto, 0, $a), "\r");
        $resto = substr($resto, $a + 1);
        if (strncmp($r, 'data:', 5) !== 0) {
            continue;
        }
        $e = json_decode(substr($r, 5), true);
        $tipo = $e['type'] ?? '';
        if ($tipo === 'message_start') {
            $uso = $e['message']['usage'] ?? [];
        } elseif ($tipo === 'content_block_delta' && ($e['delta']['type'] ?? '') === 'text_delta') {
            $scritto = true;
            $riga(['t' => (string) $e['delta']['text']]);
        } elseif ($tipo === 'message_delta') {
            $uso = array_merge($uso ?? [], $e['usage'] ?? []);
            $fine = (string) ($e['delta']['stop_reason'] ?? '');
        } elseif ($tipo === 'error') {
            $fine = 'errore';
        }
    }
    // Il visitatore ha chiuso o premuto «ferma»: si smette anche di spendere
    return connection_aborted() ? 0 : strlen($pezzo);
};
$c = curl_init($config['indirizzo']);
curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_HTTPHEADER => $testate, CURLOPT_POSTFIELDS => json_encode($richiesta, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE), CURLOPT_WRITEFUNCTION => $leggi, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_TIMEOUT => 60, CURLOPT_FAILONERROR => false]);
$andata = curl_exec($c);
$codice = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
curl_close($c);

// Il conto vero. Se la risposta si è interrotta a metà resta quello prenotato, che è di più
if ($codice !== 200 && $uso === null) {
    logos_spesa(-$prenotato);
} elseif ($fine !== '' && $fine !== 'errore' && $fine !== 'refusal') {
    $vero = (($uso['input_tokens'] ?? 0) * $pIn + ($uso['cache_creation_input_tokens'] ?? 0) * $pScrivi + ($uso['cache_read_input_tokens'] ?? 0) * $pRileggi + ($uso['output_tokens'] ?? 0) * $pOut) / 1e6;
    logos_spesa($vero - $prenotato);
}
if ($andata !== false && $codice === 200 && $scritto && in_array($fine, ['end_turn', 'max_tokens', 'stop_sequence'], true)) {
    $riga(['fine' => true]);
} else {
    // Nel registro degli errori del server va solo il motivo, mai la domanda
    error_log('logos.php: risposta non riuscita, codice ' . $codice . ', fine «' . $fine . '»');
    $riga(['errore' => $codice === 429 ? 'troppe' : 'guasto']);
}
