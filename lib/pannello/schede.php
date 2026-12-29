<?php
/*
 * Pannello Idealogy: le schede di «Privacy e dati». Trattamenti (articolo 30 del GDPR), fornitori (articolo 28), incidenti (articolo 33
 * e NIS2), strumenti di intelligenza artificiale, formazione, e la situazione NIS2.
 *
 * Ogni scheda è una riga con i suoi campi in JSON: i campi sono scritti qui una volta sola, il pannello disegna i moduli da questo elenco.
 * Nelle schede non vanno mai nomi o recapiti di clienti. Le bozze iniziali sono da controllare: finché nessuno le conferma restano «Da controllare».
 */

const SCELTE = [
    'si-no' => ['boh' => 'Da capire', 'si' => 'Sì', 'no' => 'No'],
    'dove' => ['boh' => 'Da capire', 'ue' => 'In Italia o nell\'Unione europea', 'fuori' => 'Fuori dall\'Unione europea'],
    'accordo' => ['boh' => 'Da capire', 'si' => 'Sì, firmato', 'no' => 'No, manca', 'serve' => 'Non serve'],
    'genere' => ['visti' => 'Qualcuno ha visto o preso dei dati', 'persi' => 'Dati persi o cancellati', 'cambiati' => 'Dati cambiati da chi non doveva', 'accesso' => 'Qualcuno è entrato in un sistema', 'fermo' => 'Un servizio si è fermato', 'altro' => 'Altro'],
    'rischio' => ['boh' => 'Da valutare', 'basso' => 'Improbabile', 'medio' => 'Possibile', 'alto' => 'Alto'],
    'corso' => ['tutto' => 'Privacy, sicurezza e intelligenza artificiale', 'privacy' => 'Privacy e dati', 'sicurezza' => 'Sicurezza informatica', 'ia' => 'Intelligenza artificiale'],
];

// Un campo: etichetta, tipo (riga, testo, data, ora oppure una scelta qui sopra), nota sotto il campo. Il primo di ogni elenco è obbligatorio.
const CAMPI = [
    'trattamento' => [
        'nome' => ['Che cosa fate con i dati', 'riga', ''],
        'chi' => ['Di chi sono i dati', 'riga', ''],
        'quali' => ['Quali dati', 'testo', ''],
        'perche' => ['Perché vi servono, e cosa ve lo permette', 'testo', 'Un contratto, una legge, il consenso o un vostro interesse legittimo.'],
        'fornitori' => ['Chi li riceve fuori dall\'azienda', 'testo', ''],
        'dove' => ['Dove stanno', 'dove', ''],
        'tempo' => ['Per quanto tempo li tenete', 'testo', ''],
        'sicurezza' => ['Come sono protetti', 'testo', ''],
    ],
    'fornitore' => [
        'nome' => ['Che servizio vi dà', 'riga', ''],
        'ditta' => ['Quale azienda è', 'riga', 'Resta nel pannello: sul sito non compare.'],
        'quali' => ['Quali dati dei vostri clienti tocca', 'testo', ''],
        'dove' => ['Dove stanno quei dati', 'dove', ''],
        'accordo' => ['C\'è l\'accordo scritto sui dati?', 'accordo', 'È quello dell\'articolo 28 del GDPR. Spesso è già tra i documenti del contratto.'],
        'firmato' => ['Da quando', 'data', ''],
        'urgenze' => ['Chi chiamare se c\'è un incidente', 'riga', 'Numero o email dell\'assistenza urgente del fornitore.'],
    ],
    'ia' => [
        'nome' => ['Per che cosa la usate', 'riga', ''],
        'ditta' => ['Quale strumento, e di chi', 'riga', 'Resta nel pannello: sul sito non compare.'],
        'dati' => ['Le date dati di persone?', 'si-no', 'Nomi, telefoni, registrazioni, messaggi di clienti.'],
        'accordo' => ['C\'è l\'accordo scritto sui dati?', 'accordo', 'Serve se lo strumento riceve dati di persone.'],
        'parla' => ['Parla o scrive da sola con le persone?', 'si-no', 'Un assistente al telefono o in chat.'],
        'avviso' => ['Come lo dite a chi ci parla', 'riga', 'Va detto subito, al primo contatto. Per esempio: «Ti risponde un assistente con intelligenza artificiale».'],
        'lavoro' => ['Decide o controlla qualcosa di chi lavora con voi?', 'si-no', 'Assunzioni, turni, compiti, valutazioni.'],
        'controllo' => ['Chi controlla quello che fa', 'riga', ''],
    ],
    'formazione' => [
        'chi' => ['Chi l\'ha seguita', 'riga', ''],
        'corso' => ['Su che cosa', 'corso', ''],
        'quando' => ['Quando', 'data', ''],
        'come' => ['Come', 'riga', 'Un corso, una riunione, una guida letta insieme.'],
    ],
    'incidente' => [
        'accorti' => ['Quando ve ne siete accorti', 'ora', 'Le ore per segnalare partono da qui.'],
        'cosa' => ['Che cosa è successo', 'testo', 'Senza nomi di clienti.'],
        'genere' => ['Che tipo di problema è', 'genere', ''],
        'persone' => ['Ci sono di mezzo dati di persone?', 'si-no', ''],
        'grave' => ['Ha fermato i servizi, o può fare danni seri a qualcuno?', 'si-no', ''],
        'quante' => ['Quante persone riguarda, più o meno', 'riga', ''],
        'rischio' => ['Che rischio c\'è per quelle persone', 'rischio', 'Alto: furto d\'identità, soldi, password, dati delicati.'],
        'effetti' => ['Che conseguenze ha avuto', 'testo', ''],
        'rimedi' => ['Che cosa avete fatto per risolvere e perché non succeda più', 'testo', ''],
    ],
];
const NOMI_SCHEDE = ['trattamento' => 'Trattamenti', 'fornitore' => 'Fornitori', 'ia' => 'Intelligenza artificiale', 'formazione' => 'Formazione'];

