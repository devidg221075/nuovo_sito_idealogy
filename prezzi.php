<?php
/*
 * I prezzi accesi nel pannello, per le pagine che ne hanno (data-prezzo). Se non ce ne sono, o il pannello non c'è, risponde vuoto e le pagine dicono «su richiesta».
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=60');
header('X-Robots-Tag: noindex');
$o = [];
if (is_file(__DIR__ . '/lib/dati.php')) {
    try {
        require __DIR__ . '/lib/pannello/base.php';
        require __DIR__ . '/lib/pannello/prezzi.php';
        $o = db() ? prezzi_pubblici() : [];
    } catch (Throwable $e) {
        error_log('Idealogy: prezzi non letti (' . get_class($e) . ').');
    }
}
echo json_encode($o ?: new stdClass(), JSON_UNESCAPED_UNICODE);
