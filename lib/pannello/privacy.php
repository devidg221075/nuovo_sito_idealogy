<?php
/*
 * Pannello Idealogy: privacy e dati. Per quanto si tengono le richieste, i dati di una persona (copia e cancellazione),
 * le cose da fare con la loro data e il registro di quello che è stato fatto. Le schede (trattamenti, fornitori, incidenti,
 * NIS2, intelligenza artificiale, formazione) stanno in schede.php.
 *
 * Il registro serve a dimostrare cosa si fa: non contiene mai nomi, email o telefoni dei clienti.
 */

require_once __DIR__ . '/schede.php';

// Per quanto si tengono i dati: il minimo che serve, deciso da Idealogy il 29 dicembre 2026. Si cambia dal pannello, solo tra queste scelte.
// L'informativa privacy promette al massimo 90 giorni per le richieste, 30 per lo spam e 25 mesi per i totali: per superarli va cambiata prima quella pagina.
const TEMPI = [
    'richieste' => ['di_serie' => GIORNI_CONSERVAZIONE, 'unita' => 'giorni', 'scelte' => [7, 15, GIORNI_CONSERVAZIONE]],
    'aperte' => ['di_serie' => 60, 'unita' => 'giorni', 'scelte' => [30, 60]],
    'spam' => ['di_serie' => 7, 'unita' => 'giorni', 'scelte' => [7, 15, 30]],
    'totali' => ['di_serie' => 25, 'unita' => 'mesi', 'scelte' => [13, 25]],
    'registro' => ['di_serie' => 24, 'unita' => 'mesi', 'scelte' => [24, 36, 60]],
];
const GIORNI_AVVISO = 10;               // un'email quando mancano 10 giorni, poi una a settimana finché non è fatta
const DIRITTI = ['accesso' => 'vuole una copia dei suoi dati', 'cancellazione' => 'vuole la cancellazione', 'correzione' => 'vuole correggere i suoi dati', 'opposizione' => 'si oppone all\'uso dei suoi dati', 'altro' => 'chiede altro sui suoi dati'];

// Le cose che il pannello non può fare da solo. mesi: ogni quanto; prima: la prima volta; apre: si fa ogni anno, da quel giorno alla scadenza;
// nis2: compare solo in quelle situazioni
const MANUTENZIONI = [
    'casella' => ['nome' => 'Casella info@idealogy.it', 'come' => 'Cancella le email arrivate dal sito più vecchie di {giorni} giorni, anche dal cestino, tranne quelle legate a un contratto o a una trattativa aperta. Il pannello si pulisce da solo, la casella no.', 'mesi' => 1, 'prima' => '2027-01-31'],
    'registri' => ['nome' => 'Registri del server e copie di sicurezza', 'come' => 'Chiedi a chi segue il server di non tenerli oltre 30 giorni, e fattelo scrivere. E provate a recuperare una copia: una copia mai provata non vale.', 'mesi' => 12, 'prima' => '2027-01-31'],
    'fornitori' => ['nome' => 'Accordi con chi tratta dati per voi', 'come' => 'Con ognuno serve un accordo scritto (articolo 28 del GDPR). L\'elenco è in «Fornitori».', 'mesi' => 12, 'prima' => '2027-01-31', 'link' => '#/privacy?a=fornitori'],
    'trattamenti' => ['nome' => 'Registro dei trattamenti', 'come' => 'L\'elenco dei dati che usate, perché e per quanto tempo (articolo 30 del GDPR). Le bozze sono già in «Trattamenti»: controllale.', 'mesi' => 12, 'prima' => '2027-01-31', 'link' => '#/privacy?a=trattamenti'],
    'traffico' => ['nome' => 'Dati di traffico di telefono e Internet', 'come' => 'La legge dice per quanto si tengono (articolo 132 del Codice privacy). Chiedi ai fornitori chi li conserva: voi o loro?', 'mesi' => 12, 'prima' => '2027-01-31'],
    'dpo' => ['nome' => 'Responsabile della protezione dei dati (DPO)', 'come' => 'Il Garante mette le telecomunicazioni tra i settori dove di solito serve. Chiedi al consulente se vale anche per voi.', 'mesi' => 12, 'prima' => '2027-01-31'],
    'nis2' => ['nome' => 'NIS2, registrazione ad ACN', 'come' => 'Prima chiedi al consulente se vi riguarda: per ACN contano la registrazione dei domini e l\'assistenza tecnica. Chi rientra si registra, o aggiorna, dal 1° gennaio al 28 febbraio.', 'mesi' => 12, 'prima' => '2027-02-28', 'apre' => '01-01', 'nis2' => ['boh', 'attesa', 'si'], 'link' => '#/privacy?a=nis2'],
    'nis2dati' => ['nome' => 'NIS2, aggiornamento dei dati su ACN', 'come' => 'Indirizzi IP, domini, amministratori, punto di contatto e sostituto. Si fa dal 15 aprile al 31 maggio.', 'mesi' => 12, 'prima' => '2027-05-31', 'apre' => '04-15', 'nis2' => ['si'], 'link' => '#/privacy?a=nis2'],
    'ia' => ['nome' => 'Strumenti di intelligenza artificiale', 'come' => 'L\'elenco è ancora quello giusto? Chi ci parla viene avvisato?', 'mesi' => 6, 'prima' => '2027-01-31', 'link' => '#/privacy?a=ia'],
    'formazione' => ['nome' => 'Formazione di chi lavora con voi', 'come' => 'Privacy, sicurezza e intelligenza artificiale. Segna chi l\'ha fatta e quando.', 'mesi' => 12, 'prima' => '2027-03-31', 'link' => '#/privacy?a=registro'],
    'accessi' => ['nome' => 'Chi può entrare nel pannello', 'come' => 'Togli l\'accesso a chi non lavora più con voi.', 'mesi' => 6, 'prima' => '2027-06-30', 'link' => '#/impostazioni?a=persone'],
    'pagine' => ['nome' => 'Pagine Privacy e Cookie', 'come' => 'Rileggile: dicono ancora quello che fate? E le regole sono cambiate?', 'mesi' => 6, 'prima' => '2027-06-30', 'link' => '../privacy/'],
];