// Le dieci misure dell'articolo 24, comma 2, del decreto legislativo 138/2024, in parole semplici
const MISURE_NIS2 = [
    'a' => ['Rischi', 'Sapere quali sistemi contano di più e che cosa può andare storto.'],
    'b' => ['Incidenti', 'Decidere prima chi chiama chi, e come si segnala.'],
    'c' => ['Ripartenza', 'Copie di sicurezza provate davvero, e un piano per ripartire.'],
    'd' => ['Fornitori', 'Sapere quanto sono sicuri, e metterlo nei contratti.'],
    'e' => ['Aggiornamenti', 'Tenere aggiornati programmi e apparati, e chiudere le falle.'],
    'f' => ['Verifiche', 'Controllare ogni tanto che le misure funzionino.'],
    'g' => ['Formazione', 'Insegnare a tutti le regole di base: password, email false, dispositivi.'],
    'h' => ['Cifratura', 'Proteggere i dati quando viaggiano e quando stanno fermi.'],
    'i' => ['Persone e accessi', 'Ognuno entra solo dove gli serve. Elenco aggiornato di computer e apparati.'],
    'l' => ['Doppio accesso', 'Password e codice sul telefono per i sistemi importanti.'],
];
const STATI_NIS2 = ['boh' => 'Da capire', 'attesa' => 'Registrati, aspettiamo ACN', 'si' => 'Dentro: ACN ha confermato', 'no' => 'Non ci riguarda'];

/* ---------- Leggere e salvare ---------- */

function pulisci_scheda(string $tipo, $dati): array
{
    $dati = is_array($dati) ? $dati : [];
    $o = [];
    foreach (CAMPI[$tipo] as $k => $c) {
        $v = $dati[$k] ?? '';
        if ($c[1] === 'riga') {
            $o[$k] = pulisci_riga($v, 200);
        } elseif ($c[1] === 'testo') {
            $o[$k] = pulisci_testo($v, 1500);
        } elseif ($c[1] === 'data' || $c[1] === 'ora') {
            $v = str_replace('T', ' ', pulisci_riga($v, 16));
            $modo = $c[1] === 'data' ? 'Y-m-d' : 'Y-m-d H:i';
            $g = $v === '' ? null : DateTime::createFromFormat($modo, $v);
            if ($v !== '' && (!$g || $g->format($modo) !== $v)) {
                throw new Avviso('Controlla la data in «' . $c[0] . '».');
            }
            $o[$k] = $v;
        } else {
            $scelte = SCELTE[$c[1]];
            $o[$k] = is_string($v) && isset($scelte[$v]) ? $v : (string) array_key_first($scelte);
        }
    }
    return $o;
}

