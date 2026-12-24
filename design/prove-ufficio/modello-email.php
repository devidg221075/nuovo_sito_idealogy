<?php
/*
 * Crea modello-email.html: l'email per Idealogy fatta con lo stesso codice di quelle vere (lib/email-moduli.php), con dei segnaposto al posto dei dati.
 * La prova li riempie nel browser: quello che si vede è quello che arriverebbe a info@idealogy.it. Uso: php design/prove-ufficio/modello-email.php
 */
declare(strict_types=1);
$sito = dirname(__DIR__, 2);
require $sito . '/lib/email-moduli.php';

list($html) = email_interna([
    'oggetto' => '§oggetto§', 'quando' => '§quando§', 'tipo' => 'Un ufficio costruito sul sito', 'nome' => '§nome§', 'prima' => '§prima§', 'frase' => ['§frase§', '§profilo§'],
    'telefono' => '0000000000', 'email' => 'email@esempio.it', 'oggetto_risposta' => 'Il tuo ufficio', 'avviso' => ['5', 'Da ricontattare entro 5 giorni lavorativi', 'È il tempo che promettiamo sul sito.', false],
    'messaggio' => '§note§',
    'dati' => ['Persone' => '§persone§', 'Telefoni' => '§telefoni§', 'Altre sedi' => '§sedi§', 'Ha scelto' => '§serve§', 'Non ha scelto' => '§niente§', 'Comune' => '§comune§', 'Azienda' => '§azienda§', 'Telefono' => '§telefono§', 'Email' => '§email§'],
    'coda' => 'Arrivata da «Costruisci il tuo ufficio» di idealogy.it. Informativa privacy accettata il §quando§. Se rispondi a questa email, la risposta va direttamente a §prima§.',
]);
preg_match('~<style[^>]*>(.*?)</style>~s', $html, $stile);
preg_match('~<body[^>]*>(.*)</body>~s', $html, $corpo);
$logo = is_file("$sito/assets/logo-email.png") ? "$sito/assets/logo-email.png" : trim((string) shell_exec('find ' . escapeshellarg($sito) . ' -name logo-email.png -not -path "*/pacchetto/*" | head -1'));
if ($logo === '' || !$corpo) {
    fwrite(STDERR, "Manca logo-email.png o il corpo dell'email\n");
    exit(1);
}
$pezzo = str_replace('cid:logo', 'data:image/png;base64,' . base64_encode((string) file_get_contents($logo)), '<style>' . ($stile[1] ?? '') . '</style>' . $corpo[1]);
file_put_contents(__DIR__ . '/modello-email.html', $pezzo . "\n");
echo 'modello-email.html: ', strlen($pezzo), " byte\n";