function tempo(string $cosa): int
{
    $t = impostazione('tempi', []);
    $n = is_array($t) ? ($t[$cosa] ?? 0) : 0;
    return in_array($n, TEMPI[$cosa]['scelte'], true) ? $n : TEMPI[$cosa]['di_serie'];
}

// Il giorno in cui una richiesta si cancella da sola. Il conto riparte ogni volta che ci si lavora: una risposta, una nota, una riapertura.
function cancellazione(array $r): string
{
    $cosa = ['aperta' => 'aperte', 'spam' => 'spam'][$r['stato']] ?? 'richieste';
    return date('Y-m-d', strtotime(chiedi('SELECT ' . ULTIMA . ' FROM {richieste} r WHERE r.id = ?', [(int) $r['id']])->fetchColumn() . ' +' . tempo($cosa) . ' days'));
}

// Un mese dopo il 31 gennaio è il 28 febbraio, non il 3 marzo
function piu_mesi(string $giorno, int $mesi): string
{
    list($a, $m, $g) = array_map('intval', explode('-', substr($giorno, 0, 10)));
    $m += $mesi - 1;
    $a += intdiv($m, 12);
    $m = $m % 12 + 1;
    return sprintf('%04d-%02d-%02d', $a, $m, min($g, (int) date('t', mktime(12, 0, 0, $m, 1, $a))));
}

function giorni_fino(string $giorno): int
{
    return (int) round((strtotime($giorno . ' 12:00') - strtotime(date('Y-m-d') . ' 12:00')) / 86400);
}

/* ---------- Registro ---------- */

function segna_registro(string $cosa, int $utente = 0): void
{
    chiedi("INSERT INTO {registro} (quando, utente, tipo, testo) VALUES (?, ?, 'fatto', ?)", [adesso(), $utente ?: null, mb_substr($cosa, 0, 400)]);
}

/* ---------- Pulizia: ogni giorno, con la prima visita ---------- */

function limite(string $cosa, int $quanto, string $da = ''): string
{
    return date('Y-m-d H:i:s', strtotime(($da !== '' ? $da : adesso()) . " -$quanto " . (TEMPI[$cosa]['unita'] === 'giorni' ? 'days' : 'months')));
}

