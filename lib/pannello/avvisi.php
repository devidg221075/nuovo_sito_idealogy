<?php
/*
 * Pannello Idealogy: gli avvisi sul sito (guasti, manutenzioni, comunicazioni).
 *
 * Si scrivono nel pannello, voce «Avvisi». assets/sito.js li chiede ad avviso.php e assets/avvisi.js li mostra in cima a ogni pagina e in Assistenza.
 * Stanno in un'impostazione sola («avvisi»): sono pochi e si leggono sempre tutti insieme. Gli orari sono quelli italiani, scritti come «2026-12-25 14:20».
 */

const TIPI_AVVISO = ['guasto', 'manutenzione', 'notizia'];
const SERVIZI_AVVISO = ['internet' => 'Internet', 'telefono' => 'Telefono', 'centralino' => 'Centralino', 'cloud' => 'Server e cloud', 'email' => 'Email e siti web'];
const ORE_RISOLTO = 3;        // per quanto resta la barra verde «Risolto»
const ORE_VECCHIO = 12;       // un guasto acceso da tanto senza novità: il pannello chiede se è ancora così
const AVVISI_ACCESI = 5;
const AVVISI_PASSATI = 10;

// Programmato, in corso, risolto (da poco) o finito: si decide dall'ora, non serve che qualcuno lo spenga
function stato_avviso(array $a, string $ora): string
{
    if ($a['risolto'] !== '') {
        return $a['risolto'] > date('Y-m-d H:i', strtotime($ora) - ORE_RISOLTO * 3600) ? 'risolto' : 'finito';
    }
    if ($a['tipo'] !== 'guasto' && $a['al'] !== '' && $a['al'] <= $ora) {
        return 'finito';
    }
    return $a['dal'] > $ora ? 'programmato' : 'corso';
}

function ora_avviso(): string
{
    return date('Y-m-d H:i');
}

// Tutti, dal più nuovo, con il loro stato
function elenco_avvisi(): array
{
    $o = impostazione('avvisi', []);
    $ora = ora_avviso();
    return array_map(function ($a) use ($ora) { return $a + ['stato' => stato_avviso($a, $ora)]; }, is_array($o) ? $o : []);
}

// Prima i guasti, poi le manutenzioni in corso e previste, le comunicazioni, i risolti e i finiti; a parità, il più nuovo
function in_ordine(array $l): array
{
    $peso = function (array $a): int {
        return $a['stato'] === 'finito' ? 5 : ($a['stato'] === 'risolto' ? 4 : ($a['tipo'] === 'guasto' ? 0 : ($a['tipo'] === 'manutenzione' ? ($a['stato'] === 'corso' ? 1 : 2) : 3)));
    };
    usort($l, function ($x, $y) use ($peso) { return $peso($x) <=> $peso($y) ?: strcmp($y['aggiornato'], $x['aggiornato']); });
    return $l;
}

// Quello che si vede dal sito: mai chi l'ha scritto
function avvisi_pubblici(): array
{
    $o = in_ordine(array_filter(elenco_avvisi(), function ($a) { return $a['stato'] !== 'finito' && !($a['tipo'] === 'notizia' && $a['stato'] === 'programmato'); }));
    return array_map(function ($a) {
        $a['servizi'] = array_values(array_intersect_key(SERVIZI_AVVISO, array_flip($a['servizi'])));
        return array_intersect_key($a, array_flip(['tipo', 'stato', 'titolo', 'testo', 'dove', 'servizi', 'dal', 'al', 'aggiornato', 'risolto']));
    }, $o);
}

// Per il pannello: con chi l'ha scritto e un segno quando un guasto è acceso da tanto, o l'ora prevista è passata, e nessuno l'ha aggiornato
function avvisi_nel_pannello(bool $anche_finiti = false): array
{
    $ora = ora_avviso();
    $o = array_map(function ($a) use ($ora) {
        $guasto = $a['tipo'] === 'guasto' && $a['stato'] === 'corso';
        $a['vecchio'] = $guasto && ($a['al'] !== '' && $a['al'] <= $ora || strtotime($ora) - strtotime($a['aggiornato']) > ORE_VECCHIO * 3600);
        return $a;
    }, in_ordine(elenco_avvisi()));
    return array_values(array_filter($o, function ($a) use ($anche_finiti) { return $anche_finiti || $a['stato'] !== 'finito'; }));
}

// Dal campo del modulo («2026-12-25T14:20») a come lo teniamo noi. Vuoto se non c'è.
function momento_avviso($v, string $campo): string
{
    $v = is_string($v) ? str_replace('T', ' ', trim($v)) : '';
    if ($v === '') {
        return '';
    }
    $t = DateTime::createFromFormat('!Y-m-d H:i', substr($v, 0, 16));
    if (!$t || $t->format('Y-m-d H:i') !== substr($v, 0, 16) || abs($t->getTimestamp() - time()) > 366 * 86400) {
        throw new Avviso("Controlla la data e l'ora di «{$campo}».");
    }
    return $t->format('Y-m-d H:i');
}

