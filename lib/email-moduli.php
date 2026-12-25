<?php
/*
 * Email dei moduli del sito: quella che arriva a Idealogy e la conferma a chi ha scritto.
 * Grafica fatta di tabelle, perché la leggano anche i programmi di posta più vecchi.
 * Disegni in assets/email/ (si rifanno con design/email/esporta.js).
 */
use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/PHPMailer/Exception.php';
require_once __DIR__ . '/PHPMailer/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/SMTP.php';

// Dati della società in fondo alle email ai clienti (art. 2250 del codice civile): gli stessi del piede del sito (i.v. = interamente versato)
const DATI_SOCIETA = "P.IVA e Registro imprese di Arezzo-Siena 02074470515\nREA AR-159828 · Capitale sociale 10.000 euro i.v.";

const FONT_EMAIL = "font-family:Poppins,'Segoe UI',Helvetica,Arial,sans-serif";
const TEMPO_RISPOSTA = 'entro 5 giorni lavorativi';

function escape_email(string $testo): string
{
    return htmlspecialchars($testo, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// Struttura comune: sfondo, riquadro bianco, regole per il telefono. $anteprima è la riga che si legge nell'elenco delle email.
function guscio_email(string $titolo, string $anteprima, string $righe): string
{
    $titolo = escape_email($titolo);
    $anteprima = escape_email($anteprima);
    $font = FONT_EMAIL;
    return <<<HTML
<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>$titolo</title>
<style>
body{margin:0;padding:0;background:#E6EAF7}
@media (max-width:480px){
.fuori{padding:0!important}.lati{padding-left:22px!important;padding-right:22px!important}
.h1{font-size:30px!important}.nome{font-size:34px!important}
.btn,.btn tbody,.btn tr,.btn td{display:block!important;width:100%!important;box-sizing:border-box}.btn{margin-bottom:10px!important}.btn a{display:block!important;text-align:center!important}
.voce{display:block!important;width:auto!important;padding-bottom:0!important;border-bottom:0!important}.dato{display:block!important;padding-top:2px!important}
}
</style></head><body style="margin:0;padding:0;background:#E6EAF7;$font;color:#0E1430">
<div style="display:none;max-height:0;overflow:hidden">$anteprima</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#E6EAF7"><tr><td class="fuori" align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:22px;overflow:hidden">
$righe
</table></td></tr></table></body></html>
HTML;
}

function pulsante_email(string $href, string $testo, string $sfondo, string $colore, string $bordo): string
{
    return '<table role="presentation" class="btn" cellspacing="0" cellpadding="0" style="display:inline-block;margin:0 8px 8px 0;vertical-align:top"><tr>'
        . '<td bgcolor="' . $sfondo . '" style="border-radius:26px;background:' . $sfondo . '"><a href="' . escape_email($href) . '" style="display:inline-block;' . FONT_EMAIL
        . ';font-size:16px;font-weight:bold;line-height:20px;color:' . $colore . ';text-decoration:none;padding:13px 24px;border:2px solid ' . $bordo . ';border-radius:26px">'
        . escape_email($testo) . '</a></td></tr></table>';
}

function passo_email(string $stato, string $numero, string $titolo, string $testo, bool $ultimo = false): string
{
    $colori = [
        'fatto' => ['#F2C94C', '#F2C94C', '#0B1130', '&#10003;'],
        'ora' => ['#0B1130', '#0B1130', '#F2C94C', $numero],
        'poi' => ['#FFFFFF', '#C9CEE0', '#4A5068', $numero],
    ];
    list($fondo, $bordo, $scritta, $segno) = $colori[$stato];
    $linea = $ultimo ? '' : 'border-left:4px ' . ($stato === 'fatto' ? 'solid #F2C94C' : 'dotted #C9CEE0');
    return '<tr><td colspan="2" width="38" valign="top" style="width:38px;padding:0"><table role="presentation" cellspacing="0" cellpadding="0"><tr>'
        . '<td width="34" height="34" align="center" valign="middle" bgcolor="' . $fondo . '" style="width:34px;height:34px;border:2px solid ' . $bordo . ';border-radius:19px;background:' . $fondo
        . ';color:' . $scritta . ';font-size:16px;font-weight:bold;line-height:34px">' . $segno . '</td></tr></table></td>'
        . '<td valign="top" style="padding:7px 0 0 16px;font-size:18px;font-weight:bold;line-height:24px;color:' . ($stato === 'poi' ? '#4A5068' : '#0E1430') . '">' . escape_email($titolo) . '</td></tr>'
        . '<tr><td width="17" style="width:17px;font-size:0;line-height:0">&nbsp;</td><td width="21" style="width:21px;font-size:0;line-height:0;' . $linea . '">&nbsp;</td>'
        . '<td style="padding:2px 0 ' . ($ultimo ? '0' : '24px') . ' 16px;font-size:16px;line-height:24px;color:#4A5068">' . escape_email($testo) . '</td></tr>';
}

/*
 * Conferma a chi ha scritto. Il modulo può essere compilato con l'indirizzo di un altro:
 * per questo qui non entra niente di scritto a mano, a parte nome e indirizzo della sede già controllati.
 * $c: nome, disegno, titolo, testo, sotto_disegno [riga, riga], passi [titolo, testo] ×3, nota, giallo [titolo, testo], modulo
 */
function email_cliente(array $c): array
{
    $ciao = $c['nome'] !== '' ? 'Ciao ' . $c['nome'] . ',' : 'Ciao,';
    $sotto = $c['sotto_disegno']
        ? '<tr><td style="padding:0 0 32px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td width="44%" style="width:44%;font-size:0">&nbsp;</td>'
            . '<td width="56%" align="center" style="width:56%;padding:0 12px 0 0;font-size:15px;line-height:22px;color:#D3D8EC"><strong style="font-size:18px;color:#FFFFFF">'
            . escape_email($c['sotto_disegno'][0]) . '</strong>' . (($c['sotto_disegno'][1] ?? '') !== '' ? '<br>' . escape_email($c['sotto_disegno'][1]) : '') . '</td></tr></table></td></tr>'
        : '<tr><td style="padding:0 0 26px;font-size:0;line-height:0">&nbsp;</td></tr>';
    $passi = '';
    foreach ($c['passi'] as $i => $p) {
        $passi .= passo_email(['fatto', 'ora', 'poi'][$i], (string) ($i + 1), $p[0], $p[1], $i === 2);
    }
    $righe = '<tr><td bgcolor="#0B1130" style="background:#0B1130;color:#FFFFFF"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">'
        . '<tr><td class="lati" style="padding:30px 40px 0"><img src="cid:logo" width="190" alt="Idealogy" style="display:block;width:190px;height:auto;border:0;color:#FFFFFF;font-size:22px"></td></tr>'
        . '<tr><td class="lati" style="padding:34px 40px 0"><h1 class="h1" style="margin:0;' . FONT_EMAIL . ';font-size:38px;line-height:1.12;font-weight:bold;letter-spacing:-1px;color:#FFFFFF">'
        . escape_email($ciao) . '<br>' . escape_email($c['titolo']) . '</h1><p style="margin:16px 0 0;font-size:17px;line-height:27px;color:#D3D8EC">' . escape_email($c['testo']) . '</p></td></tr>'
        . '<tr><td style="padding:14px 0 0;font-size:0;line-height:0"><img src="cid:disegno" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>'
        . $sotto . '</table></td></tr>'
        . '<tr><td class="lati" style="padding:38px 40px 34px"><h2 style="margin:0 0 24px;' . FONT_EMAIL . ';font-size:24px;line-height:30px;letter-spacing:-.4px;color:#0E1430">Cosa succede adesso</h2>'
        . '<table role="presentation" width="100%" cellspacing="0" cellpadding="0">' . $passi . '</table>'
        . (!empty($c['pulsante']) ? '<div style="padding:28px 0 0">' . pulsante_email($c['pulsante'][0], $c['pulsante'][1], '#0B1130', '#FFFFFF', '#0B1130') . '</div>' : '')
        . ($c['nota'] !== '' ? '<p style="margin:28px 0 0;font-size:16px;line-height:25px;color:#4A5068">' . escape_email($c['nota']) . '</p>' : '') . '</td></tr>'
        . '<tr><td class="lati" bgcolor="#F2C94C" style="background:#F2C94C;padding:30px 40px 24px;color:#0B1130">'
        . '<p style="margin:0;font-size:22px;line-height:29px;font-weight:bold;letter-spacing:-.3px">' . escape_email($c['giallo'][0]) . '</p>'
        . '<p style="margin:6px 0 18px;font-size:16px;line-height:24px">' . escape_email($c['giallo'][1])
        . ' dal lunedì al venerdì: <span style="white-space:nowrap">9:00–12:30</span> e <span style="white-space:nowrap">15:00–18:00</span>.</p>'
        . pulsante_email('tel:+390575403643', 'Chiama 0575 403643', '#0B1130', '#FFFFFF', '#0B1130') . '</td></tr>'
        . '<tr><td class="lati" style="padding:24px 40px 30px;font-size:13px;line-height:21px;color:#4A5068"><strong style="color:#0E1430">Idealogy S.r.l.</strong><br>Via XXV Aprile 12, 52100 Arezzo<br>' . nl2br(DATI_SOCIETA, false) . '<br>'
        . '<a href="mailto:info@idealogy.it" style="color:#2F5BE0">info@idealogy.it</a><br><br>Ricevi questa email perché il tuo indirizzo è stato scritto nel modulo ' . escape_email($c['modulo'])
        . ' di idealogy.it. Se la richiesta non è tua, ignorala.</td></tr>';

    $testo = "$ciao\n{$c['titolo']}\n\n{$c['testo']}\n" . ($c['sotto_disegno'] ? "\n" . implode("\n", array_filter($c['sotto_disegno'])) . "\n" : '') . "\nCosa succede adesso\n";
    foreach ($c['passi'] as $i => $p) {
        $testo .= ($i + 1) . ". {$p[0]}: {$p[1]}\n";
    }
    $testo .= (!empty($c['pulsante']) ? "\n{$c['pulsante'][1]}: {$c['pulsante'][0]}\n" : '') . ($c['nota'] !== '' ? "\n{$c['nota']}\n" : '')
        . "\n{$c['giallo'][0]}\n{$c['giallo'][1]} dal lunedì al venerdì: 9:00–12:30 e 15:00–18:00.\n0575 403643\n"
        . "\nIdealogy S.r.l.\nVia XXV Aprile 12, 52100 Arezzo\n" . DATI_SOCIETA . "\ninfo@idealogy.it\n\nRicevi questa email perché il tuo indirizzo è stato scritto nel modulo {$c['modulo']} di idealogy.it. Se la richiesta non è tua, ignorala.\n";
    return [guscio_email($c['oggetto'], $c['testo'], $righe), $testo];
}

/*
 * Email per Idealogy.
 * $c: quando, tipo, nome, prima, frase [testo, evidenza], telefono, email, oggetto_risposta, avviso [segno, titolo, testo, urgente],
 *     messaggio, pannello (link, se il pannello è acceso), dati [voce => valore o [valore, link, scritta]], coda, oggetto
 */
function email_interna(array $c): array
{
    $e = 'escape_email';
    $pulsanti = ($c['telefono'] !== '' ? pulsante_email('tel:' . preg_replace('/(?!^\+)[^0-9]/', '', $c['telefono']), 'Chiama ' . $c['telefono'], '#0B1130', '#FFFFFF', '#0B1130') : '')
        . ($c['email'] !== '' ? pulsante_email('mailto:' . $c['email'] . '?subject=' . rawurlencode($c['oggetto_risposta']), $c['prima'] !== '' ? 'Scrivi a ' . $c['prima'] : 'Rispondi', '#F2C94C', '#0B1130', '#0B1130') : '')
        . (($c['pannello'] ?? '') !== '' ? pulsante_email($c['pannello'], 'Rispondi dal pannello', '#F2C94C', '#0B1130', '#0B1130') : '');
    list($segno, $avviso, $sotto, $urgente) = $c['avviso'];
    $tinta = $urgente ? '#B42318' : '#0B1130';
    $righe = '<tr><td bgcolor="#0B1130" style="background:#0B1130"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>'
        . '<td class="lati" style="padding:20px 0 20px 40px"><img src="cid:logo" width="140" alt="Idealogy" style="display:block;width:140px;height:auto;border:0;color:#FFFFFF"></td>'
        . '<td class="lati" align="right" style="padding:20px 40px 20px 0;font-size:14px;line-height:20px;color:#D3D8EC">' . $e($c['quando']) . '</td></tr></table></td></tr>'
        . '<tr><td class="lati" bgcolor="#F2C94C" style="background:#F2C94C;padding:34px 40px 26px;color:#0B1130;overflow-wrap:anywhere;word-break:break-word">'
        . '<p style="margin:0;font-size:16px;line-height:24px">' . $e($c['tipo']) . '</p>'
        . '<h1 class="nome" style="margin:4px 0 0;' . FONT_EMAIL . ';font-size:44px;line-height:1.08;font-weight:bold;letter-spacing:-1.4px;color:#0B1130">' . $e($c['nome']) . '</h1>'
        . '<p style="margin:8px 0 22px;font-size:18px;line-height:27px">' . $e($c['frase'][0]) . ' <strong>' . $e($c['frase'][1]) . '</strong></p>' . $pulsanti . '</td></tr>'
        . '<tr><td class="lati" style="padding:30px 40px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="' . ($urgente ? '#FBE9E7' : '#F4F5F9') . '" style="background:' . ($urgente ? '#FBE9E7' : '#F4F5F9') . ';border-radius:16px"><tr>'
        . '<td width="60" style="width:60px;padding:16px 0 16px 16px"><table role="presentation" width="56" cellspacing="0" cellpadding="0" style="width:56px"><tr><td width="56" height="56" align="center" bgcolor="' . $tinta . '" style="width:56px;height:56px;background:' . $tinta
        . ';border-radius:14px;color:' . ($urgente ? '#FFFFFF' : '#F2C94C') . ';font-size:30px;line-height:56px;font-weight:bold">' . $e($segno) . '</td></tr></table></td>'
        . '<td style="padding:16px 18px;font-size:15px;line-height:22px;color:#4A5068"><strong style="font-size:18px;line-height:25px;color:' . ($urgente ? '#8E1B12' : '#0E1430') . '">' . $e($avviso) . '</strong><br>' . $e($sotto) . '</td></tr></table></td></tr>';
    // Costruiscilo in 3D: la foto di quello che è stato costruito, che si tocca per riaprirlo
    if (!empty($c['foto'])) {
        $righe .= '<tr><td class="lati" style="padding:16px 40px 0;font-size:0;line-height:0"><a href="' . $e($c['foto'][0]) . '"><img src="cid:foto" width="520" alt="' . $e($c['foto'][1]) . '" style="display:block;width:100%;height:auto;border:0;border-radius:16px;background:#0B1130;color:#FFFFFF;font-size:16px;line-height:24px"></a></td></tr>';
    }
    if ($c['messaggio'] !== '') {
        $righe .= '<tr><td class="lati" style="padding:16px 40px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td bgcolor="#E6EAF7" style="background:#E6EAF7;border-radius:18px 18px 18px 4px;padding:18px 22px;font-size:17px;line-height:26px;color:#0E1430;overflow-wrap:anywhere;word-break:break-word">'
            . nl2br($e($c['messaggio']), false) . '</td></tr></table><p style="margin:8px 0 0 4px;font-size:14px;line-height:20px;color:#4A5068">Scritto ' . ($c['prima'] !== '' ? 'da ' . $e($c['prima']) . ' ' : '') . 'nel modulo</p></td></tr>';
    }
    $righe .= '<tr><td class="lati" style="padding:20px 40px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0">';
    $testo = "{$c['tipo']}\n{$c['nome']}\n{$c['frase'][0]} {$c['frase'][1]}\n\n$avviso\n$sotto\n" . ($c['messaggio'] !== '' ? "\nMessaggio:\n{$c['messaggio']}\n" : '') . (($c['pannello'] ?? '') !== '' ? "\nRispondi dal pannello: {$c['pannello']}\n" : '') . "\n";
    $n = count($c['dati']);
    foreach ($c['dati'] as $voce => $dato) {
        $bordo = --$n > 0 ? 'border-bottom:1px solid #E3E6F0;' : '';
        $valore = is_array($dato) ? $dato[0] : $dato;
        $html = nl2br($e($valore), false);
        if (is_array($dato)) {
            $html = $dato[2] === '' ? '<a href="' . $e($dato[1]) . '" style="color:#2F5BE0">' . $html . '</a>' : $html . '<br><a href="' . $e($dato[1]) . '" style="color:#2F5BE0">' . $e($dato[2]) . '</a>';
        }
        $righe .= '<tr><td class="voce" width="150" valign="top" style="width:150px;padding:13px 0;' . $bordo . 'font-size:15px;line-height:23px;color:#4A5068">' . $e($voce)
            . '</td><td class="dato" valign="top" style="padding:13px 0;' . $bordo . 'font-size:16px;line-height:23px;color:#0E1430;overflow-wrap:anywhere;word-break:break-word">' . $html . '</td></tr>';
        $testo .= "$voce: " . str_replace("\n", ', ', $valore) . (is_array($dato) && $dato[2] !== '' ? " – {$dato[1]}" : '') . "\n";
    }
    $righe .= '</table></td></tr><tr><td class="lati" style="padding:28px 40px 30px;font-size:13px;line-height:21px;color:#4A5068">' . $e($c['coda']) . '</td></tr>';
    return [guscio_email($c['oggetto'], $c['frase'][0] . ' ' . $c['frase'][1] . '. ' . $avviso . '.', $righe), $testo . "\n{$c['coda']}\n"];
}

// Configurazione della posta con password: variabili del server oppure lib/posta.php (vedi posta.esempio.php). Vuota se non c'è.
function posta_con_password(): array
{
    $c = is_file(__DIR__ . '/posta.php') ? include __DIR__ . '/posta.php' : [];
    $c = is_array($c) ? $c : [];
    $nomi = ['server' => 'SMTP_HOST', 'porta' => 'SMTP_PORT', 'utente' => 'SMTP_USERNAME', 'password' => 'SMTP_PASSWORD', 'mittente' => 'SMTP_FROM'];
    foreach ($nomi as $chiave => $variabile) {
        $v = getenv($variabile);
        if ($v !== false && $v !== '') {
            $c[$chiave] = $v;
        }
    }
    if (($c['password'] ?? '') === '') {
        return [];
    }
    return $c + ['server' => 'mail.idealogy.it', 'porta' => 465, 'utente' => 'info@idealogy.it', 'mittente' => $c['utente'] ?? 'info@idealogy.it'];
}

/*
 * Spedisce. Con la password usa il server di posta; se non risponde, prova con il programma di posta dell'hosting.
 * $immagini: nome cid => file in assets/
 * $copia: copia nascosta (le risposte mandate dal pannello, che così restano anche nella casella)
 */
function invia_email_modulo(string $destinatario, string $oggetto, string $html, string $testo, string $rispondiA, string $nomeRisposta, string $daNome, array $immagini, bool $automatica = false, array $allegati = [], string $copia = ''): bool
{
    $conPassword = posta_con_password();
    foreach ($conPassword ? [$conPassword, []] : [[]] as $posta) {
        try {
            $mailer = new PHPMailer(true);
            $mailer->CharSet = 'UTF-8';
            $mailer->XMailer = ' ';
            if ($posta) {
                $mailer->isSMTP();
                $mailer->Host = $posta['server'];
                $mailer->Port = (int) $posta['porta'];
                $mailer->SMTPSecure = $mailer->Port === 465 ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
                $mailer->SMTPAuth = true;
                $mailer->Username = $posta['utente'];
                $mailer->Password = $posta['password'];
                $mailer->Timeout = 12;
                $mailer->setFrom($posta['mittente'], $daNome);
            } else {
                $mailer->isMail();
                $mailer->setFrom(MITTENTE, $daNome);
                $mailer->UseSendmailOptions = PARAMETRI_MAIL !== '';
            }
            $mailer->addAddress($destinatario);
            if ($copia !== '') {
                $mailer->addBCC($copia);
            }
            if ($rispondiA !== '') {
                $mailer->addReplyTo($rispondiA, $nomeRisposta);
            }
            if ($automatica) {
                // Così i risponditori automatici (ferie, assenze) non rispondono alla conferma
                $mailer->addCustomHeader('Auto-Submitted', 'auto-replied');
                $mailer->addCustomHeader('X-Auto-Response-Suppress', 'All');
            }
            foreach ($immagini as $cid => $file) {
                // Un nome è un'immagine del sito; [nome, contenuto] è una foto arrivata con il modulo
                if (is_array($file)) {
                    $mailer->addStringEmbeddedImage($file[1], $cid, $file[0], PHPMailer::ENCODING_BASE64, 'image/jpeg');
                    continue;
                }
                $mailer->addEmbeddedImage(__DIR__ . '/../assets/' . $file, $cid, basename($file), PHPMailer::ENCODING_BASE64, 'image/png');
            }
            // [nome, contenuto, tipo]: le piantine del modulo Wi-Fi
            foreach ($allegati as $file) {
                $mailer->addStringAttachment($file[1], $file[0], PHPMailer::ENCODING_BASE64, $file[2]);
            }
            $mailer->isHTML();
            $mailer->Subject = $oggetto;
            $mailer->Body = $html;
            $mailer->AltBody = $testo;
            if ($mailer->send()) {
                return true;
            }
        } catch (\Exception $e) {
            error_log('Idealogy: invio email modulo non riuscito (' . ($posta ? 'server di posta' : 'programma di posta') . ').');
        }
    }
    return false;
}