// L'ultima volta che qualcuno ha lavorato a una richiesta
const ULTIMA = 'GREATEST(r.arrivata, COALESCE(r.risolta, r.arrivata), COALESCE((SELECT MAX(d.quando) FROM {diario} d WHERE d.richiesta = r.id), r.arrivata))';
// Che cosa è scaduto. Anche una richiesta mai chiusa, dopo il suo tempo, si cancella: prima lo dicono i promemoria. Chi aspetta una risposta sui suoi dati resta.
const SCADUTI = [
    'richieste' => "{richieste} r WHERE r.stato IN ('risposta', 'chiusa') AND " . ULTIMA . ' < ?',
    'aperte' => "{richieste} r WHERE r.stato = 'aperta' AND " . ULTIMA . ' < ?',
    'spam' => "{richieste} r WHERE r.stato = 'spam' AND " . ULTIMA . ' < ?',
    'totali' => '{conteggi} WHERE giorno < ?',
    'registro' => "{registro} WHERE quando < ? AND (tipo <> 'diritto' OR fatto IS NOT NULL)",
];

function quanti_scaduti(string $cosa, int $quanto, string $da = ''): int
{
    return numero_db('SELECT COUNT(' . ($cosa === 'totali' ? 'DISTINCT giorno' : '*') . ') FROM ' . SCADUTI[$cosa], [limite($cosa, $quanto, $da)]);
}

function togli_richieste_scadute(string $cosa): int
{
    $tolte = 0;
    do {
        $r = chiedi('SELECT id FROM ' . SCADUTI[$cosa] . ' LIMIT 100', [limite($cosa, tempo($cosa))])->fetchAll();
        foreach ($r as $x) {
            elimina_richiesta((int) $x['id']);
            $tolte++;
        }
    } while (count($r) === 100 && $tolte < 2000);
    return $tolte;
}

function pulizia(int $utente = 0): int
{
    tabelle_pronte();
    $tolte = togli_richieste_scadute('richieste');
    $ferme = togli_richieste_scadute('aperte');
    $spam = togli_richieste_scadute('spam');
    foreach (['totali', 'registro'] as $cosa) {
        chiedi('DELETE FROM ' . SCADUTI[$cosa], [limite($cosa, tempo($cosa))]);
    }
    chiedi('DELETE FROM {oggi} WHERE giorno < ?', [date('Y-m-d')]);
    chiedi('DELETE FROM {accessi} WHERE scade < ?', [adesso()]);
    chiedi('DELETE FROM {tentativi} WHERE quando < ?', [date('Y-m-d H:i:s', time() - 86400)]);
    if (function_exists('cartella_codici')) {
        cartella_codici();   // toglie i codici dei moduli più vecchi di un giorno, anche se nessuno scrive
    }
    if ($tolte) {
        segna_registro(($tolte === 1 ? 'Cancellata una richiesta finita' : "Cancellate $tolte richieste finite") . ' da più di ' . tempo('richieste') . ' giorni.', $utente);
    }
    if ($ferme) {
        segna_registro(($ferme === 1 ? 'Cancellata una richiesta mai chiusa, ferma' : "Cancellate $ferme richieste mai chiuse, ferme") . ' da più di ' . tempo('aperte') . ' giorni.', $utente);
    }
    if ($spam) {
        segna_registro(($spam === 1 ? 'Cancellato un messaggio di spam' : "Cancellati $spam messaggi di spam") . ' da più di ' . tempo('spam') . ' giorni.', $utente);
    }
    salva_impostazione('pulita', ['quando' => adesso(), 'tolte' => $tolte + $ferme + $spam]);
    return $tolte + $ferme + $spam;
}

/* ---------- Da fare, con la data ---------- */

function manutenzioni(): array
{
    $stato = impostazione('manutenzioni', []);
    $nis2 = situazione_nis2();
    $o = [];
    foreach (MANUTENZIONI as $k => $m) {
        $s = is_array($stato[$k] ?? null) ? $stato[$k] : [];
        $scade = $s['scade'] ?? $m['prima'];
        if (isset($m['nis2']) && !in_array($nis2['stato'], $m['nis2'], true)) {
            continue;
        }
        $o[] = ['id' => $k, 'nome' => $m['nome'], 'come' => str_replace('{giorni}', (string) tempo('richieste'), $m['come']), 'link' => $m['link'] ?? '', 'fisso' => isset($m['apre']), 'apre' => isset($m['apre']) ? substr($scade, 0, 5) . $m['apre'] : '',
            'mesi' => (int) ($s['mesi'] ?? $m['mesi']), 'scade' => $scade, 'giorni' => giorni_fino($scade), 'fatto' => $s['fatto'] ?? null];
    }
    return $o;
}

