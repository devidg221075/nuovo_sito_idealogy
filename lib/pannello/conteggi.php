<?php
/*
 * Pannello Idealogy: le visite del sito, senza cookie e senza seguire nessuno.
 *
 * Si salvano solo i totali del giorno (tabella «conteggi»): quante visite, da dove, con che dispositivo. Nessuna riga parla di una persona.
 * Per non contare due volte la stessa visita, per un giorno si tiene un codice ricavato da indirizzo IP e browser con una chiave che cambia ogni notte:
 * il codice non si può leggere al contrario, e dopo mezzanotte non esiste più né lui né la chiave.
 * Quello che sta qui è descritto nell'informativa privacy: se cambia, cambia anche lì.
 */

const PAUSA_VISITA = 1800;   // dopo mezz'ora di pausa è una visita nuova

const MOTORI = ['google' => 'Google', 'bing' => 'Bing', 'duckduckgo' => 'DuckDuckGo', 'yahoo' => 'Yahoo', 'ecosia' => 'Ecosia', 'qwant' => 'Qwant', 'yandex' => 'Yandex', 'startpage' => 'Startpage', 'virgilio' => 'Virgilio', 'libero' => 'Libero'];
const SOCIAL = ['facebook' => 'Facebook', 'fb' => 'Facebook', 'instagram' => 'Instagram', 'linkedin' => 'LinkedIn', 'lnkd' => 'LinkedIn', 't' => 'X', 'twitter' => 'X', 'x' => 'X', 'youtube' => 'YouTube', 'tiktok' => 'TikTok', 'whatsapp' => 'WhatsApp', 'telegram' => 'Telegram', 'pinterest' => 'Pinterest'];
const ASSISTENTI = ['chatgpt.com' => 'ChatGPT', 'chat.openai.com' => 'ChatGPT', 'claude.ai' => 'Claude', 'perplexity.ai' => 'Perplexity', 'gemini.google.com' => 'Gemini', 'copilot.microsoft.com' => 'Copilot', 'chat.mistral.ai' => 'Mistral'];

function automatico(string $ua): bool
{
    return $ua === '' || preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|monitor|uptime|curl|wget|python|java\/|axios|node-fetch|scrap|phantom|selenium|facebookexternalhit|whatsapp\//i', $ua) === 1;
}

// [gruppo, nome] di un sito che porta visite
function chi_porta(string $host): array
{
    $host = preg_replace('/^(www|m|l|lm|out)\./', '', strtolower($host)) ?? '';
    if ($host === '' || $host === 'idealogy.it') {
        return ['', ''];
    }
    if (isset(ASSISTENTI[$host])) {
        return ['assistenti', ASSISTENTI[$host]];
    }
    $parti = explode('.', $host);
    $n = count($parti);
    $nome = $n > 2 && strlen($parti[$n - 2]) <= 3 && strlen($parti[$n - 1]) === 2 ? $parti[$n - 3] : ($parti[$n - 2] ?? $host);
    if (isset(MOTORI[$nome]) && !preg_match('/^(mail|docs|drive|classroom)\./', $host)) {
        return ['motori', MOTORI[$nome]];
    }
    if (isset(SOCIAL[$nome]) && ($nome !== 't' || $host === 't.co') && ($nome !== 'x' || $host === 'x.com')) {
        return ['social', SOCIAL[$nome]];
    }
    return ['siti', mb_substr($host, 0, 100)];
}

