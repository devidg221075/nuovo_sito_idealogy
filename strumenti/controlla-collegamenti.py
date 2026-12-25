#!/usr/bin/env python3
"""Controlla i collegamenti del sito: nessuno rotto, e la stessa scritta porta sempre alla stessa pagina.

Uso, dalla cartella del sito:  python3 strumenti/controlla-collegamenti.py
Regola dell'utente: «Verifica copertura», da qualunque pulsante, porta alla pagina verifica-copertura/ (quella con la mappa 3D).
Due pulsanti con la stessa scritta non devono finire su pagine diverse. Le parti dopo ? e # non contano: scelgono solo il punto della pagina.
"""
import collections
import pathlib
import re
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit

RADICE = pathlib.Path(__file__).resolve().parent.parent
FUORI = ('pacchetto', 'pannello', 'strumenti', 'design')
SITO = 'https://sito/'
# Scritte che restano per forza dentro la pagina in cui stanno (indici, «salta al contenuto»…): si riconoscono perché portano a un punto della stessa pagina


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.aperto, self.legami, self.altri, self.id, self.muto = None, [], [], set(), 0

    def handle_starttag(self, tag, attributi):
        a = dict(attributi)
        if a.get('id'):
            self.id.add(a['id'])
        if tag in ('style', 'script', 'svg'):
            self.muto += 1
        if tag == 'a' and 'href' in a:
            self.aperto = [a['href'], '', self.getpos()[0]]
        for k in ('src', 'action') if tag != 'a' else ():
            if a.get(k):
                self.altri.append((a[k], self.getpos()[0]))
        if tag == 'link' and a.get('href'):
            self.altri.append((a['href'], self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag in ('style', 'script', 'svg') and self.muto:
            self.muto -= 1
        if tag == 'a' and self.aperto:
            self.legami.append(self.aperto)
            self.aperto = None

    def handle_data(self, testo):
        if self.aperto and not self.muto:
            self.aperto[1] += testo


def main():
    pagine = {}
    for f in sorted(RADICE.rglob('index.html')):
        rel = f.relative_to(RADICE)
        if rel.parts[0] in FUORI:
            continue
        p = Pagina()
        p.feed(f.read_text(encoding='utf-8'))
        pagine['' if rel.parent == pathlib.Path('.') else rel.parent.as_posix() + '/'] = p
    errori, quanti, dove = [], 0, collections.defaultdict(lambda: collections.defaultdict(list))
    for qui, p in pagine.items():
        for href, testo, riga in [*p.legami, *((h, None, r) for h, r in p.altri)]:
            u = urlsplit(urljoin(SITO + qui, href))
            if u.netloc != 'sito' or u.scheme != 'https':
                continue
            quanti += 1
            meta = unquote(u.path).lstrip('/')
            if meta in pagine:
                if u.fragment and u.fragment not in pagine[meta].id:
                    errori.append(f'{qui or "home"}:{riga}  manca il punto #{u.fragment} in {meta or "home"}')
            elif not (RADICE / meta).is_file():
                errori.append(f'{qui or "home"}:{riga}  non esiste {href}')
            scritta = re.sub(r'[→↓\s]+', ' ', testo or '').strip().lower()
            if scritta and not (meta == qui and u.fragment):
                dove[scritta][meta].append(f'{qui or "home"}:{riga}')
    for scritta, mete in sorted(dove.items()):
        if len(mete) > 1:
            errori.append(f'«{scritta[:70]}» porta a pagine diverse: ' + '; '.join(f'{m or "home"} ({len(v)}, es. {v[0]})' for m, v in mete.items()))
        if re.fullmatch(r'verifica (la )?copertura', scritta) and set(mete) != {'verifica-copertura/'}:
            errori.append(f'«{scritta}» deve portare sempre a verifica-copertura/')
    print(f'{len(pagine)} pagine, {quanti} collegamenti, {len(errori)} da sistemare')
    print('\n'.join(errori))
    return 1 if errori else 0


if __name__ == '__main__':
    sys.exit(main())