function diritti_aperti(): array
{
    return array_map(function ($r) {
        $cosa = DIRITTI[$r['cosa']] ?? DIRITTI['altro'];
        return ['id' => (int) $r['id'], 'nome' => 'Una persona ' . $cosa, 'arrivata' => substr($r['quando'], 0, 10), 'scade' => $r['scade'], 'giorni' => giorni_fino($r['scade'])];
    }, chiedi("SELECT * FROM {registro} WHERE tipo = 'diritto' AND fatto IS NULL ORDER BY scade")->fetchAll());
}

function cambia_manutenzione(string $id, array $cambia): void
{
    if (!isset(MANUTENZIONI[$id])) {
        throw new Avviso('Questa voce non c\'è più.', 404);
    }
    $stato = impostazione('manutenzioni', []);
    $stato = is_array($stato) ? $stato : [];
    $stato[$id] = $cambia + (is_array($stato[$id] ?? null) ? $stato[$id] : []);
    salva_impostazione('manutenzioni', $stato);
}

function manutenzione_fatta(string $id, int $utente): void
{
    $m = array_values(array_filter(manutenzioni(), function ($x) use ($id) { return $x['id'] === $id; }))[0] ?? null;
    if (!$m) {
        throw new Avviso('Questa voce non c\'è più.', 404);
    }
    $oggi = date('Y-m-d');
    if ($m['fisso'] && $m['apre'] > date('Y-m-d')) {
        throw new Avviso('È presto: si fa dal ' . data_italiana($m['apre']) . '.');
    }
    // Giorno fisso: vale per la scadenza in corso, la prossima è un anno dopo
    $scade = $m['fisso'] ? piu_mesi($m['scade'], 12) : piu_mesi($oggi, $m['mesi']);
    while ($scade <= $oggi) {
        $scade = piu_mesi($scade, 12);
    }
    cambia_manutenzione($id, ['fatto' => $oggi, 'scade' => $scade]);
    segna_registro($m['nome'] . ': fatto.', $utente);
}

function manutenzione_ogni(string $id, int $mesi): void
{
    if (!in_array($mesi, [1, 3, 6, 12], true) || isset(MANUTENZIONI[$id]['apre'])) {
        throw new Avviso('Scegli ogni quanto dall\'elenco.');
    }
    $fatto = impostazione('manutenzioni', [])[$id]['fatto'] ?? null;
    cambia_manutenzione($id, ['mesi' => $mesi] + ($fatto ? ['scade' => piu_mesi($fatto, $mesi)] : []));
}

// Il GDPR dà un mese dal giorno in cui la richiesta arriva (articolo 12)
function segna_diritto(string $cosa, string $arrivata, int $utente): void
{
    if (!isset(DIRITTI[$cosa])) {
        throw new Avviso('Scegli che cosa chiede.');
    }
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $arrivata, $m) || !checkdate((int) $m[2], (int) $m[3], (int) $m[1]) || $arrivata > date('Y-m-d') || $arrivata < date('Y-m-d', strtotime('-1 year'))) {
        throw new Avviso('Controlla il giorno in cui è arrivata.');
    }
    chiedi("INSERT INTO {registro} (quando, utente, tipo, cosa, testo, scade) VALUES (?, ?, 'diritto', ?, ?, ?)",
        [$arrivata . ' ' . date('H:i:s'), $utente, $cosa, 'Arrivata una richiesta: una persona ' . DIRITTI[$cosa] . '.', piu_mesi($arrivata, 1)]);
}

function diritto_fatto(int $id, int $utente): void
{
    $r = riga_db("SELECT * FROM {registro} WHERE id = ? AND tipo = 'diritto' AND fatto IS NULL", [$id]);
    if (!$r) {
        throw new Avviso('Questa richiesta è già segnata come fatta.', 404);
    }
    chiedi('UPDATE {registro} SET fatto = ? WHERE id = ?', [adesso(), $id]);
    segna_registro('Risposto alla richiesta arrivata il ' . date('d/m/Y', strtotime($r['quando'])) . ': una persona ' . (DIRITTI[$r['cosa']] ?? DIRITTI['altro']) . '.', $utente);
}