function sistema_e_browser(string $ua, bool $tocco): array
{
    $ipad = strpos($ua, 'iPad') !== false || (strpos($ua, 'Macintosh') !== false && $tocco);
    if ($ipad) {
        $sistema = 'iPadOS';
    } elseif (strpos($ua, 'iPhone') !== false) {
        $sistema = 'iOS';
    } elseif (strpos($ua, 'Android') !== false) {
        $sistema = 'Android';
    } elseif (strpos($ua, 'Windows') !== false) {
        $sistema = 'Windows';
    } elseif (strpos($ua, 'Mac OS X') !== false) {
        $sistema = 'macOS';
    } else {
        $sistema = strpos($ua, 'CrOS') !== false ? 'ChromeOS' : (strpos($ua, 'Linux') !== false ? 'Linux' : 'Altro');
    }
    $dispositivo = $ipad || ($sistema === 'Android' && strpos($ua, 'Mobile') === false) ? 'Tablet' : ($sistema === 'iOS' || $sistema === 'Android' ? 'Telefono' : 'Computer');
    $browser = 'Altro';
    foreach (['Edg' => 'Edge', 'OPR/' => 'Opera', 'SamsungBrowser' => 'Samsung Internet', 'Firefox/' => 'Firefox', 'FxiOS' => 'Firefox', 'FBAN' => 'App di Facebook', 'FBAV' => 'App di Facebook', 'Instagram' => 'App di Instagram', 'LinkedInApp' => 'App di LinkedIn', 'CriOS' => 'Chrome', 'Chrome/' => 'Chrome', 'Safari/' => 'Safari'] as $segno => $nome) {
        if (strpos($ua, $segno) !== false) {
            $browser = $nome;
            break;
        }
    }
    return [$sistema, $dispositivo, $browser];
}

// La nazione si ricava dal fuso orario del dispositivo (Europe/Rome → IT): l'indirizzo IP non serve
function nazione(string $fuso): string
{
    if (!preg_match('#^[A-Za-z]+(?:/[A-Za-z0-9_+\-]+){1,2}$#', $fuso)) {
        return '';
    }
    try {
        $l = (new DateTimeZone($fuso))->getLocation();
        $c = is_array($l) ? (string) ($l['country_code'] ?? '') : '';
        return preg_match('/^[A-Z]{2}$/', $c) ? $c : '';
    } catch (Throwable $e) {
        return '';
    }
}

function sale_del_giorno(): string
{
    $oggi = date('Y-m-d');
    $s = impostazione('sale_giorno');
    if (!is_array($s) || ($s['giorno'] ?? '') !== $oggi) {
        // Giorno nuovo: la chiave di ieri e i codici di ieri spariscono
        chiedi('DELETE FROM {oggi} WHERE giorno < ?', [$oggi]);
        $s = ['giorno' => $oggi, 'sale' => bin2hex(random_bytes(32))];
        salva_impostazione('sale_giorno', $s);
    }
    return $s['sale'];
}

function codice_visita(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    if (function_exists('indirizzo_visitatore') && ($v = indirizzo_visitatore()) !== '') {
        $ip = $v;
    }
    return substr(hash_hmac('sha256', $ip . '|' . ($_SERVER['HTTP_USER_AGENT'] ?? ''), sale_del_giorno()), 0, 32);
}

function somma_conteggi(array $righe): void
{
    if (!$righe) {
        return;
    }
    ksort($righe);   // sempre nello stesso ordine: due visite insieme non si bloccano a vicenda
    $oggi = date('Y-m-d');
    $v = [];
    foreach ($righe as $k => $n) {
        list($cosa, $valore) = explode("\n", $k, 2);
        array_push($v, $oggi, $cosa, mb_substr($valore, 0, 150), $n[0], $n[1]);
    }
    chiedi('INSERT INTO {conteggi} (giorno, cosa, valore, visite, pagine) VALUES ' . implode(', ', array_fill(0, count($righe), '(?, ?, ?, ?, ?)')) . ' ON DUPLICATE KEY UPDATE visite = visite + VALUES(visite), pagine = pagine + VALUES(pagine)', $v);
}

