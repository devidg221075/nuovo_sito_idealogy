<?php
/*
 * I modelli degli apparati Wi-Fi che montiamo. Si leggono solo nell'email che arriva a Idealogy e nel pannello, dopo l'accesso:
 * nelle pagine del sito, nei file .js e nelle email ai clienti si scrive soltanto «da interni», «potenziato» e «da esterni».
 * Se cambia un modello si cambia qui; le coperture usate per la stima stanno in wifi-aziendale/calcolo.js.
 */
declare(strict_types=1);

const APPARATI_WIFI = ['lite' => 'U7 Lite', 'lr' => 'U7 Long Range', 'fuori' => 'U7 Outdoor'];
