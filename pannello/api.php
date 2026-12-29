<?php
/*
 * Pannello Idealogy: lo sportello unico. Le pagine del pannello chiedono qui, con ?f=nome, e ricevono JSON.
 * Senza accesso rispondono solo le voci di PORTA. Ogni modifica vuole il gettone della sessione (X-Gettone) e arriva solo da questo sito.
 */
require dirname(__DIR__) . '/lib/persona.php';
require dirname(__DIR__) . '/lib/apparati.php';
require dirname(__DIR__) . '/lib/foto-3d.php';
foreach (['base', 'accessi', 'email', 'richieste', 'conteggi', 'prezzi', 'impianti', 'avvisi', 'google'] as $f) {
    require dirname(__DIR__) . "/lib/pannello/$f.php";
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: same-origin');

function esito(array $dati, int $stato = 200): void
{
    http_response_code($stato);
    echo json_encode($dati, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
}

function megabyte(string $v): int
{
    $n = (int) $v;
    $u = strtoupper(substr(trim($v), -1));
    return $n * ($u === 'G' ? 1073741824 : ($u === 'M' ? 1048576 : ($u === 'K' ? 1024 : 1)));
}

// Corpo della richiesta: JSON, oppure un modulo con allegati
function corpo(): array
{
    $tipo = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    if (strpos($tipo, 'application/json') === 0) {
        $j = json_decode((string) file_get_contents('php://input', false, null, 0, 2000000), true);
        return is_array($j) ? $j : [];
    }
    if (strpos($tipo, 'multipart/form-data') === 0) {
        if (!$_POST && !$_FILES && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
            throw new Avviso('Gli allegati sono troppo grandi per questo server.', 413);
        }
        return $_POST;
    }
    return [];
}

function amministratore(array $io): void
{
    if ($io['ruolo'] !== 'amministratore') {
        throw new Avviso('Questa parte la può cambiare solo un amministratore.', 403);
    }
}

function periodo(array $d): array
{
    $buona = function ($x): bool { return is_string($x) && preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $x, $m) && checkdate((int) $m[2], (int) $m[3], (int) $m[1]); };
    $a = $buona($d['a'] ?? null) ? $d['a'] : date('Y-m-d');
    $da = $buona($d['dal'] ?? null) ? $d['dal'] : date('Y-m-d', strtotime($a . ' -29 days'));
    if ($da > $a || strtotime($a) - strtotime($da) > 800 * 86400) {
        throw new Avviso('Controlla le date.');
    }
    return [$da, $a];
}

$testo = function ($v, int $n = 200): string { return pulisci_riga($v, $n); };

// ---------- Prima di entrare ----------
$PORTA = [
    'stato' => function () {
        if (installazione_aperta()) {
            return ['passo' => 'installa', 'collegato' => (bool) db(), 'casella' => DESTINATARIO];
        }
        if (!db()) {
            throw new Avviso('Il database non risponde. Le richieste dal sito arrivano comunque per email. Riprova tra poco.', 503);
        }
        tabelle_pronte();
        $io = sessione();
        return $io ? ['passo' => 'dentro', 'io' => chi_sono($io), 'gettone' => $io['gettone']] : ['passo' => 'entra'];
    },
    'installa-codice' => function () {
        if (!installazione_aperta()) {
            throw new Avviso('Il pannello è già acceso.', 403);
        }
        manda_codice_installazione();
        return ['ok' => true];
    },
    'installa' => function (array $d) use ($testo) {
        if (!installazione_aperta()) {
            throw new Avviso('Il pannello è già acceso.', 403);
        }
        controlla_codice_installazione($testo($d['codice'] ?? ''));
        scrivi_configurazione(['server' => $testo($d['server'] ?? '') ?: 'localhost', 'nome' => $testo($d['nome'] ?? ''), 'utente' => $testo($d['utente'] ?? ''), 'password' => is_string($d['password'] ?? null) ? $d['password'] : '', 'prefisso' => 'idl_']);
        return ['ok' => true];
    },
    'primo' => function (array $d) {
        if (!installazione_aperta() || !db()) {
            throw new Avviso('Il pannello è già acceso.', 403);
        }
        controlla_codice_installazione(pulisci_riga($d['codice'] ?? '', 20));
        crea_tabelle();
        return primo_amministratore((string) ($d['nome'] ?? ''), (string) ($d['email'] ?? ''), is_string($d['password'] ?? null) ? $d['password'] : '');
    },
    'entra' => function (array $d) {
        return entra(pulisci_riga($d['email'] ?? '', 180), is_string($d['password'] ?? null) ? $d['password'] : '');
    },
    'codice' => function (array $d) {
        return entra_codice($d['attesa'] ?? '', pulisci_riga($d['codice'] ?? '', 20), !empty($d['fidati']));
    },
    'telefono' => function (array $d) {
        return conferma_otp($d['attesa'] ?? '', pulisci_riga($d['codice'] ?? '', 20));
    },
    'dimenticata' => function (array $d) {
        password_dimenticata(pulisci_riga($d['email'] ?? '', 180));
        return ['ok' => true];
    },
    'password' => function (array $d) {
        return scegli_password($d['chiave'] ?? '', (string) ($d['tipo'] ?? ''), is_string($d['password'] ?? null) ? $d['password'] : '');
    },
];

// ---------- Leggere (GET) ----------
$LEGGI = [
    'io' => function (array $d, array $io) {
        return ['io' => chi_sono($io), 'gettone' => $io['gettone'], 'persone' => array_map(function ($p) { return ['id' => (int) $p['id'], 'nome' => $p['nome'], 'attivo' => (bool) $p['attivo']]; }, chiedi('SELECT id, nome, attivo FROM {utenti} ORDER BY nome')->fetchAll()),
            'moduli' => MODULI_PANNELLO, 'allegati' => ['peso' => min(PESO_RISPOSTA, megabyte((string) ini_get('upload_max_filesize')), megabyte((string) ini_get('post_max_size')) - 100000), 'tipi' => array_keys(TIPI_ALLEGATO)], 'oggi' => date('Y-m-d'), 'giorni' => GIORNI_PROMESSI, 'copia' => (bool) impostazione('copia', true)];
    },
    'richieste' => function (array $d, array $io) {
        // Lo guarda chi amministra: quante cose aspettano in «Privacy e dati», e se c'è un incidente aperto
        $capo = $io['ruolo'] === 'amministratore' ? ['privacy' => da_fare_privacy(), 'incidenti' => array_map(function ($i) { return ['accorti' => $i['dati']['accorti'], 'passo' => $i['prossimo']['nome'] ?? '', 'entro' => $i['prossimo']['entro'] ?? '']; }, incidenti(true))] : [];
        return ['card' => card_richieste(), 'avvisi' => avvisi_nel_pannello()] + $capo + elenco_richieste($d);
    },
    'richiesta' => function (array $d) {
        return dettaglio_richiesta((int) ($d['id'] ?? 0)) + ['pronte' => chiedi('SELECT id, titolo, modulo, testo FROM {pronte} ORDER BY usata DESC, titolo')->fetchAll()];
    },
    'pronte' => function () {
        return ['righe' => chiedi('SELECT id, titolo, modulo, testo, usata FROM {pronte} ORDER BY titolo')->fetchAll()];
    },
    'statistiche' => function (array $d) {
        return statistiche(...periodo($d));
    },
    'google' => function (array $d) {
        return parole_google(...periodo($d));
    },
    'prezzi' => function () {
        return ['righe' => elenco_prezzi()];
    },
    'impianti' => function () {
        return ['righe' => elenco_impianti()];
    },
    'avvisi' => function () {
        return ['ora' => ora_avviso(), 'servizi' => SERVIZI_AVVISO, 'righe' => avvisi_nel_pannello(true)];
    },
    // Chi collabora può solo segnare un incidente: il resto è di chi amministra
    'privacy' => function (array $d, array $io) {
        return $io['ruolo'] === 'amministratore' ? stato_privacy() : ['campi' => ['incidente' => CAMPI['incidente']], 'scelte' => SCELTE, 'ora' => adesso()];
    },
    'impostazioni' => function (array $d, array $io) {
        $mie = chiedi("SELECT chiave, tipo, visto, agente FROM {accessi} WHERE utente = ? AND tipo IN ('sessione', 'fidato') AND scade > ? ORDER BY visto DESC", [$io['id'], adesso()])->fetchAll();
        $o = ['dispositivi' => array_map(function ($s) use ($io) { return ['id' => substr($s['chiave'], 0, 16), 'tipo' => $s['tipo'], 'visto' => $s['visto'], 'agente' => $s['agente'], 'questo' => $s['chiave'] === $io['sessione']]; }, $mie),
            'riserva' => count(json_decode((string) $io['riserva'], true) ?: [])];
        if ($io['ruolo'] === 'amministratore') {
            $chiave = google_chiave();
            $o += ['persone' => array_map(function ($p) {
                return ['id' => (int) $p['id'], 'nome' => $p['nome'], 'email' => $p['email'], 'ruolo' => $p['ruolo'], 'promemoria' => (bool) $p['promemoria'], 'entrato' => $p['entrato'], 'invitato' => $p['password'] === '', 'telefono' => $p['otp'] !== ''];
            }, chiedi('SELECT * FROM {utenti} WHERE attivo = 1 ORDER BY nome')->fetchAll()),
                'privacy' => ['giorni' => tempo('richieste'), 'fare' => da_fare_privacy()['n']],
                'chiusure' => chiusure(), 'copia' => (bool) impostazione('copia', true), 'google' => $chiave ? ['sito' => impostazione('google_sito'), 'conto' => $chiave['client_email']] : null];
        }
        return $o;
    },
];

// ---------- Cambiare (POST) ----------
$CAMBIA = [
    'esci' => function () {
        esci();
        return ['ok' => true];
    },
    'rispondi' => function (array $d, array $io) {
        rispondi_richiesta((int) ($d['id'] ?? 0), $io, pulisci_riga($d['oggetto'] ?? '', 200), pulisci_testo($d['testo'] ?? '', 20000), !empty($d['copia']), (int) ($d['pronta'] ?? 0));
        return dettaglio_richiesta((int) $d['id']);
    },
    'azione' => function (array $d, array $io) {
        cambia_stato((int) ($d['id'] ?? 0), (int) $io['id'], (string) ($d['azione'] ?? ''), pulisci_testo($d['testo'] ?? '', 5000));
        return dettaglio_richiesta((int) $d['id']);
    },
    'segue' => function (array $d) {
        $chi = (int) ($d['utente'] ?? 0);
        if ($chi && !numero_db('SELECT COUNT(*) FROM {utenti} WHERE id = ? AND attivo = 1', [$chi])) {
            throw new Avviso('Questa persona non ha più l\'accesso.');
        }
        leggi_richiesta((int) ($d['id'] ?? 0));
        chiedi('UPDATE {richieste} SET segue = ? WHERE id = ?', [$chi ?: null, (int) $d['id']]);
        return ['ok' => true];
    },
    'aggiungi' => function (array $d, array $io) {
        return ['id' => richiesta_a_mano($d, $io)];
    },
    'elimina' => function (array $d, array $io) {
        amministratore($io);
        elimina_richiesta((int) ($d['id'] ?? 0));
        segna_registro('Cancellata una richiesta.', (int) $io['id']);
        return ['ok' => true];
    },
    'progetto' => function (array $d, array $io) {
        salva_progetto((int) ($d['id'] ?? 0), (int) $io['id'], (string) ($d['codice'] ?? ''), (string) ($d['stima'] ?? ''), pulisci_riga($d['riassunto'] ?? '', 300), pulisci_riga($d['attivita'] ?? '', 80), foto_3d());
        return ['ok' => true];
    },
    'pronta' => function (array $d) {
        $id = (int) ($d['id'] ?? 0);
        if (!empty($d['togli'])) {
            chiedi('DELETE FROM {pronte} WHERE id = ?', [$id]);
            return ['ok' => true];
        }
        $titolo = pulisci_riga($d['titolo'] ?? '', 120);
        $t = pulisci_testo($d['testo'] ?? '', 10000);
        $modulo = isset(MODULI_PANNELLO[$d['modulo'] ?? '']) ? $d['modulo'] : '';
        if ($titolo === '' || $t === '') {
            throw new Avviso('Scrivi il titolo e il testo.');
        }
        if ($id) {
            chiedi('UPDATE {pronte} SET titolo = ?, modulo = ?, testo = ?, cambiata = ? WHERE id = ?', [$titolo, $modulo, $t, adesso(), $id]);
        } else {
            chiedi('INSERT INTO {pronte} (titolo, modulo, testo, cambiata) VALUES (?, ?, ?, ?)', [$titolo, $modulo, $t, adesso()]);
            $id = ultimo_id();
        }
        return ['id' => $id];
    },
    'prezzi' => function (array $d, array $io) {
        amministratore($io);
        salva_prezzi(is_array($d['righe'] ?? null) ? $d['righe'] : [], (int) $io['id']);
        return ['righe' => elenco_prezzi()];
    },
    'impianto' => function (array $d) {
        if (!empty($d['togli'])) {
            chiedi('DELETE FROM {impianti} WHERE id = ?', [(int) ($d['id'] ?? 0)]);
        } else {
            salva_impianto($d);
        }
        return ['righe' => elenco_impianti()];
    },
    // Gli avvisi li può accendere chiunque lavori nel pannello: un guasto non aspetta l'amministratore
    'avviso' => function (array $d, array $io) {
        salva_avviso($d, $io['nome']);
        return ['ok' => true];
    },
    'profilo' => function (array $d, array $io) {
        if (isset($d['nome'])) {
            $nome = pulisci_riga($d['nome'], 80);
            if ($nome === '') {
                throw new Avviso('Scrivi il tuo nome.');
            }
            chiedi('UPDATE {utenti} SET nome = ? WHERE id = ?', [$nome, $io['id']]);
        }
        if (isset($d['nuova'])) {
            $conto = hash('sha256', 'conto|' . $io['email']);
            frena($conto, 10, 15);
            if (!is_string($d['vecchia'] ?? null) || !password_verify($d['vecchia'], $io['password'])) {
                segna_tentativo($conto);
                throw new Avviso('La password di adesso non è giusta.');
            }
            controlla_password((string) $d['nuova']);
            chiedi('UPDATE {utenti} SET password = ? WHERE id = ?', [password_hash((string) $d['nuova'], PASSWORD_DEFAULT), $io['id']]);
            chiedi('DELETE FROM {accessi} WHERE utente = ? AND chiave <> ?', [$io['id'], $io['sessione']]);
        }
        return ['ok' => true];
    },
    'riserva' => function (array $d, array $io) {
        if (!is_string($d['password'] ?? null) || !password_verify($d['password'], $io['password'])) {
            throw new Avviso('La password non è giusta.');
        }
        return ['codici' => codici_riserva((int) $io['id'])];
    },
    'dispositivo' => function (array $d, array $io) {
        $id = (string) ($d['id'] ?? '');
        if (preg_match('/^[0-9a-f]{16}$/', $id)) {
            chiedi('DELETE FROM {accessi} WHERE utente = ? AND chiave LIKE ? AND chiave <> ?', [$io['id'], $id . '%', $io['sessione']]);
        }
        return ['ok' => true];
    },
    'persona' => function (array $d, array $io) {
        amministratore($io);
        $id = (int) ($d['id'] ?? 0);
        $u = $id ? riga_db('SELECT * FROM {utenti} WHERE id = ? AND attivo = 1', [$id]) : null;
        if ($id && !$u) {
            throw new Avviso('Questa persona non ha più l\'accesso.', 404);
        }
        $azione = (string) ($d['azione'] ?? '');
        $altri = numero_db("SELECT COUNT(*) FROM {utenti} WHERE attivo = 1 AND ruolo = 'amministratore' AND password <> '' AND id <> ?", [$id]);
        if ($azione === 'togli' || ($azione === 'salva' && $u && ($d['ruolo'] ?? '') !== 'amministratore' && $u['ruolo'] === 'amministratore')) {
            if ($id === (int) $io['id'] && $azione === 'togli') {
                throw new Avviso('Non puoi togliere il tuo accesso da qui: chiedilo a un altro amministratore.');
            }
            if (!$altri) {
                throw new Avviso('Deve restare almeno un amministratore.');
            }
        }
        if ($azione === 'togli') {
            chiedi("UPDATE {utenti} SET attivo = 0, password = '', otp = '', riserva = NULL WHERE id = ?", [$id]);
            chiedi('DELETE FROM {accessi} WHERE utente = ?', [$id]);
            chiedi("UPDATE {richieste} SET segue = NULL WHERE segue = ? AND stato = 'aperta'", [$id]);
        } elseif ($azione === 'telefono') {
            // Telefono perso: al prossimo accesso ne collega uno nuovo
            chiedi("UPDATE {utenti} SET otp = '', riserva = NULL WHERE id = ?", [$id]);
            chiedi('DELETE FROM {accessi} WHERE utente = ?' . ($id === (int) $io['id'] ? ' AND chiave <> ?' : ''), $id === (int) $io['id'] ? [$id, $io['sessione']] : [$id]);
        } elseif ($azione === 'invito' && $u) {
            if (!email_accesso($u, 'invito')) {
                throw new Avviso('L\'email con l\'invito non è partita. Riprova tra poco.', 500);
            }
        } elseif ($azione === 'salva') {
            $nome = pulisci_riga($d['nome'] ?? '', 80);
            $ruolo = ($d['ruolo'] ?? '') === 'amministratore' ? 'amministratore' : 'collaboratore';
            if ($nome === '') {
                throw new Avviso('Scrivi il nome.');
            }
            if ($u) {
                chiedi('UPDATE {utenti} SET nome = ?, ruolo = ?, promemoria = ? WHERE id = ?', [$nome, $ruolo, !empty($d['promemoria']) ? 1 : 0, $id]);
            } else {
                $email = mb_strtolower(pulisci_riga($d['email'] ?? '', 180));
                if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    throw new Avviso('Controlla l\'indirizzo email.');
                }
                if (utente_da_email($email)) {
                    throw new Avviso('Questa persona ha già l\'accesso.');
                }
                chiedi("INSERT INTO {utenti} (nome, email, ruolo, promemoria, creato) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE nome = VALUES(nome), ruolo = VALUES(ruolo), promemoria = VALUES(promemoria), attivo = 1, password = '', otp = '', riserva = NULL",
                    [$nome, $email, $ruolo, !empty($d['promemoria']) ? 1 : 0, adesso()]);
                if (!email_accesso(utente_da_email($email), 'invito')) {
                    throw new Avviso('L\'accesso è pronto, ma l\'email con l\'invito non è partita: premi «Rimanda l\'invito».', 500);
                }
            }
        } else {
            throw new Avviso('Azione non riconosciuta.', 400);
        }
        return ['ok' => true];
    },
    'impostazioni' => function (array $d, array $io) {
        amministratore($io);
        if (isset($d['copia'])) {
            salva_impostazione('copia', !empty($d['copia']));
        }
        if (isset($d['chiusure']) && is_array($d['chiusure'])) {
            $o = [];
            foreach (array_slice($d['chiusure'], 0, 60) as $c) {
                $da = (string) ($c['da'] ?? '');
                $a = (string) ($c['a'] ?? $da);
                foreach ([$da, $a] as $g) {
                    if (!preg_match('/^(?:(\d{4})-)?(\d{2})-(\d{2})$/', $g, $m) || !checkdate((int) $m[2], (int) $m[3], $m[1] !== '' ? (int) $m[1] : 2028)) {
                        throw new Avviso('Controlla le date di chiusura.');
                    }
                }
                if (strlen($da) !== strlen($a) || $da > $a) {
                    throw new Avviso('Una chiusura finisce prima di cominciare: controlla le date.');
                }
                $o[] = ['da' => $da, 'a' => $a, 'nome' => pulisci_riga($c['nome'] ?? '', 80)];
            }
            usort($o, function ($x, $y) { return strcmp($x['da'], $y['da']); });
            salva_impostazione('chiusure', $o);
            ricalcola_scadenze();
        }
        return ['ok' => true, 'chiusure' => chiusure(true)];
    },
    'privacy' => function (array $d, array $io) {
        amministratore($io);
        $azione = (string) ($d['azione'] ?? '');
        $id = is_string($d['id'] ?? null) ? $d['id'] : '';
        if ($azione === 'tempo') {
            cambia_tempo($id, (int) ($d['quanto'] ?? 0), (int) $io['id']);
        } elseif ($azione === 'pulisci') {
            pulizia((int) $io['id']);
        } elseif ($azione === 'fatto') {
            manutenzione_fatta($id, (int) $io['id']);
        } elseif ($azione === 'ogni') {
            manutenzione_ogni($id, (int) ($d['mesi'] ?? 0));
        } elseif ($azione === 'diritto') {
            segna_diritto((string) ($d['cosa'] ?? ''), (string) ($d['arrivata'] ?? ''), (int) $io['id']);
        } elseif ($azione === 'diritto-fatto') {
            diritto_fatto((int) ($d['id'] ?? 0), (int) $io['id']);
        } else {
            throw new Avviso('Azione non riconosciuta.', 400);
        }
        return ['ok' => true];
    },
    'scheda' => function (array $d, array $io) {
        amministratore($io);
        cambia_scheda($d, (int) $io['id']);
        return ['ok' => true];
    },
    'incidente' => function (array $d, array $io) {
        return ['ok' => true] + cambia_incidente($d, $io);
    },
    'nis2' => function (array $d, array $io) {
        amministratore($io);
        cambia_nis2($d, (int) $io['id']);
        return ['ok' => true];
    },
    // Con POST anche per cercare: l'email di una persona non deve finire nei registri del server
    'persona-dati' => function (array $d, array $io) {
        amministratore($io);
        $cerca = pulisci_riga($d['cerca'] ?? '', 254);
        $azione = (string) ($d['azione'] ?? '');
        if ($azione === 'copia') {
            return ['testo' => copia_persona($cerca, $d['scelte'] ?? [], (int) $io['id'])];
        }
        if ($azione === 'cancella') {
            return ['tolte' => cancella_persona($cerca, $d['scelte'] ?? [], (int) $io['id'])];
        }
        return ['righe' => persona_trovata($cerca)];
    },
    'google' => function (array $d, array $io) {
        amministratore($io);
        if (!empty($d['scollega'])) {
            chiedi('DELETE FROM {impostazioni} WHERE chiave LIKE ?', ['google\_%']);
            return ['ok' => true];
        }
        return google_collega(is_string($d['chiave'] ?? null) ? $d['chiave'] : '');
    },
];