// Le misure di sicurezza NIS2 hanno la data che scrive ACN: conta solo se non sono tutte fatte
function scadenze_nis2(): array
{
    $s = situazione_nis2();
    $fatte = count(array_filter($s['misure'], function ($m) { return $m['punto'] === 'si'; }));
    if ($s['stato'] !== 'si' || $s['entro'] === '' || $fatte === count(MISURE_NIS2)) {
        return [];
    }
    return [['nome' => 'NIS2, misure di sicurezza (' . $fatte . ' su ' . count(MISURE_NIS2) . ')', 'scade' => $s['entro'], 'giorni' => giorni_fino($s['entro'])]];
}

// Il numero accanto a «Privacy e dati» nel menù: scadenze vicine e incidenti aperti
function da_fare_privacy(): array
{
    tabelle_pronte();
    $aperti = count(incidenti(true));
    $vicine = array_filter(array_merge(diritti_aperti(), manutenzioni(), scadenze_nis2()), function ($x) { return $x['giorni'] <= GIORNI_AVVISO; });
    return ['n' => $aperti + count($vicine), 'urgente' => $aperti > 0 || count(array_filter($vicine, function ($x) { return $x['giorni'] < 0; })) > 0];
}

// Vero se non c'è niente da mandare o se è partita
function avvisa_scadenze(): bool
{
    require_once __DIR__ . '/email.php';
    tabelle_pronte();
    $detta = (string) impostazione('scadenze_email', '');
    $aperti = incidenti(true);
    if ($detta !== '' && giorni_fino($detta) > ($aperti ? -1 : -7)) {
        return true;   // una a settimana; con un incidente aperto ogni giorno
    }
    $righe = [];
    foreach ($aperti as $x) {
        $p = $x['prossimo'];
        $righe[] = [-1000, [indirizzo_sito() . 'pannello/#/privacy?a=incidenti', 'Incidente aperto' . ($p ? ': ' . $p['nome'] : ''), $p ? 'Entro il ' . quando_italiano($p['entro']) : 'I passi sono fatti: chiudilo', true]];
    }
    foreach (array_merge(diritti_aperti(), manutenzioni(), scadenze_nis2()) as $x) {
        if ($x['giorni'] <= GIORNI_AVVISO) {
            $n = $x['giorni'];
            $quando = $n < 0 ? 'Andava fatto entro il ' . date('d/m/Y', strtotime($x['scade'])) : ($n === 0 ? 'Entro oggi' : 'Entro il ' . date('d/m/Y', strtotime($x['scade'])));
            $righe[] = [$n, [indirizzo_sito() . 'pannello/#/privacy', $x['nome'], $quando, $n <= 0]];
        }
    }
    if (!$righe) {
        return true;
    }
    usort($righe, function ($a, $b) { return $a[0] <=> $b[0]; });
    $una = count($righe) === 1;
    $ok = false;
    $chi = chiedi("SELECT email FROM {utenti} WHERE attivo = 1 AND promemoria = 1 AND ruolo = 'amministratore' AND password <> ''")->fetchAll();
    foreach ($chi as $u) {
        $ok = email_pannello($u['email'], 'Privacy e dati: ' . ($una ? 'una cosa da fare' : count($righe) . ' cose da fare'), [
            'titolo' => $una ? 'C\'è una cosa da fare sui dati.' : 'Ci sono ' . count($righe) . ' cose da fare sui dati.',
            'testo' => 'Quando l\'hai fatta, segnala nel pannello: resta scritta nel registro con la data.',
            'righe' => array_column($righe, 1),
            'pulsante' => [indirizzo_sito() . 'pannello/#/privacy', 'Apri Privacy e dati'],
            'nota' => $aperti ? 'Finché c\'è un incidente aperto questa email arriva ogni giorno.' : 'Questa email arriva quando mancano ' . GIORNI_AVVISO . ' giorni e poi una volta a settimana, finché non segni «Fatto».',
        ]) || $ok;
    }
    if ($ok) {
        salva_impostazione('scadenze_email', date('Y-m-d'));
    }
    return $ok || !$chi;
}

/* ---------- La pagina ---------- */

