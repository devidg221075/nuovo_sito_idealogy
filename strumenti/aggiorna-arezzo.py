#!/usr/bin/env python3
"""Rifà il disegno della provincia di Arezzo e l'elenco dei comuni nella pagina «Arezzo e provincia».

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-arezzo.py
I confini arrivano da verifica-copertura/province/AR.json (lo scrive mappa-italia.py). Qui si decide solo
in quale vallata sta ogni comune: VALLATE. La scena 3D legge il disegno dalla pagina.
"""
import html
import json
import pathlib
import re
import urllib.parse

RADICE = pathlib.Path(__file__).resolve().parent.parent
PAGINA = RADICE / 'arezzo' / 'index.html'
# sigla, nome, dove va la scritta sul disegno, comuni
VALLATE = [
    ('citta', 'Arezzo e dintorni', (512, 640), ['Arezzo', 'Capolona', 'Castiglion Fibocchi', 'Subbiano']),
    ('casentino', 'Casentino', (400, 236), ['Bibbiena', 'Castel Focognano', 'Castel San Niccolò', 'Chitignano', 'Chiusi della Verna', 'Montemignaio',
                                            'Ortignano Raggiolo', 'Poppi', 'Pratovecchio Stia', 'Talla']),
    ('valtiberina', 'Valtiberina', (730, 330), ['Anghiari', 'Badia Tedalda', 'Caprese Michelangelo', 'Monterchi', 'Pieve Santo Stefano', 'Sansepolcro', 'Sestino']),
    ('valdarno', 'Valdarno', (196, 470), ['Bucine', 'Castelfranco Piandiscò', 'Cavriglia', 'Laterina Pergine Valdarno', 'Loro Ciuffenna', 'Montevarchi',
                                          'San Giovanni Valdarno', 'Terranuova Bracciolini']),
    ('valdichiana', 'Valdichiana', (470, 806), ['Castiglion Fiorentino', 'Civitella in Val di Chiana', 'Cortona', 'Foiano della Chiana', 'Lucignano',
                                                'Marciano della Chiana', 'Monte San Savino']),
]


def disegno(dati):
    comuni = {c[0]: c for c in dati['comuni']}
    messi = [n for v in VALLATE for n in v[3]]
    assert sorted(messi) == sorted(comuni), set(messi) ^ set(comuni)
    righe = [f'<svg class="prov" viewBox="0 0 {dati["largo"]} {dati["alto"]}" data-provincia role="img" aria-label="La provincia di Arezzo con le sue vallate: Casentino, Valtiberina, Valdarno e Valdichiana">']
    for sigla, nome, _, elenco in VALLATE:
        # il gruppo con l'id non ha colori: li prende da dove viene usato (testata o schede delle vallate)
        righe.append(f'  <g class="z z-{sigla}"><g id="v-{sigla}" data-vallata="{nome}">')
        for n in elenco:
            _, x, y, alto, case, d = comuni[n][:6]
            righe.append(f'    <path data-nome="{html.escape(n)}" data-paese="{x} {y}" data-rilievo="{alto} {case}" d="{d}"/>')
        righe.append('  </g></g>')
    for sigla, nome, (x, y), _ in VALLATE:
        righe.append(f'  <text x="{x}" y="{y}" text-anchor="middle">{"Arezzo" if sigla == "citta" else nome}</text>')
    righe.append('</svg>')
    return '\n'.join(righe)


def schede(dati):
    righe = ['<ul class="vallate">']
    for sigla, nome, _, elenco in VALLATE:
        mini = ''.join(f'<use href="#v-{s}"{" class=\"on\"" if s == sigla else ""}/>' for s, *_ in VALLATE)
        righe += [f'  <li class="vallata"><div class="vallata-capo"><svg viewBox="0 0 {dati["largo"]} {dati["alto"]}" width="64" height="65" aria-hidden="true">{mini}</svg>',
                  f'    <div><h3>{nome}</h3><p>{len(elenco)} comuni</p></div></div>', '    <ul class="comuni">']
        for n in elenco:
            q = urllib.parse.urlencode({'comune': n, 'provincia': 'AR'}, quote_via=urllib.parse.quote)
            righe.append(f'      <li><a href="../verifica-copertura/?{html.escape(q)}#richiesta">{html.escape(n)}</a></li>')
        righe += ['    </ul>', '  </li>']
    righe.append('</ul>')
    return '\n'.join(righe)


def main():
    dati = json.loads((RADICE / 'verifica-copertura' / 'province' / 'AR.json').read_text(encoding='utf-8'))
    prima = testo = PAGINA.read_text(encoding='utf-8')
    for nome, pezzo in (('Provincia', disegno(dati)), ('Vallate', schede(dati))):
        cerca = re.compile(rf'(<!-- {nome}: inizio[^>]*-->\n).*?(<!-- {nome}: fine -->)', re.S)
        assert len(cerca.findall(testo)) == 1, nome
        testo = cerca.sub(lambda m: m[1] + pezzo + '\n' + m[2], testo)
    if testo != prima:
        PAGINA.write_text(testo, encoding='utf-8')
    print('aggiornata arezzo' if testo != prima else 'già a posto arezzo')


if __name__ == '__main__':
    main()
