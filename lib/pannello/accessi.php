<?php
/*
 * Pannello Idealogy: chi può entrare.
 * Ognuno ha il suo accesso: e-mail, password e il codice a sei cifre di un'app sul telefono (Google Authenticator, Microsoft Authenticator, 1Password…).
 * Nel database ci sono solo impronte: né la password né la chiave della sessione si possono leggere.
 */

const COOKIE_SESSIONE = 'idealogy_pannello';
const COOKIE_FIDATO = 'idealogy_dispositivo';
const SESSIONE_ORE = 12;          // senza usarlo per 12 ore si esce da soli
const FIDATO_GIORNI = 30;         // per 30 giorni lo stesso browser non chiede il codice
const PASSWORD_MINIMA = 10;

/* ---------- Freno ai tentativi ---------- */

function chi_prova(string $cosa): string
{
    $ip = function_exists('indirizzo_visitatore') ? indirizzo_visitatore() : ($_SERVER['REMOTE_ADDR'] ?? '');
    return hash('sha256', $cosa . '|' . $ip);
}

function frena(string $chi, int $quanti, int $minuti): void
{
    chiedi('DELETE FROM {tentativi} WHERE quando < ?', [date('Y-m-d H:i:s', time() - 86400)]);
    if (numero_db('SELECT COUNT(*) FROM {tentativi} WHERE chi = ? AND quando > ?', [$chi, date('Y-m-d H:i:s', time() - $minuti * 60)]) >= $quanti) {
        throw new Avviso("Troppi tentativi. Riprova tra $minuti minuti.", 429);
    }
}

function segna_tentativo(string $chi): void
{
    chiedi('INSERT INTO {tentativi} (chi, quando) VALUES (?, ?)', [$chi, adesso()]);
}

/* ---------- Chiavi: sessione, dispositivo fidato, invito, password nuova, attesa del codice ---------- */

