#!/usr/bin/env python3
"""Copia la mappa 3D dei comuni dalla sua pagina (verifica-copertura/index.html) alla home, nella sezione «Tre passi per essere connessi».

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-mappa.py
La parte tra «Mappa dei comuni: inizio» e «fine» si modifica solo in Verifica copertura. Nella home arriva uguale; cambia solo il pulsante,
che porta alla pagina Verifica copertura con il comune già scritto (lo completa verifica-copertura/mappa.js).
"""
import pathlib
import re

RADICE = pathlib.Path(__file__).resolve().parent.parent
PARTE = re.compile(r'<!-- Mappa dei comuni: inizio.*?<!-- Mappa dei comuni: fine -->\n', re.S)


def main():
    p = PARTE.search((RADICE / 'verifica-copertura' / 'index.html').read_text(encoding='utf-8'))[0]
    for vecchio, nuovo in (('<a href="#richiesta" class="cta btn btn-sun" data-avanti hidden>', '<a href="verifica-copertura/#richiesta" class="cta btn btn-sun" data-avanti hidden>'),
                           ('<h2 class="h-sec" id="mappa-title">', '<h3 class="h-sec" id="mappa-title">'), ('</h2>\n      <p class="mappa-sub">', '</h3>\n      <p class="mappa-sub">'),
                           (' id="mappa" ', ' ')):
        assert p.count(vecchio) == 1, vecchio
        p = p.replace(vecchio, nuovo)
    file = RADICE / 'index.html'
    testo = file.read_text(encoding='utf-8')
    assert len(PARTE.findall(testo)) == 1, 'nella home manca il segnaposto della mappa'
    nuovo = PARTE.sub(lambda m: p, testo)
    if nuovo != testo:
        file.write_text(nuovo, encoding='utf-8')
    print('aggiornata la home' if nuovo != testo else 'la home è già a posto')


if __name__ == '__main__':
    main()