// Che cosa manca in una scheda, in poche parole
function manca_scheda(string $tipo, array $d, bool $vista): array
{
    $o = [];
    if ($tipo === 'fornitore') {
        if ($d['ditta'] === '') {
            $o[] = 'Scrivi quale azienda è';
        }
        if ($d['accordo'] === 'no' || $d['accordo'] === 'boh') {
            $o[] = $d['accordo'] === 'no' ? 'Manca l\'accordo sui dati' : 'Controlla se c\'è l\'accordo sui dati';
        }
    }
    if ($tipo === 'ia') {
        if ($d['dati'] === 'boh' || $d['parla'] === 'boh' || $d['lavoro'] === 'boh') {
            $o[] = 'Rispondi alle domande «Da capire»';
        }
        if ($d['dati'] === 'si' && $d['accordo'] !== 'si') {
            $o[] = 'Riceve dati di persone: serve l\'accordo';
        }
        if ($d['parla'] === 'si' && $d['avviso'] === '') {
            $o[] = 'Scrivi come avvisate chi ci parla';
        }
        if ($d['lavoro'] === 'si') {
            $o[] = 'Avvisa per iscritto chi lavora con voi, e senti il consulente';
        }
        if ($d['controllo'] === '') {
            $o[] = 'Scrivi chi la controlla';
        }
    }
    if ($tipo === 'trattamento' && $d['tempo'] === '') {
        $o[] = 'Scrivi per quanto tempo';
    }
    if (($tipo === 'fornitore' || $tipo === 'trattamento') && $d['dove'] === 'boh') {
        $o[] = 'Da capire dove stanno i dati';
    }
    if (($tipo === 'fornitore' || $tipo === 'trattamento') && $d['dove'] === 'fuori' && !$vista) {
        $o[] = 'Fuori dall\'Unione europea: controlla le garanzie';
    }
    return $o;
}

function schede(string $tipo): array
{
    return array_map(function ($r) use ($tipo) {
        $d = json_decode($r['dati'], true) ?: [];
        $d += array_fill_keys(array_keys(CAMPI[$tipo]), '');
        return ['id' => (int) $r['id'], 'dati' => $d, 'creata' => $r['creata'], 'vista' => $r['vista'], 'aperta' => (bool) $r['aperta'], 'manca' => manca_scheda($tipo, $d, $r['vista'] !== null)];
    }, chiedi('SELECT * FROM {schede} WHERE tipo = ? ORDER BY id', [$tipo])->fetchAll());
}

function scheda(int $id, string $tipo): array
{
    $r = riga_db('SELECT * FROM {schede} WHERE id = ? AND tipo = ?', [$id, $tipo]);
    if (!$r) {
        throw new Avviso('Questa scheda non c\'è più.', 404);
    }
    return $r;
}