// $d arriva dal browser: p pagina, r sito di provenienza, u campagna, s schermo, z fuso orario, t schermo che si tocca
function conta_visita(array $d, string $radice): void
{
    $ua = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
    if (automatico($ua)) {
        return;
    }
    $pagina = is_string($d['p'] ?? null) ? $d['p'] : '';
    if (!preg_match('#^/[\w%.\-/]{0,140}$#', $pagina)) {
        return;
    }
    $pagina = preg_replace('#/index\.html$#', '/', $pagina);
    // Se il sito sta in una sottocartella (prova), si toglie dal nome
    $sotto = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
    if ($sotto !== '' && strpos($pagina, $sotto . '/') === 0) {
        $pagina = substr($pagina, strlen($sotto));
    }
    // Si contano solo le pagine che esistono: nessuno può riempire le statistiche con nomi inventati
    if (preg_match('#^/(?:[a-z0-9\-]+/){0,3}$#', $pagina) && is_file($radice . $pagina . 'index.html')) {
        $esiste = true;
    } else {
        $esiste = false;
        if (numero_db('SELECT COUNT(*) FROM {conteggi} WHERE giorno = ? AND cosa = ?', [date('Y-m-d'), 'persa']) >= 150) {
            return;
        }
    }
    $righe = [];
    $piu = function (string $cosa, string $valore, int $visite, int $pagine) use (&$righe) {
        $k = $cosa . "\n" . $valore;
        $righe[$k] = [($righe[$k][0] ?? 0) + $visite, ($righe[$k][1] ?? 0) + $pagine];
    };

    list($gruppo, $sito) = chi_porta((string) parse_url(is_string($d['r'] ?? null) ? $d['r'] : '', PHP_URL_HOST));
    $campagna = pulisci_riga($d['u'] ?? '', 80);
    $da = $campagna !== '' ? "campagna\t$campagna" : ($sito !== '' ? "$gruppo\t$sito" : "diretto\t");

    $chi = codice_visita();
    $prima = riga_db('SELECT visto FROM {oggi} WHERE chi = ?', [$chi]);
    $nuova = !$prima || strtotime($prima['visto']) < time() - PAUSA_VISITA;
    chiedi('INSERT INTO {oggi} (chi, giorno, visto, da) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE ' . ($nuova ? 'da = VALUES(da), ' : '') . 'visto = VALUES(visto)', [$chi, date('Y-m-d'), adesso(), mb_substr($da, 0, 80)]);

    $piu('totale', '', $nuova ? 1 : 0, 1);
    $piu($esiste ? 'pagina' : 'persa', $pagina, $nuova ? 1 : 0, 1);
    $piu('ora', date('H'), $nuova ? 1 : 0, 1);
    if (!$prima) {
        $piu('persone', '', 1, 0);
    }
    if ($nuova) {
        list($sistema, $dispositivo, $browser) = sistema_e_browser($ua, !empty($d['t']));
        // Un tetto ai nomi nuovi di un giorno: chi volesse riempire le statistiche di nomi inventati finisce in «altri»
        if (!numero_db('SELECT COUNT(*) FROM {conteggi} WHERE giorno = ? AND cosa = ? AND valore = ?', [date('Y-m-d'), 'da', $da]) && numero_db('SELECT COUNT(*) FROM {conteggi} WHERE giorno = ? AND cosa = ?', [date('Y-m-d'), 'da']) >= 150) {
            $da = "siti\taltri";
        }
        $piu('da', $da, 1, 0);
        $piu('dispositivo', $dispositivo, 1, 0);
        $piu('sistema', $sistema, 1, 0);
        $piu('browser', $browser, 1, 0);
        $piu('nazione', nazione(is_string($d['z'] ?? null) ? $d['z'] : ''), 1, 0);
        if (is_string($d['s'] ?? null) && preg_match('/^[1-9]\d{2,3}x[1-9]\d{2,3}$/', $d['s'])) {
            $piu('schermo', $dispositivo[0] . ' ' . $d['s'], 1, 0);
        }
    }
    somma_conteggi($righe);
}

// Un modulo inviato: si somma al modulo e alla provenienza di quella visita. Nella richiesta del cliente non si scrive da dove è arrivato.
function conta_invio(string $modulo): void
{
    $righe = ["invio\n" . $modulo => [1, 0]];
    $v = riga_db('SELECT da FROM {oggi} WHERE chi = ?', [codice_visita()]);
    if ($v && $v['da'] !== '') {
        $righe["invioda\n" . $v['da']] = [1, 0];
    }
    somma_conteggi($righe);
}

