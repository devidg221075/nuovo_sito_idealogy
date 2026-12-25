<?php
/*
 * Pannello Idealogy: le parole cercate su Google, dai dati ufficiali di Google Search Console.
 * Serve una «chiave di servizio» di Google Cloud (un file .json) con accesso in sola lettura alla proprietà del sito.
 * La chiave resta chiusa nel database. I dati si tengono sei ore: Google li aggiorna una volta al giorno.
 */

function google_chiama(string $url, ?string $corpo, array $testate): array
{
    $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_FOLLOWLOCATION => false, CURLOPT_HTTPHEADER => $testate] + ($corpo !== null ? [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $corpo] : []));
    $r = curl_exec($c);
    $stato = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    curl_close($c);
    $j = is_string($r) ? json_decode($r, true) : null;
    if ($stato !== 200 || !is_array($j)) {
        $detto = is_array($j) ? ($j['error_description'] ?? ($j['error']['message'] ?? '')) : '';
        throw new Avviso('Google non ha risposto' . ($detto !== '' ? ': ' . mb_substr(is_string($detto) ? $detto : '', 0, 200) : '') . '.', 502);
    }
    return $j;
}

function base_google(string $quale): string
{
    // In prova si può mettere un Google finto; sul sito vero questa variabile non c'è
    $finto = PHP_SAPI === 'cli-server' ? (string) getenv('GOOGLE_FINTO') : '';
    return $finto !== '' ? $finto : ($quale === 'chiavi' ? 'https://oauth2.googleapis.com' : 'https://searchconsole.googleapis.com');
}

function url64(string $b): string
{
    return rtrim(strtr(base64_encode($b), '+/', '-_'), '=');
}

function google_permesso(array $chiave): string
{
    $p = impostazione('google_permesso');
    if (is_array($p) && $p['scade'] > time() + 60 && ($t = apri_segreto($p['chiuso'])) !== '') {
        return $t;
    }
    $chi = base_google('chiavi') . '/token';
    $dati = url64(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])) . '.' . url64(json_encode(['iss' => $chiave['client_email'], 'scope' => 'https://www.googleapis.com/auth/webmasters.readonly', 'aud' => 'https://oauth2.googleapis.com/token', 'iat' => time() - 30, 'exp' => time() + 3000]));
    if (!@openssl_sign($dati, $firma, $chiave['private_key'], OPENSSL_ALGO_SHA256)) {
        throw new Avviso('La chiave di Google non è valida: scaricane una nuova.');
    }
    $r = google_chiama($chi, http_build_query(['grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion' => $dati . '.' . url64($firma)]), ['Content-Type: application/x-www-form-urlencoded']);
    $t = (string) ($r['access_token'] ?? '');
    if ($t === '') {
        throw new Avviso('Google non ha dato il permesso di leggere i dati.', 502);
    }
    salva_impostazione('google_permesso', ['chiuso' => chiudi_segreto($t), 'scade' => time() + (int) ($r['expires_in'] ?? 3000)]);
    return $t;
}

function google_chiave(): ?array
{
    $c = impostazione('google_chiave');
    $j = is_string($c) && $c !== '' ? json_decode(apri_segreto($c), true) : null;
    return is_array($j) ? $j : null;
}

function google_collega(string $testo): array
{
    $j = json_decode($testo, true);
    if (!is_array($j) || ($j['type'] ?? '') !== 'service_account' || !is_string($j['client_email'] ?? null) || !is_string($j['private_key'] ?? null)) {
        throw new Avviso('Questo non è il file giusto: serve la chiave .json scaricata dall\'account di servizio.');
    }
    chiedi('DELETE FROM {impostazioni} WHERE chiave LIKE ?', ['google\_%']);
    $chiave = ['client_email' => $j['client_email'], 'private_key' => $j['private_key']];
    $permesso = google_permesso($chiave);
    $siti = google_chiama(base_google('dati') . '/webmasters/v3/sites', null, ['Authorization: Bearer ' . $permesso]);
    $sito = '';
    foreach ($siti['siteEntry'] ?? [] as $s) {
        $u = (string) ($s['siteUrl'] ?? '');
        if (preg_match('#^(sc-domain:idealogy\.it|https://www\.idealogy\.it/)$#', $u) && ($s['permissionLevel'] ?? '') !== 'siteUnverifiedUser') {
            $sito = strpos($u, 'sc-domain:') === 0 || $sito === '' ? $u : $sito;
        }
    }
    if ($sito === '') {
        throw new Avviso('La chiave funziona, ma non vede ancora idealogy.it. In Search Console aggiungi come utente ' . $j['client_email'] . ', poi riprova.');
    }
    salva_impostazione('google_chiave', chiudi_segreto(json_encode($chiave)));
    salva_impostazione('google_sito', $sito);
    return ['sito' => $sito, 'conto' => $j['client_email']];
}

function parole_google(string $da, string $a): array
{
    $sito = impostazione('google_sito');
    if (!$sito) {
        return ['collegato' => false];
    }
    $nome = 'google_' . substr(hash('sha256', $da . $a), 0, 16);
    $c = impostazione($nome);
    if (is_array($c) && $c['quando'] > time() - 6 * 3600) {
        return $c['dati'];
    }
    $chiave = google_chiave();
    if (!$chiave) {
        return ['collegato' => false];
    }
    $permesso = google_permesso($chiave);
    $url = base_google('dati') . '/webmasters/v3/sites/' . rawurlencode($sito) . '/searchAnalytics/query';
    $leggi = function (array $dimensioni, int $quante) use ($url, $permesso, $da, $a): array {
        $r = google_chiama($url, json_encode(['startDate' => $da, 'endDate' => $a, 'dimensions' => $dimensioni, 'rowLimit' => $quante]), ['Authorization: Bearer ' . $permesso, 'Content-Type: application/json']);
        return array_map(function ($x) { return [(string) ($x['keys'][0] ?? ''), (int) ($x['clicks'] ?? 0), (int) ($x['impressions'] ?? 0), round((float) ($x['position'] ?? 0), 1)]; }, $r['rows'] ?? []);
    };
    $dati = ['collegato' => true, 'parole' => $leggi(['query'], 50), 'pagine' => $leggi(['page'], 15), 'totale' => $leggi([], 1)[0] ?? ['', 0, 0, 0]];
    // Si tengono pochi periodi: i vecchi si buttano
    chiedi("DELETE FROM {impostazioni} WHERE chiave LIKE ? AND chiave NOT IN ('google_chiave', 'google_sito', 'google_permesso') AND CHAR_LENGTH(chiave) = 23 AND valore < ?", ['google\_%', '{"quando":' . (time() - 6 * 3600)]);
    salva_impostazione($nome, ['quando' => time(), 'dati' => $dati]);
    return $dati;
}
