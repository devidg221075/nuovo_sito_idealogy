#!/usr/bin/env python3
"""Mette in ogni pagina i dati per Google e per le condivisioni, ricavandoli dalla pagina stessa.

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-google.py
Da titolo e descrizione scrive: indirizzo ufficiale (canonical), anteprima per le condivisioni (og, twitter)
e percorso (Home › Sezione › Pagina), con i nomi che le pagine hanno nel menù della home.
Titolo e descrizione si cambiano nella pagina, poi si rilancia questo comando. Si può lanciare quante volte si vuole.
"""
import html
import json
import pathlib
import re

RADICE = pathlib.Path(__file__).resolve().parent.parent
DOMINIO = 'https://www.idealogy.it/'
FUORI = {'pacchetto', 'design', 'pannello'}
# immagine per le condivisioni (WhatsApp, LinkedIn…): una per tutte, salvo le pagine che ne hanno una loro. 1200×630, in assets/
IMMAGINE = ('condivisione.jpg', 'Idealogy – Connessi. Sempre. Fibra, telefonia, centralino e cloud per le aziende')
IMMAGINI = {'costruisci-in-3d': ('condivisione-3d.jpg', 'Un negozio costruito in 3D, con gli scaffali, la cassa e il Wi-Fi per i clienti'),
            'wifi-aziendale': ('condivisione-wifi.jpg', "Un ufficio in 3D visto dall'alto, con gli apparati Wi-Fi e il segnale colorato sul pavimento")}
VECCHI = re.compile(r'\n?[ \t]*(?:<meta property="og:[^>]*>|<meta name="twitter:[^>]*>|<link rel="canonical"[^>]*>)')
PERCORSO = re.compile(r'\n?<script type="application/ld\+json">\s*\{\s*"@context": "https://schema.org",\s*"@type": "BreadcrumbList".*?</script>', re.S)


def nomi_menu():
    casa = (RADICE / 'index.html').read_text(encoding='utf-8')
    testata = casa[:casa.index('</header>')]
    nomi = {}
    # nel menù del telefono ci sono i nomi senza la descrizione sotto
    for dove, dentro in re.findall(r'<a href="([\w/-]+/)"[^>]*>(.*?)</a>', testata, re.S):
        testo = re.sub(r'<svg.*?</svg>', '', dentro, flags=re.S)
        testo = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '\n', testo).strip().split('\n')[0])).strip()
        if testo and testo != testo.upper():
            nomi[dove.strip('/')] = testo.removeprefix('Panoramica ')
    return nomi


def blocco(cartella, titolo, descrizione, nomi):
    url = DOMINIO + (cartella + '/' if cartella else '')
    immagine, testo = IMMAGINI.get(cartella, IMMAGINE)
    righe = ['<meta property="og:type" content="website">', '<meta property="og:site_name" content="Idealogy">', '<meta property="og:locale" content="it_IT">',
             f'<meta property="og:title" content="{titolo}">', f'<meta property="og:description" content="{descrizione}">',
             f'<meta property="og:image" content="{DOMINIO}assets/{immagine}">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
             f'<meta property="og:image:alt" content="{testo}">',
             '<meta name="twitter:card" content="summary_large_image">', f'<link rel="canonical" href="{url}">', f'<meta property="og:url" content="{url}">']
    if cartella:
        tappe, pezzi = [('Home', DOMINIO)], cartella.split('/')
        for n in range(1, len(pezzi) + 1):
            qui = '/'.join(pezzi[:n])
            tappe.append((nomi.get(qui) or html.unescape(titolo).split(' – ')[0], DOMINIO + qui + '/'))
        dati = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i, 'name': n, 'item': u} for i, (n, u) in enumerate(tappe, 1)]}
        righe.append('<script type="application/ld+json">\n' + json.dumps(dati, ensure_ascii=False, indent=1) + '\n</script>')
    return '\n' + '\n'.join(righe)


def main():
    nomi = nomi_menu()
    for pagina in sorted([RADICE / 'index.html', *RADICE.glob('*/index.html'), *RADICE.glob('*/*/index.html')]):
        cartella = pagina.parent.relative_to(RADICE).as_posix().strip('.')
        if cartella.split('/')[0] in FUORI or cartella == 'non-trovata':
            continue
        testo = pagina.read_text(encoding='utf-8')
        fine = testo.index('<body')
        capo, resto = testo[:fine], testo[fine:]
        capo = PERCORSO.sub('', VECCHI.sub('', capo))
        titolo = re.search(r'<title>(.*?)</title>', capo, re.S)[1].strip().replace('"', '&quot;')
        desc = re.search(r'<meta name="description" content="([^"]*)">', capo)
        # dopo l'ultimo tra titolo e descrizione, così Google li trova subito
        dopo = max(desc.end(), capo.index('</title>') + 8)
        nuovo = capo[:dopo] + blocco(cartella, titolo, desc[1], nomi) + capo[dopo:] + resto
        if nuovo != testo:
            pagina.write_text(nuovo, encoding='utf-8')
        print(('aggiornata ' if nuovo != testo else 'già a posto ') + (cartella or 'home'))


if __name__ == '__main__':
    main()
