<?php
/*
 * Pannello Idealogy: database, impostazioni, giorni lavorativi. Lo usano pannello/api.php, invia.php, conta.php e prezzi.php.
 *
 * I dati stanno in un database MySQL (o MariaDB) dell'hosting. Nome utente e password del database sono in lib/dati.php,
 * che scrive il pannello alla prima apertura: non va su GitHub e non è mai nello zip, quindi caricare il sito nuovo non lo tocca.
 * Senza lib/dati.php il sito funziona come prima: i moduli partono per e-mail e non si conta niente.
 * Funziona con PHP 7.4 e 8.x, MySQL 5.6+ e MariaDB 10+.
 */

const VERSIONE_TABELLE = 20261230; // l'ultimo cambio alle tabelle (prima era 1): 20261227 registro, 20261229 file tolti dal sito, 20261230 schede
// Lo zip aggiunge e sostituisce, ma non toglie: i file di pagine che non ci sono più li cancella il primo aggiornamento. Solo questi, uno per uno
const FILE_TOLTI = ['costruisci-in-3d/condominio.webp', 'wifi-aziendale/condominio.webp', 'assets/hero3d/pagine/condominio.js', 'assets/hero3d/pagine/palazzo.js'];
const GIORNI_PROMESSI = 5;        // «entro 5 giorni lavorativi», come promette il sito
const GIORNI_CONSERVAZIONE = 30;  // richieste finite: si cancellano da sole 30 giorni dopo l'ultima volta che ci si è lavorato (Idealogy, 29 dicembre 2026)

defined('DESTINATARIO') || define('DESTINATARIO', 'info@idealogy.it');
defined('MITTENTE') || define('MITTENTE', 'info@idealogy.it');
defined('PARAMETRI_MAIL') || define('PARAMETRI_MAIL', '-f' . MITTENTE);

date_default_timezone_set('Europe/Rome');

// Errore da mostrare a chi usa il pannello: il testo è già scritto per una persona.
class Avviso extends RuntimeException
{
    public $stato;
    public $dati;
    public function __construct(string $testo, int $stato = 422, array $dati = [])
    {
        parent::__construct($testo);
        $this->stato = $stato;
        $this->dati = $dati;
    }
}

function file_dati(): string
{
    return dirname(__DIR__) . '/dati.php';
}

function configurazione(): array
{
    static $c = null;
    if ($c === null) {
        $c = is_file(file_dati()) ? include file_dati() : [];
        $c = is_array($c) ? $c : [];
    }
    return $c;
}