function scrivi_scheda(string $tipo, array $dati, ?string $vista, int $utente = 0): int
{
    chiedi('INSERT INTO {schede} (tipo, dati, aperta, creata, vista, utente) VALUES (?, ?, ?, ?, ?, ?)',
        [$tipo, json_encode($dati, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $tipo === 'incidente' ? 1 : 0, adesso(), $vista, $utente ?: null]);
    return ultimo_id();
}

function cambia_scheda(array $c, int $utente): void
{
    $tipo = is_string($c['tipo'] ?? null) ? $c['tipo'] : '';
    if (!isset(NOMI_SCHEDE[$tipo])) {
        throw new Avviso('Scheda non riconosciuta.', 400);
    }
    $id = (int) ($c['id'] ?? 0);
    $azione = (string) ($c['azione'] ?? '');
    $nome = function (array $d) use ($tipo) {
        return NOMI_SCHEDE[$tipo] . ', «' . mb_substr($tipo === 'formazione' ? SCELTE['corso'][$d['corso']] . ' del ' . date('d/m/Y', strtotime($d['quando'])) : $d['nome'], 0, 120) . '»: ';
    };
    if ($azione === 'togli' || $azione === 'confermata') {
        $d = json_decode(scheda($id, $tipo)['dati'], true) ?: [];
        if ($azione === 'togli') {
            chiedi('DELETE FROM {schede} WHERE id = ?', [$id]);
        } else {
            chiedi('UPDATE {schede} SET vista = ?, utente = ? WHERE id = ?', [adesso(), $utente, $id]);
        }
        segna_registro($nome($d) . ($azione === 'togli' ? 'tolta.' : 'controllata, va bene così.'), $utente);
        return;
    }
    $d = pulisci_scheda($tipo, $c['dati'] ?? []);
    $primo = (string) array_key_first(CAMPI[$tipo]);
    if ($d[$primo] === '') {
        throw new Avviso('Manca «' . CAMPI[$tipo][$primo][0] . '».');
    }
    if ($tipo === 'formazione' && ($d['quando'] === '' || $d['quando'] > date('Y-m-d'))) {
        throw new Avviso('Scrivi il giorno in cui è stata fatta.');
    }
    if ($id) {
        scheda($id, $tipo);
        chiedi('UPDATE {schede} SET dati = ?, vista = ?, utente = ? WHERE id = ?', [json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), adesso(), $utente, $id]);
    } else {
        if (numero_db('SELECT COUNT(*) FROM {schede} WHERE tipo = ?', [$tipo]) >= 300) {
            throw new Avviso('Ci sono già 300 schede: togline qualcuna.');
        }
        scrivi_scheda($tipo, $d, adesso(), $utente);
    }
    segna_registro($nome($d) . ($id ? 'aggiornata.' : 'aggiunta.'), $utente);
}

/* ---------- Incidenti ---------- */

// Che cosa va fatto, ed entro quando. Le ore partono da quando ve ne siete accorti.
// 24 ore al Garante: regolamento UE 611/2013, per chi fornisce telefono e Internet. 72 ore: articolo 33 del GDPR. CSIRT Italia: articolo 25 del d.lgs. 138/2024.
function passi_incidente(array $d): array
{
    $t = strtotime($d['accorti']);
    $dopo = function (int $ore) use ($t) { return date('Y-m-d H:i:s', $t + $ore * 3600); };
    $garante = 'https://servizi.gpdp.it/databreach/s/';
    $acn = 'https://www.acn.gov.it/portale/nis';
    $p = [['subito', 'Fermare il problema e salvare le prove', 'Cambia le password e stacca quello che serve, ma non cancellare niente. Chiama il fornitore coinvolto e il consulente.', $dopo(4), '']];
    if ($d['persone'] !== 'no') {
        $p[] = ['garante24', 'Garante: prima segnalazione', '24 ore valgono per chi fornisce telefono e Internet: chiedi al consulente se vale anche per voi. Nel dubbio meglio prima, anche se non si sa ancora tutto.', $dopo(24), $garante];
        $p[] = ['garante72', 'Garante: segnalazione completa', 'Che cosa è successo, quante persone, che rischio, che cosa avete fatto. È il termine del GDPR per tutti.', $dopo(72), $garante];
        if ($d['rischio'] !== 'basso') {
            $p[] = ['persone', 'Avvisare le persone coinvolte', 'Serve se per loro il rischio è alto: che cosa è successo e che cosa possono fare, in parole semplici.', $dopo(72), ''];
        }
    }
    if ($d['grave'] !== 'no' && situazione_nis2()['stato'] !== 'no') {
        $fatta = $d['passi']['csirt72']['quando'] ?? '';
        $p[] = ['csirt24', 'CSIRT Italia: primo avviso', 'Vale per chi rientra nella NIS2: dal portale ACN, con l\'accesso di chi vi rappresenta.', $dopo(24), $acn];
        $p[] = ['csirt72', 'CSIRT Italia: segnalazione', 'Una prima valutazione: quanto è grave e che effetti ha.', $dopo(72), $acn];
        $p[] = ['csirt30', 'CSIRT Italia: relazione finale', 'Entro un mese dalla segnalazione: la causa, gli effetti, le soluzioni.', piu_mesi(substr($fatta ?: $dopo(72), 0, 10), 1) . ' 23:59:00', $acn];
    }
    return array_map(function ($x) use ($d) {
        return ['id' => $x[0], 'nome' => $x[1], 'come' => $x[2], 'entro' => $x[3], 'link' => $x[4]] + ($d['passi'][$x[0]] ?? ['esito' => '', 'quando' => '', 'nota' => '']);
    }, $p);
}

