#!/usr/bin/env python3
"""Unisce pagina, stile del sito, caratteri e scene in un solo file: prove-hero.html (si apre con un doppio clic)."""
import base64, re
from pathlib import Path
QUI = Path(__file__).resolve().parent
SITO = QUI.parent.parent
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()

css = (SITO / 'assets/sito.css').read_text('utf-8')
css = '\n'.join(r for r in css.split('\n') if not (r.startswith('@font-face') and 'latin-ext' in r))
css = re.sub(r'url\((fonts/[^)]+)\)', lambda m: f"url(data:font/woff2;base64,{b64(SITO / 'assets' / m[1])})", css)
home = (SITO / 'index.html').read_text('utf-8')
testata = home[home.index('<div class="topbar"'):home.index('</header>') + 9]
testata = re.sub(r'(src|srcset)="(assets/[^"]+\.svg)"', lambda m: f'{m[1]}="data:image/svg+xml;base64,{b64(SITO / m[2])}"', testata)
scene = '\n'.join((QUI / f'scena-{n}.js').read_text('utf-8') for n in ('citta', 'punti', 'voce'))

pagina = (QUI / 'pagina.html').read_text('utf-8')
for segno, testo in (('/*SITO*/', css), ('<!--TESTATA-->', testata), ('/*MOTORE*/', (QUI / 'motore.js').read_text('utf-8')), ('/*SCENE*/', scene), ('/*REGIA*/', (QUI / 'regia.js').read_text('utf-8'))):
    assert pagina.count(segno) == 1, segno
    pagina = pagina.replace(segno, testo)
(QUI / 'prove-hero.html').write_text(pagina, 'utf-8')
print(f'prove-hero.html: {len(pagina.encode()) // 1024} KB')
