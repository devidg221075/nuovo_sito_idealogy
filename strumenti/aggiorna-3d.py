#!/usr/bin/env python3
"""Copia «Costruiscilo in 3D» dalla sua pagina (costruisci-in-3d/index.html) alle pagine Aziende, Studi professionali, Negozi e retail, Privati e condomini.

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-3d.py
La parte tra «Costruiscilo in 3D: inizio» e «fine» si modifica solo nella pagina unica. Nelle altre quattro arriva uguale, subito dopo
«Cosa ti proponiamo», con il suo titolo, il suo punto di partenza, solo le domande che servono e senza la scelta tra azienda, negozio, studio e condominio.
"""
import pathlib
import re

RADICE = pathlib.Path(__file__).resolve().parent.parent
QUI = '<a href="../costruisci-in-3d/">Costruiscilo qui</a>'
PAGINE = {
    'aziende': ('azienda', 'il tuo ufficio', f'Hai un negozio, uno studio o un condominio? {QUI}'),
    'studi-professionali': ('studio', 'il tuo studio', f'Hai un ufficio, un negozio o un condominio? {QUI}'),
    'negozi-retail': ('negozio', 'il tuo negozio', f'Hai un ufficio, uno studio o un condominio? {QUI}'),
    'privati-condomini': ('condominio', 'il tuo condominio', 'Ti serve solo la fibra di casa? <a href="../verifica-copertura/">Verifica la copertura</a>'),
}
PARTE = re.compile(r'<!-- Costruiscilo in 3D: inizio.*?<!-- Costruiscilo in 3D: fine -->\n', re.S)


def main():
    parte = PARTE.search((RADICE / 'costruisci-in-3d' / 'index.html').read_text(encoding='utf-8'))[0]
    for cartella, (tipo, tuo, altro) in PAGINE.items():
        p = parte.replace('data-ufficio=""', f'data-ufficio="{tipo}"')
        p = re.sub(r'<h1 (class="h-sec" id="uf-title" data-titolo)>.*?</h1>', rf'<h2 \1>Costruisci {tuo} in&nbsp;3D.</h2>', p)
        p = re.sub(r'      <fieldset data-esempi>.*?</fieldset>\n\n', '', p, flags=re.S)
        # Restano solo la scena e le domande della sua famiglia: ufficio (azienda, studio, negozio) oppure condominio
        qui, via = ('condominio', 'ufficio') if tipo == 'condominio' else ('ufficio', 'condominio')
        p = re.sub(rf'      <fieldset data-per="{via}"[^>]*>.*?</fieldset>\n\n', '', p, flags=re.S)
        p = re.sub(rf'      <div class="uf-tre" data-stanza="{via}"[^>]*></div>\n', '', p)
        p = p.replace(f'data-per="{qui}" hidden', f'data-per="{qui}"').replace(f'data-stanza="{qui}" hidden', f'data-stanza="{qui}"')
        p = p.replace('data-parola="tuo">il tuo ufficio<', f'data-parola="tuo">{'il condominio' if tipo == 'condominio' else tuo}<')
        if qui == 'condominio':
            p = p.replace('>Scegli quanti siete e cosa ti serve.<', ">Scegli com'è fatto il palazzo e cosa ti serve.<").replace('data-parola="chi">Azienda<', 'data-parola="chi">Nome del condominio<')
        p = p.replace('        <p class="uf-detto"', f'        <p class="uf-altro">{altro}</p>\n        <p class="uf-detto"')
        assert p.count('<h1') == 0 and 'data-esempio' not in p and 'uf-altro' in p and via not in re.findall(r'data-(?:per|stanza)="(\w+)"', p) and p.count('data-per=') == 2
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