function incidenti(bool $aperti = false): array
{
    $o = [];
    foreach (schede('incidente') as $s) {
        if ($aperti && !$s['aperta']) {
            continue;
        }
        $passi = passi_incidente($s['dati']);
        $restano = array_values(array_filter($passi, function ($p) { return $p['esito'] === ''; }));
        usort($restano, function ($a, $b) { return strcmp($a['entro'], $b['entro']); });
        unset($s['dati']['passi'], $s['manca']);
        $o[] = $s + ['passi' => $passi, 'prossimo' => $restano[0] ?? null];
    }
    usort($o, function ($a, $b) { return [$b['aperta'], $b['dati']['accorti']] <=> [$a['aperta'], $a['dati']['accorti']]; });
    return $o;
}

function salva_incidente(int $id, array $d): void
{
    chiedi('UPDATE {schede} SET dati = ?, vista = ? WHERE id = ?', [json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), adesso(), $id]);
}

function cambia_incidente(array $c, array $io): array
{
    $utente = (int) $io['id'];
    $azione = (string) ($c['azione'] ?? '');
    if ($azione === 'nuovo' || $azione === 'salva') {
        $d = pulisci_scheda('incidente', $c['dati'] ?? []);
        if ($d['accorti'] === '' || $d['accorti'] > date('Y-m-d H:i', time() + 300) || $d['accorti'] < date('Y-m-d H:i', strtotime('-1 year'))) {
            throw new Avviso('Controlla quando ve ne siete accorti.');
        }
        if (mb_strlen($d['cosa']) < 5) {
            throw new Avviso('Scrivi in poche parole che cosa è successo.');
        }
    }
    if ($azione === 'nuovo') {
        $id = scrivi_scheda('incidente', $d, adesso(), $utente);
        segna_registro('Incidente del ' . date('d/m/Y', strtotime($d['accorti'])) . ': segnato.', $utente);
        return ['id' => $id, 'avvisati' => avvisa_incidente($d, $io['nome'])];
    }
    amministratore($io);
    $id = (int) ($c['id'] ?? 0);
    $r = scheda($id, 'incidente');
    $prima = json_decode($r['dati'], true) ?: [];
    $quale = 'Incidente del ' . date('d/m/Y', strtotime($prima['accorti'])) . ': ';
    if ($azione === 'togli') {
        chiedi('DELETE FROM {schede} WHERE id = ?', [$id]);
        segna_registro($quale . 'tolto dall\'elenco.', $utente);
        return [];
    }
    if ($azione === 'riapri') {
        chiedi('UPDATE {schede} SET aperta = 1 WHERE id = ?', [$id]);
        segna_registro($quale . 'riaperto.', $utente);
        return [];
    }
    if ($azione === 'salva') {
        salva_incidente($id, $d + ['passi' => $prima['passi'] ?? []]);
        segna_registro($quale . 'scheda aggiornata.', $utente);
        return [];
    }
    $prima += array_fill_keys(array_keys(CAMPI['incidente']), '');
    if ($azione === 'passo') {
        $p = array_values(array_filter(passi_incidente($prima), function ($x) use ($c) { return $x['id'] === ($c['passo'] ?? ''); }))[0] ?? null;
        if (!$p) {
            throw new Avviso('Questo passo non c\'è più.', 404);
        }
        $esito = (string) ($c['esito'] ?? '');
        $nota = pulisci_riga($c['nota'] ?? '', 300);
        if ($esito === 'no' && mb_strlen($nota) < 5) {
            throw new Avviso('Scrivi perché non serve: se il Garante o ACN lo chiedono, è la vostra risposta.');
        }
        if ($esito === '') {
            unset($prima['passi'][$p['id']]);
        } else {
            $prima['passi'][$p['id']] = ['esito' => $esito === 'no' ? 'no' : 'si', 'quando' => adesso(), 'nota' => $nota];
        }
        salva_incidente($id, $prima);
        segna_registro($quale . $p['nome'] . ($esito === '' ? ', di nuovo da fare.' : ($esito === 'no' ? ', non serve: ' . $nota : ', fatto.')), $utente);
        return [];
    }
    if ($azione === 'chiudi') {
        foreach (passi_incidente($prima) as $p) {
            if ($p['esito'] === '') {
                throw new Avviso('Prima di chiudere segna «' . $p['nome'] . '»: fatto, oppure non serve.');
            }
        }
        if ($prima['effetti'] === '' || $prima['rimedi'] === '') {
            throw new Avviso('Prima di chiudere completa la scheda: che conseguenze ha avuto e che cosa avete fatto.');
        }
        chiedi('UPDATE {schede} SET aperta = 0 WHERE id = ?', [$id]);
        segna_registro($quale . 'chiuso.', $utente);
        return [];
    }
    throw new Avviso('Azione non riconosciuta.', 400);
}

