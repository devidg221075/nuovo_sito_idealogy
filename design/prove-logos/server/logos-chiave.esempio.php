<?php
/**
 * Accende Idealogylogòs dal vivo. Copia questo file in lib/logos-chiave.php SUL SERVER, mai su GitHub, e metti la chiave vera.
 * La chiave si crea su platform.claude.com (Claude Console). Lì imposta anche il limite di spesa del mese: è la seconda sicura.
 */
return [
    'acceso' => true,
    'chiave' => 'sk-ant-…',
    'modello' => 'claude-opus-5-6',   // oppure claude-sonnet-5-6, claude-haiku-5-5
    'tetto_mese' => 20.0,             // dollari al mese; arrivati lì la pagina dice di chiamare
];
