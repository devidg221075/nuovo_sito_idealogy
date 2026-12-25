<?php
/*
 * Pannello Idealogy: i prezzi del sito, da un unico punto.
 *
 * Nelle pagine ogni prezzo ha un'etichetta (data-prezzo="ftth-1") e parte scritto «su richiesta». assets/sito.js chiede a prezzi.php
 * quelli accesi nel pannello e li scrive al loro posto; se il pannello non c'è o un prezzo è spento, resta «su richiesta».
 * Per un prezzo nuovo: una riga qui in VOCI e l'etichetta nella pagina.
 */

const VOCI = [
    'ftth-1' => ['FTTH 1 Gbit/s / 500 Mbit/s', 'Fibra FTTH', 'connettivita-fibra/#tec-title'],
    'ftth-2-5' => ['FTTH 2,5 Gbit/s / 1 Gbit/s', 'Fibra FTTH', 'connettivita-fibra/#tec-title'],
    'ftth-10' => ['FTTH 10 Gbit/s / 2 Gbit/s', 'Fibra FTTH', 'connettivita-fibra/#tec-title'],
    'fttc' => ['FTTC fino a 200 / 20 Mbit/s', 'FTTC misto fibra-rame', 'connettivita-fibra/#tec-title'],
    'basic' => ['Profilo BASIC', 'Profili', 'connettivita-fibra/#profili-title'],
    'professional' => ['Profilo PROFESSIONAL', 'Profili', 'connettivita-fibra/#profili-title'],
    'premium' => ['Profilo PREMIUM', 'Profili', 'connettivita-fibra/#profili-title'],
];
// Prezzi che si ricavano da soli: il più basso tra quelli accesi del gruppo
const RICAVATI = ['tab-ftth' => ['ftth-1', 'ftth-2-5', 'ftth-10'], 'tab-fttc' => ['fttc']];

function elenco_prezzi(): array
{
    $salvati = [];
    foreach (chiedi('SELECT p.*, u.nome AS chi FROM {prezzi} p LEFT JOIN {utenti} u ON u.id = p.utente')->fetchAll() as $r) {
        $salvati[$r['codice']] = $r;
    }
    $o = [];
    foreach (VOCI as $codice => $v) {
        $r = $salvati[$codice] ?? null;
        $o[] = ['codice' => $codice, 'nome' => $v[0], 'gruppo' => $v[1], 'dove' => $v[2], 'mese' => $r && $r['mese'] !== null ? (float) $r['mese'] : null, 'attivazione' => $r && $r['attivazione'] !== null ? (float) $r['attivazione'] : null,
            'nota' => $r['nota'] ?? '', 'visibile' => (bool) ($r['visibile'] ?? 0), 'cambiato' => $r['cambiato'] ?? null, 'chi' => $r['chi'] ?? null];
    }
    return $o;
}

function euro($v): ?string
{
    if ($v === null || $v === '') {
        return null;
    }
    $t = str_replace([' ', '€'], '', (string) $v);
    if (!is_float($v) && !is_int($v)) {
        // All'italiana: 1.250 sono milleduecentocinquanta, 12,50 e 12.50 sono la stessa cosa
        $t = strpos($t, ',') !== false || preg_match('/^\d{1,3}(\.\d{3})+$/', $t) ? str_replace(',', '.', str_replace('.', '', $t)) : $t;
    }
    if (!is_numeric($t) || (float) $t < 0 || (float) $t > 999999) {
        throw new Avviso('Controlla le cifre: per esempio 70 oppure 70,50.');
    }
    return number_format((float) $t, 2, '.', '');
}

function salva_prezzi(array $righe, int $utente): void
{
    $prima = [];
    foreach (elenco_prezzi() as $p) {
        $prima[$p['codice']] = $p;
    }
    $db = db();
    $db->beginTransaction();
    try {
        foreach ($righe as $r) {
            $codice = is_array($r) ? ($r['codice'] ?? '') : '';
            if (!is_string($codice) || !isset(VOCI[$codice])) {
                continue;
            }
            $mese = euro($r['mese'] ?? null);
            $attivazione = euro($r['attivazione'] ?? null);
            $visibile = !empty($r['visibile']);
            $nota = pulisci_riga($r['nota'] ?? '', 250);
            if ($visibile && ($mese === null || (float) $mese <= 0)) {
                throw new Avviso('«' . VOCI[$codice][0] . '»: per mostrarlo sul sito serve il prezzo al mese.');
            }
            $p = $prima[$codice];
            if ($p['mese'] === ($mese === null ? null : (float) $mese) && $p['attivazione'] === ($attivazione === null ? null : (float) $attivazione) && $p['nota'] === $nota && $p['visibile'] === $visibile) {
                continue;
            }
            chiedi('INSERT INTO {prezzi} (codice, mese, attivazione, nota, visibile, cambiato, utente) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE mese = VALUES(mese), attivazione = VALUES(attivazione), nota = VALUES(nota), visibile = VALUES(visibile), cambiato = VALUES(cambiato), utente = VALUES(utente)',
                [$codice, $mese, $attivazione, $nota, $visibile ? 1 : 0, adesso(), $utente]);
        }
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}

function scritta_euro(float $v): string
{
    return number_format($v, $v == floor($v) ? 0 : 2, ',', '.') . ' €';
}

// Quello che leggono le pagine del sito: solo i prezzi accesi
function prezzi_pubblici(): array
{
    $o = [];
    foreach (chiedi('SELECT codice, mese, attivazione FROM {prezzi} WHERE visibile = 1 AND mese > 0')->fetchAll() as $r) {
        if (isset(VOCI[$r['codice']])) {
            $o[$r['codice']] = ['mese' => scritta_euro((float) $r['mese']), 'attivazione' => $r['attivazione'] !== null ? scritta_euro((float) $r['attivazione']) : '', 'n' => (float) $r['mese']];
        }
    }
    foreach (RICAVATI as $codice => $da) {
        $accesi = array_filter(array_map(function ($c) use ($o) { return $o[$c] ?? null; }, $da));
        if ($accesi) {
            usort($accesi, function ($a, $b) { return $a['n'] <=> $b['n']; });
            $o[$codice] = ['mese' => $accesi[0]['mese'], 'attivazione' => '', 'n' => $accesi[0]['n']];
        }
    }
    return array_map(function ($p) { unset($p['n']); return $p; }, $o);
}