function quando_italiano(string $quando): string
{
    return date('d/m/Y', strtotime($quando)) . ' alle ' . date('H:i', strtotime($quando));
}

// Subito, a tutti gli amministratori: alcune segnalazioni hanno poche ore. Nell'email non c'è che cosa è successo.
function avvisa_incidente(array $d, string $chi): bool
{
    require_once __DIR__ . '/email.php';
    $dove = indirizzo_sito() . 'pannello/#/privacy?a=incidenti';
    $righe = [];
    foreach (passi_incidente($d) as $p) {
        $righe[] = [$dove, $p['nome'], $p['id'] === 'subito' ? 'Adesso' : 'Entro il ' . ($p['id'] === 'csirt30' ? date('d/m/Y', strtotime($p['entro'])) : quando_italiano($p['entro'])), $p['id'] === 'subito'];
    }
    $ok = false;
    foreach (chiedi("SELECT email FROM {utenti} WHERE attivo = 1 AND ruolo = 'amministratore' AND password <> ''")->fetchAll() as $u) {
        $ok = email_pannello($u['email'], 'Urgente: è stato segnato un incidente', [
            'titolo' => 'È stato segnato un incidente.',
            'testo' => $chi . ' lo ha segnato nel pannello. Se ne sono accorti il ' . quando_italiano($d['accorti']) . '. Aprilo subito: alcune segnalazioni hanno poche ore.',
            'righe' => $righe,
            'pulsante' => [$dove, 'Apri l\'incidente'],
            'nota' => 'Per ogni passo segna «Fatto» o «Non serve» con il motivo: resta scritto con la data.',
        ]) || $ok;
    }
    return $ok;
}

/* ---------- NIS2 ---------- */

function situazione_nis2(): array
{
    $s = impostazione('nis2', []);
    $s = is_array($s) ? $s : [];
    return $s + ['stato' => 'boh', 'perche' => '', 'punto' => '', 'sostituto' => '', 'csirt' => '', 'entro' => '', 'misure' => []];
}

function cambia_nis2(array $c, int $utente): void
{
    $s = situazione_nis2();
    if (isset($c['misura'])) {
        $m = is_string($c['misura']) ? $c['misura'] : '';
        if (!isset(MISURE_NIS2[$m]) || !in_array($c['punto'] ?? '', ['no', 'corso', 'si'], true)) {
            throw new Avviso('Misura non riconosciuta.', 400);
        }
        $s['misure'][$m] = ['punto' => $c['punto'], 'nota' => pulisci_riga($c['nota'] ?? '', 300)];
        salva_impostazione('nis2', $s);
        segna_registro('NIS2, ' . MISURE_NIS2[$m][0] . ': ' . ['no' => 'da fare', 'corso' => 'ci stiamo lavorando', 'si' => 'fatto'][$c['punto']] . '.', $utente);
        return;
    }
    $stato = is_string($c['stato'] ?? null) && isset(STATI_NIS2[$c['stato']]) ? $c['stato'] : 'boh';
    $n = ['stato' => $stato, 'perche' => pulisci_riga($c['perche'] ?? '', 300), 'punto' => pulisci_riga($c['punto'] ?? '', 120), 'sostituto' => pulisci_riga($c['sostituto'] ?? '', 120), 'csirt' => pulisci_riga($c['csirt'] ?? '', 120), 'entro' => pulisci_riga($c['entro'] ?? '', 10)];
    if ($stato === 'no' && mb_strlen($n['perche']) < 10) {
        throw new Avviso('Scrivi chi l\'ha controllato e perché non vi riguarda: è la vostra prova.');
    }
    if ($n['entro'] !== '' && !preg_match('/^20\d\d-\d\d-\d\d$/', $n['entro'])) {
        throw new Avviso('Controlla la data delle misure di sicurezza.');
    }
    salva_impostazione('nis2', $n + $s);
    segna_registro('NIS2: ' . STATI_NIS2[$stato] . '.', $utente);
}

