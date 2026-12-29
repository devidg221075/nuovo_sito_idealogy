#!/usr/bin/env python3
"""Copia «Costruiscilo in 3D» dalla sua pagina (costruisci-in-3d/index.html) alle pagine Aziende, Studi professionali, Negozi e retail.

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-3d.py
La parte tra «Costruiscilo in 3D: inizio» e «fine» si modifica solo nella pagina unica. Nelle altre tre arriva uguale, subito dopo
«Cosa ti proponiamo», con il suo titolo, il suo punto di partenza, e senza la scelta tra azienda, negozio e studio.
"""
import pathlib
import re

RADICE = pathlib.Path(__file__).resolve().parent.parent
QUI = '<a href="../costruisci-in-3d/">Costruiscilo qui</a>'
PAGINE = {
    'aziende': ('azienda', 'il tuo ufficio', f'Hai un negozio o uno studio? {QUI}'),
    'studi-professionali': ('studio', 'il tuo studio', f'Hai un ufficio o un negozio? {QUI}'),
    'negozi-retail': ('negozio', 'il tuo negozio', f'Hai un ufficio o uno studio? {QUI}'),
}
PARTE = re.compile(r'<!-- Costruiscilo in 3D: inizio.*?<!-- Costruiscilo in 3D: fine -->\n', re.S)


def main():
    parte = PARTE.search((RADICE / 'costruisci-in-3d' / 'index.html').read_text(encoding='utf-8'))[0]
    for cartella, (tipo, tuo, altro) in PAGINE.items():
        p = parte.replace('data-ufficio=""', f'data-ufficio="{tipo}"')
        p = re.sub(r'<h1 (class="h-sec" id="uf-title" data-titolo)>.*?</h1>', rf'<h2 \1>Costruisci {tuo} in&nbsp;3D.</h2>', p)
        p = re.sub(r'      <fieldset data-esempi>.*?</fieldset>\n\n', '', p, flags=re.S)
        p = p.replace('data-parola="tuo">il tuo ufficio<', f'data-parola="tuo">{tuo}<')
        p = p.replace('        <p class="uf-detto"', f'        <p class="uf-altro">{altro}</p>\n        <p class="uf-detto"')
        assert p.count('<h1') == 0 and 'data-esempio' not in p and 'uf-altro' in p
        file = RADICE / cartella / 'index.html'
        testo = nuovo = file.read_text(encoding='utf-8')
        if PARTE.search(nuovo):
            nuovo = PARTE.sub(lambda m: p, nuovo)
        else:
            nuovo = nuovo.replace('<!-- Come si parte -->', p + '\n<!-- Come si parte -->', 1)
        if 'costruisci.css' not in nuovo:
            nuovo = nuovo.replace('<link rel="stylesheet" href="../assets/sito.css">', '<link rel="stylesheet" href="../assets/sito.css">\n<link rel="stylesheet" href="../costruisci-in-3d/costruisci.css">', 1)
        if 'costruisci.js' not in nuovo:
            nuovo = nuovo.replace('</body>', '<script src="../assets/hero3d/stanza.js"></script>\n<script src="../costruisci-in-3d/costruisci.js"></script>\n</body>', 1)
        if nuovo != testo:
            file.write_text(nuovo, encoding='utf-8')
        print(('aggiornata ' if nuovo != testo else 'già a posto ') + cartella)


if __name__ == '__main__':
    main()