function cambia_tempo(string $cosa, int $quanto, int $utente): void
{
    if (!isset(TEMPI[$cosa]) || !in_array($quanto, TEMPI[$cosa]['scelte'], true)) {
        throw new Avviso('Scegli un tempo dall\'elenco.');
    }
    if ($quanto !== tempo($cosa)) {
        $t = impostazione('tempi', []);
        salva_impostazione('tempi', [$cosa => $quanto] + (is_array($t) ? $t : []));
        $nomi = ['richieste' => 'Richieste finite', 'aperte' => 'Richieste rimaste aperte', 'spam' => 'Messaggi di spam', 'totali' => 'Totali delle visite', 'registro' => 'Registro'];
        segna_registro("{$nomi[$cosa]}: adesso si tengono $quanto " . TEMPI[$cosa]['unita'] . '.', $utente);
    }
    pulizia($utente);
}

function stato_privacy(): array
{
    prepara_schede();
    $fra = function (string $cosa, int $giorni): int { return quanti_scaduti($cosa, tempo($cosa), date('Y-m-d H:i:s', strtotime("+$giorni days"))); };
    $tempi = [];
    foreach (TEMPI as $k => $t) {
        $via = [];
        foreach ($t['scelte'] as $n) {
            $via[] = [$n, quanti_scaduti($k, $n)];   // quante cose si cancellerebbero subito scegliendo questo tempo
        }
        $tempi[$k] = ['ora' => tempo($k), 'unita' => $t['unita'], 'scelte' => $via];
    }
    return [
        'tempi' => $tempi, 'prossime' => $fra('richieste', 7) + $fra('aperte', 7) + $fra('spam', 7),
        'aperte' => $fra('aperte', GIORNI_AVVISO), 'richieste' => numero_db('SELECT COUNT(*) FROM {richieste}'),
        'pulita' => impostazione('pulita'), 'diritti' => diritti_aperti(), 'manutenzioni' => manutenzioni(), 'tipi' => DIRITTI,
        'campi' => CAMPI, 'scelte' => SCELTE, 'schede' => array_combine(array_keys(NOMI_SCHEDE), array_map('schede', array_keys(NOMI_SCHEDE))), 'incidenti' => incidenti(), 'ora' => adesso(),
        'nis2' => situazione_nis2() + ['stati' => STATI_NIS2, 'elenco' => MISURE_NIS2, 'scadenze' => scadenze_nis2()], 'badge' => da_fare_privacy(),
        'registro' => chiedi("SELECT r.quando, r.testo, u.nome AS chi FROM {registro} r LEFT JOIN {utenti} u ON u.id = r.utente ORDER BY r.quando DESC, r.id DESC LIMIT 1000")->fetchAll(),
    ];
}

/* ---------- I dati di una persona ---------- */

// Le ultime 9 cifre: così +39, 0039 e gli spazi non contano
function cifre_telefono(string $t): string
{
    return substr(preg_replace('/\D/', '', $t) ?? '', -9);
}

// Tutte le richieste con quell'email o quel telefono, anche se scritti dentro il messaggio o negli altri dati
function richieste_di(string $cerca): array
{
    $cerca = mb_strtolower(trim($cerca));
    $righe = [];
    if (filter_var($cerca, FILTER_VALIDATE_EMAIL)) {
        $come = '%' . addcslashes($cerca, '%_\\') . '%';
        $righe = chiedi("SELECT * FROM {richieste} r WHERE email = ? OR CONCAT_WS(' ', oggetto, messaggio, dati) LIKE ? OR EXISTS (SELECT 1 FROM {diario} d WHERE d.richiesta = r.id AND CONCAT_WS(' ', d.oggetto, d.testo) LIKE ?) ORDER BY arrivata DESC", [$cerca, $come, $come])->fetchAll();
    } elseif (preg_match('/^[+\d\s().\/-]+$/', $cerca) && strlen(preg_replace('/\D/', '', $cerca) ?? '') >= 6) {
        $c = cifre_telefono($cerca);
        foreach (chiedi("SELECT * FROM {richieste} ORDER BY arrivata DESC") as $r) {
            $testi = preg_replace('/[^\d]+(?=\d)/', '', $r['telefono']) . '|' . preg_replace('/(?<=\d)[\s.\/-]+(?=\d)/', '', $r['messaggio'] . ' | ' . $r['dati']);
            if (cifre_telefono($r['telefono']) === $c || strpos($testi, $c) !== false) {
                $righe[] = $r;
            }
        }
    } else {
        throw new Avviso('Scrivi l\'email o il telefono che ha lasciato.');
    }
    return $righe;
}

