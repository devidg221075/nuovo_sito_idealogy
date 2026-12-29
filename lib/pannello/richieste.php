<?php
/*
 * Pannello Idealogy: le richieste arrivate dai moduli, le risposte, i promemoria.
 * Stati: «aperta» (aspetta una risposta), «risposta» (risposto per e-mail o per telefono), «chiusa» (non serve rispondere),
 * «spam» (non è una richiesta: non si conta e si cancella dopo pochi giorni).
 */
require_once __DIR__ . '/privacy.php';

const MODULI_PANNELLO = ['home' => 'Scrivici', 'contatti' => 'Contatti', 'assistenza' => 'Assistenza', 'verifica' => 'Verifica copertura', 'partner' => 'Diventa partner', 'ufficio' => 'Costruiscilo in 3D', 'wifi' => 'Wi-Fi aziendale', 'mano' => 'Inserita a mano'];
const PEZZO = 400000;
const PESO_RISPOSTA = 8000000;   // allegati di una risposta, tutti insieme: oltre, molte caselle rifiutano l'e-mail
const TIPI_ALLEGATO = ['pdf' => 'application/pdf', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'odt' => 'application/vnd.oasis.opendocument.text', 'ods' => 'application/vnd.oasis.opendocument.spreadsheet', 'txt' => 'text/plain', 'csv' => 'text/csv'];

/* ---------- Arrivo ---------- */

