<?php
/*
 * Posta con nome utente e password (facoltativa).
 * Senza questo file i moduli partono con il programma di posta del server, che di solito basta.
 * Se le email non arrivano o finiscono nello spam:
 *   1. copia questo file nella stessa cartella con il nome posta.php
 *   2. scrivi la password della casella
 * Il file posta.php non va su GitHub e dal browser non si apre.
 */
return [
    'server' => 'mail.idealogy.it',
    'porta' => 465,
    'utente' => 'info@idealogy.it',
    'password' => '',
    'mittente' => 'info@idealogy.it',
];