function persona_trovata(string $cerca): array
{
    $email = mb_strtolower(trim($cerca));
    return array_map(function ($r) use ($email) {
        return riga_elenco($r) + ['email' => $r['email'], 'telefono' => $r['telefono'], 'sua' => mb_strtolower($r['email']) === $email || ($r['telefono'] !== '' && cifre_telefono($r['telefono']) === cifre_telefono($email) && strpos($email, '@') === false)];
    }, richieste_di($cerca));
}

// Solo tra quelle trovate: un numero scritto a mano non porta alla richiesta di un altro
function richieste_scelte(string $cerca, $scelte): array
{
    $scelte = array_map('intval', is_array($scelte) ? $scelte : []);
    $r = array_values(array_filter(richieste_di($cerca), function ($x) use ($scelte) { return in_array((int) $x['id'], $scelte, true); }));
    if (!$r) {
        throw new Avviso('Scegli almeno una richiesta.');
    }
    return $r;
}

function copia_persona(string $cerca, $scelte, int $utente): string
{
    $nomi = ['risposta' => 'Risposta di Idealogy', 'nota' => 'Appunto', 'telefono' => 'Telefonata', 'chiudi' => 'Chiusa', 'spam' => 'Segnata come spam', 'riapri' => 'Riaperta'];
    $o = "DATI PERSONALI CONSERVATI DA IDEALOGY S.R.L.\nCopia preparata il " . date('d/m/Y') . ' alle ' . date('H:i') . "\nTitolare: Idealogy S.r.l., Via XXV Aprile 12, 52100 Arezzo, info@idealogy.it\n"
        . "Perché li usiamo, per quanto tempo e quali diritti hai: " . indirizzo_sito() . "privacy/\n";
    $r = richieste_scelte($cerca, $scelte);
    foreach ($r as $i => $x) {
        $o .= "\n" . str_repeat('=', 60) . "\nRICHIESTA " . ($i + 1) . ' DI ' . count($r) . "\n" . str_repeat('=', 60) . "\n";
        $voci = ['Arrivata' => date('d/m/Y H:i', strtotime($x['arrivata'])), 'Da' => MODULI_PANNELLO[$x['modulo']] ?? $x['modulo'], 'Nome' => $x['nome'], 'Email' => $x['email'], 'Telefono' => $x['telefono'], 'Azienda' => $x['azienda'],
            'Attività' => $x['attivita'], 'Luogo' => $x['luogo'], 'Oggetto' => $x['oggetto']];
        foreach (json_decode((string) $x['dati'], true) ?: [] as $k => $v) {
            $voci += [$k => is_array($v) ? implode(' ', array_filter([$v[0] ?? '', $v[1] ?? ''], 'is_string')) : (string) $v];
        }
        foreach ($voci as $k => $v) {
            if ((string) $v !== '') {
                $o .= "$k: $v\n";
            }
        }
        if ((string) $x['messaggio'] !== '') {
            $o .= "\nMessaggio:\n{$x['messaggio']}\n";
        }
        foreach (chiedi('SELECT quando, tipo, oggetto, testo FROM {diario} WHERE richiesta = ? ORDER BY quando, id', [$x['id']]) as $d) {
            $o .= "\n" . ($nomi[$d['tipo']] ?? 'Annotazione') . ', ' . date('d/m/Y H:i', strtotime($d['quando'])) . ($d['oggetto'] !== '' ? "\nOggetto: {$d['oggetto']}" : '') . ((string) $d['testo'] !== '' ? "\n{$d['testo']}" : '') . "\n";
        }
        $a = array_column(chiedi('SELECT nome FROM {allegati} WHERE richiesta = ? ORDER BY id', [$x['id']])->fetchAll(), 'nome');
        if ($a) {
            $o .= "\nFile conservati con la richiesta: " . implode(', ', $a) . "\n";
        }
    }
    segna_registro('Preparata la copia dei dati di una persona (' . (count($r) === 1 ? 'una richiesta' : count($r) . ' richieste') . ').', $utente);
    return $o;
}

function cancella_persona(string $cerca, $scelte, int $utente): int
{
    $r = richieste_scelte($cerca, $scelte);
    foreach ($r as $x) {
        elimina_richiesta((int) $x['id']);
    }
    segna_registro('Cancellati i dati di una persona (' . (count($r) === 1 ? 'una richiesta' : count($r) . ' richieste') . ').', $utente);
    return count($r);
}