// Salva una richiesta e ne dà il numero. Con lo stesso gettone (invio riprovato) aggiorna quella che c'è già.
function salva_richiesta(array $r, array $allegati, string $gettone = ''): int
{
    $arrivata = adesso();
    // Nel pannello l'azienda sta già accanto al nome: dalla frase corta si toglie
    if ($r['azienda'] !== '' && strpos($r['sintesi'] ?? '', $r['azienda'] . '. ') === 0) {
        $r['sintesi'] = substr($r['sintesi'], strlen($r['azienda']) + 2);
    }
    $campi = [
        'gettone' => $gettone !== '' ? hash('sha256', $gettone) : null,
        'arrivata' => $arrivata,
        'scade' => scadenza($arrivata),
        'modulo' => isset(MODULI_PANNELLO[$r['modulo']]) ? $r['modulo'] : 'home',
        'urgente' => !empty($r['urgente']) ? 1 : 0,
        'nome' => mb_substr($r['nome'], 0, 120), 'email' => mb_substr($r['email'], 0, 254), 'telefono' => mb_substr($r['telefono'], 0, 40), 'azienda' => mb_substr($r['azienda'], 0, 160),
        'argomento' => mb_substr($r['argomento'] ?? '', 0, 80), 'attivita' => mb_substr($r['attivita'] ?? '', 0, 80), 'luogo' => mb_substr($r['luogo'] ?? '', 0, 200),
        'oggetto' => mb_substr($r['oggetto'], 0, 250), 'sintesi' => mb_substr($r['sintesi'] ?? '', 0, 400), 'rispondi' => mb_substr($r['rispondi'] ?? '', 0, 250),
        'messaggio' => $r['messaggio'] ?? '', 'dati' => json_encode($r['dati'] ?? [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE),
        'progetto' => $r['progetto'] ?? '', 'stima' => $r['stima'] ?? '', 'inserita' => $r['inserita'] ?? null,
    ];
    $nomi = array_keys($campi);
    $db = db();
    if (!$db) {
        throw new Avviso('Il database non risponde.', 503);
    }
    $db->beginTransaction();
    try {
        chiedi('INSERT INTO {richieste} (' . implode(', ', $nomi) . ') VALUES (' . implode(', ', array_fill(0, count($nomi), '?')) . ') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), messaggio = VALUES(messaggio), dati = VALUES(dati)', array_values($campi));
        $id = ultimo_id();
        togli_allegati('richiesta = ? AND diario IS NULL', [$id]);
        foreach ($allegati as $a) {
            salva_allegato($id, null, $a[0], $a[1], $a[2], $a[3]);
        }
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
    return $id;
}

function salva_allegato(int $richiesta, ?int $diario, string $genere, string $nome, string $contenuto, string $tipo): void
{
    chiedi('INSERT INTO {allegati} (richiesta, diario, genere, nome, tipo, peso) VALUES (?, ?, ?, ?, ?, ?)', [$richiesta, $diario, $genere, mb_substr($nome, 0, 160), $tipo, strlen($contenuto)]);
    $id = ultimo_id();
    foreach (str_split($contenuto, PEZZO) as $n => $pezzo) {
        $q = db()->prepare(sql('INSERT INTO {pezzi} (allegato, n, dati) VALUES (?, ?, ?)'));
        $q->bindValue(1, $id, PDO::PARAM_INT);
        $q->bindValue(2, $n, PDO::PARAM_INT);
        $q->bindValue(3, $pezzo, PDO::PARAM_LOB);
        $q->execute();
    }
}

function togli_allegati(string $dove, array $valori): void
{
    chiedi('DELETE p FROM {pezzi} p JOIN {allegati} a ON a.id = p.allegato WHERE a.' . $dove, $valori);
    chiedi('DELETE FROM {allegati} WHERE ' . $dove, $valori);
}

function manda_allegato(int $id): void
{
    $a = riga_db('SELECT * FROM {allegati} WHERE id = ?', [$id]);
    if (!$a) {
        throw new Avviso('Questo file non c\'è più.', 404);
    }
    $immagine = in_array($a['tipo'], ['image/jpeg', 'image/png', 'image/webp'], true);
    $ascii = preg_replace('/[^A-Za-z0-9._-]+/', '-', $a['nome']) ?? 'file';
    header('Content-Type: ' . $a['tipo']);
    header('Content-Length: ' . $a['peso']);
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'none'; sandbox");
    header('Cache-Control: private, max-age=3600');
    header('Content-Disposition: ' . ($immagine ? 'inline' : 'attachment') . '; filename="' . $ascii . '"; filename*=UTF-8\'\'' . rawurlencode($a['nome']));
    for ($n = 0; $p = chiedi('SELECT dati FROM {pezzi} WHERE allegato = ? AND n = ?', [$id, $n])->fetchColumn(); $n++) {
        echo $p;
    }
}

/* ---------- Elenco e card ---------- */

function riga_elenco(array $r): array
{
    $aperta = $r['stato'] === 'aperta';
    return ['id' => (int) $r['id'], 'arrivata' => $r['arrivata'], 'scade' => $r['scade'], 'restano' => $aperta ? restano($r['scade']) : null, 'modulo' => $r['modulo'], 'urgente' => (bool) $r['urgente'],
        'nome' => $r['nome'], 'azienda' => $r['azienda'], 'sintesi' => $r['sintesi'] !== '' ? $r['sintesi'] : $r['oggetto'], 'stato' => $r['stato'], 'risolta' => $r['risolta'], 'segue' => $r['segue'] !== null ? (int) $r['segue'] : null,
        'avvisata' => (bool) $r['avvisata'], 'inserita' => $r['inserita'] !== null];
}

function card_richieste(): array
{
    $oggi = date('Y-m-d');
    $mese = date('Y-m-d H:i:s', strtotime('-30 days'));
    $prima = riga_db("SELECT id, nome, scade FROM {richieste} WHERE stato = 'aperta' AND scade >= ? ORDER BY scade, urgente DESC, arrivata LIMIT 1", [$oggi]);
    $tempi = chiedi("SELECT arrivata, risolta FROM {richieste} WHERE stato = 'risposta' AND risolta > ? AND inserita IS NULL ORDER BY risolta DESC LIMIT 200", [date('Y-m-d H:i:s', strtotime('-90 days'))])->fetchAll();
    $giorni = array_map(function ($t) { return max(0, restano(substr($t['risolta'], 0, 10), substr($t['arrivata'], 0, 10))); }, $tempi);
    return [
        'ricevute' => numero_db("SELECT COUNT(*) FROM {richieste} WHERE arrivata > ? AND stato <> 'spam'", [$mese]),
        'attesa' => numero_db("SELECT COUNT(*) FROM {richieste} WHERE stato = 'aperta' AND scade >= ?", [$oggi]),
        'inviate' => numero_db("SELECT COUNT(*) FROM {richieste} WHERE stato = 'risposta' AND risolta > ?", [$mese]),
        'scadute' => numero_db("SELECT COUNT(*) FROM {richieste} WHERE stato = 'aperta' AND scade < ?", [$oggi]),
        'prossima' => $prima ? ['id' => (int) $prima['id'], 'nome' => $prima['nome'], 'scade' => $prima['scade'], 'restano' => restano($prima['scade'])] : null,
        'media' => $giorni ? round(array_sum($giorni) / count($giorni), 1) : null,
    ];
}

function elenco_richieste(array $f): array
{
    $dove = ['1 = 1'];
    $v = [];
    $oggi = date('Y-m-d');
    $vista = $f['vista'] ?? 'fare';
    if ($vista === 'fare') {
        $dove[] = "stato = 'aperta'";
    } elseif ($vista === 'attesa' || $vista === 'scadute') {
        $dove[] = "stato = 'aperta' AND scade " . ($vista === 'attesa' ? '>=' : '<') . ' ?';
        $v[] = $oggi;
    } elseif ($vista === 'risposte') {
        $dove[] = "stato = 'risposta'";
    } elseif ($vista === 'chiuse') {
        $dove[] = "stato = 'chiusa'";
    } else {
        $dove[] = 'stato ' . ($vista === 'spam' ? '=' : '<>') . " 'spam'";
    }
    if (isset(MODULI_PANNELLO[$f['modulo'] ?? ''])) {
        $dove[] = 'modulo = ?';
        $v[] = $f['modulo'];
    }
    if (!empty($f['segue'])) {
        $dove[] = 'segue = ?';
        $v[] = (int) $f['segue'];
    }
    $cerca = pulisci_riga($f['cerca'] ?? '', 80);
    foreach (array_slice(array_filter(explode(' ', $cerca)), 0, 5) as $parola) {
        $dove[] = "CONCAT_WS(' ', nome, azienda, email, telefono, luogo, oggetto, messaggio) LIKE ?";
        $v[] = '%' . addcslashes($parola, '%_\\') . '%';
    }
    $dove = implode(' AND ', $dove);
    $ordine = in_array($vista, ['fare', 'attesa', 'scadute'], true) ? 'scade, urgente DESC, arrivata' : ($vista === 'risposte' ? 'risolta DESC' : 'arrivata DESC');
    $da = max(0, (int) ($f['da'] ?? 0));
    $righe = chiedi("SELECT * FROM {richieste} WHERE $dove ORDER BY $ordine LIMIT 51 OFFSET $da", $v)->fetchAll();
    return ['righe' => array_map('riga_elenco', array_slice($righe, 0, 50)), 'altre' => count($righe) > 50, 'quante' => numero_db("SELECT COUNT(*) FROM {richieste} WHERE $dove", $v)];
}

/* ---------- Una richiesta ---------- */

function leggi_richiesta(int $id): array
{
    $r = riga_db('SELECT * FROM {richieste} WHERE id = ?', [$id]);
    if (!$r) {
        throw new Avviso('Questa richiesta non c\'è più.', 404);
    }
    return $r;
}

function dettaglio_richiesta(int $id): array
{
    $r = leggi_richiesta($id);
    $diario = chiedi('SELECT d.id, d.quando, d.tipo, d.oggetto, d.testo, u.nome AS chi FROM {diario} d LEFT JOIN {utenti} u ON u.id = d.utente WHERE d.richiesta = ? ORDER BY d.quando, d.id', [$id])->fetchAll();
    $allegati = chiedi('SELECT id, diario, genere, nome, tipo, peso FROM {allegati} WHERE richiesta = ? ORDER BY id', [$id])->fetchAll();
    // Come avete risposto a richieste simili: prima la stessa attività, poi lo stesso modulo
    $simili = chiedi("SELECT r.id, r.nome, r.attivita, d.testo, d.quando FROM {diario} d JOIN {richieste} r ON r.id = d.richiesta WHERE d.tipo = 'risposta' AND r.modulo = ? AND r.id <> ? ORDER BY (r.attivita <> '' AND r.attivita = ?) DESC, (r.argomento = ?) DESC, d.quando DESC LIMIT 3",
        [$r['modulo'], $id, $r['attivita'], $r['argomento']])->fetchAll();
    $stesse = $r['email'] !== '' ? chiedi('SELECT id, arrivata, oggetto, stato FROM {richieste} WHERE email = ? AND id <> ? ORDER BY arrivata DESC LIMIT 5', [$r['email'], $id])->fetchAll() : [];
    $impianto = $r['modulo'] === 'wifi' || $r['progetto'] !== '' && $r['progetto'] !== null ? riga_db('SELECT id FROM {impianti} WHERE richiesta = ? LIMIT 1', [$id]) : null;
    return riga_elenco($r) + ['email' => $r['email'], 'telefono' => $r['telefono'], 'attivita' => $r['attivita'], 'luogo' => $r['luogo'], 'oggetto' => $r['oggetto'], 'rispondi' => $r['rispondi'], 'messaggio' => (string) $r['messaggio'],
        'dati' => json_decode((string) $r['dati'], true) ?: [], 'progetto' => (string) $r['progetto'], 'stima' => $r['stima'], 'diario' => $diario, 'allegati' => $allegati, 'simili' => $simili, 'stesse' => $stesse,
        'impianto' => $impianto ? (int) $impianto['id'] : null, 'cancellazione' => cancellazione($r)];
}

function scrivi_diario(int $id, int $utente, string $tipo, string $testo = '', string $oggetto = ''): int
{
    chiedi('INSERT INTO {diario} (richiesta, quando, utente, tipo, oggetto, testo) VALUES (?, ?, ?, ?, ?, ?)', [$id, adesso(), $utente, $tipo, mb_substr($oggetto, 0, 250), $testo]);
    return ultimo_id();
}

function cambia_stato(int $id, int $utente, string $azione, string $testo): void
{
    $r = leggi_richiesta($id);
    if ($azione === 'nota') {
        if ($testo === '') {
            throw new Avviso('Scrivi la nota.');
        }
    } elseif ($azione === 'telefono') {
        chiedi("UPDATE {richieste} SET stato = 'risposta', risolta = COALESCE(risolta, ?), segue = COALESCE(segue, ?) WHERE id = ?", [adesso(), $utente, $id]);
    } elseif ($azione === 'chiudi') {
        chiedi("UPDATE {richieste} SET stato = 'chiusa', risolta = COALESCE(risolta, ?) WHERE id = ?", [adesso(), $id]);
    } elseif ($azione === 'spam') {
        chiedi("UPDATE {richieste} SET stato = 'spam', risolta = ? WHERE id = ?", [adesso(), $id]);
    } elseif ($azione === 'riapri') {
        // Riaperta: i cinque giorni ripartono da oggi
        chiedi("UPDATE {richieste} SET stato = 'aperta', risolta = NULL, scade = ? WHERE id = ?", [scadenza(adesso()), $id]);
    } else {
        throw new Avviso('Azione non riconosciuta.', 400);
    }
    scrivi_diario((int) $r['id'], $utente, $azione, $testo);
}

function file_risposta(): array
{
    $f = $_FILES['file'] ?? null;
    if (!$f) {
        return [];
    }
    $o = [];
    $peso = 0;
    foreach ((array) $f['name'] as $i => $nome) {
        $errore = ((array) $f['error'])[$i];
        if ($errore === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        $nome = pulisci_riga(basename(str_replace('\\', '/', (string) $nome)), 120);
        $dove = ((array) $f['tmp_name'])[$i];
        if ($errore !== UPLOAD_ERR_OK || !is_uploaded_file($dove)) {
            throw new Avviso("Il file «{$nome}» non è arrivato: forse è troppo grande.");
        }
        $est = strtolower(pathinfo($nome, PATHINFO_EXTENSION));
        if (!isset(TIPI_ALLEGATO[$est])) {
            throw new Avviso("Il file «{$nome}» non si può allegare. Vanno bene PDF, immagini, documenti di testo e fogli di calcolo.");
        }
        $c = (string) file_get_contents($dove);
        $peso += strlen($c);
        if ($peso > PESO_RISPOSTA) {
            throw new Avviso('Gli allegati pesano più di 8 MB in tutto: molte caselle rifiuterebbero l\'email.');
        }
        // Un file rovinato, o rinominato, il cliente non lo aprirebbe
        $tipo = TIPI_ALLEGATO[$est];
        if ($c === '' || ($est === 'pdf' && strpos(substr($c, 0, 1024), '%PDF-') === false) || (strpos($tipo, 'image/') === 0 && (@getimagesizefromstring($c)['mime'] ?? '') !== $tipo) || (strpos($tipo, 'application/vnd') === 0 && substr($c, 0, 2) !== 'PK')) {
            throw new Avviso("Il file «{$nome}» sembra rovinato: aprilo e salvalo di nuovo.");
        }
        $o[] = [$nome, $c, $tipo];
    }
    return $o;
}

function rispondi_richiesta(int $id, array $utente, string $oggetto, string $testo, bool $copia, int $pronta): void
{
    $r = leggi_richiesta($id);
    if ($r['email'] === '') {
        throw new Avviso('Non ha lasciato un indirizzo email: va chiamato.');
    }
    if ($oggetto === '' || $testo === '') {
        throw new Avviso('Scrivi l\'oggetto e la risposta.');
    }
    if (preg_match('/\{(nome|azienda)\}/', $testo . $oggetto)) {
        throw new Avviso('Nel testo c\'è ancora {nome} o {azienda}: sostituiscilo prima di mandare.');
    }
    if (preg_match('/^\s*(?:[-•]|\d+\.)\s*$/mu', $testo)) {
        throw new Avviso('C\'è un punto dell\'elenco rimasto vuoto: riempilo o toglilo.');
    }
    $file = file_risposta();
    if (!email_risposta($r, $oggetto, $testo, $utente['nome'], $file, $copia)) {
        throw new Avviso('L\'email non è partita. Il testo è ancora qui: riprova tra poco.', 500);
    }
    // Da qui in poi l'email è partita: un problema del database non deve far credere il contrario
    try {
        chiedi("UPDATE {richieste} SET stato = 'risposta', risolta = COALESCE(risolta, ?), segue = COALESCE(segue, ?) WHERE id = ?", [adesso(), $utente['id'], $id]);
        $d = scrivi_diario($id, (int) $utente['id'], 'risposta', $testo, $oggetto);
        foreach ($file as $f) {
            salva_allegato($id, $d, 'risposta', $f[0], $f[1], $f[2]);
        }
        if ($pronta) {
            chiedi('UPDATE {pronte} SET usata = usata + 1 WHERE id = ?', [$pronta]);
        }
    } catch (Throwable $e) {
        error_log('Pannello Idealogy: risposta partita ma non segnata tutta (richiesta ' . $id . ', ' . mb_substr($e->getMessage(), 0, 160) . ')');
    }
}

function elimina_richiesta(int $id): void
{
    leggi_richiesta($id);
    togli_allegati('richiesta = ?', [$id]);
    chiedi('DELETE FROM {diario} WHERE richiesta = ?', [$id]);
    chiedi('UPDATE {impianti} SET richiesta = NULL WHERE richiesta = ?', [$id]);
    chiedi('DELETE FROM {richieste} WHERE id = ?', [$id]);
}

function richiesta_a_mano(array $d, array $utente): int
{
    $r = [
        'modulo' => 'mano', 'nome' => pulisci_riga($d['nome'] ?? '', 100), 'email' => mb_strtolower(pulisci_riga($d['email'] ?? '', 254)), 'telefono' => pulisci_riga($d['telefono'] ?? '', 40), 'azienda' => pulisci_riga($d['azienda'] ?? '', 120),
        'luogo' => pulisci_riga($d['luogo'] ?? '', 200), 'argomento' => pulisci_riga($d['argomento'] ?? '', 80), 'messaggio' => pulisci_testo($d['messaggio'] ?? '', 5000), 'inserita' => (int) $utente['id'],
    ];
    if ($r['nome'] === '') {
        throw new Avviso('Scrivi il nome di chi ha chiesto.');
    }
    if ($r['email'] !== '' && !filter_var($r['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Avviso('Controlla l\'indirizzo email.');
    }
    if ($r['email'] === '' && $r['telefono'] === '') {
        throw new Avviso('Scrivi almeno uno tra email e telefono.');
    }
    $r['oggetto'] = 'Inserita a mano – ' . ($r['argomento'] !== '' ? $r['argomento'] . ' – ' : '') . $r['nome'];
    $r['sintesi'] = $r['argomento'] !== '' ? $r['argomento'] : 'Richiesta inserita da ' . $utente['nome'];
    $r['rispondi'] = 'La tua richiesta a Idealogy' . ($r['argomento'] !== '' ? ': ' . $r['argomento'] : '');
    $r['dati'] = array_filter(['Argomento' => $r['argomento'], 'Dove' => $r['luogo'], 'Inserita da' => $utente['nome']]);
    $id = salva_richiesta($r, []);
    chiedi('UPDATE {richieste} SET avvisata = 1, segue = ? WHERE id = ?', [$utente['id'], $id]);
    return $id;
}

// Il progetto Wi-Fi rifatto da un commerciale (pannello/wifi.js): si tiene l'ultimo, il diario ricorda chi e quando
function salva_progetto(int $id, int $utente, string $codice, string $stima, string $riassunto, string $attivita, string $foto): void
{
    leggi_richiesta($id);
    if (!preg_match('/^[A-Za-z0-9_-]{10,8000}$/', $codice) || !preg_match('/^\d{1,3}(-\d{1,3}){4}$/', $stima)) {
        throw new Avviso('Non riesco a leggere il progetto.');
    }
    chiedi("UPDATE {richieste} SET progetto = ?, stima = ?, attivita = IF(attivita = '', ?, attivita) WHERE id = ?", [$codice, $stima, $attivita, $id]);
    if ($foto !== '') {
        togli_allegati("richiesta = ? AND diario IS NULL AND genere = 'foto'", [$id]);
        salva_allegato($id, null, 'foto', 'in-3d.jpg', $foto, 'image/jpeg');
    }
    scrivi_diario($id, $utente, 'progetto', $riassunto);
}

/* ---------- Lavori del giorno: promemoria, scadenze e pulizia (queste due in privacy.php) ----------
   Non serve programmare niente sul server: li fa partire la prima visita al sito (o al pannello) della giornata. */

function tocca_a_me(string $lavoro, bool $riprova = false): bool
{
    $oggi = date('Y-m-d');
    $ora = $oggi . ' r' . date('H');
    $prima = impostazione($lavoro, '');
    if ($prima === $oggi || $prima === $ora) {
        return false;
    }
    $nuovo = json_encode($oggi);
    if ($prima === '') {
        return chiedi('INSERT IGNORE INTO {impostazioni} (chiave, valore) VALUES (?, ?)', [$lavoro, $nuovo])->rowCount() === 1;
    }
    // Se due visite arrivano insieme, solo una cambia la riga
    return chiedi('UPDATE {impostazioni} SET valore = ? WHERE chiave = ? AND valore = ?', [$nuovo, $lavoro, json_encode($prima)])->rowCount() === 1;
}

function lavori_del_giorno(): void
{
    if (!db()) {
        return;
    }
    try {
        if (tocca_a_me('pulizia')) {
            pulizia();
        }
        if (lavorativo(date('Y-m-d')) && (int) date('G') >= 8 && tocca_a_me('promemoria') && !promemoria()) {
            salva_impostazione('promemoria', date('Y-m-d') . ' r' . date('H'));   // non è partito: si riprova tra un'ora
        }
        // Con un incidente aperto l'avviso parte anche di sabato e di domenica
        if ((int) date('G') >= 8 && (lavorativo(date('Y-m-d')) || incidenti(true)) && tocca_a_me('scadenze') && !avvisa_scadenze()) {
            salva_impostazione('scadenze', date('Y-m-d') . ' r' . date('H'));
        }
    } catch (Throwable $e) {
        error_log('Idealogy: lavori del giorno del pannello non riusciti.');
    }
}

// Quando mancano 2 giorni, l'ultimo giorno, e ogni giorno lavorativo dopo la scadenza. Vero se non c'è niente da mandare o se è partito.
function promemoria(): bool
{
    require_once __DIR__ . '/email.php';
    $gruppi = ['scadute' => [], 'oggi' => [], 'due' => []];
    foreach (chiedi("SELECT * FROM {richieste} WHERE stato = 'aperta' ORDER BY scade, arrivata LIMIT 200")->fetchAll() as $r) {
        $n = restano($r['scade']);
        $k = $n < 0 ? 'scadute' : ($n === 0 ? 'oggi' : ($n === 2 ? 'due' : ''));
        if ($k === '') {
            continue;
        }
        $detto = $n < 0 ? 'Scaduta da ' . (-$n === 1 ? 'un giorno lavorativo' : -$n . ' giorni lavorativi') : ($n === 0 ? 'Scade oggi' : 'Mancano 2 giorni lavorativi');
        $via = cancellazione($r);
        if (giorni_fino($via) <= GIORNI_AVVISO) {
            $detto .= '. Se non la chiudi si cancella da sola il ' . date('d/m', strtotime($via));
        }
        $gruppi[$k][] = [indirizzo_sito() . 'pannello/#/richieste/' . $r['id'], $detto, $r['nome'] . ($r['azienda'] !== '' ? ', ' . $r['azienda'] : '') . ': ' . ($r['sintesi'] !== '' ? $r['sintesi'] : $r['oggetto']), $n <= 0];
    }
    $righe = array_merge($gruppi['scadute'], $gruppi['oggi'], $gruppi['due']);
    if (!$righe) {
        return true;
    }
    $parti = [];
    foreach (['scadute' => ['scaduta', 'scadute'], 'oggi' => ['scade oggi', 'scadono oggi'], 'due' => ['scade tra 2 giorni', 'scadono tra 2 giorni']] as $k => $p) {
        if ($gruppi[$k]) {
            $parti[] = count($gruppi[$k]) . ' ' . $p[count($gruppi[$k]) === 1 ? 0 : 1];
        }
    }
    $ok = false;
    $chi = chiedi("SELECT nome, email FROM {utenti} WHERE attivo = 1 AND promemoria = 1 AND ruolo = 'amministratore' AND password <> ''")->fetchAll();
    foreach ($chi as $u) {
        $ok = email_pannello($u['email'], 'Richieste senza risposta: ' . implode(', ', $parti), [
            'titolo' => count($righe) === 1 ? 'C\'è una richiesta da chiudere.' : 'Ci sono ' . count($righe) . ' richieste da chiudere.',
            'testo' => 'Sul sito promettiamo una risposta ' . TEMPO_RISPOSTA . '.',
            'righe' => array_slice($righe, 0, 20),
            'pulsante' => [indirizzo_sito() . 'pannello/', 'Apri il pannello'],
            'nota' => 'Questo promemoria arriva quando mancano 2 giorni, l\'ultimo giorno e, se una richiesta è scaduta, ogni giorno lavorativo. Si spegne da Impostazioni.',
        ]) || $ok;
    }
    return $ok || !$chi;
}

// Cambiano le chiusure dell'azienda: si rifanno i conti delle richieste aperte
function ricalcola_scadenze(): void
{
    chiusure(true);
    foreach (chiedi("SELECT r.id, r.arrivata, (SELECT MAX(d.quando) FROM {diario} d WHERE d.richiesta = r.id AND d.tipo = 'riapri') AS riaperta FROM {richieste} r WHERE r.stato = 'aperta'")->fetchAll() as $r) {
        chiedi('UPDATE {richieste} SET scade = ? WHERE id = ?', [scadenza($r['riaperta'] ?? $r['arrivata']), $r['id']]);
    }
}
