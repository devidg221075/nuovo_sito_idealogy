<?php
/*
 * Pannello Idealogy: gli impianti Wi-Fi fatti davvero, da confrontare con la stima del sito.
 * Più impianti si segnano, più si capisce dove la stima (wifi-aziendale/calcolo.js) sbaglia e di quanto.
 * Qui non vanno nomi né indirizzi: i numeri restano anche quando la richiesta del cliente si cancella dopo 24 mesi.
 */

const ATTIVITA_IMPIANTI = ['azienda', 'studio', 'negozio', 'farmacia', 'ristorante', 'hotel', 'ambulatorio', 'magazzino', 'centro', 'condominio', 'altro'];
const MURI_IMPIANTI = ['cartongesso', 'mattone', 'vetro', 'pietra', 'cemento'];
const SOFFITTI_IMPIANTI = ['normale', 'contro', 'travi', 'alto'];

function numero_tra($v, int $min, int $max, string $cosa): int
{
    if (!is_scalar($v) || !preg_match('/^\d{1,6}$/', trim((string) $v)) || (int) $v < $min || (int) $v > $max) {
        throw new Avviso("$cosa: scrivi un numero da $min a $max.");
    }
    return (int) $v;
}

function salva_impianto(array $d): int
{
    $scelta = function (string $campo, array $tra, string $cosa) use ($d): string {
        if (!in_array($d[$campo] ?? '', $tra, true)) {
            throw new Avviso("Scegli $cosa.");
        }
        return $d[$campo];
    };
    $quando = (string) ($d['quando'] ?? '');
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $quando, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1])) {
        throw new Avviso('Controlla la data.');
    }
    $v = [
        'quando' => $quando, 'attivita' => $scelta('attivita', ATTIVITA_IMPIANTI, 'il tipo di attività'), 'mq' => numero_tra($d['mq'] ?? '', 10, 50000, 'Metri quadri'), 'piani' => numero_tra($d['piani'] ?? 1, 1, 20, 'Piani'),
        'stanze' => numero_tra($d['stanze'] ?? 1, 1, 500, 'Stanze'), 'muri' => $scelta('muri', MURI_IMPIANTI, 'il tipo di muri'), 'soffitti' => $scelta('soffitti', SOFFITTI_IMPIANTI, 'il soffitto'),
        'stima_da' => numero_tra($d['stima_da'] ?? 0, 0, 999, 'Stima'), 'stima_a' => numero_tra($d['stima_a'] ?? 0, 0, 999, 'Stima'), 'stima_fuori' => numero_tra($d['stima_fuori'] ?? 0, 0, 99, 'Stima all\'aperto'),
        'lite' => numero_tra($d['lite'] ?? 0, 0, 500, APPARATI_WIFI['lite']), 'lr' => numero_tra($d['lr'] ?? 0, 0, 500, APPARATI_WIFI['lr']), 'altri' => numero_tra($d['altri'] ?? 0, 0, 500, 'Altri apparati'), 'fuori' => numero_tra($d['fuori'] ?? 0, 0, 99, 'All\'aperto'),
        'nota' => pulisci_riga($d['nota'] ?? '', 400),
    ];
    if ($v['lite'] + $v['lr'] + $v['altri'] + $v['fuori'] === 0) {
        throw new Avviso('Scrivi quanti apparati avete montato.');
    }
    $id = (int) ($d['id'] ?? 0);
    if ($id) {
        chiedi('UPDATE {impianti} SET ' . implode(' = ?, ', array_keys($v)) . ' = ? WHERE id = ?', array_merge(array_values($v), [$id]));
        return $id;
    }
    $v['richiesta'] = !empty($d['richiesta']) ? (int) $d['richiesta'] : null;
    if ($v['richiesta']) {
        leggi_richiesta($v['richiesta']);
    }
    chiedi('INSERT INTO {impianti} (' . implode(', ', array_keys($v)) . ') VALUES (' . implode(', ', array_fill(0, count($v), '?')) . ')', array_values($v));
    return ultimo_id();
}

function elenco_impianti(): array
{
    $righe = chiedi('SELECT * FROM {impianti} ORDER BY quando DESC, id DESC LIMIT 500')->fetchAll();
    return array_map(function ($r) {
        foreach ($r as $k => $v) {
            if ($v !== null && !in_array($k, ['quando', 'attivita', 'muri', 'soffitti', 'nota'], true)) {
                $r[$k] = (int) $v;
            }
        }
        return $r;
    }, $righe);
}