/* ---------- Bozze di partenza: quello che il sito fa davvero, il resto da completare ---------- */

const TEMPO_RICHIESTE = 'Nel pannello ' . GIORNI_CONSERVAZIONE . ' giorni dall\'ultimo contatto (60 se nessuno le chiude), poi si cancellano da sole. Nella posta si cancellano a mano ogni mese, al massimo dopo 90 giorni.';
const TEMPO_CANDIDATURE = 'Candidature come le altre richieste. Contratti per la loro durata, poi 10 anni.';

function schede_iniziali(): array
{
    $noi = 'Entra solo il personale autorizzato, con password e codice sul telefono. Collegamento cifrato.';
    return [
        ['trattamento', ['nome' => 'Rispondere alle richieste dal sito', 'chi' => 'Chi compila un modulo o ci scrive', 'quali' => 'Nome, email, telefono, azienda, indirizzo della sede, messaggio, disegno in 3D, eventuale piantina.', 'perche' => 'Dare informazioni, preventivi e verifiche di copertura chiesti dalla persona (articolo 6.1.b del GDPR).', 'fornitori' => 'Chi ospita il sito, la posta e il pannello. Fornitori di rete e tecnici, solo quando serve.', 'dove' => 'boh', 'tempo' => TEMPO_RICHIESTE, 'sicurezza' => $noi . ' Piantine e disegni restano con la richiesta.']],
        ['trattamento', ['nome' => 'Seguire clienti e contratti', 'chi' => 'Clienti e loro referenti', 'quali' => 'Dati dell\'azienda, recapiti, linee, numeri di telefono, fatture.', 'perche' => 'Contratto (articolo 6.1.b) e obblighi fiscali (articolo 6.1.c).', 'fornitori' => 'Fornitori di rete e voce, commercialista.', 'dove' => 'boh', 'tempo' => 'Per la durata del contratto. Fatture e scritture contabili 10 anni (articolo 2220 del codice civile).', 'sicurezza' => '']],
        ['trattamento', ['nome' => 'Dare assistenza', 'chi' => 'Clienti', 'quali' => 'Recapiti, linea o servizio, descrizione del guasto.', 'perche' => 'Contratto (articolo 6.1.b).', 'fornitori' => 'Fornitori di rete e tecnici che intervengono.', 'dove' => 'boh', 'tempo' => '', 'sicurezza' => '']],
        ['trattamento', ['nome' => 'Dati di traffico di telefono e Internet', 'chi' => 'Clienti e chi usa le loro linee', 'quali' => 'Chi chiama chi, quando e per quanto; collegamenti a Internet. Mai il contenuto.', 'perche' => 'Fatturare e rispettare la legge (articoli 123 e 132 del Codice privacy).', 'fornitori' => 'Da chiarire con i fornitori: chi di voi li conserva?', 'dove' => 'boh', 'tempo' => 'Per legge: telefono 24 mesi, Internet 12 mesi, chiamate senza risposta 30 giorni; 72 mesi per i reati più gravi (legge 167/2017).', 'sicurezza' => '']],
        ['trattamento', ['nome' => 'Contare le visite al sito', 'chi' => 'Chi visita il sito', 'quali' => 'Solo totali del giorno. Il codice per non contare due volte dura un giorno.', 'perche' => 'Capire quali pagine servono: interesse legittimo (articolo 6.1.f).', 'fornitori' => 'Chi ospita il sito.', 'dove' => 'boh', 'tempo' => 'Totali anonimi al massimo 25 mesi.', 'sicurezza' => 'Nessun cookie. L\'indirizzo IP non finisce nelle statistiche.']],
        ['trattamento', ['nome' => 'Google Analytics, solo con il consenso', 'chi' => 'Chi accetta i cookie statistici', 'quali' => 'Pagine viste, dispositivo, zona approssimativa.', 'perche' => 'Consenso (articolo 6.1.a), che si può togliere quando si vuole.', 'fornitori' => 'Google Ireland Limited.', 'dove' => 'fuori', 'tempo' => 'Quello scelto nelle impostazioni di Google Analytics.', 'sicurezza' => 'Parte solo dopo il sì. Google LLC aderisce all\'EU-U.S. Data Privacy Framework.']],
        ['trattamento', ['nome' => 'Partner e fornitori', 'chi' => 'Chi si candida come partner, referenti dei fornitori', 'quali' => 'Nome, recapiti, azienda, partita IVA, zona.', 'perche' => 'Valutare la proposta e gestire il rapporto (articolo 6.1.b).', 'fornitori' => '', 'dove' => 'boh', 'tempo' => TEMPO_CANDIDATURE, 'sicurezza' => $noi]],
        ['trattamento', ['nome' => 'Dipendenti e collaboratori', 'chi' => 'Chi lavora con voi', 'quali' => 'Da completare con il consulente del lavoro.', 'perche' => 'Contratto di lavoro e obblighi di legge.', 'fornitori' => 'Consulente del lavoro.', 'dove' => 'boh', 'tempo' => '', 'sicurezza' => '']],
        ['fornitore', ['nome' => 'Server che ospita sito e pannello', 'quali' => 'Tutte le richieste dal sito, con gli allegati.']],
        ['fornitore', ['nome' => 'Posta elettronica', 'quali' => 'Le email dei clienti.']],
        ['fornitore', ['nome' => 'Protezione del server dagli attacchi', 'quali' => 'Indirizzi IP di chi visita il sito.']],
        ['fornitore', ['nome' => 'Rete: fibra e linee dati', 'quali' => 'Sede e recapito del cliente, dati della linea.']],
        ['fornitore', ['nome' => 'Voce: telefonia e centralino', 'quali' => 'Numeri, chiamate, sede e recapito del cliente.']],
        ['fornitore', ['nome' => 'Datacenter: server virtuali e backup', 'quali' => 'Quello che i clienti tengono sui loro server.']],
        ['fornitore', ['nome' => 'Statistiche del sito', 'ditta' => 'Google Ireland Limited (Google Analytics)', 'quali' => 'Visite di chi accetta i cookie statistici.', 'dove' => 'fuori']],
        ['ia', ['nome' => 'Preparare testi e grafica del sito', 'dati' => 'no', 'accordo' => 'serve', 'parla' => 'no', 'lavoro' => 'no', 'controllo' => 'Idealogy rilegge tutto prima di pubblicare']],
    ];
}