function collega(array $c): PDO
{
    $server = (string) ($c['server'] ?? 'localhost');
    $porta = '';
    if (preg_match('/^(.+):(\d{2,5})$/', $server, $m)) {
        $server = $m[1];
        $porta = ';port=' . $m[2];
    }
    $db = new PDO('mysql:host=' . $server . $porta . ';dbname=' . ($c['nome'] ?? '') . ';charset=utf8mb4', (string) ($c['utente'] ?? ''), (string) ($c['password'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 4,
    ]);
    $db->exec("SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION'");
    return $db;
}

// Il database, oppure null se il pannello non è ancora configurato o il database non risponde: chi chiama va avanti senza.
function db(): ?PDO
{
    static $db = false;
    if ($db === false) {
        $db = null;
        if (configurazione()) {
            try {
                $db = collega(configurazione());
            } catch (Throwable $e) {
                error_log('Idealogy: il database del pannello non risponde.');
            }
        }
    }
    return $db;
}

// {nome} nelle istruzioni diventa il nome della tabella con il suo prefisso: il database può essere condiviso con altri programmi
function sql(string $s): string
{
    $prefisso = preg_replace('/[^a-z0-9_]/i', '', (string) (configurazione()['prefisso'] ?? 'idl_'));
    return preg_replace('/\{(\w+)\}/', $prefisso . '$1', $s) ?? $s;
}

function chiedi(string $s, array $valori = []): PDOStatement
{
    $db = db();
    if (!$db) {
        throw new Avviso('Il database non risponde. Riprova tra poco.', 503);
    }
    $q = $db->prepare(sql($s));
    foreach (array_values($valori) as $i => $v) {
        $q->bindValue($i + 1, $v, is_int($v) || is_bool($v) ? PDO::PARAM_INT : ($v === null ? PDO::PARAM_NULL : PDO::PARAM_STR));
    }
    $q->execute();
    return $q;
}

function riga_db(string $s, array $valori = []): ?array
{
    $r = chiedi($s, $valori)->fetch();
    return $r === false ? null : $r;
}

function numero_db(string $s, array $valori = []): int
{
    return (int) chiedi($s, $valori)->fetchColumn();
}

function ultimo_id(): int
{
    return (int) db()->lastInsertId();
}

function adesso(): string
{
    return date('Y-m-d H:i:s');
}

/* ---------- Tabelle ---------- */

function crea_tabelle(): void
{
    $coda = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $tabelle = [
        'impostazioni' => 'chiave VARCHAR(40) NOT NULL PRIMARY KEY, valore MEDIUMTEXT NOT NULL',
        'utenti' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(80) NOT NULL, email VARCHAR(180) NOT NULL, ruolo VARCHAR(16) NOT NULL, password VARCHAR(255) NOT NULL DEFAULT \'\','
            . ' otp VARCHAR(255) NOT NULL DEFAULT \'\', otp_usato BIGINT NOT NULL DEFAULT 0, riserva TEXT NULL, promemoria TINYINT NOT NULL DEFAULT 1, attivo TINYINT NOT NULL DEFAULT 1,'
            . ' creato DATETIME NOT NULL, entrato DATETIME NULL, UNIQUE KEY email (email)',
        'accessi' => 'chiave CHAR(64) NOT NULL PRIMARY KEY, utente INT UNSIGNED NOT NULL, tipo VARCHAR(10) NOT NULL, creato DATETIME NOT NULL, visto DATETIME NOT NULL, scade DATETIME NOT NULL,'
            . ' agente VARCHAR(80) NOT NULL DEFAULT \'\', dati TEXT NULL, KEY utente (utente, tipo), KEY scade (scade)',
        'tentativi' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, chi CHAR(64) NOT NULL, quando DATETIME NOT NULL, KEY chi (chi, quando)',
        'richieste' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, gettone CHAR(64) NULL, arrivata DATETIME NOT NULL, scade DATE NOT NULL, modulo VARCHAR(16) NOT NULL, urgente TINYINT NOT NULL DEFAULT 0,'
            . ' nome VARCHAR(120) NOT NULL, email VARCHAR(254) NOT NULL DEFAULT \'\', telefono VARCHAR(40) NOT NULL DEFAULT \'\', azienda VARCHAR(160) NOT NULL DEFAULT \'\', argomento VARCHAR(80) NOT NULL DEFAULT \'\','
            . ' attivita VARCHAR(80) NOT NULL DEFAULT \'\', luogo VARCHAR(200) NOT NULL DEFAULT \'\', oggetto VARCHAR(250) NOT NULL, sintesi VARCHAR(400) NOT NULL DEFAULT \'\', rispondi VARCHAR(250) NOT NULL DEFAULT \'\','
            . ' messaggio TEXT NULL, dati MEDIUMTEXT NULL, progetto MEDIUMTEXT NULL, stima VARCHAR(40) NOT NULL DEFAULT \'\', stato VARCHAR(10) NOT NULL DEFAULT \'aperta\', risolta DATETIME NULL, segue INT UNSIGNED NULL,'
            . ' avvisata TINYINT NOT NULL DEFAULT 0, inserita INT UNSIGNED NULL, UNIQUE KEY gettone (gettone), KEY stato (stato, scade), KEY arrivata (arrivata), KEY email (email(100))',
        'diario' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, richiesta INT UNSIGNED NOT NULL, quando DATETIME NOT NULL, utente INT UNSIGNED NULL, tipo VARCHAR(12) NOT NULL, oggetto VARCHAR(250) NOT NULL DEFAULT \'\', testo MEDIUMTEXT NULL,'
            . ' KEY richiesta (richiesta, quando), KEY tipo (tipo, quando)',
        'allegati' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, richiesta INT UNSIGNED NOT NULL, diario INT UNSIGNED NULL, genere VARCHAR(10) NOT NULL, nome VARCHAR(160) NOT NULL, tipo VARCHAR(80) NOT NULL, peso INT UNSIGNED NOT NULL,'
            . ' KEY richiesta (richiesta)',
        // A pezzi da 400 KB: molti hosting non accettano istruzioni più lunghe di 1 MB
        'pezzi' => 'allegato INT UNSIGNED NOT NULL, n SMALLINT UNSIGNED NOT NULL, dati MEDIUMBLOB NOT NULL, PRIMARY KEY (allegato, n)',
        'pronte' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, titolo VARCHAR(120) NOT NULL, modulo VARCHAR(16) NOT NULL DEFAULT \'\', testo TEXT NOT NULL, usata INT UNSIGNED NOT NULL DEFAULT 0, cambiata DATETIME NOT NULL',
        // Solo totali del giorno: nessuna riga parla di una persona
        'conteggi' => 'giorno DATE NOT NULL, cosa VARCHAR(12) NOT NULL, valore VARCHAR(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL, visite INT UNSIGNED NOT NULL DEFAULT 0, pagine INT UNSIGNED NOT NULL DEFAULT 0, PRIMARY KEY (giorno, cosa, valore)',
        // Serve a non contare due volte la stessa visita: un codice che non si può leggere, cancellato ogni notte
        'oggi' => 'chi CHAR(32) NOT NULL PRIMARY KEY, giorno DATE NOT NULL, visto DATETIME NOT NULL, da VARCHAR(80) NOT NULL DEFAULT \'\', KEY giorno (giorno), KEY visto (visto)',
        // Cosa è stato fatto sui dati, e le richieste sui diritti con la loro scadenza. Mai nomi o recapiti dei clienti
        'registro' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, quando DATETIME NOT NULL, utente INT UNSIGNED NULL, tipo VARCHAR(10) NOT NULL, cosa VARCHAR(20) NOT NULL DEFAULT \'\', testo VARCHAR(400) NOT NULL, scade DATE NULL, fatto DATETIME NULL, KEY quando (quando), KEY tipo (tipo, fatto)',
        // Trattamenti, fornitori, incidenti, intelligenza artificiale, formazione: i campi sono in schede.php. Mai nomi o recapiti dei clienti
        'schede' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, tipo VARCHAR(12) NOT NULL, dati MEDIUMTEXT NOT NULL, aperta TINYINT NOT NULL DEFAULT 0, creata DATETIME NOT NULL, vista DATETIME NULL, utente INT UNSIGNED NULL, KEY tipo (tipo, aperta)',
        'prezzi' => 'codice VARCHAR(40) NOT NULL PRIMARY KEY, mese DECIMAL(9,2) NULL, attivazione DECIMAL(9,2) NULL, nota VARCHAR(250) NOT NULL DEFAULT \'\', visibile TINYINT NOT NULL DEFAULT 0, cambiato DATETIME NOT NULL, utente INT UNSIGNED NULL',
        'impianti' => 'id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY, richiesta INT UNSIGNED NULL, quando DATE NOT NULL, attivita VARCHAR(20) NOT NULL, mq INT UNSIGNED NOT NULL, piani TINYINT UNSIGNED NOT NULL DEFAULT 1, stanze SMALLINT UNSIGNED NOT NULL DEFAULT 1,'
            . ' muri VARCHAR(12) NOT NULL, soffitti VARCHAR(12) NOT NULL DEFAULT \'normale\', stima_da SMALLINT UNSIGNED NOT NULL DEFAULT 0, stima_a SMALLINT UNSIGNED NOT NULL DEFAULT 0, stima_fuori SMALLINT UNSIGNED NOT NULL DEFAULT 0,'
            . ' lite SMALLINT UNSIGNED NOT NULL DEFAULT 0, lr SMALLINT UNSIGNED NOT NULL DEFAULT 0, altri SMALLINT UNSIGNED NOT NULL DEFAULT 0, fuori SMALLINT UNSIGNED NOT NULL DEFAULT 0, nota VARCHAR(400) NOT NULL DEFAULT \'\', KEY richiesta (richiesta)',
    ];
    foreach ($tabelle as $nome => $campi) {
        db()->exec(sql('CREATE TABLE IF NOT EXISTS {' . $nome . '} (' . $campi . ')' . $coda));
    }
    if (numero_db('SELECT COUNT(*) FROM {pronte}') === 0) {
        foreach (risposte_iniziali() as $r) {
            chiedi('INSERT INTO {pronte} (titolo, modulo, testo, cambiata) VALUES (?, ?, ?, ?)', [$r[0], $r[1], $r[2], adesso()]);
        }
    }
    // San Donato, patrono di Arezzo: si cambia da Impostazioni
    if (impostazione('chiusure', null) === null) {
        salva_impostazione('chiusure', [['da' => '08-07', 'a' => '08-07', 'nome' => 'San Donato, patrono di Arezzo']]);
    }
    foreach (FILE_TOLTI as $f) {
        if (is_file(__DIR__ . '/../../' . $f)) {
            @unlink(__DIR__ . '/../../' . $f);
        }
    }
    salva_impostazione('tabelle', VERSIONE_TABELLE);
}

// Qualche risposta per partire: niente prezzi e niente promesse che il sito non fa già
function risposte_iniziali(): array
{
    return [
        ['Ricevuto, vi chiamiamo', '', "Buongiorno {nome},\n\ngrazie per averci scritto. Abbiamo letto la vostra richiesta e vi chiamiamo per capire insieme cosa serve.\n\nIn quali orari è più comodo sentirci?"],
        ['Servono altri dati', '', "Buongiorno {nome},\n\ngrazie per la richiesta. Per preparare una proposta giusta ci mancano ancora questi dati:\n\n- \n- \n\nPotete rispondere direttamente a questa email."],
        ['Copertura: ci serve il numero civico', 'verifica', "Buongiorno {nome},\n\nper controllare con precisione quali reti arrivano da voi ci serve l'indirizzo completo, con il numero civico.\n\nAppena lo abbiamo vi mandiamo l'esito."],
        ['Assistenza: ci serve una prova', 'assistenza', "Buongiorno {nome},\n\nabbiamo preso in carico la segnalazione. Per arrivare prima alla causa, potete fare questa prova e dirci cosa succede?\n\n1. \n2. \n\nSe il problema blocca il lavoro chiamateci allo 0575 403643."],
        ['Wi-Fi: organizziamo un sopralluogo', 'wifi', "Buongiorno {nome},\n\nabbiamo guardato il progetto Wi-Fi che ci avete mandato. Per confermare quanti apparati servono e dove metterli vorremmo vedere gli spazi di persona.\n\nQuali giorni andrebbero bene per un sopralluogo?"],
        ['Partner: conosciamoci', 'partner', "Buongiorno {nome},\n\ngrazie per la candidatura. Ci piacerebbe conoscerci e capire come lavorate.\n\nQuando possiamo sentirci?"],
    ];
}

// Dopo un aggiornamento del sito le tabelle si adeguano da sole, alla prima apertura del pannello
function tabelle_pronte(): void
{
    try {
        $v = (int) impostazione('tabelle', 0);
    } catch (PDOException $e) {
        $v = 0;
    }
    if ($v < VERSIONE_TABELLE) {
        crea_tabelle();
    }
}

/* ---------- Impostazioni ---------- */

function impostazione(string $chiave, $altrimenti = null)
{
    $r = riga_db('SELECT valore FROM {impostazioni} WHERE chiave = ?', [$chiave]);
    return $r ? json_decode($r['valore'], true) : $altrimenti;
}

function salva_impostazione(string $chiave, $valore): void
{
    $v = json_encode($valore, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    chiedi('INSERT INTO {impostazioni} (chiave, valore) VALUES (?, ?) ON DUPLICATE KEY UPDATE valore = VALUES(valore)', [$chiave, $v]);
}

/* ---------- Segreti nel database ----------
   La chiave nasce dalla password del database: chi avesse solo una copia dei dati non leggerebbe né i codici del telefono né la chiave di Google. */

function chiave_pannello(string $uso): string
{
    $sale = impostazione('sale_fisso');
    if (!is_string($sale)) {
        $sale = bin2hex(random_bytes(32));
        salva_impostazione('sale_fisso', $sale);
    }
    return hash_hmac('sha256', $uso . '|' . $sale, 'idealogy|' . (configurazione()['password'] ?? ''), true);
}

function chiudi_segreto(string $testo): string
{
    $iv = random_bytes(12);
    $c = openssl_encrypt($testo, 'aes-256-gcm', chiave_pannello('segreti'), OPENSSL_RAW_DATA, $iv, $firma);
    if ($c === false) {
        throw new RuntimeException('openssl');
    }
    return base64_encode($iv . $firma . $c);
}

function apri_segreto(string $chiuso): string
{
    $b = (string) base64_decode($chiuso, true);
    if (strlen($b) < 29) {
        return '';
    }
    $t = openssl_decrypt(substr($b, 28), 'aes-256-gcm', chiave_pannello('segreti'), OPENSSL_RAW_DATA, substr($b, 0, 12), substr($b, 12, 16));
    return $t === false ? '' : $t;
}

/* ---------- Giorni lavorativi ---------- */

function pasqua(int $anno): string
{
    $a = $anno % 19;
    $b = intdiv($anno, 100);
    $c = $anno % 100;
    $h = (19 * $a + $b - intdiv($b, 4) - intdiv($b - intdiv($b + 8, 25) + 1, 3) + 15) % 30;
    $l = (32 + 2 * ($b % 4) + 2 * intdiv($c, 4) - $h - $c % 4) % 7;
    $m = intdiv($a + 11 * $h + 22 * $l, 451);
    $n = $h + $l - 7 * $m + 114;
    return sprintf('%04d-%02d-%02d', $anno, intdiv($n, 31), $n % 31 + 1);
}

// Feste nazionali con uffici chiusi. Il 4 ottobre (San Francesco) è tornato festivo dal 2026.
function festa(string $giorno): bool
{
    static $pasquette = [];
    $anno = (int) substr($giorno, 0, 4);
    $md = substr($giorno, 5);
    if (in_array($md, ['01-01', '01-06', '04-25', '05-01', '06-02', '08-15', '11-01', '12-08', '12-25', '12-26'], true) || ($md === '10-04' && $anno >= 2026)) {
        return true;
    }
    if (!isset($pasquette[$anno])) {
        $pasquette[$anno] = date('Y-m-d', strtotime(pasqua($anno) . ' +1 day'));
    }
    return $giorno === $pasquette[$anno];
}

// Chiusure dell'azienda, da Impostazioni: «08-07» vale ogni anno, «2027-08-09» solo quell'anno
function chiusure(bool $rileggi = false): array
{
    static $c = null;
    if ($c === null || $rileggi) {
        try {
            $c = impostazione('chiusure', []);
        } catch (Throwable $e) {
            $c = [];
        }
        $c = is_array($c) ? $c : [];
    }
    return $c;
}

function lavorativo(string $giorno): bool
{
    if ((int) date('N', strtotime($giorno)) > 5 || festa($giorno)) {
        return false;
    }
    foreach (chiusure() as $c) {
        $g = strlen($c['da']) === 5 ? substr($giorno, 5) : $giorno;
        if ($g >= $c['da'] && $g <= $c['a']) {
            return false;
        }
    }
    return true;
}

// L'ultimo giorno utile: il giorno dell'arrivo non conta
function scadenza(string $arrivo, int $giorni = GIORNI_PROMESSI): string
{
    $g = substr($arrivo, 0, 10);
    for ($i = 0; $i < 400 && $giorni > 0; $i++) {
        $g = date('Y-m-d', strtotime($g . ' +1 day'));
        if (lavorativo($g)) {
            $giorni--;
        }
    }
    return $g;
}

// Giorni lavorativi che restano: 0 = scade oggi, negativo = scaduta da tanti giorni lavorativi
function restano(string $scade, ?string $oggi = null): int
{
    $oggi = $oggi ?? date('Y-m-d');
    if ($oggi === $scade) {
        return 0;
    }
    $avanti = $oggi < $scade;
    list($da, $a) = $avanti ? [$oggi, $scade] : [$scade, $oggi];
    $n = 0;
    for ($g = $da, $i = 0; $g < $a && $i < 800; $i++) {
        $g = date('Y-m-d', strtotime($g . ' +1 day'));
        if (lavorativo($g)) {
            $n++;
        }
    }
    // Il giorno dopo una scadenza è comunque in ritardo, anche se è domenica
    return $avanti ? $n : -max(1, $n);
}

/* ---------- Testi ---------- */

function pulisci_riga($testo, int $massimo): string
{
    $t = is_scalar($testo) ? (string) $testo : '';
    if (!mb_check_encoding($t, 'UTF-8')) {
        return '';
    }
    return mb_substr(trim(preg_replace('/[\p{Z}\p{Cc}\p{Cf}]+/u', ' ', $t) ?? ''), 0, $massimo);
}

function pulisci_testo($testo, int $massimo): string
{
    $t = is_scalar($testo) ? str_replace("\r\n", "\n", (string) $testo) : '';
    if (!mb_check_encoding($t, 'UTF-8')) {
        return '';
    }
    return mb_substr(trim(preg_replace('/[\x00-\x08\x0B-\x1F\x7F]+/u', '', $t) ?? ''), 0, $massimo);
}

function data_italiana(string $data, bool $ora = false): string
{
    $mesi = ['', 'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
    $t = strtotime($data);
    return date('j', $t) . ' ' . $mesi[(int) date('n', $t)] . (date('Y', $t) !== date('Y') ? ' ' . date('Y', $t) : '') . ($ora ? ' alle ' . date('H:i', $t) : '');
}

// L'indirizzo del sito, per i link nelle email del pannello
function indirizzo_sito(): string
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    $casa = (string) ($_SERVER['HTTP_HOST'] ?? '');
    // Si usa il nome del server solo in prova: un nome falso nella richiesta non deve finire nei link delle email
    if (preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $casa)) {
        return ($https ? 'https://' : 'http://') . $casa . '/';
    }
    return 'https://www.idealogy.it/';
}
