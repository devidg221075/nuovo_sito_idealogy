<?php
/*
 * Pannello Idealogy: le e-mail che partono dal pannello. La grafica è quella delle e-mail dei moduli (lib/email-moduli.php).
 */
require_once dirname(__DIR__) . '/email-moduli.php';

function testata_email(): string
{
    return '<tr><td bgcolor="#0B1130" class="lati" style="background:#0B1130;padding:26px 40px"><img src="cid:logo" width="170" alt="Idealogy" style="display:block;width:170px;height:auto;border:0;color:#FFFFFF;font-size:22px"></td></tr>';
}

// Avvisi per chi usa il pannello. $c: titolo, testo, righe [[link, titolo, sotto, urgente]…], pulsante [link, scritta], nota
function email_pannello(string $a, string $oggetto, array $c): bool
{
    $e = 'escape_email';
    $righe = testata_email() . '<tr><td class="lati" style="padding:36px 40px 32px"><h1 class="h1" style="margin:0;' . FONT_EMAIL . ';font-size:30px;line-height:36px;letter-spacing:-.6px;font-weight:bold;color:#0E1430">' . $e($c['titolo']) . '</h1>'
        . '<p style="margin:14px 0 0;font-size:17px;line-height:27px;color:#4A5068">' . $e($c['testo']) . '</p>';
    $testo = $c['titolo'] . "\n\n" . $c['testo'] . "\n";
    if (!empty($c['righe'])) {
        $righe .= '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 0">';
        foreach ($c['righe'] as $r) {
            $righe .= '<tr><td style="padding:14px 0;border-top:1px solid #E3E6F0;font-size:16px;line-height:24px;color:#0E1430;overflow-wrap:anywhere;word-break:break-word"><strong style="color:' . ($r[3] ? '#B42318' : '#0E1430') . '">' . $e($r[1]) . '</strong><br>'
                . '<a href="' . $e($r[0]) . '" style="color:#2F5BE0">' . $e($r[2]) . '</a></td></tr>';
            $testo .= "\n- {$r[1]}\n  {$r[2]}\n  {$r[0]}\n";
        }
        $righe .= '</table>';
    }
    if (!empty($c['pulsante'])) {
        $righe .= '<div style="padding:26px 0 0">' . pulsante_email($c['pulsante'][0], $c['pulsante'][1], '#F2C94C', '#0B1130', '#F2C94C') . '</div>';
        $testo .= "\n{$c['pulsante'][1]}: {$c['pulsante'][0]}\n";
    }
    if (!empty($c['nota'])) {
        $righe .= '<p style="margin:18px 0 0;font-size:14px;line-height:22px;color:#4A5068">' . $e($c['nota']) . '</p>';
        $testo .= "\n{$c['nota']}\n";
    }
    $righe .= '</td></tr>';
    return invia_email_modulo($a, $oggetto, guscio_email($oggetto, $c['testo'], $righe), $testo, '', '', 'Pannello Idealogy', ['logo' => 'logo-email.png'], true);
}

// Il testo scritto nel pannello diventa HTML: paragrafi, elenchi con il trattino, indirizzi web cliccabili
function testo_in_html(string $testo): string
{
    $o = '';
    foreach (preg_split('/\n{2,}/', $testo) ?: [] as $blocco) {
        $righe = explode("\n", trim($blocco));
        $elenco = count(array_filter($righe, function ($r) { return preg_match('/^\s*[-•]\s+\S/u', $r); })) === count($righe);
        $pezzi = array_map(function ($r) use ($elenco) {
            $r = escape_email($elenco ? preg_replace('/^\s*[-•]\s+/u', '', $r) ?? $r : $r);
            return preg_replace_callback('~(?<![\w@/])(https?://[^\s<]+|www\.[^\s<]+)~u', function ($m) {
                $coda = '';
                if (preg_match('/^(.*?)([.,;:!?)]+)$/u', $m[1], $p)) {
                    list(, $m[1], $coda) = $p;
                }
                return '<a href="' . (strpos($m[1], 'http') === 0 ? '' : 'https://') . $m[1] . '" style="color:#2F5BE0">' . $m[1] . '</a>' . $coda;
            }, $r) ?? $r;
        }, $righe);
        $o .= $elenco
            ? '<ul style="margin:0 0 18px;padding:0 0 0 22px">' . implode('', array_map(function ($p) { return '<li style="margin:0 0 6px;font-size:16px;line-height:26px;color:#0E1430">' . $p . '</li>'; }, $pezzi)) . '</ul>'
            : '<p style="margin:0 0 18px;font-size:16px;line-height:26px;color:#0E1430">' . implode('<br>', $pezzi) . '</p>';
    }
    return $o;
}

// La risposta a un cliente. $r è la richiesta, $firma il nome di chi risponde, $allegati [[nome, contenuto, tipo]…]
function email_risposta(array $r, string $oggetto, string $testo, string $firma, array $allegati, bool $copia): bool
{
    $e = 'escape_email';
    $quando = data_italiana($r['arrivata']);
    $sua = trim((string) $r['messaggio']);
    $righe = testata_email() . '<tr><td class="lati" style="padding:36px 40px 18px;overflow-wrap:anywhere;word-break:break-word">' . testo_in_html($testo)
        . '<p style="margin:26px 0 0;font-size:16px;line-height:25px;color:#0E1430"><strong>' . $e($firma) . '</strong><br><span style="color:#4A5068">Idealogy S.r.l.</span><br><a href="tel:+390575403643" style="color:#2F5BE0">0575 403643</a></p></td></tr>';
    if ($sua !== '') {
        $righe .= '<tr><td class="lati" style="padding:10px 40px 0"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td bgcolor="#F4F5F9" style="background:#F4F5F9;border-radius:16px;padding:18px 22px;font-size:14px;line-height:22px;color:#4A5068;overflow-wrap:anywhere;word-break:break-word">'
            . '<strong style="color:#0E1430">La tua richiesta del ' . $e($quando) . '</strong><br>' . nl2br($e(mb_substr($sua, 0, 1500)), false) . '</td></tr></table></td></tr>';
    }
    $righe .= '<tr><td class="lati" style="padding:24px 40px 30px;font-size:13px;line-height:21px;color:#4A5068">Idealogy S.r.l., Via XXV Aprile 12, 52100 Arezzo<br>' . nl2br(DATI_SOCIETA, false) . '<br>Puoi rispondere a questa email. Come usiamo i tuoi dati: <a href="https://www.idealogy.it/privacy/" style="color:#2F5BE0">informativa privacy</a></td></tr>';
    $semplice = $testo . "\n\n$firma\nIdealogy S.r.l.\n0575 403643\n" . ($sua !== '' ? "\n---\nLa tua richiesta del $quando\n" . mb_substr($sua, 0, 1500) . "\n" : '') . "\nIdealogy S.r.l., Via XXV Aprile 12, 52100 Arezzo\n" . DATI_SOCIETA . "\nInformativa privacy: https://www.idealogy.it/privacy/\n";
    $inizio = preg_split('/\n+/', $testo) ?: [''];
    return invia_email_modulo($r['email'], $oggetto, guscio_email($oggetto, mb_substr(implode(' ', $inizio), 0, 140), $righe), $semplice, DESTINATARIO, 'Idealogy', 'Idealogy', ['logo' => 'logo-email.png'], false, $allegati, $copia ? DESTINATARIO : '');
}
