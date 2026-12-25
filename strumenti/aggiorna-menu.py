#!/usr/bin/env python3
"""Copia menù e piede della home (index.html) in tutte le altre pagine del sito.

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-menu.py
Le pagine sono le cartelle con un index.html (es. contatti/index.html), anche dentro
una sezione (es. suite-voce/analisi/index.html).
Il menù si modifica solo nella home; questo comando lo riporta uguale ovunque,
con i percorsi giusti (../) e la voce della pagina aperta evidenziata.
"""
import pathlib
import re

RADICE = pathlib.Path(__file__).resolve().parent.parent
TESTATA = ('<a href="#contenuto" class="skip">', '</header>')
PIEDE = ('<!-- Piede -->', '</footer>')
# pagine raggiungibili solo dal piede: nessuna voce del menù da evidenziare
SOLO_PIEDE = {'non-trovata'}


def blocco(testo, inizio, fine):
    # nelle pagine delle sezioni (Suite Voce, Suite AI, Wiki…) il piede non ha il commento «Piede»
    i = testo.index(inizio if inizio in testo else '<footer')
    return i, testo.index(fine, i) + len(fine)


def adatta(html, cartella, finestra=False):
    """Adatta un blocco della home a una pagina dentro una cartella (anche annidata: suite-voce/analisi)."""
    su = '../' * (cartella.count('/') + 1)
    def href(m):
        v = m.group(1)
        if re.match(r'(https?:|mailto:|tel:)', v) or v == '#contenuto':
            return m.group(0)
        return 'href="{}{}"'.format(su, '' if v == './' else v)
    html = re.sub(r'href="([^"]*)"', href, html)
    # immagini (logo): stesse regole dei link
    html = re.sub(r'(src|srcset)="assets/', r'\1="' + su + 'assets/', html)
    # «Scrivi» apre il modulo a comparsa nelle pagine che lo contengono (Suite Voce, Suite AI); altrove porta alla pagina Contatti
    if not finestra:
        html = html.replace(' id="apri-contatti" aria-haspopup="dialog"', '')
    # voce attiva: quella della pagina aperta
    html = html.replace(' nav-on', '').replace(' aria-current="page"', '')
    voce = 'href="{}{}/"'.format(su, cartella)
    if '</header>' not in html:  # nel piede non si evidenzia niente
        return html
    html = html.replace(voce + ' class="nav-a"', voce + ' class="nav-a nav-on"')
    html = re.sub('<a ' + re.escape(voce) + r'(?=[ >])([^>]*)>', lambda m: '<a ' + voce + m.group(1) + ' aria-current="page">', html)
    # pagine dentro una tendina (Servizi, Suite Voce, Wiki…): evidenziato anche il pulsante della tendina
    for tendina in re.findall(r'<li class="has-drop.*?</div>\n        </li>', html, re.S):
        if voce in tendina:
            html = html.replace(tendina, tendina.replace('class="nav-a" id="btn-', 'class="nav-a nav-on" id="btn-', 1))
    return html


def main():
    casa = (RADICE / 'index.html').read_text(encoding='utf-8')
    parti = [casa[slice(*blocco(casa, *b))] for b in (TESTATA, PIEDE)]
    for pagina in sorted([*RADICE.glob('*/index.html'), *RADICE.glob('*/*/index.html')]):
        cartella = pagina.parent.relative_to(RADICE).as_posix()
        if cartella.split('/')[0] in ('pacchetto', 'design', 'pannello'):  # copia per l'FTP (si rifà con prepara-ftp.py), tavole, pannello: non hanno il menù del sito
            continue
        testo = pagina.read_text(encoding='utf-8')
        nuovo = testo
        for (inizio, fine), parte in zip((TESTATA, PIEDE), parti):
            i, j = blocco(nuovo, inizio, fine)
            nuovo = nuovo[:i] + adatta(parte, cartella, 'class="modal-wrap" id="contatti"' in testo) + nuovo[j:]
        if cartella not in SOLO_PIEDE and 'aria-current="page"' not in nuovo.split('</header>')[0]:
            print(f'ATTENZIONE: {cartella}/ non è una voce del menù: nessuna voce evidenziata')
        if nuovo != testo:
            pagina.write_text(nuovo, encoding='utf-8')
            print(f'aggiornata {cartella}/index.html')
        else:
            print(f'già a posto {cartella}/index.html')


if __name__ == '__main__':
    main()