function nuova_chiave(int $utente, string $tipo, int $secondi, array $dati = []): string
{
    $chiave = bin2hex(random_bytes(32));
    $agente = nome_dispositivo($_SERVER['HTTP_USER_AGENT'] ?? '');
    chiedi('DELETE FROM {accessi} WHERE scade < ?', [adesso()]);
    chiedi('INSERT INTO {accessi} (chiave, utente, tipo, creato, visto, scade, agente, dati) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [hash('sha256', $chiave), $utente, $tipo, adesso(), adesso(), date('Y-m-d H:i:s', time() + $secondi), $agente, $dati ? json_encode($dati) : null]);
    return $chiave;
}

function leggi_chiave($chiave, string $tipo): ?array
{
    if (!is_string($chiave) || !preg_match('/^[0-9a-f]{64}$/', $chiave)) {
        return null;
    }
    $r = riga_db('SELECT * FROM {accessi} WHERE chiave = ? AND tipo = ? AND scade > ?', [hash('sha256', $chiave), $tipo, adesso()]);
    if ($r) {
        $r['dati'] = $r['dati'] ? json_decode($r['dati'], true) : [];
    }
    return $r;
}

function togli_chiave(string $chiave): void
{
    chiedi('DELETE FROM {accessi} WHERE chiave = ?', [hash('sha256', $chiave)]);
}

function nome_dispositivo(string $ua): string
{
    $sistema = preg_match('/iPhone|iPad/', $ua, $m) ? $m[0] : (strpos($ua, 'Android') !== false ? 'Android' : (strpos($ua, 'Windows') !== false ? 'Windows' : (strpos($ua, 'Mac OS X') !== false ? 'Mac' : (strpos($ua, 'Linux') !== false ? 'Linux' : 'Dispositivo'))));
    $browser = strpos($ua, 'Edg/') !== false ? 'Edge' : (strpos($ua, 'OPR/') !== false ? 'Opera' : (strpos($ua, 'Firefox/') !== false || strpos($ua, 'FxiOS') !== false ? 'Firefox' : (strpos($ua, 'Chrome/') !== false || strpos($ua, 'CriOS') !== false ? 'Chrome' : (strpos($ua, 'Safari/') !== false ? 'Safari' : ''))));
    return $sistema . ($browser !== '' ? ', ' . $browser : '');
}

/* ---------- Cookie ---------- */

function metti_cookie(string $nome, string $valore, int $scade): void
{
    $casa = (string) ($_SERVER['HTTP_HOST'] ?? '');
    setcookie($nome, $valore, [
        'expires' => $scade,
        'path' => rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/pannello/api.php')), '/') . '/',
        'secure' => !preg_match('/^(localhost|127\.0\.0\.1)(:\d+)?$/', $casa),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

/* ---------- Codice del telefono (TOTP, RFC 6238) ---------- */

function base32(string $b): string
{
    $lettere = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    $bit = '';
    foreach (str_split($b) as $c) {
        $bit .= str_pad(decbin(ord($c)), 8, '0', STR_PAD_LEFT);
    }
    $o = '';
    foreach (str_split($bit, 5) as $p) {
        $o .= $lettere[(int) bindec(str_pad($p, 5, '0'))];
    }
    return $o;
}

function codice_otp(string $segreto, int $passo): string
{
    $h = hash_hmac('sha1', pack('J', $passo), $segreto, true);
    $o = ord($h[19]) & 15;
    $n = ((ord($h[$o]) & 127) << 24) | (ord($h[$o + 1]) << 16) | (ord($h[$o + 2]) << 8) | ord($h[$o + 3]);
    return str_pad((string) ($n % 1000000), 6, '0', STR_PAD_LEFT);
}

// Il passo del codice giusto (con mezzo minuto di tolleranza), 0 se è sbagliato o già usato
function verifica_otp(string $segreto, string $codice, int $usato): int
{
    if ($segreto === '' || !preg_match('/^\d{6}$/', $codice)) {
        return 0;
    }
    $ora = intdiv(time(), 30);
    foreach ([0, -1, 1] as $d) {
        if ($ora + $d > $usato && hash_equals(codice_otp($segreto, $ora + $d), $codice)) {
            return $ora + $d;
        }
    }
    return 0;
}

function codici_riserva(int $utente): array
{
    $chiari = [];
    $chiusi = [];
    for ($i = 0; $i < 8; $i++) {
        $c = substr(strtolower(base32(random_bytes(7))), 0, 10);
        $chiari[] = substr($c, 0, 5) . '-' . substr($c, 5);
        $chiusi[] = hash('sha256', $utente . '|' . $c);   // 50 bit a caso: basta un'impronta semplice
    }
    chiedi('UPDATE {utenti} SET riserva = ? WHERE id = ?', [json_encode($chiusi), $utente]);
    return $chiari;
}

/* ---------- Entrare ---------- */

function utente_da_email(string $email): ?array
{
    return riga_db('SELECT * FROM {utenti} WHERE email = ? AND attivo = 1', [mb_strtolower(trim($email))]);
}

function controlla_password(string $p): void
{
    if (mb_strlen($p) < PASSWORD_MINIMA) {
        throw new Avviso('La password deve avere almeno ' . PASSWORD_MINIMA . ' caratteri.');
    }
    if (strlen($p) > 200) {
        throw new Avviso('La password è troppo lunga.');
    }
    if (preg_match('/^(.)\1+$/u', $p) || preg_match('/idealogy|password|12345678|qwerty/i', $p)) {
        throw new Avviso('Questa password è facile da indovinare: scegline un\'altra. Vanno bene anche tre o quattro parole a caso.');
    }
}

function entra(string $email, string $password): array
{
    $chi = chi_prova('entra');
    $conto = hash('sha256', 'conto|' . mb_strtolower(trim($email)));
    frena($chi, 10, 15);
    $u = utente_da_email($email);
    $fidato = leggi_chiave($_COOKIE[COOKIE_FIDATO] ?? '', 'fidato');
    $conosciuto = $fidato && $u && (int) $fidato['utente'] === (int) $u['id'];
    if (!$conosciuto) {
        frena($conto, 10, 15);   // chi sbaglia apposta da fuori non chiude la porta a chi entra dal suo solito dispositivo
    }
    $esiste = $u && $u['password'] !== '';
    if (!$esiste) {
        password_hash($password, PASSWORD_DEFAULT);   // stesso tempo di un controllo vero: la risposta non dice se l'indirizzo esiste
    }
    if (!$esiste || !password_verify($password, $u['password'])) {
        segna_tentativo($chi);
        segna_tentativo($conto);
        throw new Avviso('Email o password non corrispondono.', 401);
    }
    if (password_needs_rehash($u['password'], PASSWORD_DEFAULT)) {
        chiedi('UPDATE {utenti} SET password = ? WHERE id = ?', [password_hash($password, PASSWORD_DEFAULT), $u['id']]);
    }
    if ($u['otp'] === '') {
        return prepara_otp($u);
    }
    if ($conosciuto) {
        return apri_sessione($u);
    }
    return ['passo' => 'codice', 'attesa' => nuova_chiave((int) $u['id'], 'attesa', 600)];
}

function entra_codice($attesa, string $codice, bool $fidati): array
{
    $a = leggi_chiave($attesa, 'attesa');
    $u = $a ? riga_db('SELECT * FROM {utenti} WHERE id = ? AND attivo = 1', [$a['utente']]) : null;
    if (!$u) {
        throw new Avviso('È passato troppo tempo: rifai l\'accesso.', 401, ['ricomincia' => true]);
    }
    $conto = hash('sha256', 'codice|' . $u['id']);
    frena($conto, 6, 15);
    $codice = strtolower(preg_replace('/[^a-z0-9]/i', '', $codice) ?? '');
    $passo = verifica_otp(apri_segreto($u['otp']), $codice, (int) $u['otp_usato']);
    $avviso = '';
    if ($passo) {
        // Se due richieste arrivano insieme con lo stesso codice, passa solo la prima
        if (!chiedi('UPDATE {utenti} SET otp_usato = ? WHERE id = ? AND otp_usato < ?', [$passo, $u['id'], $passo])->rowCount()) {
            throw new Avviso('Questo codice è già stato usato: aspetta il prossimo.', 401);
        }
    } else {
        $riserva = json_decode((string) $u['riserva'], true) ?: [];
        $i = strlen($codice) === 10 ? array_search(hash('sha256', $u['id'] . '|' . $codice), $riserva, true) : false;
        if ($i === false) {
            segna_tentativo($conto);
            throw new Avviso('Il codice non è giusto. Controlla che sul telefono ora e data siano automatiche.', 401);
        }
        unset($riserva[$i]);
        chiedi('UPDATE {utenti} SET riserva = ? WHERE id = ?', [json_encode(array_values($riserva)), $u['id']]);
        $avviso = 'Hai usato un codice di riserva. Te ne restano ' . count($riserva) . '.';
    }
    togli_chiave($attesa);
    if ($fidati) {
        metti_cookie(COOKIE_FIDATO, nuova_chiave((int) $u['id'], 'fidato', FIDATO_GIORNI * 86400), time() + FIDATO_GIORNI * 86400);
    }
    return apri_sessione($u) + ['avviso' => $avviso];
}

// Primo accesso (o telefono nuovo): si collega l'app che dà i codici
function prepara_otp(array $u): array
{
    $segreto = random_bytes(20);
    $attesa = nuova_chiave((int) $u['id'], 'otp', 1800, ['s' => chiudi_segreto($segreto)]);
    $b = base32($segreto);
    return ['passo' => 'telefono', 'attesa' => $attesa, 'scritta' => trim(chunk_split($b, 4, ' ')),
        'qr' => 'otpauth://totp/' . rawurlencode('Idealogy:' . $u['email']) . '?secret=' . $b . '&issuer=Idealogy&digits=6&period=30'];
}

function conferma_otp($attesa, string $codice): array
{
    $a = leggi_chiave($attesa, 'otp');
    $u = $a ? riga_db('SELECT * FROM {utenti} WHERE id = ? AND attivo = 1', [$a['utente']]) : null;
    if (!$u) {
        throw new Avviso('È passato troppo tempo: rifai l\'accesso.', 401, ['ricomincia' => true]);
    }
    $conto = hash('sha256', 'codice|' . $u['id']);
    frena($conto, 10, 15);
    $passo = verifica_otp(apri_segreto($a['dati']['s'] ?? ''), preg_replace('/\D/', '', $codice) ?? '', 0);
    if (!$passo) {
        segna_tentativo($conto);
        throw new Avviso('Il codice non è giusto. Controlla che sul telefono ora e data siano automatiche.');
    }
    chiedi('UPDATE {utenti} SET otp = ?, otp_usato = ? WHERE id = ?', [$a['dati']['s'], $passo, $u['id']]);
    chiedi('DELETE FROM {accessi} WHERE utente = ? AND tipo IN (?, ?)', [$u['id'], 'otp', 'fidato']);
    return apri_sessione($u) + ['riserva' => codici_riserva((int) $u['id'])];
}

function apri_sessione(array $u): array
{
    $chiave = nuova_chiave((int) $u['id'], 'sessione', SESSIONE_ORE * 3600);
    metti_cookie(COOKIE_SESSIONE, $chiave, 0);
    chiedi('UPDATE {utenti} SET entrato = ? WHERE id = ?', [adesso(), $u['id']]);
    return ['passo' => 'dentro', 'io' => chi_sono($u), 'gettone' => gettone_pannello($chiave)];
}

function chi_sono(array $u): array
{
    return ['id' => (int) $u['id'], 'nome' => $u['nome'], 'email' => $u['email'], 'ruolo' => $u['ruolo'], 'promemoria' => (bool) $u['promemoria'], 'apparati' => APPARATI_WIFI];
}

// Va rimandato a ogni modifica: un altro sito non lo può conoscere
function gettone_pannello(string $chiave): string
{
    return hash_hmac('sha256', 'gettone', $chiave);
}

// Chi sta usando il pannello, o null
function sessione(): ?array
{
    $chiave = $_COOKIE[COOKIE_SESSIONE] ?? '';
    $s = leggi_chiave($chiave, 'sessione');
    if (!$s) {
        return null;
    }
    $u = riga_db('SELECT * FROM {utenti} WHERE id = ? AND attivo = 1', [$s['utente']]);
    if (!$u) {
        return null;
    }
    if (strtotime($s['visto']) < time() - 120) {
        chiedi('UPDATE {accessi} SET visto = ?, scade = ? WHERE chiave = ?', [adesso(), date('Y-m-d H:i:s', time() + SESSIONE_ORE * 3600), $s['chiave']]);
    }
    $u['sessione'] = $s['chiave'];
    $u['gettone'] = gettone_pannello($chiave);
    return $u;
}

function esci(): void
{
    $chiave = $_COOKIE[COOKIE_SESSIONE] ?? '';
    if (is_string($chiave) && $chiave !== '') {
        togli_chiave($chiave);
    }
    metti_cookie(COOKIE_SESSIONE, '', 1);
}

/* ---------- Inviti e password dimenticate ---------- */

function email_accesso(array $u, string $tipo): bool
{
    $invito = $tipo === 'invito';
    $chiave = nuova_chiave((int) $u['id'], $tipo, $invito ? 3 * 86400 : 1800);
    // La chiave sta dopo #: non finisce nei registri del server
    $link = indirizzo_sito() . 'pannello/#/password/' . $tipo . '/' . $chiave;
    $prima = explode(' ', $u['nome'])[0];
    return email_pannello($u['email'], $invito ? 'Il tuo accesso al pannello Idealogy' : 'Password nuova per il pannello Idealogy', [
        'titolo' => $invito ? "Ciao $prima, ti aspettiamo nel pannello." : "Ciao $prima, scegli la password nuova.",
        'testo' => $invito
            ? 'Scegli la tua password e collega il telefono: da lì vedi le richieste che arrivano dal sito e rispondi ai clienti.'
            : 'Hai chiesto di cambiare la password del pannello. Se non sei stato tu, ignora questa email: non cambia niente.',
        'pulsante' => [$link, 'Scegli la password'],
        'nota' => $invito ? 'Il link vale 3 giorni e una volta sola.' : 'Il link vale 30 minuti e una volta sola.',
    ]);
}

function password_dimenticata(string $email): void
{
    $chi = chi_prova('dimenticata');
    frena($chi, 5, 60);
    segna_tentativo($chi);
    $u = utente_da_email($email);
    if ($u) {
        $conto = hash('sha256', 'dimenticata|' . $u['id']);
        frena($conto, 3, 60);
        segna_tentativo($conto);
        email_accesso($u, $u['password'] === '' ? 'invito' : 'nuova');
    }
}

function scegli_password($chiave, string $tipo, string $password): array
{
    $tipo = $tipo === 'invito' ? 'invito' : 'nuova';
    $a = leggi_chiave($chiave, $tipo);
    $u = $a ? riga_db('SELECT * FROM {utenti} WHERE id = ? AND attivo = 1', [$a['utente']]) : null;
    if (!$u) {
        throw new Avviso('Questo link è scaduto o è già stato usato. Chiedine un altro con «Password dimenticata».', 410);
    }
    controlla_password($password);
    chiedi('UPDATE {utenti} SET password = ? WHERE id = ?', [password_hash($password, PASSWORD_DEFAULT), $u['id']]);
    // Password nuova: si esce da tutti i dispositivi, anche da quelli fidati
    chiedi('DELETE FROM {accessi} WHERE utente = ?', [$u['id']]);
    $u = riga_db('SELECT * FROM {utenti} WHERE id = ?', [$u['id']]);
    return $u['otp'] === '' ? prepara_otp($u) : ['passo' => 'codice', 'attesa' => nuova_chiave((int) $u['id'], 'attesa', 600)];
}

/* ---------- Prima installazione ----------
   Il pannello si apre la prima volta con un codice mandato a info@idealogy.it: così lo può accendere solo chi legge quella casella. */

function installazione_aperta(): bool
{
    if (!configurazione()) {
        return true;
    }
    if (!db()) {
        return false;   // già configurato: è il database che non risponde
    }
    try {
        return numero_db('SELECT COUNT(*) FROM {utenti} WHERE attivo = 1 AND password <> ?', ['']) === 0;
    } catch (PDOException $e) {
        return true;
    }
}

function codice_installazione(int $finestra): string
{
    return str_pad((string) (hexdec(substr(codice('installa|' . $finestra), 0, 12)) % 100000000), 8, '0', STR_PAD_LEFT);
}

function manda_codice_installazione(): void
{
    if (cartella_codici() === '' || !sotto_il_tetto('installa', 'codice', 4, 3600)) {
        throw new Avviso('Hai già chiesto il codice più volte. Riprova tra un\'ora.', 429);
    }
    $c = codice_installazione(intdiv(time(), 1800));
    $ok = email_pannello(DESTINATARIO, 'Codice per accendere il pannello', [
        'titolo' => substr($c, 0, 4) . ' ' . substr($c, 4),
        'testo' => 'È il codice per accendere il pannello del sito. Scrivilo nella pagina che hai aperto.',
        'nota' => 'Vale mezz\'ora. Se non l\'hai chiesto tu, ignora questa email: senza il codice nessuno può entrare.',
    ]);
    if (!$ok) {
        throw new Avviso('L\'email con il codice non è partita: controlla la posta del server.', 500);
    }
}

function controlla_codice_installazione(string $c): void
{
    if (cartella_codici() === '' || !sotto_il_tetto('installa', 'prova', 12, 3600)) {
        throw new Avviso('Troppi tentativi. Riprova tra un\'ora.', 429);
    }
    $c = preg_replace('/\D/', '', $c) ?? '';
    $f = intdiv(time(), 1800);
    if (!hash_equals(codice_installazione($f), $c) && !hash_equals(codice_installazione($f - 1), $c)) {
        throw new Avviso('Il codice non è giusto: guarda l\'ultima email arrivata a ' . DESTINATARIO . '.');
    }
}

function scrivi_configurazione(array $c): void
{
    try {
        collega($c);
    } catch (Throwable $e) {
        $m = $e->getMessage();
        $perche = strpos($m, '1045') !== false ? 'nome utente o password non sono giusti' : (strpos($m, '1049') !== false || strpos($m, '1044') !== false ? 'non trovo un database con quel nome, oppure l\'utente non ci può entrare' : 'il server del database non risponde a quell\'indirizzo');
        throw new Avviso("Non riesco a collegarmi: $perche.");
    }
    $testo = "<?php\n// Collegamento al database del pannello, scritto alla prima apertura.\n// Non va su GitHub e non è nello zip del sito: se lo cancelli, il pannello ti chiede di nuovo questi dati.\nreturn " . var_export($c, true) . ";\n";
    $f = file_dati();
    if (@file_put_contents($f, $testo, LOCK_EX) === false) {
        throw new Avviso('Non posso scrivere nella cartella «lib» del sito. Crea lì un file che si chiama dati.php con questo testo, poi ricarica la pagina.', 500, ['testo' => $testo]);
    }
    @chmod($f, 0600);
    if (function_exists('opcache_invalidate')) {
        @opcache_invalidate($f, true);
    }
}

function primo_amministratore(string $nome, string $email, string $password): array
{
    $nome = pulisci_riga($nome, 80);
    $email = mb_strtolower(pulisci_riga($email, 180));
    if ($nome === '') {
        throw new Avviso('Scrivi il tuo nome.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Avviso('Controlla l\'indirizzo email.');
    }
    controlla_password($password);
    chiedi('INSERT INTO {utenti} (nome, email, ruolo, password, creato) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE nome = VALUES(nome), ruolo = VALUES(ruolo), password = VALUES(password), attivo = 1',
        [$nome, $email, 'amministratore', password_hash($password, PASSWORD_DEFAULT), adesso()]);
    return prepara_otp(utente_da_email($email));
}