// Legge l'elenco, lo cambia e lo salva senza pestarsi i piedi se due persone salvano insieme
function cambia_avvisi(callable $come): void
{
    $db = db();
    if (!$db) {
        throw new Avviso('Il database non risponde. Riprova tra poco.', 503);
    }
    chiedi('INSERT IGNORE INTO {impostazioni} (chiave, valore) VALUES (?, ?)', ['avvisi', '[]']);
    $db->beginTransaction();
    try {
        $r = riga_db('SELECT valore FROM {impostazioni} WHERE chiave = ? FOR UPDATE', ['avvisi']);
        $prima = json_decode((string) ($r['valore'] ?? '[]'), true);
        $dopo = $come(is_array($prima) ? $prima : []);
        // Restano tutti quelli accesi e gli ultimi passati
        $ora = ora_avviso();
        $passati = 0;
        $dopo = array_values(array_filter($dopo, function ($a) use ($ora, &$passati) { return stato_avviso($a, $ora) !== 'finito' || ++$passati <= AVVISI_PASSATI; }));
        salva_impostazione('avvisi', $dopo);
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}

function salva_avviso(array $d, string $chi): void
{
    $ora = ora_avviso();
    $id = is_string($d['id'] ?? null) ? $d['id'] : '';
    $azione = $d['azione'] ?? 'salva';
    if ($azione === 'togli' || $azione === 'risolto') {
        $testo = pulisci_testo($d['testo'] ?? '', 600);
        cambia_avvisi(function (array $l) use ($id, $azione, $testo, $ora, $chi) {
            $i = array_search($id, array_column($l, 'id'), true);
            if ($i === false) {
                throw new Avviso('Questo avviso non c\'è più: ricarica la pagina.', 404);
            }
            if ($azione === 'togli') {
                unset($l[$i]);
            } else {
                $l[$i] = array_merge($l[$i], ['risolto' => $ora, 'aggiornato' => $ora, 'chi' => $chi, 'testo' => $testo]);
            }
            return array_values($l);
        });
        return;
    }
    $tipo = $d['tipo'] ?? '';
    if (!in_array($tipo, TIPI_AVVISO, true)) {
        throw new Avviso('Scegli che avviso è.');
    }
    $titolo = pulisci_riga($d['titolo'] ?? '', 90);
    if ($titolo === '') {
        throw new Avviso('Scrivi in poche parole cosa succede.');
    }
    $dal = momento_avviso($d['dal'] ?? '', 'Da quando') ?: $ora;
    $al = momento_avviso($d['al'] ?? '', 'Fino a quando');
    if ($tipo === 'guasto' && $dal > $ora) {
        throw new Avviso('Un guasto non può cominciare nel futuro. Se è un lavoro previsto, scegli «Manutenzione».');
    }
    if ($tipo === 'manutenzione' && $al === '') {
        throw new Avviso('Scrivi quando finisce: a quell\'ora l\'avviso si spegne da solo.');
    }
    if ($al !== '' && $al <= $dal) {
        throw new Avviso('L\'avviso finisce prima di cominciare: controlla gli orari.');
    }
    if ($al !== '' && $al <= $ora) {
        throw new Avviso('L\'ora di fine è già passata.');
    }
    $servizi = is_array($d['servizi'] ?? null) ? array_values(array_intersect(array_keys(SERVIZI_AVVISO), array_filter($d['servizi'], 'is_string'))) : [];
    $nuovo = ['tipo' => $tipo, 'titolo' => $titolo, 'testo' => pulisci_testo($d['testo'] ?? '', 600), 'dove' => pulisci_riga($d['dove'] ?? '', 80), 'servizi' => $servizi, 'dal' => $dal, 'al' => $al, 'aggiornato' => $ora, 'risolto' => '', 'chi' => $chi];
    cambia_avvisi(function (array $l) use ($id, $nuovo, $ora) {
        if ($id !== '') {
            $i = array_search($id, array_column($l, 'id'), true);
            if ($i === false) {
                throw new Avviso('Questo avviso non c\'è più: ricarica la pagina.', 404);
            }
            unset($l[$i]);
        }
        $accesi = array_filter($l, function ($a) use ($ora) { return stato_avviso($a, $ora) !== 'finito'; });
        if (count($accesi) >= AVVISI_ACCESI) {
            throw new Avviso('Ci sono già ' . AVVISI_ACCESI . ' avvisi accesi: togline uno.');
        }
        array_unshift($l, ['id' => $id !== '' ? $id : bin2hex(random_bytes(4))] + $nuovo);
        return array_values($l);
    });
}