try {
    $f = is_string($_GET['f'] ?? null) ? $_GET['f'] : '';
    $posta = $_SERVER['REQUEST_METHOD'] === 'POST';
    // Le richieste che partono da un altro sito non entrano
    $da = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? '';
    $origine = (string) parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
    $casa = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '') ?? '');
    if (($da !== '' && $da !== 'same-origin' && !($f === 'allegato' && $da === 'none')) || ($posta && $origine !== '' && strtolower($origine) !== $casa)) {
        throw new Avviso('Il pannello si usa solo dalle sue pagine.', 403);
    }
    if (isset($PORTA[$f])) {
        if ($f !== 'stato' && !$posta) {
            throw new Avviso('Richiesta non valida.', 405);
        }
        esito($PORTA[$f]($posta ? corpo() : []));
        exit;
    }
    $io = db() ? sessione() : null;
    if (!db()) {
        throw new Avviso('Il database non risponde. Riprova tra poco.', 503);
    }
    if (!$io) {
        throw new Avviso('Rifai l\'accesso.', 401, ['ricomincia' => true]);
    }
    if ($posta) {
        if (!isset($CAMBIA[$f])) {
            throw new Avviso('Richiesta non valida.', 404);
        }
        if (!hash_equals($io['gettone'], (string) ($_SERVER['HTTP_X_GETTONE'] ?? ''))) {
            throw new Avviso('La pagina è rimasta aperta a lungo: ricaricala.', 403, ['ricarica' => true]);
        }
        esito($CAMBIA[$f](corpo(), $io));
    } elseif ($f === 'allegato') {
        manda_allegato((int) ($_GET['id'] ?? 0));
    } elseif (isset($LEGGI[$f])) {
        esito($LEGGI[$f]($_GET, $io));
        if ($f === 'richieste') {
            if (function_exists('fastcgi_finish_request')) {
                fastcgi_finish_request();
            }
            lavori_del_giorno();
        }
    } else {
        throw new Avviso('Richiesta non valida.', 404);
    }
} catch (Avviso $e) {
    esito(['errore' => $e->getMessage()] + $e->dati, $e->stato);
} catch (Throwable $e) {
    error_log('Pannello Idealogy: ' . get_class($e) . ' in ' . basename($e->getFile()) . ':' . $e->getLine() . ' – ' . $e->getMessage());
    esito(['errore' => 'Qualcosa non ha funzionato. Riprova; se succede ancora, dillo a chi segue il sito.'], 500);
}