/* ---------- Lettura ---------- */

function statistiche(string $da, string $a): array
{
    $giorni = [];
    foreach (chiedi('SELECT giorno, cosa, visite, pagine FROM {conteggi} WHERE giorno BETWEEN ? AND ? AND cosa IN (?, ?)', [$da, $a, 'totale', 'persone'])->fetchAll() as $r) {
        $g = &$giorni[$r['giorno']];
        $g = $g ?? ['visite' => 0, 'pagine' => 0, 'persone' => 0];
        if ($r['cosa'] === 'totale') {
            $g['visite'] = (int) $r['visite'];
            $g['pagine'] = (int) $r['pagine'];
        } else {
            $g['persone'] = (int) $r['visite'];
        }
        unset($g);
    }
    foreach (chiedi('SELECT giorno, SUM(visite) AS n FROM {conteggi} WHERE giorno BETWEEN ? AND ? AND cosa = ? GROUP BY giorno', [$da, $a, 'invio'])->fetchAll() as $r) {
        $giorni[$r['giorno']] = ($giorni[$r['giorno']] ?? ['visite' => 0, 'pagine' => 0, 'persone' => 0]) + ['richieste' => (int) $r['n']];
    }
    $lunghezza = (int) round((strtotime($a) - strtotime($da)) / 86400) + 1;
    $a2 = date('Y-m-d', strtotime($da . ' -1 day'));
    $da2 = date('Y-m-d', strtotime($a2 . ' -' . ($lunghezza - 1) . ' days'));
    $somma = function (string $x, string $y): array {
        $o = ['visite' => 0, 'pagine' => 0, 'persone' => 0, 'richieste' => 0];
        foreach (chiedi('SELECT cosa, SUM(visite) AS v, SUM(pagine) AS p FROM {conteggi} WHERE giorno BETWEEN ? AND ? AND cosa IN (?, ?, ?) GROUP BY cosa', [$x, $y, 'totale', 'persone', 'invio'])->fetchAll() as $r) {
            if ($r['cosa'] === 'totale') {
                $o['visite'] = (int) $r['v'];
                $o['pagine'] = (int) $r['p'];
            } else {
                $o[$r['cosa'] === 'invio' ? 'richieste' : 'persone'] = (int) $r['v'];
            }
        }
        return $o;
    };
    $elenchi = [];
    foreach (['pagina' => ['pagine', 60], 'persa' => ['pagine', 15], 'da' => ['visite', 60], 'invioda' => ['visite', 60], 'nazione' => ['visite', 25], 'dispositivo' => ['visite', 5], 'sistema' => ['visite', 10], 'browser' => ['visite', 12], 'schermo' => ['visite', 20], 'ora' => ['visite', 24], 'invio' => ['visite', 10]] as $cosa => $c) {
        $elenchi[$cosa] = array_map(function ($r) { return [$r['valore'], (int) $r['v'], (int) $r['p']]; },
            chiedi("SELECT valore, SUM(visite) AS v, SUM(pagine) AS p FROM {conteggi} WHERE giorno BETWEEN ? AND ? AND cosa = ? GROUP BY valore ORDER BY SUM({$c[0]}) DESC, valore LIMIT {$c[1]}", [$da, $a, $cosa])->fetchAll());
    }
    $primo = chiedi('SELECT MIN(giorno) FROM {conteggi}')->fetchColumn();
    return ['da' => $da, 'a' => $a, 'giorni' => $giorni ?: new stdClass(), 'ora' => $somma($da, $a), 'prima' => $primo && $primo <= $da2 ? $somma($da2, $a2) : null, 'elenchi' => $elenchi, 'primo' => $primo ?: null,
        'adesso' => numero_db('SELECT COUNT(*) FROM {oggi} WHERE visto > ?', [date('Y-m-d H:i:s', time() - 300)])];
}
