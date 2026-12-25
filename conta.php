<?php
/*
 * Conta le visite del sito per il pannello: senza cookie, solo totali del giorno (vedi lib/pannello/conteggi.php e l'informativa privacy).
 * Lo chiama assets/sito.js a ogni pagina aperta. Risponde sempre subito e sempre vuoto: se qualcosa non va, chi visita non se ne accorge.
 */
http_response_code(204);
header('Cache-Control: no-store');
$da = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin';
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || $da !== 'same-origin' || !is_file(__DIR__ . '/lib/dati.php') || ($_SERVER['HTTP_SEC_GPC'] ?? '') === '1') {
    exit;
}
$d = json_decode((string) file_get_contents('php://input', false, null, 0, 2000), true);
if (function_exists('fastcgi_finish_request')) {
    fastcgi_finish_request();
}
if (!is_array($d)) {
    exit;
}
try {
    require __DIR__ . '/lib/persona.php';
    require __DIR__ . '/lib/pannello/base.php';
    require __DIR__ . '/lib/pannello/conteggi.php';
    if (db()) {
        conta_visita($d, __DIR__);
        require __DIR__ . '/lib/pannello/richieste.php';
        lavori_del_giorno();
    }
} catch (Throwable $e) {
    error_log('Idealogy: visita non contata (' . get_class($e) . ' in ' . basename($e->getFile()) . ':' . $e->getLine() . ').');
}