function prepara_schede(): void
{
    // Se due persone aprono la pagina insieme, le bozze le scrive una sola
    if (impostazione('schede_pronte') === null && chiedi("INSERT IGNORE INTO {impostazioni} (chiave, valore) VALUES ('schede_pronte', ?)", [json_encode(date('Y-m-d'))])->rowCount() === 1) {
        foreach (schede_iniziali() as $s) {
            scrivi_scheda($s[0], pulisci_scheda($s[0], $s[1]), null);
        }
    }
    // Le bozze nate con i 24 mesi passano al tempo nuovo, solo se nessuno ha cambiato quella riga
    if (impostazione('schede_tempi') !== GIORNI_CONSERVAZIONE) {
        $prima = ['Al massimo 24 mesi dalla risposta. Nel pannello si cancellano da soli, nella posta a mano.' => TEMPO_RICHIESTE, 'Candidature al massimo 24 mesi. Contratti per la loro durata, poi 10 anni.' => TEMPO_CANDIDATURE];
        foreach (chiedi("SELECT id, dati FROM {schede} WHERE tipo = 'trattamento'")->fetchAll() as $r) {
            $d = json_decode($r['dati'], true) ?: [];
            if (isset($prima[$d['tempo'] ?? ''])) {
                chiedi('UPDATE {schede} SET dati = ? WHERE id = ?', [json_encode(['tempo' => $prima[$d['tempo']]] + $d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $r['id']]);
            }
        }
        salva_impostazione('schede_tempi', GIORNI_CONSERVAZIONE);
    }
}
