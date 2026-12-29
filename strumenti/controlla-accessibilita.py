"""Controllo veloce dell'accessibilità di tutte le pagine: python3 strumenti/controlla-accessibilita.py
Trova le dimenticanze più comuni (non sostituisce la prova con la tastiera e con il pannello acceso)."""
import re, sys
from html.parser import HTMLParser
from pathlib import Path

CASA = Path(__file__).resolve().parent.parent
FUORI = {'design', 'pannello', 'pacchetto', 'node_modules', '.git'}


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__()
        self.guai, self.id, self.per, self.campi, self.titoli, self.main = [], [], set(), [], [], 0
        self.pila = []  # pulsanti e link aperti: [tag, riga, ha un nome]
        self.etichette = 0

    def handle_starttag(self, tag, attr):
        a, riga = dict(attr), self.getpos()[0]
        if a.get('id'): self.id.append(a['id'])
        if tag == 'html' and a.get('lang') != 'it': self.guai.append((riga, 'manca lang="it"'))
        if tag == 'main': self.main += 1
        if tag == 'img':
            if 'alt' not in a: self.guai.append((riga, 'immagine senza alt'))
            elif a['alt'] and self.pila: self.pila[-1][2] = True
        if re.fullmatch('h[1-6]', tag): self.titoli.append((riga, int(tag[1])))
        if tag == 'label': self.etichette += 1; self.per.add(a.get('for'))
        if tag in ('input', 'select', 'textarea') and a.get('type') not in ('hidden', 'submit', 'button') and not self.etichette and not (a.get('aria-label') or a.get('aria-labelledby')):
            self.campi.append((riga, a.get('id')))
        if tag in ('a', 'button'): self.pila.append([tag, riga, bool(a.get('aria-label') or a.get('aria-labelledby') or a.get('title'))])
        if a.get('tabindex', '0').lstrip('-').isdigit() and int(a.get('tabindex', 0)) > 0: self.guai.append((riga, 'tabindex maggiore di 0'))

    def handle_endtag(self, tag):
        if tag == 'label': self.etichette = max(0, self.etichette - 1)
        if tag in ('a', 'button') and self.pila:
            t, riga, nome = self.pila.pop()
            if not nome: self.guai.append((riga, f'<{t}> senza un nome leggibile'))

    def handle_data(self, testo):
        if testo.strip() and self.pila: self.pila[-1][2] = True

    def fine(self, testo):
        self.guai += [(r, 'campo senza etichetta') for r, i in self.campi if i not in self.per or not i]
        self.guai += [(0, f'id ripetuto: {i}') for i in sorted({i for i in self.id if self.id.count(i) > 1})]
        if self.main != 1: self.guai.append((0, f'{self.main} blocchi <main>, ne serve uno'))
        if [l for _, l in self.titoli].count(1) != 1: self.guai.append((0, 'serve un solo h1'))
        if 'assets/accesso.js' not in testo: self.guai.append((0, 'manca accesso.js: lancia aggiorna-menu.py'))
        return sorted(self.guai)


pagine = totale = 0
for f in sorted(CASA.rglob('index.html')):
    if FUORI & set(f.relative_to(CASA).parts): continue
    testo = f.read_text(encoding='utf-8')
    if 'class="skip"' not in testo: continue  # rimandi e pezzi senza menù
    p = Pagina(); p.feed(testo); pagine += 1
    for riga, g in p.fine(testo): totale += 1; print(f'{f.relative_to(CASA)}:{riga}  {g}')
print(f'{pagine} pagine, {totale} da sistemare')
sys.exit(bool(totale))
