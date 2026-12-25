#!/usr/bin/env python3
"""Rifà i disegni e l'elenco dei comuni nella pagina «Da Arezzo a tutta Italia».

Uso, dalla cartella del sito:  python3 strumenti/aggiorna-arezzo.py
In testata c'è l'Italia (la stessa di verifica-copertura/index.html) con le linee che partono da Arezzo: le città sono in METE.
Più in basso la provincia: i confini arrivano da verifica-copertura/province/AR.json (lo scrive mappa-italia.py) e qui si decide solo
in quale vallata sta ogni comune: VALLATE. Le due scene 3D (italia.js e arezzo.js) leggono i disegni dalla pagina.
"""
import html
import json
import pathlib
import re
import urllib.parse

RADICE = pathlib.Path(__file__).resolve().parent.parent
PAGINA = RADICE / 'arezzo' / 'index.html'
# Le città che la luce raggiunge partendo da Arezzo, nell'ordine in cui si accendono: solo esempi
METE = [('MI', 'Milano'), ('RM', 'Roma'), ('VE', 'Venezia'), ('PA', 'Palermo'), ('TO', 'Torino'), ('BA', 'Bari'), ('CA', 'Cagliari'), ('NA', 'Napoli')]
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


def italia():
    mappa = (RADICE / 'verifica-copertura' / 'index.html').read_text(encoding='utf-8')
    svg = re.search(r'<svg data-italia viewBox="([^"]+)"[^>]*>(.*?)</svg>', mappa, re.S)
    posti, righe = {}, [f'<svg class="ital" viewBox="{svg[1]}" data-partenza role="img" aria-label="L\'Italia, con le linee di luce che partono da Arezzo e arrivano in tutto il paese">']
    for sigla, paese, rilievo, d in re.findall(r'<path data-sigla="(\w+)"[^>]*data-paese="([^"]+)" data-rilievo="([^"]+)" d="([^"]+)"/>', svg[2]):
        posti[sigla] = [int(v) for v in paese.split()]
        righe.append(f'<path{" class=\"qui\"" if sigla == "AR" else ""} data-sigla="{sigla}" data-paese="{paese}" data-rilievo="{rilievo}" d="{d}"/>')
    assert len(posti) > 100, len(posti)
    ax, ay = posti['AR']
    for n, (sigla, citta) in enumerate(METE):
        x, y = posti[sigla]
        su = 30 + .22 * ((x - ax) ** 2 + (y - ay) ** 2) ** .5
        righe.append(f'<path class="via" style="--n:{n}" pathLength="100" d="M{ax} {ay}Q{(ax + x) // 2} {(ay + y) / 2 - su:.0f} {x} {y}"/><circle class="meta" data-sigla="{sigla}" data-citta="{citta}" cx="{x}" cy="{y}" r="8"/>')
    righe += [f'<circle class="casa" cx="{ax}" cy="{ay}" r="13"/>', f'<text x="{ax}" y="{ay - 34}" text-anchor="middle">Arezzo</text>', '</svg>']
    return '\n'.join(righe)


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
    for nome, pezzo in (('Italia', italia()), ('Provincia', disegno(dati)), ('Vallate', schede(dati))):
        cerca = re.compile(rf'(<!-- {nome}: inizio[^>]*-->\n).*?(<!-- {nome}: fine -->)', re.S)
        assert len(cerca.findall(testo)) == 1, nome
        testo = cerca.sub(lambda m: m[1] + pezzo + '\n' + m[2], testo)
    if testo != prima:
        PAGINA.write_text(testo, encoding='utf-8')
    print('aggiornata arezzo' if testo != prima else 'già a posto arezzo')


if __name__ == '__main__':
    main()
