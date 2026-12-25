<?php
/*
 * Gli avvisi accesi nel pannello (guasti, manutenzioni), per la barra in cima alle pagine e per Assistenza.
 * Con il pannello spento o il database fermo risponde vuoto: il sito non mostra niente, nemmeno «nessun guasto».
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=60');
header('X-Robots-Tag: noindex');
$o = [];
if (is_file(__DIR__ . '/lib/dati.php')) {
    try {
        require __DIR__ . '/lib/pannello/base.php';
        require __DIR__ . '/lib/pannello/avvisi.php';
        $o = db() ? ['ora' => ora_avviso(), 'avvisi' => avvisi_pubblici()] : [];
    } catch (Throwable $e) {
        error_log('Idealogy: avvisi non letti (' . get_class($e) . ').');
    }
}
echo json_encode($o ?: new stdClass(), JSON_UNESCAPED_UNICODE);
